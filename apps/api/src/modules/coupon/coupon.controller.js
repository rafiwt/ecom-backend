const { Coupon } = require('../../database/models');
const { Op } = require('sequelize');

// @desc    Get all coupons
// @route   GET /api/v1/coupons
// @access  Private/Admin
const getCoupons = async (req, res, next) => {
    try {
        const coupons = await Coupon.findAll({ order: [['id', 'DESC']] });
        res.json(coupons);
    } catch (error) {
        next(error);
    }
};

// @desc    Validate a coupon code (For checkout)
// @route   POST /api/v1/coupons/validate
// @access  Public/Private
const validateCoupon = async (req, res, next) => {
    try {
        const { code, cart_total } = req.body;

        const coupon = await Coupon.findOne({
            where: {
                code,
                start_date: { [Op.lte]: new Date() },
                end_date: { [Op.gte]: new Date() }
            }
        });

        if (!coupon) {
            return res.status(404).json({ valid: false, message: 'Invalid or expired coupon' });
        }

        if (coupon.use_limit && coupon.used_count >= coupon.use_limit) {
            return res.status(400).json({ valid: false, message: 'Coupon usage limit reached' });
        }

        if (cart_total < parseFloat(coupon.min_spend)) {
            return res.status(400).json({ valid: false, message: `Minimum spend of ${coupon.min_spend} required` });
        }

        // Calculate discount amount based on type
        let discountAmount = 0;
        if (coupon.type === 'fixed') {
            discountAmount = parseFloat(coupon.value);
        } else if (coupon.type === 'percent') {
            discountAmount = (parseFloat(cart_total) * parseFloat(coupon.value)) / 100;
        }

        res.json({
            valid: true,
            coupon,
            discount_amount: discountAmount
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Create a coupon
// @route   POST /api/v1/coupons
// @access  Private/Admin
const createCoupon = async (req, res, next) => {
    try {
        const coupon = await Coupon.create(req.body);
        res.status(201).json(coupon);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCoupons,
    validateCoupon,
    createCoupon
};
