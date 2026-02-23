const Booking = require('../models/Booking.model');
const Listing = require('../models/Listing.model');
const User = require('../models/User.model');

const COMMISSION_RATE = parseFloat(process.env.COMMISSION_RATE) || 0.10;

// Calculate pricing
const calculatePricing = (listing, startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  const totalMonths = totalDays / 30;

  let baseAmount;
  let durationType;

  if (totalDays <= 7) {
    durationType = 'short';
    baseAmount = listing.pricing.daily * totalDays;
  } else if (totalDays <= 180) {
    durationType = 'mid';
    baseAmount = listing.pricing.monthly * Math.ceil(totalMonths);
  } else {
    durationType = 'long';
    // 10% discount for long-term
    baseAmount = listing.pricing.monthly * Math.ceil(totalMonths) * 0.9;
  }

  const commissionAmount = baseAmount * COMMISSION_RATE;
  const ownerAmount = baseAmount - commissionAmount;
  const securityDeposit = listing.pricing.securityDeposit;
  const totalAmount = baseAmount + securityDeposit;

  return {
    durationType,
    totalDays,
    baseAmount: Math.round(baseAmount),
    commissionAmount: Math.round(commissionAmount),
    ownerAmount: Math.round(ownerAmount),
    securityDeposit,
    totalAmount: Math.round(totalAmount),
  };
};

// Create booking
exports.createBooking = async (req, res) => {
  try {
    const { listingId, startDate, endDate, deliveryAddress } = req.body;

    const listing = await Listing.findById(listingId).populate('owner');
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
    if (!listing.availability.isAvailable) return res.status(400).json({ success: false, message: 'Item not available' });
    if (listing.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Can't book your own listing" });
    }

    const pricing = calculatePricing(listing, startDate, endDate);

    const booking = await Booking.create({
      renter: req.user._id,
      owner: listing.owner._id,
      listing: listingId,
      duration: {
        type: pricing.durationType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalDays: pricing.totalDays,
      },
      pricing: {
        baseAmount: pricing.baseAmount,
        securityDeposit: pricing.securityDeposit,
        commissionAmount: pricing.commissionAmount,
        ownerAmount: pricing.ownerAmount,
        totalAmount: pricing.totalAmount,
      },
      delivery: { address: deliveryAddress },
      statusTimeline: [{ status: 'pending', updatedBy: req.user._id, note: 'Booking created' }],
    });

    // Notify owner via socket
    const io = req.app.get('io');
    if (io) {
      io.to(listing.owner._id.toString()).emit('new_booking', {
        bookingId: booking._id,
        message: `New booking request from ${req.user.name}`,
        listingTitle: listing.title,
      });
    }

    // Add notification to owner
    await User.findByIdAndUpdate(listing.owner._id, {
      $push: {
        notifications: {
          title: 'New Booking Request',
          message: `${req.user.name} requested to rent "${listing.title}"`,
          type: 'booking',
          link: `/owner/bookings/${booking._id}`,
        },
      },
    });

    await booking.populate(['renter', 'owner', 'listing']);
    res.status(201).json({ success: true, data: { booking } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get booking by ID
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(['renter', 'owner', 'listing']);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Only renter, owner, or admin can view
    const isAllowed = [booking.renter._id, booking.owner._id].some(id => id.toString() === req.user._id.toString())
      || req.user.role === 'admin';
    if (!isAllowed) return res.status(403).json({ success: false, message: 'Access denied' });

    res.json({ success: true, data: { booking } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get my bookings (as renter)
exports.getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { renter: req.user._id };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('listing', 'title images pricing location')
      .populate('owner', 'name avatar rating')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);
    res.json({ success: true, data: { bookings, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get owner bookings
exports.getOwnerBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { owner: req.user._id };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('listing', 'title images pricing')
      .populate('renter', 'name avatar phone rating kyc.status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);
    res.json({ success: true, data: { bookings, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isOwner = booking.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    // Permission checks
    const ownerStatuses = ['approved', 'cancelled'];
    const adminStatuses = ['out_for_delivery', 'delivered', 'return_scheduled', 'completed', 'disputed'];

    if (!isAdmin && !isOwner) return res.status(403).json({ success: false, message: 'Access denied' });
    if (isOwner && !ownerStatuses.includes(status)) return res.status(403).json({ success: false, message: 'Cannot set this status' });

    booking.status = status;
    booking.statusTimeline.push({ status, updatedBy: req.user._id, note });
    await booking.save();

    // Notify renter
    const io = req.app.get('io');
    const targetUser = isOwner ? booking.renter : booking.owner;
    if (io) {
      io.to(targetUser.toString()).emit('booking_status_update', { bookingId: booking._id, status });
    }

    res.json({ success: true, data: { booking } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const isRenter = booking.renter.toString() === req.user._id.toString();
    const isOwner = booking.owner.toString() === req.user._id.toString();
    if (!isRenter && !isOwner && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Access denied' });

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this booking' });
    }

    booking.status = 'cancelled';
    booking.cancellation = {
      cancelledBy: isRenter ? 'renter' : isOwner ? 'owner' : 'admin',
      reason,
      cancelledAt: new Date(),
    };
    booking.statusTimeline.push({ status: 'cancelled', updatedBy: req.user._id, note: reason });
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled', data: { booking } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Calculate pricing (public endpoint for UI)
exports.calculatePrice = async (req, res) => {
  try {
    const { listingId, startDate, endDate } = req.query;
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    const pricing = calculatePricing(listing, startDate, endDate);
    res.json({ success: true, data: { pricing } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
