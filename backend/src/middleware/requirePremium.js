
const Subscription = require('../models/Subscription');

module.exports = async function requirePremium(req, res, next) {
  try {
    const subscription = await Subscription.findOne({
      userId: req.user._id,
      status: 'active',
      endDate: { $gt: new Date() }
    }).sort({ endDate: -1 });

    if (!subscription) {
      return res.status(403).json({
        success: false,
        code: 'PREMIUM_REQUIRED',
        message: 'An active Premium subscription is required to access this feature.'
      });
    }

    req.subscription = subscription;
    next();
  } catch (error) {
    next(error);
  }
};
