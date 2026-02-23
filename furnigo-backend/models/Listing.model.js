const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 2000 },
  category: {
    type: String,
    required: true,
    enum: ['furniture', 'appliance', 'electronics', 'kitchen', 'bedding', 'outdoor', 'other'],
  },
  subcategory: { type: String }, // e.g., 'sofa', 'bed', 'tv', 'fridge'
  condition: { type: String, enum: ['new', 'good', 'used'], required: true },

  // Pricing
  pricing: {
    daily: { type: Number, required: true, min: 0 },
    weekly: { type: Number, min: 0 },
    monthly: { type: Number, required: true, min: 0 },
    securityDeposit: { type: Number, required: true, min: 0 },
  },

  // Images (min 5)
  images: [{
    url: { type: String, required: true },
    publicId: { type: String },
    isPrimary: { type: Boolean, default: false },
  }],

  // Location
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String },
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number], // [lng, lat]
    },
  },

  // Availability
  availability: {
    isAvailable: { type: Boolean, default: true },
    bookedDates: [{ startDate: Date, endDate: Date, bookingId: mongoose.Schema.Types.ObjectId }],
    minimumDuration: { type: Number, default: 1 }, // days
    maximumDuration: { type: Number, default: 365 }, // days
  },

  // Stats
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalBookings: { type: Number, default: 0 },
  views: { type: Number, default: 0 },

  // Status
  status: { type: String, enum: ['draft', 'pending', 'active', 'rejected', 'suspended'], default: 'pending' },
  rejectionReason: { type: String },

  // Promotion
  isFeatured: { type: Boolean, default: false },
  featuredUntil: { type: Date },
  featuredOrder: { type: Number, default: 0 },

  // Flags
  reportCount: { type: Number, default: 0 },
  reports: [{
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String },
    reportedAt: { type: Date, default: Date.now },
  }],

  tags: [{ type: String }],
}, { timestamps: true });

// Geo index
listingSchema.index({ 'location.coordinates': '2dsphere' });
listingSchema.index({ title: 'text', description: 'text', tags: 'text' });
listingSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });

module.exports = mongoose.model('Listing', listingSchema);
