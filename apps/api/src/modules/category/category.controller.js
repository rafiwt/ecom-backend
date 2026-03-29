const { Category } = require('../../database/models');
const { uploadAndProcessImage } = require('../../services/image.service');

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.findAll({
            where: { status: 'active' },
            order: [['name', 'ASC']]
        });
        res.json(categories);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single category by id or slug
// @route   GET /api/v1/categories/:identifier
// @access  Public
const getCategory = async (req, res, next) => {
    try {
        const { identifier } = req.params;
        let whereClause = {};

        // Check if identifier is a number (ID) or string (slug)
        if (!isNaN(identifier)) {
            whereClause.id = identifier;
        } else {
            whereClause.slug = identifier;
        }

        const category = await Category.findOne({ where: whereClause });

        if (category) {
            res.json(category);
        } else {
            res.status(404).json({ message: 'Category not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a category
// @route   POST /api/v1/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
    try {
        const { name, slug, status } = req.body;

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'categories');
        }

        const category = await Category.create({
            name,
            slug,
            status: status || 'active',
            image: imageUrl
        });

        res.status(201).json(category);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a category
// @route   PUT /api/v1/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, slug, status } = req.body;

        const category = await Category.findByPk(id);

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        let imageUrl = category.image;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'categories');
            // Note: A robust system should delete the old image file here
        }

        category.name = name || category.name;
        category.slug = slug || category.slug;
        category.status = status || category.status;
        category.image = imageUrl;

        await category.save();

        res.json(category);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a category
// @route   DELETE /api/v1/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const category = await Category.findByPk(id);

        if (category) {
            // Deleting a category should ideally be a soft delete or check if it has products
            await category.destroy();
            res.json({ message: 'Category removed' });
        } else {
            res.status(404).json({ message: 'Category not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
};
