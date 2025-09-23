const { StatusCodes } = require("http-status-codes");
const Ride = require("../models/Ride");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { notifyUser } = require("../services/notification.service");
const { emitAll, emitToUser } = require("../config/socket");
const Payment = require("../models/Payment");
const crypto = require('crypto');
const { getDistance } = require('geolib');


const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'online' | 'offline'
  if (!['online', 'offline', 'busy'].includes(status))
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid status' });

  if (req.user.role !== 'driver')
    return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Only driver' });

  req.user.driver.status = status;
  await req.user.save();
  // emit to everyone (or to admin dashboards)
  emitAll('drivers:status', { driverId: req.user._id.toString(), status });
  res.json({ success: true, data: { status: req.user.driver.status } });
});

const updateLocation = asyncHandler(async (req, res) => {
  const { lat, lng } = req.body;
  if (req.user.role !== 'driver') return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Only driver' });
  if (typeof lat !== 'number' || typeof lng !== 'number')
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'lat/lng numbers required' });

  req.user.driver.location = { type: 'Point', coordinates: [lng, lat] };
  req.user.driver.locationUpdatedAt = new Date();
  await req.user.save();
  // broadcast live location to all listeners (map screens)
  emitAll('drivers:update', {
    driverId: req.user._id.toString(),
    lat, lng,
    updatedAt: req.user.driver.locationUpdatedAt
  });
  res.json({ success: true });
});

const myAssignedRides = asyncHandler(async (req, res) => {
  const rides = await Ride.find({ driver: req.user._id }).sort('-createdAt');
  res.json({ success: true, data: rides });
});

// const acceptRide = asyncHandler(async (req, res) => {
//   const ride = await Ride.findById(req.params.id);
//   if (!ride) return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Ride not found' });
//   if (ride.driver?.toString() !== req.user._id.toString())
//     return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Not your assignment' });
//   if (!['assigned', 'requested'].includes(ride.status))
//     return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Cannot accept' });

//   ride.status = 'accepted';
//   await ride.save();
//   notifyUser(ride.passenger, { type: 'RIDE_ACCEPTED', rideId: ride._id.toString() });
// emitToUser(ride.passenger.toString(), 'ride:update', { rideId: ride._id.toString(), status: 'accepted' });
//   res.json({ success: true, data: ride });
// });

// Race-condition safe version using atomic update
const acceptRide = asyncHandler(async (req, res) => {
  const otp = crypto.randomInt(1000, 9999).toString(); // 4-digit OTP

  // get driver location
  const driver = await User.findById(req.user._id).select('driver');
  if (!driver || !driver.driver || !driver.driver.location) {
    return res.status(400).json({ success: false, message: 'Driver location not available' });
  }

  // get ride details
  const rideDoc = await Ride.findById(req.params.id);
  if (!rideDoc) {
    return res.status(404).json({ success: false, message: 'Ride not found' });
  }

  // compute distance (meters → km)
  const distanceMeters = getDistance(
    {
      latitude: driver.driver.location.coordinates[1],
      longitude: driver.driver.location.coordinates[0]
    },
    {
      latitude: rideDoc.pickup.location.coordinates[1],
      longitude: rideDoc.pickup.location.coordinates[0]
    }
  );

  const distanceKm = (distanceMeters / 1000).toFixed(2);

  // compute ETA assuming avg speed 30 km/h
  const etaMin = `${Math.max(3, Math.round((distanceMeters / 1000) * 2))} min`;
  // Use atomic update to prevent race conditions and track driver response
  const ride = await Ride.findOneAndUpdate(
    {
      _id: req.params.id,
      status: 'requested', // Only accept if still in requested state
      $or: [
        { driver: { $exists: false } },
        { driver: null }
      ]
    },
    {
      driver: req.user._id,
      status: 'accepted',
      startOtp: otp,
      otpExpiry: new Date(Date.now() + 10 * 60 * 1000), // 10 min expiry

      // Update the nearbyDrivers array to mark this driver as responded
      $set: {
        'nearbyDrivers.$[elem].responded': true,
        'nearbyDrivers.$[elem].responseAt': new Date(),
        'nearbyDrivers.$[elem].responseType': 'accepted'
      }
    },
    {
      new: true,
      arrayFilters: [{ 'elem.driver': req.user._id }] // Only update the current driver's record
    }
  ).populate('passenger', 'name phone');


  if (!ride) {
    return res.status(StatusCodes.CONFLICT).json({
      success: false,
      message: 'Ride no longer available or already assigned to another driver'
    });
  }

  // Update other drivers in nearbyDrivers as "missed opportunity" (optional)
  await Ride.updateOne(
    { _id: req.params.id },
    {
      $set: {
        'nearbyDrivers.$[elem].responded': true,
        'nearbyDrivers.$[elem].responseAt': new Date(),
        'nearbyDrivers.$[elem].responseType': 'timeout'
      }
    },
    {
      arrayFilters: [
        {
          'elem.driver': { $ne: req.user._id }, // Not the accepting driver
          'elem.responded': false // Haven't responded yet
        }
      ]
    }
  );

  // Notify passenger with driver details
  notifyUser(ride.passenger._id, {
    type: 'RIDE_ACCEPTED',
    otp,
    rideId: ride._id.toString(),
    driver: {
      id: req.user._id,
      name: req.user.name,
      phone: req.user.phone,
      vehicle: req.user.driver.vehicle,
      location: req.user.driver.location
    }
  });

  emitToUser(ride.passenger._id.toString(), 'ride:update', {
    rideId: ride._id.toString(),
    status: 'accepted',
    otp,
    driver: {
      id: req.user._id,
      name: req.user.name,
      phone: req.user.phone,
      vehicle: req.user.driver.vehicle,
      location: req.user.driver.location
    }
  });

  // Notify other drivers that this ride is no longer available
  const otherDriverIds = ride.nearbyDrivers
    .filter(nd => nd.driver.toString() !== req.user._id.toString())
    .map(nd => nd.driver.toString());

  otherDriverIds.forEach(driverId => {
    emitToUser(driverId, 'ride:taken', { rideId: ride._id.toString() });
  });

  res.json({
    success: true, data: {
      ...ride.toObject(),
      pickupKm: distanceKm,
      pickupEtaMin: etaMin
    }
  });
});

const startRide = asyncHandler(async (req, res) => {
  const ride = await Ride.findById(req.params.id);
  if (!ride) return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Ride not found' });
  if (ride.driver?.toString() !== req.user._id.toString())
    return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Forbidden' });

  ride.status = 'started';
  req.user.driver.status = 'busy';
  await Promise.all([ride.save(), req.user.save()]);
  notifyUser(ride.passenger, { type: 'RIDE_STARTED', rideId: ride._id.toString() });
  emitToUser(ride.passenger.toString(), 'ride:update', { rideId: ride._id.toString(), status: 'started' });
  res.json({ success: true, data: ride });
});

const verifyOtpAndStartRide = asyncHandler(async (req, res) => {
  const { otp } = req.body;
  const ride = await Ride.findById(req.params.id);
  if (!ride) return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Ride not found' });
  if (ride.driver?.toString() !== req.user._id.toString())
    return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Forbidden' });

  if (ride.startOtp !== otp)
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid OTP' });
  if (Date.now() > ride.otpExpiry)
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'OTP expired' });

  ride.status = 'started';
  ride.startOtp = undefined;
  ride.otpExpiry = undefined;
  req.user.driver.status = 'busy';
  const user = await User.findById(req.user._id);
  user.driver.status = 'busy';
  await Promise.all([ride.save(), req.user.save(), user.save()]);

  notifyUser(ride.passenger, { type: 'RIDE_STARTED', rideId: ride._id.toString() });
  emitToUser(ride.passenger.toString(), 'ride:update', { rideId: ride._id.toString(), status: 'started' });

  res.json({ success: true, data: ride });
});

const completeRide = asyncHandler(async (req, res) => {
  const ride = await Ride.findById(req.params.id);
  if (!ride) return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Ride not found' });
  if (ride.driver?.toString() !== req.user._id.toString())
    return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Forbidden' });

  ride.status = 'completed';
  req.user.driver.status = 'online';
  const user = await User.findById(req.user._id);
  user.driver.status = 'online';
  await Promise.all([ride.save(), req.user.save(), user.save()]);

  // (optional) create payment record if not exists
  await Payment.findOneAndUpdate(
    { ride: ride._id },
    {
      ride: ride._id,
      passenger: ride.passenger,
      driver: ride.driver,
      amount: ride.fare,
      status: 'paid',
      provider: ride.paymentMethod === 'cash' ? 'cash' : 'stripe'
    },
    { upsert: true, new: true }
  );

  notifyUser(ride.passenger, { type: 'RIDE_COMPLETED', rideId: ride._id.toString() });
  emitToUser(ride.passenger.toString(), 'ride:update', { rideId: ride._id.toString(), status: 'completed' });
  res.json({ success: true, data: ride });
});


const getRideById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let ride = await Ride.findOne({
    _id: id,
    driver: req.user._id // only rides assigned to this driver
  })
    .populate('passenger', 'name phone')
    .populate('driver', 'name phone driver.vehicle driver.location')
    .select('-startOtp -otpExpiry'); // exclude OTP
  if (!ride) {
    return res
      .status(StatusCodes.NOT_FOUND)
      .json({ success: false, message: 'Ride not found or not assigned to you' });
  }

  let pickupKm = null;
  let pickupEtaMin = null;

  // Only calculate if ride is already accepted
  if (ride.status === 'accepted' && ride.driver?.driver?.location) {
    const driverLoc = ride.driver.driver.location;
    const distanceMeters = getDistance(
      {
        latitude: driverLoc.coordinates[1],
        longitude: driverLoc.coordinates[0],
      },
      {
        latitude: ride.pickup.location.coordinates[1],
        longitude: ride.pickup.location.coordinates[0],
      }
    );

    pickupKm = (distanceMeters / 1000).toFixed(2);
    const avgSpeedKmph = 30;
    pickupEtaMin = Math.round((pickupKm / avgSpeedKmph) * 60);
  }

  res.json({
    success: true,
    data: {
      ...ride.toObject(),
      pickupKm,
      pickupEtaMin,
    },
  });
});

const getActiveRide = async (req, res) => {
  try {
    const { userId } = req.params;

    // Active ride statuses
    const activeStatuses = ["requested", "assigned", "accepted", "arriving", "started"];

    // Find ride where user is driver OR passenger
    const ride = await Ride.findOne({
      status: { $in: activeStatuses },
      $or: [{ driver: userId }, { passenger: userId }]
    })
      .populate('passenger', 'name phone lastRoute')
      .populate('driver', 'name phone vehicle location lastRoute').select('-startOtp -otpExpiry -nearbyDrivers').sort({ createdAt: -1 }); // location comes from User model

    if (!ride) {
      return res.json({
        success: true,
        active: false,
        data: null
      });
    }

    let pickupKm = null;
    let pickupEtaMin = null;

    // ✅ Only calculate if ride accepted
    if (ride.status === "accepted" && ride.driver?.location && ride.pickup?.location?.coordinates) {
      const driverCoords = {
        latitude: ride.driver.location.coordinates[1], // lat
        longitude: ride.driver.location.coordinates[0], // lng
      };

      const pickupCoords = {
        latitude: ride.pickup.location.coordinates[1], // lat
        longitude: ride.pickup.location.coordinates[0], // lng
      };

      const distanceMeters = getDistance(driverCoords, pickupCoords);
      pickupKm = (distanceMeters / 1000).toFixed(2);
      pickupEtaMin = Math.ceil(distanceMeters / 500); // ~30km/h
    }

    return res.json({
      success: true,
      active: true,
      lastRoute: req.user.lastRoute || null,
      data: {
        ...ride.toObject(),
        pickupKm,
        pickupEtaMin,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};



const saveUserRoute = async (req, res) => {
  try {
    const { userId } = req.params;
    const { route } = req.body;

    if (!route) {
      return res.status(400).json({ success: false, message: "Route is required" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { lastRoute: route },
      { new: true }
    ).select("name phone email role lastRoute");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "Route saved successfully",
      data: user,
    });
  } catch (error) {
    console.error("saveUserRoute error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};



module.exports = {
  updateStatus,
  updateLocation,
  myAssignedRides,
  acceptRide,
  startRide,
  verifyOtpAndStartRide,
  completeRide,
  getRideById,
  getActiveRide,
  saveUserRoute
};
