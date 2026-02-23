const Listing = require('../models/Listing.model');
const User = require('../models/User.model');
const { deleteImage } = require('../config/cloudinary.config');

// Get all listings with filters (public)
exports.getListings = async (req, res) => {
  try {
    const {
      category, condition, minPrice, maxPrice, search,
      lat, lng, distance = 10, // km
      page = 1, limit = 12, sort = 'newest', featured
    } = req.query;

    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (minPrice || maxPrice) {
      filter['pricing.monthly'] = {};
      if (minPrice) filter['pricing.monthly'].$gte = Number(minPrice);
      if (maxPrice) filter['pricing.monthly'].$lte = Number(maxPrice);
    }
    if (featured === 'true') filter.isFeatured = true;

    let query = Listing.find(filter).populate('owner', 'name avatar rating kyc.status');

    // Text search
    if (search) {
      query = Listing.find({ ...filter, $text: { $search: search } }).populate('owner', 'name avatar rating kyc.status');
    }

    // Geo filter
    if (lat && lng) {
      query = Listing.find({
        ...filter,
        'location.coordinates': {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseFloat(distance) * 1000, // meters
          },
        },
      }).populate('owner', 'name avatar rating kyc.status');
    }

    // Sort
    switch (sort) {
      case 'price_low': query = query.sort({ 'pricing.monthly': 1 }); break;
      case 'price_high': query = query.sort({ 'pricing.monthly': -1 }); break;
      case 'rating': query = query.sort({ rating: -1 }); break;
      case 'popular': query = query.sort({ totalBookings: -1 }); break;
      default: query = query.sort({ isFeatured: -1, createdAt: -1 });
    }

    const total = await Listing.countDocuments(filter);
    const listings = await query.skip((page - 1) * limit).limit(parseInt(limit));

    res.json({
      success: true,
      data: { listings, total, pages: Math.ceil(total / limit), page: parseInt(page) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get single listing
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name avatar rating totalReviews kyc.status address.city');
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    // Increment views
    await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ success: true, data: { listing } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create listing (owner)
exports.createListing = async (req, res) => {
  try {
    const {
      title, description, category, subcategory, condition,
      dailyPrice, weeklyPrice, monthlyPrice, securityDeposit,
      address, city, state, pincode, lat, lng,
      minimumDuration, maximumDuration, tags,
    } = req.body;

    if (!req.files || req.files.length < 5) {
      return res.status(400).json({ success: false, message: 'Minimum 5 images required' });
    }

    const images = req.files.map((file, index) => ({
      url: file.path,
      publicId: file.filename,
      isPrimary: index === 0,
    }));

    const listing = await Listing.create({
      owner: req.user._id,
      title, description, category, subcategory, condition,
      pricing: {
        daily: Number(dailyPrice),
        weekly: weeklyPrice ? Number(weeklyPrice) : Number(dailyPrice) * 6,
        monthly: Number(monthlyPrice),
        securityDeposit: Number(securityDeposit),
      },
      images,
      location: {
        address, city, state, pincode,
        coordinates: lat && lng ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] } : undefined,
      },
      availability: { minimumDuration: minimumDuration || 1, maximumDuration: maximumDuration || 365 },
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      status: req.user.kyc?.status === 'verified' ? 'pending' : 'draft',
    });

    // Update user role to owner/both
    if (req.user.role === 'renter') {
      await User.findByIdAndUpdate(req.user._id, { role: 'both' });
    }

    res.status(201).json({ success: true, data: { listing } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Update listing
exports.updateListing = async (req, res) => {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, owner: req.user._id });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found or unauthorized' });

    const updates = req.body;
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file, i) => ({
        url: file.path, publicId: file.filename, isPrimary: i === 0,
      }));
      updates.images = [...listing.images, ...newImages];
    }

    const updated = await Listing.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: { listing: updated } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Delete listing
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, owner: req.user._id });
    if (!listing) return res.status(404).json({ success: false, message: 'Not found or unauthorized' });

    // Delete images from cloudinary
    for (const img of listing.images) {
      if (img.publicId) await deleteImage(img.publicId).catch(() => {});
    }

    await listing.deleteOne();
    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get owner's listings
exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { listings } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Report a listing
exports.reportListing = async (req, res) => {
  try {
    const { reason } = req.body;
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });

    // Check if already reported
    const alreadyReported = listing.reports.some(r => r.reportedBy.toString() === req.user._id.toString());
    if (alreadyReported) return res.status(400).json({ success: false, message: 'Already reported' });

    listing.reports.push({ reportedBy: req.user._id, reason });
    listing.reportCount += 1;

    // Auto-suspend if too many reports
    if (listing.reportCount >= 5) listing.status = 'suspended';

    await listing.save();
    res.json({ success: true, message: 'Listing reported' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
