const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },

  // Duration
  duration: {
    type: { type: String, enum: ['short', 'mid', 'long'], required: true }, // short(1-7d), mid(1-6m), long(6m+)
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true },
  },

  // Pricing
  pricing: {
    baseAmount: { type: Number, required: true },
    securityDeposit: { type: Number, required: true },
    commissionAmount: { type: Number, required: true }, // 10%
    ownerAmount: { type: Number, required: true }, // baseAmount - commission
    totalAmount: { type: Number, required: true }, // baseAmount + securityDeposit
    currency: { type: String, default: 'INR' },
  },

  // Payment
  payment: {
    rentPayment: {
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      paidAt: { type: Date },
    },
    depositPayment: {
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      paidAt: { type: Date },
    },
    depositRefunded: { type: Boolean, default: false },
    depositRefundedAt: { type: Date },
  },

  // Booking status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'approved', 'out_for_delivery', 'delivered', 'return_scheduled', 'completed', 'cancelled', 'disputed'],
    default: 'pending',
  },

  // Timeline
  statusTimeline: [{
    status: { type: String },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String },
  }],

  // Delivery
  delivery: {
    address: { type: String },
    coordinates: { lat: Number, lng: Number },
    deliveryDate: { type: Date },
    returnDate: { type: Date },
    deliveryNotes: { type: String },
  },

  // Reviews
  renterReview: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
  ownerReview: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
  renterReviewed: { type: Boolean, default: false },
  ownerReviewed: { type: Boolean, default: false },

  // Cancellation
  cancellation: {
    cancelledBy: { type: String, enum: ['renter', 'owner', 'admin'] },
    reason: { type: String },
    cancelledAt: { type: Date },
  },

  // Dispute
  dispute: {
    isDisputed: { type: Boolean, default: false },
    reason: { type: String },
    resolution: { type: String },
    resolvedAt: { type: Date },
  },

  notes: { type: String },
}, { timestamps: true });

bookingSchema.index({ renter: 1, status: 1 });
bookingSchema.index({ owner: 1, status: 1 });
bookingSchema.index({ listing: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
