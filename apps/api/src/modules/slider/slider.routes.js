const express = require('express');
const router = express.Router();
const {
    getSliders,
    createSlider,
    updateSlider,
    deleteSlider
} = require('./slider.controller');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../services/image.service');

router.get('/', getSliders);

router.post('/', protect, upload.single('image'), createSlider);
router.put('/:id', protect, upload.single('image'), updateSlider);
router.delete('/:id', protect, deleteSlider);

module.exports = router;
