const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking.model');
const { Transaction } = require('../models/other.models');

let razorpay;
const isRazorpayPlaceholder = !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID === 'your_key_id';

try {
  if (isRazorpayPlaceholder) {
    console.warn('⚠️ Razorpay credentials are placeholders. Payments will be disabled.');
  } else {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    console.log('✅ Razorpay initialized');
  }
} catch (error) {
  console.error('❌ Failed to initialize Razorpay:', error.message);
}

// Create Razorpay order for rent
exports.createRentOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate('listing');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.renter.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Access denied' });

    if (!razorpay) {
      return res.status(503).json({ success: false, message: 'Payment service currently unavailable' });
    }

    const order = await razorpay.orders.create({
      amount: booking.pricing.baseAmount * 100, // paise
      currency: 'INR',
      receipt: `rent_${bookingId}`,
      notes: {
        bookingId: bookingId.toString(),
        type: 'rent',
        listingTitle: booking.listing.title,
      },
    });

    booking.payment.rentPayment.razorpayOrderId = order.id;
    await booking.save();

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
        bookingId,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create Razorpay order for deposit
exports.createDepositOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (!razorpay) {
      return res.status(503).json({ success: false, message: 'Payment service currently unavailable' });
    }

    const order = await razorpay.orders.create({
      amount: booking.pricing.securityDeposit * 100,
      currency: 'INR',
      receipt: `deposit_${bookingId}`,
      notes: { bookingId: bookingId.toString(), type: 'deposit' },
    });

    booking.payment.depositPayment.razorpayOrderId = order.id;
    await booking.save();

    res.json({ success: true, data: { orderId: order.id, amount: order.amount, currency: 'INR', key: process.env.RAZORPAY_KEY_ID } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentType } = req.body;

    // Verify signature
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (paymentType === 'rent') {
      booking.payment.rentPayment.razorpayPaymentId = razorpayPaymentId;
      booking.payment.rentPayment.status = 'paid';
      booking.payment.rentPayment.paidAt = new Date();
      booking.status = 'confirmed';
      booking.statusTimeline.push({ status: 'confirmed', note: 'Rent payment received' });
    } else if (paymentType === 'deposit') {
      booking.payment.depositPayment.razorpayPaymentId = razorpayPaymentId;
      booking.payment.depositPayment.status = 'paid';
      booking.payment.depositPayment.paidAt = new Date();
    }

    await booking.save();

    // Record transaction
    await Transaction.create({
      booking: bookingId,
      payer: req.user._id,
      payee: booking.owner,
      type: paymentType === 'rent' ? 'rent' : 'deposit',
      amount: paymentType === 'rent' ? booking.pricing.baseAmount : booking.pricing.securityDeposit,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: 'success',
    });

    res.json({ success: true, message: 'Payment verified', data: { booking } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get payment details
exports.getPaymentDetails = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ payer: req.user._id }, { payee: req.user._id }],
    }).populate('booking', 'status duration').sort({ createdAt: -1 });

    res.json({ success: true, data: { transactions } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
