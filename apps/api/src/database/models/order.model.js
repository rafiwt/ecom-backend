'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Order extends Model {
        static associate(models) {
            Order.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
            Order.hasMany(models.OrderItem, { foreignKey: 'order_id', as: 'items' });
        }
    }
    Order.init({
        order_number: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true // Can be guest checkout depending on rules
        },
        total_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        discount_amount: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0
        },
        grand_total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        payment_status: {
            type: DataTypes.ENUM('pending', 'paid', 'failed'),
            defaultValue: 'pending'
        },
        order_status: {
            type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
            defaultValue: 'pending'
        },
        shipping_address: {
            type: DataTypes.TEXT,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'Order',
        tableName: 'orders',
        underscored: true,
        timestamps: true,
    });
    return Order;
};
