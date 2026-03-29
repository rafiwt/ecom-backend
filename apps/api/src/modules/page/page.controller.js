const { Page } = require('../../database/models');

// @desc    Get all pages
// @route   GET /api/v1/pages
// @access  Public
const getPages = async (req, res, next) => {
    try {
        const pages = await Page.findAll({
            where: { status: 'active' }
        });
        res.json(pages);
    } catch (error) {
        next(error);
    }
};

// @desc    Get page by slug
// @route   GET /api/v1/pages/:slug
// @access  Public
const getPageBySlug = async (req, res, next) => {
    try {
        const page = await Page.findOne({
            where: { slug: req.params.slug, status: 'active' }
        });

        if (page) {
            res.json(page);
        } else {
            res.status(404).json({ message: 'Page not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a page
// @route   POST /api/v1/pages
// @access  Private/Admin
const createPage = async (req, res, next) => {
    try {
        const { title, slug, content, status } = req.body;

        const page = await Page.create({
            title,
            slug,
            content,
            status: status || 'active'
        });

        res.status(201).json(page);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a page
// @route   PUT /api/v1/pages/:id
// @access  Private/Admin
const updatePage = async (req, res, next) => {
    try {
        const { title, slug, content, status } = req.body;
        const page = await Page.findByPk(req.params.id);

        if (!page) {
            return res.status(404).json({ message: 'Page not found' });
        }

        page.title = title || page.title;
        page.slug = slug || page.slug;
        page.content = content || page.content;
        page.status = status || page.status;

        await page.save();
        res.json(page);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a page
// @route   DELETE /api/v1/pages/:id
// @access  Private/Admin
const deletePage = async (req, res, next) => {
    try {
        const page = await Page.findByPk(req.params.id);

        if (page) {
            await page.destroy();
            res.json({ message: 'Page deleted' });
        } else {
            res.status(404).json({ message: 'Page not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPages,
    getPageBySlug,
    createPage,
    updatePage,
    deletePage
};
