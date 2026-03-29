const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductBySlug,
    createProduct,
    updateProduct,
    deleteProduct,
    addProductVariant
} = require('./product.controller');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../services/image.service');

// Public routes
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

// Private/Admin routes
router.post('/', protect, upload.single('main_image'), createProduct);
router.put('/:id', protect, upload.single('main_image'), updateProduct);
router.delete('/:id', protect, deleteProduct);
router.post('/:id/variants', protect, addProductVariant);

module.exports = router;
