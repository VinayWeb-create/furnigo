// ============ auth.routes.js ============
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/firebase', authController.firebaseAuth);
router.post('/google', authController.googleAuth);
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', protect, authController.getMe);
router.patch('/complete-profile', protect, authController.completeProfile);

module.exports = router;
