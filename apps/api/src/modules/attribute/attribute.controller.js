const { Attribute, AttributeOption } = require('../../database/models');

// @desc    Get all attributes with options
// @route   GET /api/v1/attributes
// @access  Public
const getAttributes = async (req, res, next) => {
    try {
        const attributes = await Attribute.findAll({
            include: [
                { model: AttributeOption, as: 'options' }
            ],
            order: [['name', 'ASC']]
        });
        res.json(attributes);
    } catch (error) {
        next(error);
    }
};

// @desc    Create an attribute
// @route   POST /api/v1/attributes
// @access  Private/Admin
const createAttribute = async (req, res, next) => {
    try {
        const { name, options } = req.body; // options is an array of strings e.g., ['Red', 'Blue']

        const attribute = await Attribute.create({ name });

        if (options && Array.isArray(options) && options.length > 0) {
            const optionRecords = options.map(opt => ({
                attribute_id: attribute.id,
                value: opt
            }));
            await AttributeOption.bulkCreate(optionRecords);
        }

        const createdAttribute = await Attribute.findByPk(attribute.id, {
            include: [{ model: AttributeOption, as: 'options' }]
        });

        res.status(201).json(createdAttribute);
    } catch (error) {
        next(error);
    }
};

// @desc    Add option to an existing attribute
// @route   POST /api/v1/attributes/:id/options
// @access  Private/Admin
const addAttributeOption = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { value } = req.body;

        const attribute = await Attribute.findByPk(id);
        if (!attribute) {
            return res.status(404).json({ message: 'Attribute not found' });
        }

        const option = await AttributeOption.create({
            attribute_id: attribute.id,
            value
        });

        res.status(201).json(option);
    } catch (error) {
        next(error);
    }
};

// @desc    Update an attribute
// @route   PUT /api/v1/attributes/:id
// @access  Private/Admin
const updateAttribute = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const attribute = await Attribute.findByPk(id);

        if (!attribute) {
            return res.status(404).json({ message: 'Attribute not found' });
        }

        attribute.name = name || attribute.name;
        await attribute.save();

        res.json(attribute);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete an attribute (and its options via cascade, optimally)
// @route   DELETE /api/v1/attributes/:id
// @access  Private/Admin
const deleteAttribute = async (req, res, next) => {
    try {
        const { id } = req.params;
        const attribute = await Attribute.findByPk(id);

        if (attribute) {
            // First, manually destroy options if cascade is not configured at db level
            await AttributeOption.destroy({ where: { attribute_id: id } });
            await attribute.destroy();
            res.json({ message: 'Attribute removed' });
        } else {
            res.status(404).json({ message: 'Attribute not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a specific attribute option
// @route   DELETE /api/v1/attributes/:id/options/:optionId
// @access  Private/Admin
const deleteAttributeOption = async (req, res, next) => {
    try {
        const { id, optionId } = req.params;
        const option = await AttributeOption.findOne({
            where: { id: optionId, attribute_id: id }
        });

        if (!option) {
            return res.status(404).json({ message: 'Attribute option not found' });
        }

        await option.destroy();
        res.json({ message: 'Option removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAttributes,
    createAttribute,
    addAttributeOption,
    updateAttribute,
    deleteAttribute,
    deleteAttributeOption
};
