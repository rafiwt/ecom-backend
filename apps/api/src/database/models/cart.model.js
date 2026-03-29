'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Cart extends Model {
        static associate(models) {
            Cart.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
            Cart.hasMany(models.CartItem, { foreignKey: 'cart_id', as: 'items' });
        }
    }
    Cart.init({
        session_id: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'For guest users'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('active', 'converted', 'abandoned'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Cart',
        tableName: 'carts',
        underscored: true,
        timestamps: true,
    });
    return Cart;
};
