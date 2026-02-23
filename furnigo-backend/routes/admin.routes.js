const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.use(protect, adminOnly);
router.get('/dashboard', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:userId/kyc', adminController.approveKYC);
router.patch('/users/:userId/ban', adminController.banUser);
router.get('/listings', adminController.getAllListings);
router.patch('/listings/:listingId/status', adminController.updateListingStatus);
router.patch('/listings/:listingId/feature', adminController.featureListing);
router.get('/bookings', adminController.getAllBookings);
router.get('/kyc/pending', adminController.getPendingKYC);
router.get('/revenue', adminController.getRevenue);

module.exports = router;
