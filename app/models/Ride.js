const mongoose = require('mongoose');

const PointSchema = new mongoose.Schema({
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: { type: [Number], required: true } // [lng, lat]
}, { _id: false });

const NearbyDriverSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  distance: { type: Number }, // distance in meters from pickup
  notifiedAt: { type: Date, default: Date.now },
  responded: { type: Boolean, default: false }, // whether they accepted/rejected
  responseAt: { type: Date }, // when they responded
  responseType: { type: String, enum: ['accepted', 'rejected', 'timeout'] } // how they responded
}, { _id: false });

const RideSchema = new mongoose.Schema({
  passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  pickup: {
    address: String,
    location: { type: PointSchema, required: true }
  },
  dropoff: {
    address: String,
    location: { type: PointSchema, required: true }
  },
  status: { 
    type: String, 
    enum: ['requested', 'assigned', 'accepted', 'arriving', 'started', 'completed', 'cancelled'],
    default: 'requested'
  },
  nearbyDrivers: [NearbyDriverSchema],
  fare: { type: Number, default: 0 },
  basicFare: { type: Number, default: 30 },
  kmCharges: { type: Number, default: 12 },
  timePerMinCharges: { type: Number, default: 1 },
  surgeMultiplier: { type: Number, default: 1 },
 // ✅ Payment related fields
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentProvider: { type: String, enum: ['razorpay', 'stripe', 'cash'], default: 'cash' },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  cancelReason: { type: String },
  cancelBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startOtp: { type: String },
  otpExpiry: { type: Date },
  type: { type: String, enum: ['Economy', 'Premium', 'Carpool'], required: true },
  distanceKm: Number,
  durationMin: Number,
  meta: Object
}, { timestamps: true });

RideSchema.index({ 'pickup.location': '2dsphere' });
RideSchema.index({ 'dropoff.location': '2dsphere' });

module.exports = mongoose.model('Ride', RideSchema);
