'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Product extends Model {
        static associate(models) {
            Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
            Product.belongsTo(models.Brand, { foreignKey: 'brand_id', as: 'brand' });
            Product.hasMany(models.ProductVariant, { foreignKey: 'product_id', as: 'variants' });
        }
    }
    Product.init({
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        short_description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        brand_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        base_price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        sku: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        },
        main_image: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        sequelize,
        modelName: 'Product',
        tableName: 'products',
        underscored: true,
        timestamps: true,
    });
    return Product;
};
