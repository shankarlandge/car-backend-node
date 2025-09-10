const asyncHandler = require('../utils/asyncHandler');
const Contact = require('../models/Contact');

const sendContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ success:false, message:'subject & message required' });
  const c = await Contact.create({ name, email, phone, subject, message });
   
  res.json({ success:true, data:c });
});

module.exports = { sendContact };
