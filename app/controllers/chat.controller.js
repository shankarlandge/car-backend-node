const Message = require('../models/Message');
const User = require('../models/User');
const { emitToUser } = require('../config/socket');


exports.sendMessage = async (req, res) => {
  try {
    const { to, ride, text } = req.body;
    if (!to || !text) {
      return res.status(400).json({ success: false, message: 'to and text are required' });
    }

    const message = await Message.create({
      from: req.user._id,
      to,
      ride,
      text
    });

    // Emit real-time event to recipient
    emitToUser(to.toString(), 'chat:receive', message);

    // (Optional) Also emit to sender for confirmation
    emitToUser(req.user._id.toString(), 'chat:sent', message);

    res.json({ success: true, data: message });
  } catch (err) {
    console.error('sendMessage error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// 2. Get chat history
// 2. Get chat history + mark as read
exports.getChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { rideId } = req.query;

    const filter = {
      $or: [
        { from: req.user._id, to: userId },
        { from: userId, to: req.user._id }
      ]
    };
    if (rideId) filter.ride = rideId;

    // Fetch messages
    const messages = await Message.find(filter).sort({ createdAt: 1 });

    // ✅ Mark messages from "other user → me" as read
    await Message.updateMany(
      { from: userId, to: req.user._id, read: false },
      { $set: { read: true } }
    );

    // ✅ Emit read receipts to the other user in real-time
    messages
      .filter(m => m.from.toString() === userId && !m.read)
      .forEach(m => {
        emitToUser(userId, 'chat:read', { messageId: m._id, by: req.user._id });
      });

    res.json({ success: true, data: messages });
  } catch (err) {
    console.error('getChatHistory error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// 3. Get contact list
exports.getContactList = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find distinct contacts
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [{ from: userId }, { to: userId }]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$from', userId] }, '$to', '$from']
          },
          lastMessage: { $first: '$$ROOT' }
        }
      }
    ]);

    const contacts = await Promise.all(
      messages.map(async (m) => {
        const user = await User.findById(m._id).select('name email profilePhoto');
        return {
          userId: user._id,
          name: user.name,
          profilePhoto: user.profilePhoto,
          lastMessage: m.lastMessage
        };
      })
    );

    res.json({ success: true, data: contacts });
  } catch (err) {
    console.error('getContactList error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// for client
// socket.emit('auth', { userId: currentUserId }); // after login

// Listen for new messages
// socket.on('chat:receive', (msg) => {
//   console.log('📩 New message received:', msg);
//   // update chat UI
// });

// socket.on('chat:sent', (msg) => {
//   console.log('✅ Message sent confirmation:', msg);
// });

// Receiver opens chat
// socket.on('chat:read', ({ messageId, by }) => {
//   console.log(`✅ Message ${messageId} was read by user ${by}`);
//   // Update UI to show "seen" status
// });
