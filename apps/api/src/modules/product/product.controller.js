const { Product, Category, Brand, ProductVariant, ProductVariantOption, AttributeOption, Attribute, sequelize } = require('../../database/models');
const { uploadAndProcessImage } = require('../../services/image.service');

// @desc    Get all products
// @route   GET /api/v1/products
// @access  Public
const getProducts = async (req, res, next) => {
    try {
        const products = await Product.findAll({
            where: { status: 'active' },
            include: [
                { model: Category, as: 'category', attributes: ['name', 'slug'] },
                { model: Brand, as: 'brand', attributes: ['name', 'slug'] },
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{
                        model: AttributeOption,
                        as: 'options',
                        attributes: ['id', 'value'],
                        include: [{ model: Attribute, as: 'attribute', attributes: ['name'] }]
                    }]
                }
            ]
        });
        res.json(products);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single product details
// @route   GET /api/v1/products/:slug
// @access  Public
const getProductBySlug = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            where: { slug: req.params.slug },
            include: [
                { model: Category, as: 'category' },
                { model: Brand, as: 'brand' },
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

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product with variants
// @route   POST /api/v1/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        let { title, slug, description, short_description, base_price, sku, status, category_id, brand_id, variants } = req.body;

        // Auto-generate slug if missing
        if (!slug || slug.trim() === '') {
            slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            // Append a short random string if needed to ensure uniqueness in a real app, 
            // but for now let's just use the title-based slug.
        }

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'products', 800);
        }

        const product = await Product.create({
            title,
            slug,
            description,
            short_description,
            base_price: parseFloat(base_price) || 0,
            sku: sku || null,
            status: status || 'active',
            category_id: parseInt(category_id) || null,
            brand_id: brand_id ? parseInt(brand_id) : null,
            main_image: imageUrl
        }, { transaction: t });

        // Handle variants if provided
        if (variants) {
            const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;

            for (const v of parsedVariants) {
                const variant = await ProductVariant.create({
                    product_id: product.id,
                    sku: v.sku || null,
                    price: v.price && v.price !== '' ? parseFloat(v.price) : null,
                    stock: parseInt(v.stock) || 0
                }, { transaction: t });

                if (v.options && Array.isArray(v.options)) {
                    const optionLinks = v.options.filter(optId => optId).map(optId => ({
                        product_variant_id: variant.id,
                        attribute_option_id: parseInt(optId)
                    }));
                    if (optionLinks.length > 0) {
                        await ProductVariantOption.bulkCreate(optionLinks, { transaction: t });
                    }
                }
            }
        }

        await t.commit();

        const fullProduct = await Product.findByPk(product.id, {
            include: [
                { model: Category, as: 'category' },
                { model: Brand, as: 'brand' },
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{ model: AttributeOption, as: 'options' }]
                }
            ]
        });

        res.status(201).json(fullProduct);
    } catch (error) {
        if (t) await t.rollback();
        next(error);
    }
};

// @desc    Update a product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        let { title, slug, description, short_description, base_price, sku, status, category_id, brand_id, variants } = req.body;

        const product = await Product.findByPk(id);
        if (!product) {
            await t.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        // Handle image if update provided
        let main_image = product.main_image;
        if (req.file) {
            main_image = await uploadAndProcessImage(req.file);
        }

        // Update basic fields
        await product.update({
            title: title || product.title,
            slug: slug || product.slug,
            description: description !== undefined ? description : product.description,
            short_description: short_description !== undefined ? short_description : product.short_description,
            base_price: (base_price !== undefined && base_price !== '') ? parseFloat(base_price) : product.base_price,
            sku: sku || product.sku,
            status: status || product.status,
            category_id: (category_id && category_id !== '') ? parseInt(category_id) : product.category_id,
            brand_id: (brand_id && brand_id !== '') ? parseInt(brand_id) : product.brand_id,
            main_image
        }, { transaction: t });

        // Handle variants if provided
        if (variants) {
            if (typeof variants === 'string') variants = JSON.parse(variants);

            // Delete existing variants and their mapping
            const existingVariants = await ProductVariant.findAll({ where: { product_id: id } });
            const variantIds = existingVariants.map(v => v.id);

            await ProductVariantOption.destroy({ where: { product_variant_id: variantIds }, transaction: t });
            await ProductVariant.destroy({ where: { product_id: id }, transaction: t });

            // Create new variants
            if (Array.isArray(variants)) {
                for (const v of variants) {
                    const variant = await ProductVariant.create({
                        product_id: product.id,
                        sku: v.sku || null,
                        price: v.price && v.price !== '' ? parseFloat(v.price) : null,
                        stock: v.stock || 0
                    }, { transaction: t });

                    if (v.options && Array.isArray(v.options)) {
                        const optionLinks = v.options.map(optId => ({
                            product_variant_id: variant.id,
                            attribute_option_id: typeof optId === 'object' ? optId.id : optId
                        }));
                        await ProductVariantOption.bulkCreate(optionLinks, { transaction: t });
                    }
                }
            }
        }

        await t.commit();

        const finalProduct = await Product.findByPk(id, {
            include: [
                { model: Category, as: 'category' },
                { model: Brand, as: 'brand' },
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

        res.json(finalProduct);
    } catch (error) {
        console.error('Update Product Error:', error);
        if (t) await t.rollback();
        next(error);
    }
};

// @desc    Delete a product
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);

        if (!product) {
            await t.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        // Cleanup: Variants and Options
        const variants = await ProductVariant.findAll({ where: { product_id: id } });
        const variantIds = variants.map(v => v.id);

        await ProductVariantOption.destroy({ where: { product_variant_id: variantIds }, transaction: t });
        await ProductVariant.destroy({ where: { product_id: id }, transaction: t });
        await product.destroy({ transaction: t });

        await t.commit();
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        if (t) await t.rollback();
        next(error);
    }
};

// @desc    Add a variant to a product
// @route   POST /api/v1/products/:id/variants
// @access  Private/Admin
const addProductVariant = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { sku, price, stock, attribute_option_ids } = req.body;

        const product = await Product.findByPk(id);
        if (!product) {
            await t.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        const variant = await ProductVariant.create({
            product_id: product.id,
            sku,
            price: price || null,
            stock
        }, { transaction: t });

        if (attribute_option_ids && Array.isArray(attribute_option_ids)) {
            const optionLinks = attribute_option_ids.map(optId => ({
                product_variant_id: variant.id,
                attribute_option_id: optId
            }));
            await ProductVariantOption.bulkCreate(optionLinks, { transaction: t });
        }

        await t.commit();
        res.status(201).json(variant);
    } catch (error) {
        if (t) await t.rollback();
        next(error);
    }
};

module.exports = {
    getProducts,
    getProductBySlug,
    createProduct,
    updateProduct,
    deleteProduct,
    addProductVariant
};
