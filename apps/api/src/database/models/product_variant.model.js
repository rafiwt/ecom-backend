'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class ProductVariant extends Model {
        static associate(models) {
            ProductVariant.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
            ProductVariant.belongsToMany(models.AttributeOption, {
                through: models.ProductVariantOption,
                foreignKey: 'product_variant_id',
                otherKey: 'attribute_option_id',
                as: 'options'
            });
        }
    }
    ProductVariant.init({
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        sku: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true
        },
        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true // null if inherited from base_price
        },
        stock: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        }
    }, {
        sequelize,
        modelName: 'ProductVariant',
        tableName: 'product_variants',
        underscored: true,
        timestamps: true,
    });
    return ProductVariant;
};
