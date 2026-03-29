const express = require('express');
const router = express.Router();
const { getVariantTransactions, adjustInventory } = require('./inventory.controller');
const { protect } = require('../../middleware/auth.middleware');

router.use(protect);

router.get('/:variantId', getVariantTransactions);
router.post('/adjust', adjustInventory);

module.exports = router;
