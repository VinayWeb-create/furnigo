const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.post('/create-rent-order', paymentController.createRentOrder);
router.post('/create-deposit-order', paymentController.createDepositOrder);
router.post('/verify', paymentController.verifyPayment);
router.get('/my-transactions', paymentController.getPaymentDetails);

module.exports = router;
