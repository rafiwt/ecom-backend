const { Cart, CartItem, ProductVariant, Product, AttributeOption } = require('../../database/models');

// Helper to get or create cart based on session or user
const getOrCreateCart = async (req) => {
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

    let [cart, created] = await Cart.findOrCreate({
        where: whereClause,
        defaults: {
            user_id: userId,
            session_id: sessionId
        }
    });

    return cart;
};

// @desc    Get current cart
// @route   GET /api/v1/cart
// @access  Public/Private
const getCart = async (req, res, next) => {
    try {
        const cart = await getOrCreateCart(req);

        const cartData = await Cart.findByPk(cart.id, {
            include: [
                {
                    model: CartItem,
                    as: 'items',
                    include: [
                        {
                            model: ProductVariant,
                            as: 'variant',
                            include: [
                                { model: Product, as: 'product', attributes: ['title', 'slug', 'main_image'] },
                                { model: AttributeOption, as: 'options', attributes: ['id', 'value'] }
                            ]
                        }
                    ]
                }
            ]
        });

        res.json(cartData);
    } catch (error) {
        next(error);
    }
};

// @desc    Add item to cart
// @route   POST /api/v1/cart/items
// @access  Public/Private
const addToCart = async (req, res, next) => {
    try {
        const { product_variant_id, quantity } = req.body;
        const cart = await getOrCreateCart(req);

        // Check if variant exists
        const variant = await ProductVariant.findByPk(product_variant_id);
        if (!variant) return res.status(404).json({ message: 'Product variant not found' });

        // Check if item already in cart
        let cartItem = await CartItem.findOne({
            where: { cart_id: cart.id, product_variant_id }
        });

        if (cartItem) {
            // Update quantity
            cartItem.quantity += parseInt(quantity, 10);
            await cartItem.save();
        } else {
            // Create new cart item
            cartItem = await CartItem.create({
                cart_id: cart.id,
                product_variant_id,
                quantity: parseInt(quantity, 10)
            });
        }

        res.status(201).json(cartItem);
    } catch (error) {
        next(error);
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/v1/cart/items/:itemId
// @access  Public/Private
const removeFromCart = async (req, res, next) => {
    try {
        const { itemId } = req.params;
        const cart = await getOrCreateCart(req);

        const cartItem = await CartItem.findOne({
            where: { id: itemId, cart_id: cart.id }
        });

        if (cartItem) {
            await cartItem.destroy();
            res.json({ message: 'Item removed from cart' });
        } else {
            res.status(404).json({ message: 'Cart item not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCart,
    addToCart,
    removeFromCart
};
