const express = require('express');
const router = express.Router();
const {
    getHomeData,
    getPublicCategories,
    getPublicProducts,
    getPublicProductDetails
} = require('./public.controller');

router.get('/home', getHomeData);
router.get('/categories', getPublicCategories);
router.get('/products', getPublicProducts);
router.get('/products/:slug', getPublicProductDetails);

module.exports = router;
