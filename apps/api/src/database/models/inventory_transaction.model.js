'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class InventoryTransaction extends Model {
        static associate(models) {
            InventoryTransaction.belongsTo(models.ProductVariant, {
                foreignKey: 'product_variant_id',
                as: 'variant'
            });
        }
    }
    InventoryTransaction.init({
        product_variant_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type: {
            type: DataTypes.ENUM('in', 'out', 'adjustment'),
            allowNull: false
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        reference: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'Internal reference like Order ID or Purchase Order ID'
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        sequelize,
        modelName: 'InventoryTransaction',
        tableName: 'inventory_transactions',
        underscored: true,
        timestamps: true,
    });
    return InventoryTransaction;
};
