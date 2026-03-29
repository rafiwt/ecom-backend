const express = require('express');
const router = express.Router();
const {
    getAttributes,
    createAttribute,
    addAttributeOption,
    updateAttribute,
    deleteAttribute,
    deleteAttributeOption
} = require('./attribute.controller');
const { protect } = require('../../middleware/auth.middleware');

router.get('/', getAttributes);
router.post('/', protect, createAttribute);
router.put('/:id', protect, updateAttribute);
router.post('/:id/options', protect, addAttributeOption);
router.delete('/:id/options/:optionId', protect, deleteAttributeOption);
router.delete('/:id', protect, deleteAttribute);

module.exports = router;
