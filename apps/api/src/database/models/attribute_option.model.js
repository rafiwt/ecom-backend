'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class AttributeOption extends Model {
        static associate(models) {
            AttributeOption.belongsTo(models.Attribute, { foreignKey: 'attribute_id', as: 'attribute' });
            // AttributeOption.belongsToMany(models.ProductVariant, { through: 'product_variant_options' });
        }
    }
    AttributeOption.init({
        attribute_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        value: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'AttributeOption',
        tableName: 'attribute_options',
        underscored: true,
        timestamps: true,
    });
    return AttributeOption;
};
