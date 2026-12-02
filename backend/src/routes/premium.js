
const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');

const auth = require('../middleware/auth');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

const router = express.Router();

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay is not configured.');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

function getPlanPrice(plan) {
  if (plan === 'monthly') {
    return Number(process.env.PREMIUM_MONTHLY_PRICE || 99);
  }

  if (plan === 'yearly') {
    return Number(process.env.PREMIUM_YEARLY_PRICE || 0);
  }

  return 0;
}

// Atomically activate a subscription only once.
// Payment and subscription updates are committed together.
async function completePayment(orderId, paymentId) {
  const session = await Payment.startSession();

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOneAndUpdate(
        {
          razorpayOrderId: orderId,
          status: { $in: ['created', 'authorized'] }
        },
        {
          $set: {
            status: 'captured',
            razorpayPaymentId: paymentId,
            signatureVerified: true
          }
        },
        {
          new: true,
          session
        }
      );

      // A previous verification or webhook already completed it.
      if (!payment) {
        const existing = await Payment.findOne({
          razorpayOrderId: orderId
        }).session(session);

        if (
          existing &&
          existing.status === 'captured' &&
          existing.razorpayPaymentId === paymentId
        ) {
          return;
        }

        throw new Error('Payment could not be claimed for activation.');
      }

      const subscription = await Subscription.findById(
        payment.subscriptionId
      ).session(session);

      if (!subscription) {
        throw new Error('Subscription record not found.');
      }

      const now = new Date();

      // Preserve the latest active subscription's remaining time.
      const currentSubscription = await Subscription.findOne({
        userId: payment.userId,
        status: 'active',
        endDate: { $gt: now },
        _id: { $ne: subscription._id }
      })
        .sort({ endDate: -1 })
        .session(session);

      const startDate =
        currentSubscription && currentSubscription.endDate > now
          ? new Date(currentSubscription.endDate)
          : now;

      const endDate = new Date(startDate);

      if (subscription.plan === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (subscription.plan === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        throw new Error('Invalid subscription plan.');
      }

      subscription.status = 'active';
      subscription.startDate = startDate;
      subscription.endDate = endDate;
      subscription.paymentId = paymentId;

      await subscription.save({ session });
    });
  } finally {
    await session.endSession();
  }
}

// PUBLIC: Available subscription plans
router.get('/plans', (req, res) => {
  const monthlyPrice = getPlanPrice('monthly');
  const yearlyPrice = getPlanPrice('yearly');

  res.json({
    success: true,
    plans: [
      {
        id: 'monthly',
        name: 'Monthly Premium',
        amount: monthlyPrice,
        currency: 'INR',
        enabled: Number.isSafeInteger(monthlyPrice) && monthlyPrice > 0
      },
      {
        id: 'yearly',
        name: 'Yearly Premium',
        amount: yearlyPrice,
        currency: 'INR',
        enabled: Number.isSafeInteger(yearlyPrice) && yearlyPrice > 0
      }
    ]
  });
});

// CURRENT USER: Premium status
router.get('/status', auth, async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.user._id,
      status: 'active',
      endDate: { $gt: new Date() }
    }).sort({ endDate: -1 });

    res.json({
      success: true,
      isPremium: Boolean(subscription),
      subscription: subscription || null
    });
  } catch (error) {
    next(error);
  }
});// ACTIVATE FREE PREMIUM MODE
router.post('/activate-free', auth, async (req, res, next) => {
  try {
    if (process.env.FREE_PREMIUM_MODE !== 'true') {
      return res.status(403).json({
        success: false,
        message: 'Free Premium mode is disabled.'
      });
    }

    const now = new Date();

    let subscription = await Subscription.findOne({
      userId: req.user._id,
      status: 'active',
      endDate: { $gt: now }
    }).sort({ endDate: -1 });

    if (!subscription) {
      const endDate = new Date(now);
      endDate.setMonth(endDate.getMonth() + 1);

      subscription = await Subscription.create({
        userId: req.user._id,
        plan: 'monthly',
        amount: 0,
        currency: 'INR',
        status: 'active',
        startDate: now,
        endDate
      });
    }

    res.json({
      success: true,
      isPremium: true,
      message: 'Free Premium activated.',
      subscription
    });
  } catch (error) {
    next(error);
  }
});

// CREATE PAYMENT ORDER
router.post('/create-order', auth, async (req, res, next) => {
  try {
    const plan = String(req.body.plan || '');
    const rupees = getPlanPrice(plan);

    if (
      !['monthly', 'yearly'].includes(plan) ||
      !Number.isSafeInteger(rupees) ||
      rupees <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'This subscription plan is unavailable.'
      });
    }

    const amount = rupees * 100;

    if (!Number.isSafeInteger(amount)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription amount.'
      });
    }

    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `sn_${crypto.randomUUID().replace(/-/g, '').slice(0, 32)}`,
      notes: {
        userId: req.user._id.toString(),
        plan
      }
    });

    const subscription = await Subscription.create({
      userId: req.user._id,
      plan,
      amount: rupees,
      currency: 'INR',
      status: 'pending',
      paymentOrderId: order.id
    });

    await Payment.create({
      userId: req.user._id,
      subscriptionId: subscription._id,
      plan,
      amount: rupees,
      currency: 'INR',
      razorpayOrderId: order.id,
      status: 'created'
    });

    res.status(201).json({
      success: true,
      message: 'Payment order created.',
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      },
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    next(error);
  }
});

// VERIFY CHECKOUT PAYMENT
router.post('/verify-payment', auth, async (req, res, next) => {
  try {
    const orderId = String(req.body.razorpay_order_id || '');
    const paymentId = String(req.body.razorpay_payment_id || '');
    const signature = String(req.body.razorpay_signature || '');

    if (
      !orderId ||
      !paymentId ||
      !/^[a-f0-9]{64}$/i.test(signature)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification details are invalid or incomplete.'
      });
    }

    const paymentRecord = await Payment.findOne({
      razorpayOrderId: orderId,
      userId: req.user._id
    });

    if (!paymentRecord) {
      return res.status(404).json({
        success: false,
        message: 'Payment order not found.'
      });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest();

    const received = Buffer.from(signature, 'hex');

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.'
      });
    }

    const razorpay = getRazorpay();
    const gatewayPayment = await razorpay.payments.fetch(paymentId);

    if (
      gatewayPayment.order_id !== orderId ||
      gatewayPayment.amount !== paymentRecord.amount * 100 ||
      gatewayPayment.currency !== paymentRecord.currency ||
      gatewayPayment.status !== 'captured'
    ) {
      return res.status(409).json({
        success: false,
        message: 'Payment is not captured yet. Please wait for confirmation.'
      });
    }

    await completePayment(orderId, paymentId);

    res.json({
      success: true,
      message: 'Payment verified. Premium access activated.'
    });
  } catch (error) {
    next(error);
  }
});

// RAZORPAY WEBHOOK
// Requires express.raw() before express.json() in server.js.
router.post('/webhook', async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!secret || !Buffer.isBuffer(req.body)) {
      return res.status(503).json({
        success: false,
        message: 'Webhook is not configured.'
      });
    }

    const signature = req.get('X-Razorpay-Signature') || '';

    if (!/^[a-f0-9]{64}$/i.test(signature)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature.'
      });
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(req.body)
      .digest();

    const received = Buffer.from(signature, 'hex');

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Webhook signature verification failed.'
      });
    }

    const event = JSON.parse(req.body.toString('utf8'));

    if (event.event === 'payment.captured') {
      const gatewayPayment = event.payload?.payment?.entity;

      if (
        gatewayPayment?.order_id &&
        gatewayPayment?.id &&
        gatewayPayment.status === 'captured'
      ) {
        const paymentRecord = await Payment.findOne({
          razorpayOrderId: gatewayPayment.order_id
        });

        if (
          paymentRecord &&
          gatewayPayment.amount === paymentRecord.amount * 100 &&
          gatewayPayment.currency === paymentRecord.currency
        ) {
          await completePayment(
            gatewayPayment.order_id,
            gatewayPayment.id
          );
        }
      }
    }

    res.json({ success: true, received: true });
  } catch (error) {
    console.error('Razorpay webhook error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Webhook processing failed.'
    });
  }
});

module.exports = router;
