'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Coupon extends Model {
        static associate(models) {
            // define association here
        }
    }
    Coupon.init({
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        type: {
            type: DataTypes.ENUM('fixed', 'percent'),
            defaultValue: 'fixed'
        },
        value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        min_spend: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0
        },
        start_date: {
            type: DataTypes.DATE,
            allowNull: false
        },
        end_date: {
            type: DataTypes.DATE,
            allowNull: false
        },
        use_limit: {
            type: DataTypes.INTEGER,
            defaultValue: null // null means unlimited
        },
        used_count: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        }
    }, {
        sequelize,
        modelName: 'Coupon',
        tableName: 'coupons',
        underscored: true,
        timestamps: true,
    });
    return Coupon;
};
