const express = require('express');
const router = express.Router();
const {
    getPages,
    getPageBySlug,
    createPage,
    updatePage,
    deletePage
} = require('./page.controller');
const { protect } = require('../../middleware/auth.middleware');

router.get('/', getPages);
router.get('/:slug', getPageBySlug);

router.post('/', protect, createPage);
router.put('/:id', protect, updatePage);
router.delete('/:id', protect, deletePage);

module.exports = router;
