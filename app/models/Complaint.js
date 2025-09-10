const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who raised it
  role: { type: String, enum: ['passenger','driver','admin'], default: 'passenger' },
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride' }, // optional
  subject: { type: String, required: true },
  message: { type: String, required: true },
  attachments: [String], // URLs saved with saveBase64File()
  status: { type: String, enum: ['open','in_progress','resolved','closed'], default: 'open' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin/staff
  response: String
}, { timestamps: true });

module.exports = mongoose.model('Complaint', ComplaintSchema);
