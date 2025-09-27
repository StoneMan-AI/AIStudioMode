const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { body, validationResult } = require('express-validator');

const User = require('../models/User');
const { authMiddleware, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// Subscription plans configuration
const SUBSCRIPTION_PLANS = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 9,
    currency: 'usd',
    interval: 'month',
    features: {
      aiPhotos: 50,
      aiModels: 1,
      speed: 'low',
      commercialUse: false,
      videoGeneration: false,
      tryOnClothes: false,
      faceSwap: false,
      upscale: false,
      zoomOut: false
    },
    stripePriceId: process.env.STRIPE_STARTER_PRICE_ID
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 29,
    currency: 'usd',
    interval: 'month',
    features: {
      aiPhotos: 1000,
      aiModels: 3,
      speed: 'medium',
      commercialUse: true,
      videoGeneration: false,
      tryOnClothes: false,
      faceSwap: false,
      upscale: false,
      zoomOut: false
    },
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 49,
    currency: 'usd',
    interval: 'month',
    features: {
      aiPhotos: 3000,
      aiModels: 10,
      speed: 'high',
      commercialUse: false,
      videoGeneration: true,
      tryOnClothes: true,
      faceSwap: true,
      upscale: true,
      zoomOut: true
    },
    stripePriceId: process.env.STRIPE_PREMIUM_PRICE_ID
  },
  ultra: {
    id: 'ultra',
    name: 'Ultra',
    price: 99,
    currency: 'usd',
    interval: 'month',
    features: {
      aiPhotos: 10000,
      aiModels: 50,
      speed: 'highest',
      commercialUse: true,
      videoGeneration: true,
      tryOnClothes: true,
      faceSwap: true,
      upscale: true,
      zoomOut: true,
      priority: 'highest'
    },
    stripePriceId: process.env.STRIPE_ULTRA_PRICE_ID
  }
};

// Get all subscription plans
router.get('/plans', (req, res) => {
  try {
    const plans = Object.values(SUBSCRIPTION_PLANS).map(plan => ({
      id: plan.id,
      name: plan.name,
      price: plan.price,
      currency: plan.currency,
      interval: plan.interval,
      features: plan.features
    }));
    
    res.json({ plans });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Failed to get subscription plans' });
  }
});

// Create subscription checkout session
router.post('/create-checkout-session', [
  authMiddleware,
  requireEmailVerification,
  body('planId').isIn(Object.keys(SUBSCRIPTION_PLANS)).withMessage('Invalid plan ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { planId } = req.body;
    const plan = SUBSCRIPTION_PLANS[planId];
    const user = await User.findById(req.user.id);
    
    if (!plan) {
      return res.status(400).json({ error: 'Invalid subscription plan' });
    }
    
    // Create or get Stripe customer
    let stripeCustomer;
    try {
      const customers = await stripe.customers.list({
        email: user.email,
        limit: 1
      });
      
      if (customers.data.length > 0) {
        stripeCustomer = customers.data[0];
      } else {
        stripeCustomer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          metadata: {
            userId: user._id.toString()
          }
        });
      }
    } catch (stripeError) {
      console.error('Stripe customer error:', stripeError);
      return res.status(500).json({ error: 'Failed to create customer' });
    }
    
    // Create checkout session
    try {
      const session = await stripe.checkout.sessions.create({
        customer: stripeCustomer.id,
        payment_method_types: ['card'],
        line_items: [{
          price: plan.stripePriceId,
          quantity: 1
        }],
        mode: 'subscription',
        success_url: `${process.env.CLIENT_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.CLIENT_URL}/pricing`,
        metadata: {
          userId: user._id.toString(),
          planId: planId
        },
        subscription_data: {
          metadata: {
            userId: user._id.toString(),
            planId: planId
          }
        }
      });
      
      res.json({ 
        sessionId: session.id,
        url: session.url 
      });
    } catch (stripeError) {
      console.error('Stripe session error:', stripeError);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  } catch (error) {
    console.error('Create checkout session error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Get user's subscriptions
router.get('/my-subscriptions', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const activeSubscriptions = user.getActiveSubscriptions();
    const limits = user.getMonthlyLimits();
    
    // Get detailed subscription info from Stripe
    const subscriptionsWithDetails = await Promise.all(
      activeSubscriptions.map(async (sub) => {
        try {
          const stripeSubscription = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId);
          const plan = SUBSCRIPTION_PLANS[sub.planId];
          
          return {
            id: sub._id,
            planId: sub.planId,
            planName: plan?.name || sub.planId,
            status: sub.status,
            currentPeriodStart: sub.currentPeriodStart,
            currentPeriodEnd: sub.currentPeriodEnd,
            createdAt: sub.createdAt,
            stripeStatus: stripeSubscription.status,
            cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
            features: plan?.features || {}
          };
        } catch (stripeError) {
          console.error('Stripe subscription retrieval error:', stripeError);
          return {
            id: sub._id,
            planId: sub.planId,
            status: sub.status,
            currentPeriodStart: sub.currentPeriodStart,
            currentPeriodEnd: sub.currentPeriodEnd,
            createdAt: sub.createdAt,
            error: 'Failed to get Stripe details'
          };
        }
      })
    );
    
    res.json({
      subscriptions: subscriptionsWithDetails,
      limits,
      usage: user.usage
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Failed to get subscriptions' });
  }
});

// Cancel subscription
router.post('/cancel/:subscriptionId', authMiddleware, async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const user = await User.findById(req.user.id);
    
    // Find user's subscription
    const userSubscription = user.subscriptions.find(
      sub => sub._id.toString() === subscriptionId
    );
    
    if (!userSubscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    // Cancel in Stripe
    try {
      const stripeSubscription = await stripe.subscriptions.update(
        userSubscription.stripeSubscriptionId,
        { cancel_at_period_end: true }
      );
      
      // Update user subscription status
      userSubscription.status = 'canceled';
      await user.save();
      
      res.json({ 
        message: 'Subscription will be canceled at the end of the current period',
        cancelAt: new Date(stripeSubscription.current_period_end * 1000)
      });
    } catch (stripeError) {
      console.error('Stripe cancellation error:', stripeError);
      res.status(500).json({ error: 'Failed to cancel subscription' });
    }
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Reactivate subscription
router.post('/reactivate/:subscriptionId', authMiddleware, async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const user = await User.findById(req.user.id);
    
    // Find user's subscription
    const userSubscription = user.subscriptions.find(
      sub => sub._id.toString() === subscriptionId
    );
    
    if (!userSubscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    
    // Reactivate in Stripe
    try {
      await stripe.subscriptions.update(
        userSubscription.stripeSubscriptionId,
        { cancel_at_period_end: false }
      );
      
      // Update user subscription status
      userSubscription.status = 'active';
      await user.save();
      
      res.json({ message: 'Subscription reactivated successfully' });
    } catch (stripeError) {
      console.error('Stripe reactivation error:', stripeError);
      res.status(500).json({ error: 'Failed to reactivate subscription' });
    }
  } catch (error) {
    console.error('Reactivate subscription error:', error);
    res.status(500).json({ error: 'Failed to reactivate subscription' });
  }
});

// Stripe webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;
        
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;
        
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
        
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
        
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Webhook handlers
async function handleCheckoutSessionCompleted(session) {
  const userId = session.metadata.userId;
  const planId = session.metadata.planId;
  
  if (!userId || !planId) {
    console.error('Missing metadata in checkout session:', session.id);
    return;
  }
  
  const user = await User.findById(userId);
  if (!user) {
    console.error('User not found for checkout session:', userId);
    return;
  }
  
  // Get the subscription from Stripe
  const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription);
  
  // Add subscription to user
  user.subscriptions.push({
    planId,
    stripeSubscriptionId: stripeSubscription.id,
    status: 'active',
    currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
    currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000)
  });
  
  await user.save();
  console.log(`Subscription created for user ${userId}: ${planId}`);
}

async function handleInvoicePaymentSucceeded(invoice) {
  const subscriptionId = invoice.subscription;
  
  if (!subscriptionId) return;
  
  const user = await User.findOne({ 'subscriptions.stripeSubscriptionId': subscriptionId });
  if (!user) return;
  
  const subscription = user.subscriptions.find(sub => sub.stripeSubscriptionId === subscriptionId);
  if (subscription) {
    subscription.status = 'active';
    subscription.currentPeriodStart = new Date(invoice.period_start * 1000);
    subscription.currentPeriodEnd = new Date(invoice.period_end * 1000);
    await user.save();
  }
}

async function handleInvoicePaymentFailed(invoice) {
  const subscriptionId = invoice.subscription;
  
  if (!subscriptionId) return;
  
  const user = await User.findOne({ 'subscriptions.stripeSubscriptionId': subscriptionId });
  if (!user) return;
  
  const subscription = user.subscriptions.find(sub => sub.stripeSubscriptionId === subscriptionId);
  if (subscription) {
    subscription.status = 'past_due';
    await user.save();
  }
}

async function handleSubscriptionUpdated(stripeSubscription) {
  const user = await User.findOne({ 'subscriptions.stripeSubscriptionId': stripeSubscription.id });
  if (!user) return;
  
  const subscription = user.subscriptions.find(sub => sub.stripeSubscriptionId === stripeSubscription.id);
  if (subscription) {
    subscription.status = stripeSubscription.status === 'active' ? 'active' : 'canceled';
    subscription.currentPeriodStart = new Date(stripeSubscription.current_period_start * 1000);
    subscription.currentPeriodEnd = new Date(stripeSubscription.current_period_end * 1000);
    await user.save();
  }
}

async function handleSubscriptionDeleted(stripeSubscription) {
  const user = await User.findOne({ 'subscriptions.stripeSubscriptionId': stripeSubscription.id });
  if (!user) return;
  
  const subscription = user.subscriptions.find(sub => sub.stripeSubscriptionId === stripeSubscription.id);
  if (subscription) {
    subscription.status = 'canceled';
    await user.save();
  }
}

// Get billing portal session
router.post('/billing-portal', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Find Stripe customer
    const customers = await stripe.customers.list({
      email: user.email,
      limit: 1
    });
    
    if (customers.data.length === 0) {
      return res.status(404).json({ error: 'No billing information found' });
    }
    
    const session = await stripe.billingPortal.sessions.create({
      customer: customers.data[0].id,
      return_url: `${process.env.CLIENT_URL}/dashboard`
    });
    
    res.json({ url: session.url });
  } catch (error) {
    console.error('Billing portal error:', error);
    res.status(500).json({ error: 'Failed to create billing portal session' });
  }
});

module.exports = router;