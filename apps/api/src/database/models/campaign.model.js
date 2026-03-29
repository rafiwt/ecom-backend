'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Campaign extends Model {
        static associate(models) {
            Campaign.belongsToMany(models.Product, {
                through: models.CampaignProduct,
                foreignKey: 'campaign_id',
                otherKey: 'product_id',
                as: 'products'
            });
        }
    }
    Campaign.init({
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        image: {
            type: DataTypes.STRING,
            allowNull: true
        },
        start_date: {
            type: DataTypes.DATE,
            allowNull: false
        },
        end_date: {
            type: DataTypes.DATE,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Campaign',
        tableName: 'campaigns',
        underscored: true,
        timestamps: true,
    });
    return Campaign;
};
