const { Slider } = require('../../database/models');
const { uploadAndProcessImage } = require('../../services/image.service');

// @desc    Get all active sliders
// @route   GET /api/v1/sliders
// @access  Public
const getSliders = async (req, res, next) => {
    try {
        const sliders = await Slider.findAll({
            where: { status: 'active' },
            order: [['order', 'ASC']]
        });
        res.json(sliders);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a slider
// @route   POST /api/v1/sliders
// @access  Private/Admin
const createSlider = async (req, res, next) => {
    try {
        const { title, subtitle, link, order, status } = req.body;

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'sliders', 1920); // Large image for sliders
        } else {
            return res.status(400).json({
                message: 'Slider image is required',
                body: req.body,
                file: !!req.file
            });
        }

        const slider = await Slider.create({
            title,
            subtitle,
            link,
            order: order || 0,
            status: status || 'active',
            image: imageUrl
        });

        res.status(201).json(slider);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a slider
// @route   PUT /api/v1/sliders/:id
// @access  Private/Admin
const updateSlider = async (req, res, next) => {
    try {
        const { title, subtitle, link, order, status } = req.body;
        const slider = await Slider.findByPk(req.params.id);

        if (!slider) {
            return res.status(404).json({ message: 'Slider not found' });
        }

        if (req.file) {
            slider.image = await uploadAndProcessImage(req.file.buffer, 'sliders', 1920);
        }

        slider.title = title || slider.title;
        slider.subtitle = subtitle || slider.subtitle;
        slider.link = link || slider.link;
        slider.order = order !== undefined ? order : slider.order;
        slider.status = status || slider.status;

        await slider.save();
        res.json(slider);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a slider
// @route   DELETE /api/v1/sliders/:id
// @access  Private/Admin
const deleteSlider = async (req, res, next) => {
    try {
        const slider = await Slider.findByPk(req.params.id);

        if (slider) {
            await slider.destroy();
            res.json({ message: 'Slider deleted' });
        } else {
            res.status(404).json({ message: 'Slider not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSliders,
    createSlider,
    updateSlider,
    deleteSlider
};
