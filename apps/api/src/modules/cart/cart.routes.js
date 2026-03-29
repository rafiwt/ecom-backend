const express = require('express');
const router = express.Router();
const {
    getCart,
    addToCart,
    removeFromCart
} = require('./cart.controller');

// Note: In a real app, you might have an optional Auth middleware here
// that sets req.user if logged in, but doesn't block if not.
router.get('/', getCart);
router.post('/items', addToCart);
router.delete('/items/:itemId', removeFromCart);

module.exports = router;
