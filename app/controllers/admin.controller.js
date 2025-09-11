
const { StatusCodes } = require('http-status-codes');
const Ride = require('../models/Ride.js');
const User =require('../models/User.js');
const asyncHandler = require('../utils/asyncHandler.js');
const jwt = require('jsonwebtoken');

const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Email and password required' });
  }

  const admin = await User.findOne({ email, role: 'admin' });
  if (!admin) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid credentials' });
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { userId: admin._id, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    message: 'Login successful',
    token,
    admin: {
      _id: admin._id,
      name: admin.name,
      email: admin.email
    }
  });
});




const listUsers = asyncHandler(async (req, res) => {
  const {
    role,
    verificationStatus,
    status,      // <-- new filter
    search,
    page = 1,
    limit = 10
  } = req.query;

  // Build filter
  const filter = {};
  if (role) {
    filter.role = role;

    // If role is driver, filter by verificationStatus and status
    if (role === 'driver') {
      if (verificationStatus) {
        filter['driver.verificationStatus'] = verificationStatus;
      }
      if (status) {
        filter['driver.status'] = status;
      }
    }
  }

  // Search by name or email
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select('-password')
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: users,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  });
});


const listDrivers = asyncHandler(async (req, res) => {
  const drivers = await User.find({ role: 'driver' }).select('-password');
  res.json({ success: true, data: drivers });
});

const verifyDriver = asyncHandler(async (req, res) => {
  const { driverId, status } = req.body;
  const driver = await User.findById(driverId);
  if (!driver || driver.role !== 'driver') return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Driver not found' });
  driver.driver.verificationStatus = status;
  await driver.save();
  res.json({ success: true, data: driver });
});

const overviewStats = asyncHandler(async (req, res) => {
  const [users, drivers, rides,pendingDriversVerification] = await Promise.all([
    User.countDocuments({ role: 'passenger' }),
    User.countDocuments({ role: 'driver' }),
    Ride.countDocuments(),
    User.countDocuments({ role: 'driver', 'driver.verificationStatus': 'pending' })
  ]);
  res.json({ success: true, data: { users, drivers, rides, pendingDriversVerification } });
});

module.exports = {
  listUsers,
  listDrivers,
  verifyDriver,
  overviewStats,
  adminLogin
};
