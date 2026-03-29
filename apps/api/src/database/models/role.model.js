'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Role extends Model {
        static associate(models) {
            // Role has many Users
            // Role belongs to many Permissions (through RolePermission)
        }
    }
    Role.init({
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
        modelName: 'Role',
        tableName: 'roles',
        underscored: true,
        timestamps: true,
    });
    return Role;
};
