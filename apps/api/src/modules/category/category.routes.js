const express = require('express');
const router = express.Router();
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
} = require('./category.controller');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../services/image.service');

// Public routes
router.get('/', getCategories);
router.get('/:identifier', getCategory);

// Private/Admin routes (Later wrap these in an admin middleware)
router.post('/', protect, upload.single('image'), createCategory);
router.put('/:id', protect, upload.single('image'), updateCategory);
router.delete('/:id', protect, deleteCategory);

module.exports = router;
