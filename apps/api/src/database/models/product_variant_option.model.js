'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class ProductVariantOption extends Model {
        static associate(models) {
            // Pivot table, no extra associations needed here mostly
        }
    }
    ProductVariantOption.init({
        product_variant_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        attribute_option_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'ProductVariantOption',
        tableName: 'product_variant_options',
        underscored: true,
        timestamps: false, // Usually pivot tables don't strictly need timestamps, but depends on DB rules
    });
    return ProductVariantOption;
};
