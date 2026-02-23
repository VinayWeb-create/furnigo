const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listing.controller');
const { protect } = require('../middleware/auth.middleware');
const { uploadListingImages } = require('../config/cloudinary.config');

// Public routes
router.get('/', listingController.getListings);
router.get('/:id', listingController.getListing);

// Protected routes
router.use(protect);
router.get('/my/listings', listingController.getMyListings);
router.post('/', uploadListingImages.array('images', 15), listingController.createListing);
router.patch('/:id', uploadListingImages.array('images', 10), listingController.updateListing);
router.delete('/:id', listingController.deleteListing);
router.post('/:id/report', listingController.reportListing);

module.exports = router;
