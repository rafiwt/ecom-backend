'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Setting extends Model {
        static associate(models) {
            // no associations
        }
    }
    Setting.init({
        key: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        value: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        group: {
            type: DataTypes.STRING,
            defaultValue: 'general'
        }
    }, {
        sequelize,
        modelName: 'Setting',
        tableName: 'settings',
        underscored: true,
        timestamps: true,
    });
    return Setting;
};
