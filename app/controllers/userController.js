

const User = require('../models/User');
const base64Response = require('../utils/base64Response');
const jwt = require('jsonwebtoken');
const TokenBlacklist = require('../models/TokenBlacklist');
const asyncHandler = require('../utils/asyncHandler');

// GET all users by role
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;

    // Validate role
    if (!['passenger', 'driver', 'admin'].includes(role)) {
      return res.status(400).send(base64Response({ message: 'Invalid role' }));
    }

    const users = await User.find({ role });

    res.status(200).send(
      base64Response({
        message: `Users with role ${role} fetched successfully`,
        count: users.length,
        users: users.map(user => ({
          id: user._id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          isVerified: user.isVerified,
          documents: user.documents || {}
        }))
      })
    );
  } catch (error) {
    console.error(error);
    res.status(500).send(base64Response({ message: 'Server error' }));
  }
};

// Update Auth User Location
exports.updateUserLocation = async (req, res) => {
  try {
    const userId = req.user._id;
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).send(base64Response({ message: 'Latitude and Longitude are required' }));
    }

    let user = await User.findById(userId);
    if (!user) {
      return res.status(404).send(base64Response({ message: 'User not found' }));
    }

    user.location = {
      type: "Point",
      coordinates: [longitude, latitude] // order: [lng, lat]
    };

    await user.save();

    res.status(200).send(
      base64Response({
        message: 'Location updated successfully',
        location: user.location
      })
    );
  } catch (error) {
    console.error(error);
    res.status(500).send(base64Response({ message: 'Server error' }));
  }
};

exports.getNearbyDrivers = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user || !user.location || !user.location.coordinates) {
      return res.status(400).send(base64Response({ message: 'User location not set' }));
    }

    const [lng, lat] = user.location.coordinates;

    const drivers = await User.find({
      role: 'driver',
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [lng, lat] },
          $maxDistance: 100 // distance in meters
        }
      }
    });

    res.status(200).send(
      base64Response({
        message: 'Nearby drivers fetched successfully',
        drivers
      })
    );
  } catch (error) {
    console.error(error);
    res.status(500).send(base64Response({ message: 'Server error' }));
  }
};


exports.deleteAccount = asyncHandler(async (req, res) => {
  // blacklist token (if present)
  const token = (req.headers.authorization || '').split(' ')[1];
  if (token) {
    const decoded = jwt.decode(token);
    let expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // fallback 24h
    if (decoded && decoded.exp) expiresAt = new Date(decoded.exp * 1000);
    try {
      await TokenBlacklist.create({ token, expiresAt });
    } catch(e){/* ignore unique index errors */}
  }

  // soft-delete user (anonymize)
  req.user.deleted = true;
  req.user.deletedAt = new Date();
  req.user.name = `deleted-${req.user._id.toString().slice(-6)}`;
  // remove contact info
  req.user.phone = null;
  req.user.email = null;
  req.user.profileImage = null;

  // for drivers: set driver status offline
  if (req.user.driver) req.user.driver.status = 'offline';
  await req.user.save();

  res.json({ success: true, message: 'Account deleted (soft). Contact support if you need permanent deletion.' });
});

