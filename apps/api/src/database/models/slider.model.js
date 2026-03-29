'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Slider extends Model {
        static associate(models) {
            // no associations
        }
    }
    Slider.init({
        title: {
            type: DataTypes.STRING,
            allowNull: true
        },
        subtitle: {
            type: DataTypes.STRING,
            allowNull: true
        },
        image: {
            type: DataTypes.STRING,
            allowNull: false
        },
        link: {
            type: DataTypes.STRING,
            allowNull: true
        },
        order: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Slider',
        tableName: 'sliders',
        underscored: true,
        timestamps: true,
    });
    return Slider;
};
