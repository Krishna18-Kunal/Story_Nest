
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  plan: {
    type: String,
    enum: ['monthly', 'yearly'],
    required: true
  },

  amount: {
    type: Number,
    required: true,
    min: 0
  },

  currency: {
    type: String,
    default: 'INR'
  },

  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'cancelled'],
    default: 'pending',
    index: true
  },

  paymentOrderId: {
    type: String,
    default: null
  },

  paymentId: {
    type: String,
    default: null
  },

  startDate: {
    type: Date,
    default: null
  },

  endDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

subscriptionSchema.index({ userId: 1, status: 1 });

module.exports =
  mongoose.models.Subscription ||
  mongoose.model('Subscription', subscriptionSchema);
