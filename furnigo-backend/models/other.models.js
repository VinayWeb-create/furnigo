const mongoose = require('mongoose');

// =================== REVIEW MODEL ===================
const reviewSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['renter_to_owner', 'owner_to_renter', 'item_review'], required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, maxlength: 1000 },
  itemConditionRating: { type: Number, min: 1, max: 5 }, // for item_review
  images: [{ type: String }],
  isVisible: { type: Boolean, default: true },
}, { timestamps: true });

// =================== CHAT MODEL ===================
const chatRoomSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  lastMessage: {
    text: { type: String },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sentAt: { type: Date },
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const messageSchema = new mongoose.Schema({
  chatRoom: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatRoom', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String },
  images: [{ type: String }],
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  messageType: { type: String, enum: ['text', 'image', 'booking_link', 'system'], default: 'text' },
}, { timestamps: true });

// =================== TRANSACTION MODEL ===================
const transactionSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  payer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  payee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['rent', 'deposit', 'commission', 'refund', 'subscription'], required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String },
  status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending' },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

// =================== SUBSCRIPTION MODEL ===================
const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['basic', 'premium'], required: true },
  price: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  features: {
    maxListings: { type: Number },
    featuredListings: { type: Number },
    prioritySupport: { type: Boolean },
    analyticsAccess: { type: Boolean },
  },
  isActive: { type: Boolean, default: true },
  razorpaySubscriptionId: { type: String },
}, { timestamps: true });

module.exports.Review = mongoose.model('Review', reviewSchema);
module.exports.ChatRoom = mongoose.model('ChatRoom', chatRoomSchema);
module.exports.Message = mongoose.model('Message', messageSchema);
module.exports.Transaction = mongoose.model('Transaction', transactionSchema);
module.exports.Subscription = mongoose.model('Subscription', subscriptionSchema);
