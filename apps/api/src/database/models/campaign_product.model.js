'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class CampaignProduct extends Model {
        static associate(models) {
            // Pivot table
        }
    }
    CampaignProduct.init({
        campaign_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        discount_type: {
            type: DataTypes.ENUM('fixed', 'percent'),
            defaultValue: 'percent'
        },
        discount_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'CampaignProduct',
        tableName: 'campaign_products',
        underscored: true,
        timestamps: false,
    });
    return CampaignProduct;
};
