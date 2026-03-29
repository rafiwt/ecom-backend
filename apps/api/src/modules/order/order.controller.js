const { Order, OrderItem, Cart, CartItem, ProductVariant, sequelize } = require('../../database/models');
const { v4: uuidv4 } = require('uuid');

// Helper to get cart (same logic as cart controller, ideally shared in a service)
const getCartForCheckout = async (req) => {
    const userId = req.user ? req.user.id : null;
    const sessionId = req.headers['x-session-id'] || req.cookies['session_id'];

    let whereClause = {};
    if (userId) {
        whereClause = { user_id: userId, status: 'active' };
    } else if (sessionId) {
        whereClause = { session_id: sessionId, status: 'active' };
    } else {
        throw new Error("Missing session or user authentication");
    }

    const cart = await Cart.findOne({
        where: whereClause,
        include: [{
            model: CartItem,
            as: 'items',
            include: [{ model: ProductVariant, as: 'variant' }]
        }]
    });

    return cart;
};

// @desc    Create an order (Checkout)
// @route   POST /api/v1/orders
// @access  Public/Private
const createOrder = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { shipping_address, discount_amount } = req.body; // discount_amount passed after coupon validation
        const cart = await getCartForCheckout(req);

        if (!cart || !cart.items || cart.items.length === 0) {
            await t.rollback();
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Calculate totals based on current DB prices (prevent tampering)
        let totalAmount = 0;
        const orderItemsData = [];

        for (const item of cart.items) {
            if (!item.variant) {
                await t.rollback();
                return res.status(400).json({ message: `Product variant not found for cart item ${item.id}` });
            }

            // Check stock
            if (item.variant.stock < item.quantity) {
                await t.rollback();
                return res.status(400).json({ message: `Insufficient stock for SKU: ${item.variant.sku}` });
            }

            const itemTotal = parseFloat(item.variant.price || 0) * item.quantity;
            totalAmount += itemTotal;

            orderItemsData.push({
                product_variant_id: item.variant.id,
                quantity: item.quantity,
                unit_price: item.variant.price,
                total: itemTotal
            });

            // Decrement stock
            item.variant.stock -= item.quantity;
            await item.variant.save({ transaction: t });
        }

        const appliedDiscount = parseFloat(discount_amount || 0);
        let grandTotal = totalAmount - appliedDiscount;
        if (grandTotal < 0) grandTotal = 0;

        // Create Order
        const order = await Order.create({
            order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            user_id: req.user ? req.user.id : null,
            total_amount: totalAmount,
            discount_amount: appliedDiscount,
            grand_total: grandTotal,
            shipping_address: typeof shipping_address === 'string' ? shipping_address : JSON.stringify(shipping_address),
        }, { transaction: t });

        // Link Items to Order
        const orderItemsWithOrderId = orderItemsData.map(item => ({
            ...item,
            order_id: order.id
        }));

        await OrderItem.bulkCreate(orderItemsWithOrderId, { transaction: t });

        // Empty Cart
        await CartItem.destroy({ where: { cart_id: cart.id }, transaction: t });

        // Optional: Mark cart as converted
        // cart.status = 'converted';
        // await cart.save({ transaction: t });

        await t.commit();
        res.status(201).json(order);
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// @desc    Get logged in user orders
// @route   GET /api/v1/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.findAll({
            where: { user_id: req.user.id },
            include: [{ model: OrderItem, as: 'items' }],
            order: [['created_at', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/v1/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
    try {
        const orders = await Order.findAll({
            include: [{ model: OrderItem, as: 'items' }],
            order: [['created_at', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/v1/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
    try {
        const { order_status, payment_status } = req.body;
        const order = await Order.findByPk(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order_status) order.order_status = order_status;
        if (payment_status) order.payment_status = payment_status;

        await order.save();
        res.json(order);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrders,
    updateOrderStatus
};
