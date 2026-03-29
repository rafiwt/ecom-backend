'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Attribute extends Model {
        static associate(models) {
            Attribute.hasMany(models.AttributeOption, { foreignKey: 'attribute_id', as: 'options' });
        }
    }
    Attribute.init({
        name: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: 'Attribute',
        tableName: 'attributes',
        underscored: true,
        timestamps: true,
    });
    return Attribute;
};
