'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Page extends Model {
        static associate(models) {
            // no associations
        }
    }
    Page.init({
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Page',
        tableName: 'pages',
        underscored: true,
        timestamps: true,
    });
    return Page;
};
