const { InventoryTransaction, ProductVariant, sequelize } = require('../../database/models');

// @desc    Get inventory transactions for a variant
// @route   GET /api/v1/inventory/:variantId
// @access  Private/Admin
const getVariantTransactions = async (req, res, next) => {
    try {
        const transactions = await InventoryTransaction.findAll({
            where: { product_variant_id: req.params.variantId },
            order: [['created_at', 'DESC']]
        });
        res.json(transactions);
    } catch (error) {
        next(error);
    }
};

// @desc    Adjust inventory (In/Out/Adjustment)
// @route   POST /api/v1/inventory/adjust
// @access  Private/Admin
const adjustInventory = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { product_variant_id, type, quantity, reference, notes } = req.body;

        const variant = await ProductVariant.findByPk(product_variant_id);
        if (!variant) {
            await t.rollback();
            return res.status(404).json({ message: 'Product variant not found' });
        }

        // Update variant stock
        const change = parseInt(quantity, 10);
        if (type === 'in') {
            variant.stock += change;
        } else if (type === 'out') {
            variant.stock -= change;
        } else if (type === 'adjustment') {
            variant.stock = change; // In adjustment, quantity is the new absolute stock
        }

        await variant.save({ transaction: t });

        // Record transaction
        const transaction = await InventoryTransaction.create({
            product_variant_id,
            type,
            quantity: change,
            reference,
            notes
        }, { transaction: t });

        await t.commit();
        res.status(201).json({ message: 'Inventory adjusted', variant, transaction });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

module.exports = {
    getVariantTransactions,
    adjustInventory
};
