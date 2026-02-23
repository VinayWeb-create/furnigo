// booking.routes.js
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.post('/', bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);
router.get('/owner', bookingController.getOwnerBookings);
router.get('/calculate', bookingController.calculatePrice);
router.get('/:id', bookingController.getBooking);
router.patch('/:id/status', bookingController.updateBookingStatus);
router.patch('/:id/cancel', bookingController.cancelBooking);

module.exports = router;
