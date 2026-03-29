const express = require('express');
const router = express.Router();
const {
    submitMessage,
    getMessages,
    updateMessageStatus,
    deleteMessage
} = require('./contact.controller');
const { protect } = require('../../middleware/auth.middleware');

router.post('/', submitMessage);

router.get('/', protect, getMessages);
router.put('/:id', protect, updateMessageStatus);
router.delete('/:id', protect, deleteMessage);

module.exports = router;
