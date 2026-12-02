
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  subscriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription',
    default: null
  },

  plan: {
    type: String,
    enum: ['monthly', 'yearly'],
    required: true
  },

  amount: {
    type: Number,
    required: true,
    min: 1
  },

  currency: {
    type: String,
    default: 'INR'
  },

  razorpayOrderId: {
    type: String,
    required: true,
    unique: true
  },

  razorpayPaymentId: {
    type: String,
    default: null
  },

  status: {
    type: String,
    enum: ['created', 'authorized', 'captured', 'failed'],
    default: 'created',
    index: true
  },

  signatureVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports =
  mongoose.models.Payment ||
  mongoose.model('Payment', paymentSchema);
