const { Supplier } = require('../../database/models');

// @desc    Get all suppliers
// @route   GET /api/v1/suppliers
// @access  Private/Admin
const getSuppliers = async (req, res, next) => {
    try {
        const suppliers = await Supplier.findAll({ order: [['name', 'ASC']] });
        res.json(suppliers);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single supplier
// @route   GET /api/v1/suppliers/:id
// @access  Private/Admin
const getSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByPk(req.params.id);
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
        res.json(supplier);
    } catch (error) {
        next(error);
    }
};

// @desc    Create supplier
// @route   POST /api/v1/suppliers
// @access  Private/Admin
const createSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.create(req.body);
        res.status(201).json(supplier);
    } catch (error) {
        next(error);
    }
};

// @desc    Update supplier
// @route   PUT /api/v1/suppliers/:id
// @access  Private/Admin
const updateSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByPk(req.params.id);
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

        await supplier.update(req.body);
        res.json(supplier);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete supplier
// @route   DELETE /api/v1/suppliers/:id
// @access  Private/Admin
const deleteSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByPk(req.params.id);
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

        await supplier.destroy();
        res.json({ message: 'Supplier removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSuppliers,
    getSupplier,
    createSupplier,
    updateSupplier,
    deleteSupplier
};
