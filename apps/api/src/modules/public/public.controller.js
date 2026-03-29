const { Product, Category, Slider, ProductVariant, AttributeOption, Attribute } = require('../../database/models');
const { Op } = require('sequelize');

/**
 * @desc    Get data for the public homepage (Sliders, Categories, Featured Products)
 * @route   GET /api/v1/pub/home
 */
const getHomeData = async (req, res, next) => {
    try {
        const [sliders, categories, featuredProducts] = await Promise.all([
            Slider.findAll({ where: { status: 'active' }, limit: 5 }),
            Category.findAll({ limit: 8 }),
            Product.findAll({
                where: { status: 'active' },
                limit: 8,
                include: [
                    { model: Category, as: 'category' },
                    {
                        model: ProductVariant,
                        as: 'variants',
                        include: [{
                            model: AttributeOption,
                            as: 'options',
                            include: [{ model: Attribute, as: 'attribute' }]
                        }]
                    }
                ]
            })
        ]);

        res.json({
            sliders,
            categories,
            featuredProducts
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get all active categories
 * @route   GET /api/v1/pub/categories
 */
const getPublicCategories = async (req, res, next) => {
    try {
        const categories = await Category.findAll();
        res.json(categories);
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get products for the website (active only, with filtering)
 * @route   GET /api/v1/pub/products
 */
const getPublicProducts = async (req, res, next) => {
    try {
        const { category_id, brand_id, search } = req.query;
        const where = { status: 'active' };

        if (category_id) where.category_id = category_id;
        if (brand_id) where.brand_id = brand_id;
        if (search) {
            where.title = { [Op.like]: `%${search}%` };
        }

        const products = await Product.findAll({
            where,
            include: [
                { model: Category, as: 'category' },
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{
                        model: AttributeOption,
                        as: 'options',
                        include: [{ model: Attribute, as: 'attribute' }]
                    }]
                }
            ]
        });

        res.json(products);
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single product details for website
 * @route   GET /api/v1/pub/products/:slug
 */
const getPublicProductDetails = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            where: { slug: req.params.slug, status: 'active' },
            include: [
                { model: Category, as: 'category' },
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{
                        model: AttributeOption,
                        as: 'options',
                        include: [{ model: Attribute, as: 'attribute' }]
                    }]
                }
            ]
        });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getHomeData,
    getPublicCategories,
    getPublicProducts,
    getPublicProductDetails
};
