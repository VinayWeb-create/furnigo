const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String, select: false },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['renter', 'owner', 'admin', 'both'], default: 'renter' },
  firebaseUid: { type: String, unique: true, sparse: true },

  // KYC
  kyc: {
    aadhaarFront: { type: String },
    aadhaarBack: { type: String },
    aadhaarNumber: { type: String },
    panCard: { type: String },
    status: { type: String, enum: ['pending', 'submitted', 'verified', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
    verifiedAt: { type: Date },
  },

  // Address
  address: {
    line1: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number], // [lng, lat]
    },
  },

  // Stats
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },

  // Subscription
  subscription: {
    plan: { type: String, enum: ['free', 'basic', 'premium'], default: 'free' },
    expiresAt: { type: Date },
    featuredListingsLeft: { type: Number, default: 0 },
  },

  // Flags
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  banReason: { type: String },
  fraudFlags: [{ reason: String, flaggedAt: Date, flaggedBy: mongoose.Schema.Types.ObjectId }],

  notifications: [{
    title: { type: String },
    message: { type: String },
    type: { type: String, enum: ['booking', 'payment', 'review', 'system', 'kyc'] },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    link: { type: String },
  }],

  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],
  chatRooms: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ChatRoom' }],

  googleId: { type: String, sparse: true },
  lastLogin: { type: Date, default: Date.now },
}, { timestamps: true });

// Index for geo queries
userSchema.index({ 'address.coordinates': '2dsphere' });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
