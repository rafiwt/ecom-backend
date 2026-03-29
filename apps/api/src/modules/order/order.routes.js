const express = require('express');
const router = express.Router();
const {
    createOrder,
    getMyOrders,
    getOrders,
    updateOrderStatus
} = require('./order.controller');
const { protect } = require('../../middleware/auth.middleware');

// Public/Private checkout
router.post('/', createOrder);

// Logged in user routes
router.get('/myorders', protect, getMyOrders);

// Admin routes
router.get('/', protect, getOrders);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
