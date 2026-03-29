const { Order, OrderItem, ProductVariant, Product, sequelize } = require('../../database/models');
const { Op } = require('sequelize');

// @desc    Get revenue report (Daily/Weekly/Monthly)
// @route   GET /api/v1/reports/revenue
// @access  Private/Admin
const getRevenueReport = async (req, res, next) => {
    try {
        const { period } = req.query; // e.g., 'daily', 'weekly', 'monthly'

        let groupBy = '';
        if (period === 'daily') {
            groupBy = 'DATE(created_at)';
        } else if (period === 'weekly') {
            groupBy = 'YEARWEEK(created_at)';
        } else {
            groupBy = 'MONTH(created_at)';
        }

        const report = await Order.findAll({
            attributes: [
                [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
                [sequelize.fn('SUM', sequelize.col('grand_total')), 'total_revenue'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'order_count']
            ],
            where: { order_status: { [Op.ne]: 'cancelled' } },
            group: [sequelize.literal(groupBy)],
            order: [[sequelize.literal('date'), 'DESC']]
        });

        res.json(report);
    } catch (error) {
        next(error);
    }
};

// @desc    Get top selling products
// @route   GET /api/v1/reports/top-products
// @access  Private/Admin
const getTopProducts = async (req, res, next) => {
    try {
        const topProducts = await OrderItem.findAll({
            attributes: [
                'product_variant_id',
                [sequelize.fn('SUM', sequelize.col('quantity')), 'total_sold'],
                [sequelize.fn('SUM', sequelize.col('total')), 'total_revenue']
            ],
            include: [
                {
                    model: ProductVariant,
                    as: 'variant',
                    include: [{ model: Product, as: 'product', attributes: ['title'] }]
                }
            ],
            group: ['product_variant_id'],
            order: [[sequelize.literal('total_sold'), 'DESC']],
            limit: 10
        });

        res.json(topProducts);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getRevenueReport,
    getTopProducts
};
