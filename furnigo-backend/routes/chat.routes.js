// chat.routes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { ChatRoom, Message } = require('../models/other.models');

router.use(protect);

router.post('/room', async (req, res) => {
  try {
    const { receiverId, listingId } = req.body;
    let chatRoom = await ChatRoom.findOne({
      participants: { $all: [req.user._id, receiverId] },
      listing: listingId,
    });
    if (!chatRoom) {
      chatRoom = await ChatRoom.create({ participants: [req.user._id, receiverId], listing: listingId });
    }
    await chatRoom.populate('participants', 'name avatar');
    res.json({ success: true, data: { chatRoom } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/rooms', async (req, res) => {
  try {
    const rooms = await ChatRoom.find({ participants: req.user._id })
      .populate('participants', 'name avatar')
      .populate('listing', 'title images')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: { rooms } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/room/:roomId/messages', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const messages = await Message.find({ chatRoom: req.params.roomId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: { messages: messages.reverse() } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/room/:roomId/message', async (req, res) => {
  try {
    const { text } = req.body;
    const message = await Message.create({ chatRoom: req.params.roomId, sender: req.user._id, text });
    await ChatRoom.findByIdAndUpdate(req.params.roomId, {
      lastMessage: { text, sender: req.user._id, sentAt: new Date() },
    });
    await message.populate('sender', 'name avatar');
    res.status(201).json({ success: true, data: { message } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
