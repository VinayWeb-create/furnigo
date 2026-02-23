const User = require('../models/User.model');
const Listing = require('../models/Listing.model');
const Booking = require('../models/Booking.model');
const { Transaction } = require('../models/other.models');

// Dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalListings, totalBookings, activeListings, pendingKYC, reportedListings] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      Listing.countDocuments(),
      Booking.countDocuments(),
      Listing.countDocuments({ status: 'active' }),
      User.countDocuments({ 'kyc.status': 'submitted' }),
      Listing.countDocuments({ reportCount: { $gte: 1 } }),
    ]);

    // Revenue
    const revenueData = await Transaction.aggregate([
      { $match: { status: 'success', type: 'commission' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    // Monthly bookings chart
    const monthlyBookings = await Booking.aggregate([
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 },
        revenue: { $sum: '$pricing.commissionAmount' },
      }},
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    // Bookings by status
    const bookingsByStatus = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalListings,
          totalBookings,
          activeListings,
          pendingKYC,
          reportedListings,
          totalRevenue: revenueData[0]?.total || 0,
        },
        charts: { monthlyBookings, bookingsByStatus },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, isBanned } = req.query;
    const filter = { role: { $ne: 'admin' } };
    if (role) filter.role = role;
    if (isBanned !== undefined) filter.isBanned = isBanned === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, data: { users, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Approve KYC
exports.approveKYC = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject'

    const update = action === 'approve'
      ? { 'kyc.status': 'verified', 'kyc.verifiedAt': new Date() }
      : { 'kyc.status': 'rejected', 'kyc.rejectionReason': reason };

    const user = await User.findByIdAndUpdate(userId, update, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Notify user
    await User.findByIdAndUpdate(userId, {
      $push: {
        notifications: {
          title: action === 'approve' ? 'KYC Approved!' : 'KYC Rejected',
          message: action === 'approve'
            ? 'Your KYC has been verified. You can now list items.'
            : `Your KYC was rejected: ${reason}`,
          type: 'kyc',
        },
      },
    });

    res.json({ success: true, message: `KYC ${action}d`, data: { user } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Ban / unban user
exports.banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, reason } = req.body;
    const update = action === 'ban' ? { isBanned: true, banReason: reason } : { isBanned: false, banReason: '' };
    const user = await User.findByIdAndUpdate(userId, update, { new: true });
    res.json({ success: true, message: `User ${action}ned`, data: { user } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get all listings (admin)
exports.getAllListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const listings = await Listing.find(filter)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Listing.countDocuments(filter);
    res.json({ success: true, data: { listings, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Approve / reject listing
exports.updateListingStatus = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { status, reason } = req.body;
    const listing = await Listing.findByIdAndUpdate(
      listingId,
      { status, rejectionReason: reason },
      { new: true }
    );
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    // Notify owner
    await User.findByIdAndUpdate(listing.owner, {
      $push: {
        notifications: {
          title: status === 'active' ? 'Listing Approved!' : 'Listing Rejected',
          message: status === 'active' ? `Your listing "${listing.title}" is now live.` : `Your listing "${listing.title}" was rejected: ${reason}`,
          type: 'system',
        },
      },
    });

    res.json({ success: true, data: { listing } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Feature a listing
exports.featureListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { featured, days = 30 } = req.body;

    const update = featured
      ? { isFeatured: true, featuredUntil: new Date(Date.now() + days * 24 * 60 * 60 * 1000) }
      : { isFeatured: false, featuredUntil: null };

    const listing = await Listing.findByIdAndUpdate(listingId, update, { new: true });
    res.json({ success: true, data: { listing } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get all bookings (admin)
exports.getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('renter', 'name phone')
      .populate('owner', 'name phone')
      .populate('listing', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);
    res.json({ success: true, data: { bookings, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Pending KYC
exports.getPendingKYC = async (req, res) => {
  try {
    const users = await User.find({ 'kyc.status': 'submitted' }).sort({ 'kyc.submittedAt': 1 });
    res.json({ success: true, data: { users } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Revenue stats
exports.getRevenue = async (req, res) => {
  try {
    const revenueByMonth = await Transaction.aggregate([
      { $match: { status: 'success' } },
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' }, type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      }},
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 24 },
    ]);

    res.json({ success: true, data: { revenueByMonth } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
