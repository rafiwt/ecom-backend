const express = require('express');
const router = express.Router();
const {
    getCoupons,
    validateCoupon,
    createCoupon
} = require('./coupon.controller');
const { protect } = require('../../middleware/auth.middleware');

// Public validation
router.post('/validate', validateCoupon);

// Private/Admin routes
router.get('/', protect, getCoupons);
router.post('/', protect, createCoupon);

module.exports = router;
