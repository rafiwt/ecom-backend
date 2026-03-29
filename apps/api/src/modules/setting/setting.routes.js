const express = require('express');
const router = express.Router();
const {
    getSettings,
    updateSettings,
    getSettingsByGroup
} = require('./setting.controller');
const { protect } = require('../../middleware/auth.middleware');

router.get('/', getSettings);
router.get('/group/:group', getSettingsByGroup);

router.post('/', protect, updateSettings);

module.exports = router;
