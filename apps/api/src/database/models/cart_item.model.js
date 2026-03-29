'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class CartItem extends Model {
        static associate(models) {
            CartItem.belongsTo(models.Cart, { foreignKey: 'cart_id', as: 'cart' });
            CartItem.belongsTo(models.ProductVariant, { foreignKey: 'product_variant_id', as: 'variant' });
        }
    }
    CartItem.init({
        cart_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        product_variant_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        }
    }, {
        sequelize,
        modelName: 'CartItem',
        tableName: 'cart_items',
        underscored: true,
        timestamps: true,
    });
    return CartItem;
};
