const asyncHandler = require('../utils/asyncHandler');
const twilio = require('twilio');
const { StatusCodes } = require('http-status-codes');

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

exports.createCall = asyncHandler(async (req, res) => {
  const { to, connectTo } = req.body; // e.g. to = passenger phone, connectTo = driver phone
  if (!to || !connectTo) return res.status(StatusCodes.BAD_REQUEST).json({ success:false, message:'to & connectTo required' });

  // If you don't have twiml endpoint, you can pass TwiML directly with twiml option:
  const twiml = `<Response><Say>Connecting call</Say><Dial>${connectTo}</Dial></Response>`;

  const call = await client.calls.create({
    twiml,
    to,
    from: process.env.TWILIO_PHONE_NUMBER
  });

  res.json({ success: true, data: { sid: call.sid } });
});


