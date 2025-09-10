const asyncHandler = require('../utils/asyncHandler');
const Complaint = require('../models/Complaint');
const saveBase64File = require('../utils/saveBase64File');
const { emitToUser } = require('../config/socket');
const { StatusCodes } = require('http-status-codes');

// create complaint (passenger or driver)
const createComplaint = asyncHandler(async (req, res) => {
  const { subject, message, attachments = [], rideId } = req.body;
  if (!subject || !message) return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'subject & message required' });

  const savedAttachments = [];
  for (const a of attachments) {
    // attachments can be base64 strings — reuse existing helper
    try {
      const url = await saveBase64File(a,'complaint', 'attachment',req);
      savedAttachments.push(url);
    } catch (err) {
      console.error('attachment save error', err);
    }
  }

  const complaint = await Complaint.create({
    user: req.user._id,
    role: req.user.role,
    ride: rideId,
    subject,
    message,
    attachments: savedAttachments
  });

  // notify admins via socket (optionally implement admin room subscription)
  emitToUser('admin', 'complaint:new', { id: complaint._id, subject }); // your client can listen to admin room if you join that room

  res.json({ success: true, data: complaint });
});

const myComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: complaints });
});

// admin: list / update
const adminListComplaints = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'only admin' });
  const q = {};
  if (req.query.status) q.status = req.query.status;
  const items = await Complaint.find(q).populate('user','name phone email').sort({ createdAt:-1 });
  res.json({ success: true, data: items });
});

const adminUpdateComplaint = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'only admin' });
  const update = req.body;
  const c = await Complaint.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!c) return res.status(StatusCodes.NOT_FOUND).json({ success:false, message:'Not found' });
  // notify user
  emitToUser(c.user.toString(), 'complaint:update', c);
  res.json({ success:true, data: c });
});

module.exports = { createComplaint, myComplaints, adminListComplaints, adminUpdateComplaint };
