const express = require('express');
const router = express.Router();
const {
    getSuppliers,
    getSupplier,
    createSupplier,
    updateSupplier,
    deleteSupplier
} = require('./supplier.controller');
const { protect } = require('../../middleware/auth.middleware');

// All supplier routes are admin only
router.use(protect);

router.get('/', getSuppliers);
router.get('/:id', getSupplier);
router.post('/', createSupplier);
router.put('/:id', updateSupplier);
router.delete('/:id', deleteSupplier);

module.exports = router;
