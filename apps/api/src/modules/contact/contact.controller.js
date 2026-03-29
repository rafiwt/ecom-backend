const { ContactMessage } = require('../../database/models');

// @desc    Submit a contact message
// @route   POST /api/v1/contact
// @access  Public
const submitMessage = async (req, res, next) => {
    try {
        const { name, email, subject, message } = req.body;

        const contactMessage = await ContactMessage.create({
            name,
            email,
            subject,
            message
        });

        res.status(201).json({ message: 'Message submitted successfully', data: contactMessage });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all contact messages
// @route   GET /api/v1/contact
// @access  Private/Admin
const getMessages = async (req, res, next) => {
    try {
        const messages = await ContactMessage.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json(messages);
    } catch (error) {
        next(error);
    }
};

// @desc    Update message status (e.g., mark as read)
// @route   PUT /api/v1/contact/:id
// @access  Private/Admin
const updateMessageStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const message = await ContactMessage.findByPk(req.params.id);

        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        message.status = status || message.status;
        await message.save();

        res.json(message);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a message
// @route   DELETE /api/v1/contact/:id
// @access  Private/Admin
const deleteMessage = async (req, res, next) => {
    try {
        const message = await ContactMessage.findByPk(req.params.id);

        if (message) {
            await message.destroy();
            res.json({ message: 'Message deleted' });
        } else {
            res.status(404).json({ message: 'Message not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    submitMessage,
    getMessages,
    updateMessageStatus,
    deleteMessage
};
