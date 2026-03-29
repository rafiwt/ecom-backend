const { Setting } = require('../../database/models');

// @desc    Get all settings
// @route   GET /api/v1/settings
// @access  Public (Only public groups should be exposed in real app, here we return all)
const getSettings = async (req, res, next) => {
    try {
        const settings = await Setting.findAll();

        // Transform to key-value object for easier consumption
        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json(settingsObj);
    } catch (error) {
        next(error);
    }
};

// @desc    Update or create settings
// @route   POST /api/v1/settings
// @access  Private/Admin
const updateSettings = async (req, res, next) => {
    try {
        const settingsData = req.body; // { key1: value1, key2: value2 }

        const updatePromises = Object.keys(settingsData).map(async (key) => {
            const [setting, created] = await Setting.findOrCreate({
                where: { key },
                defaults: { value: settingsData[key] }
            });

            if (!created) {
                setting.value = settingsData[key];
                await setting.save();
            }
            return setting;
        });

        await Promise.all(updatePromises);

        res.json({ message: 'Settings updated successfully' });
    } catch (error) {
        next(error);
    }
};

// @desc    Get settings by group
// @route   GET /api/v1/settings/group/:group
// @access  Public/Private
const getSettingsByGroup = async (req, res, next) => {
    try {
        const settings = await Setting.findAll({
            where: { group: req.params.group }
        });

        const settingsObj = {};
        settings.forEach(s => {
            settingsObj[s.key] = s.value;
        });

        res.json(settingsObj);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSettings,
    updateSettings,
    getSettingsByGroup
};
