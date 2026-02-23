// review.routes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { Review } = require('../models/other.models');
const Booking = require('../models/Booking.model');
const Listing = require('../models/Listing.model');
const User = require('../models/User.model');

router.use(protect);

router.post('/', async (req, res) => {
  try {
    const { bookingId, rating, comment, type, itemConditionRating } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'completed') return res.status(400).json({ success: false, message: 'Can only review completed bookings' });

    const isRenter = booking.renter.toString() === req.user._id.toString();
    const isOwner = booking.owner.toString() === req.user._id.toString();

    if (!isRenter && !isOwner) return res.status(403).json({ success: false, message: 'Access denied' });
    if (isRenter && booking.renterReviewed) return res.status(400).json({ success: false, message: 'Already reviewed' });
    if (isOwner && booking.ownerReviewed) return res.status(400).json({ success: false, message: 'Already reviewed' });

    const reviewee = isRenter ? booking.owner : booking.renter;
    const reviewType = isRenter ? 'renter_to_owner' : 'owner_to_renter';

    const review = await Review.create({
      booking: bookingId,
      listing: booking.listing,
      reviewer: req.user._id,
      reviewee,
      type: reviewType,
      rating,
      comment,
      itemConditionRating,
    });

    // Update booking
    if (isRenter) { booking.renterReviewed = true; booking.renterReview = review._id; }
    else { booking.ownerReviewed = true; booking.ownerReview = review._id; }
    await booking.save();

    // Update user rating
    const allReviews = await Review.find({ reviewee });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await User.findByIdAndUpdate(reviewee, { rating: Math.round(avgRating * 10) / 10, totalReviews: allReviews.length });

    // Update listing rating if renter reviewed
    if (isRenter) {
      const listingReviews = await Review.find({ listing: booking.listing, type: 'renter_to_owner' });
      const listingAvg = listingReviews.reduce((sum, r) => sum + r.rating, 0) / listingReviews.length;
      await Listing.findByIdAndUpdate(booking.listing, { rating: Math.round(listingAvg * 10) / 10, totalReviews: listingReviews.length });
    }

    res.status(201).json({ success: true, data: { review } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/listing/:listingId', async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId, type: 'renter_to_owner', isVisible: true })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { reviews } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
