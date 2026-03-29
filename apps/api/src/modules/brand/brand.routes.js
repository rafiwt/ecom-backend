const express = require('express');
const router = express.Router();
const {
    getBrands,
    getBrand,
    createBrand,
    updateBrand,
    deleteBrand
} = require('./brand.controller');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../services/image.service');

// Public routes
router.get('/', getBrands);
router.get('/:identifier', getBrand);

// Private/Admin routes
router.post('/', protect, upload.single('image'), createBrand);
router.put('/:id', protect, upload.single('image'), updateBrand);
router.delete('/:id', protect, deleteBrand);

module.exports = router;
