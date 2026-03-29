'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class OrderItem extends Model {
        static associate(models) {
            OrderItem.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
            OrderItem.belongsTo(models.ProductVariant, { foreignKey: 'product_variant_id', as: 'variant' });
        }
    }
    OrderItem.init({
        order_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        product_variant_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        unit_price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'OrderItem',
        tableName: 'order_items',
        underscored: true,
        timestamps: true,
    });
    return OrderItem;
};
