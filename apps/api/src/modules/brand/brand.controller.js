const { Brand } = require('../../database/models');
const { uploadAndProcessImage } = require('../../services/image.service');

// @desc    Get all brands
// @route   GET /api/v1/brands
// @access  Public
const getBrands = async (req, res, next) => {
    try {
        const brands = await Brand.findAll({
            where: { status: 'active' },
            order: [['name', 'ASC']]
        });
        res.json(brands);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single brand
// @route   GET /api/v1/brands/:identifier
// @access  Public
const getBrand = async (req, res, next) => {
    try {
        const { identifier } = req.params;
        let whereClause = {};

        if (!isNaN(identifier)) {
            whereClause.id = identifier;
        } else {
            whereClause.slug = identifier;
        }

        const brand = await Brand.findOne({ where: whereClause });

        if (brand) {
            res.json(brand);
        } else {
            res.status(404).json({ message: 'Brand not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a brand
// @route   POST /api/v1/brands
// @access  Private/Admin
const createBrand = async (req, res, next) => {
    try {
        const { name, slug, status } = req.body;

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'brands');
        }

        const brand = await Brand.create({
            name,
            slug,
            status: status || 'active',
            image: imageUrl
        });

        res.status(201).json(brand);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a brand
// @route   PUT /api/v1/brands/:id
// @access  Private/Admin
const updateBrand = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, slug, status } = req.body;

        const brand = await Brand.findByPk(id);

        if (!brand) {
            return res.status(404).json({ message: 'Brand not found' });
        }

        let imageUrl = brand.image;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'brands');
        }

        brand.name = name || brand.name;
        brand.slug = slug || brand.slug;
        brand.status = status || brand.status;
        brand.image = imageUrl;

        await brand.save();

        res.json(brand);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a brand
// @route   DELETE /api/v1/brands/:id
// @access  Private/Admin
const deleteBrand = async (req, res, next) => {
    try {
        const { id } = req.params;
        const brand = await Brand.findByPk(id);

        if (brand) {
            await brand.destroy();
            res.json({ message: 'Brand removed' });
        } else {
            res.status(404).json({ message: 'Brand not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getBrands,
    getBrand,
    createBrand,
    updateBrand,
    deleteBrand
};
