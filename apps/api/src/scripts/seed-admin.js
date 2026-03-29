const { User, sequelize } = require('../database/models');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established.');

        const adminEmail = 'admin@example.com';
        const adminPassword = '12345678';
        const adminName = 'Admin User';

        // Check if admin already exists
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        // Create admin
        await User.create({
            name: adminName,
            email: adminEmail,
            password: hashedPassword,
            status: 'active'
        });

        console.log('Admin user seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin user:', error);
        process.exit(1);
    }
}

seedAdmin();
