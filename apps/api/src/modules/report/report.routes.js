const express = require('express');
const router = express.Router();
const { getRevenueReport, getTopProducts } = require('./report.controller');
const { protect } = require('../../middleware/auth.middleware');

router.use(protect);

router.get('/revenue', getRevenueReport);
router.get('/top-products', getTopProducts);

module.exports = router;
