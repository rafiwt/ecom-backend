'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Supplier extends Model {
        static associate(models) {
            // One supplier can provide many products (optional association for future use)
            // Supplier.hasMany(models.Product, { foreignKey: 'supplier_id', as: 'products' });
        }
    }
    Supplier.init({
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        contact_person: {
            type: DataTypes.STRING,
            allowNull: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: { isEmail: true }
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: true
        },
        address: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Supplier',
        tableName: 'suppliers',
        underscored: true,
        timestamps: true,
    });
    return Supplier;
};
