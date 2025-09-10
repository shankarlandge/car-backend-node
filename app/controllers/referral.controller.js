const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const { StatusCodes } = require('http-status-codes');

const generateCode = (name = '') => {
  const s = Math.random().toString(36).substring(2,8).toUpperCase();
  const nn = (name || '').split(' ')[0] || '';
  return `${nn}${s}`;
};

const getMyReferral = asyncHandler(async (req, res) => {
  if (!req.user.referralCode) {
    // lazy create
    req.user.referralCode = generateCode(req.user.name);
    await req.user.save();
  }
  res.json({ success: true, data: { referralCode: req.user.referralCode, referralCredits: req.user.referralCredits || 0 }});
});

const applyReferral = asyncHandler(async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(StatusCodes.BAD_REQUEST).json({ success:false, message: 'code required' });

  if (req.user.referralCode && req.user.referralCode === code) {
    return res.status(StatusCodes.BAD_REQUEST).json({ success:false, message: 'you cannot use your own code' });
  }

  const owner = await User.findOne({ referralCode: code });
  if (!owner) return res.status(StatusCodes.NOT_FOUND).json({ success:false, message:'Invalid code' });

  // ensure not previously referred
  if (req.user.referredBy) return res.status(400).json({ success:false, message: 'already used' });

  req.user.referredBy = owner._id;
  req.user.referralCredits = (req.user.referralCredits || 0) + 0; // optional: initial credit
  await req.user.save();

  // give credit to owner (example: 50 units)
  owner.referralCredits = (owner.referralCredits || 0) + 50;
  await owner.save();

  res.json({ success: true, message: 'Referral applied', ownerId: owner._id });
});

module.exports = { getMyReferral, applyReferral };
