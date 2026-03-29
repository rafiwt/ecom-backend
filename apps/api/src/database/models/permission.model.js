'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Permission extends Model {
        static associate(models) {
            // Permission belongs to many Roles (through RolePermission)
        }
    }
    Permission.init({
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        guard_name: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'web', // Spatie convention
        }
    }, {
        sequelize,
        modelName: 'Permission',
        tableName: 'permissions',
        underscored: true,
        timestamps: true,
    });
    return Permission;
};
