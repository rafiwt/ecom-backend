const express = require('express');
const router = express.Router();
const {
    getCampaigns,
    getCampaign,
    createCampaign
} = require('./campaign.controller');
const { protect } = require('../../middleware/auth.middleware');
const { upload } = require('../../services/image.service');

// Public routes
router.get('/', getCampaigns);
router.get('/:slug', getCampaign);

// Private/Admin routes
router.post('/', protect, upload.single('image'), createCampaign);

module.exports = router;
