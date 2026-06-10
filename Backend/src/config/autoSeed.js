const User = require('../models/User');
const bcrypt = require('bcryptjs');

const autoSeed = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🔄 No users found in database. Automatically seeding default credentials...');

      const DEMO_USERS = [
        { firstName: 'Jane', lastName: 'Doe', displayName: 'Jane', email: '2200001111@iau.edu.sa', role: 'STUDENT', universityId: '2200001111', organization: 'CCSIT' },
        { firstName: 'John', lastName: 'Smith', displayName: 'John', email: 'jsmith@iau.edu.sa', role: 'ORGANIZER', universityId: 'N/A', organization: 'CCSIT' },
        { firstName: 'External', lastName: 'Corp', displayName: 'External', email: 'sponsor@gmail.com', role: 'EXTERNAL_ORGANIZER', universityId: 'N/A', organization: 'N/A' },
        { firstName: 'IAU', lastName: 'Administrator', displayName: 'Admin', email: 'admin@iau.edu.sa', role: 'ADMIN', universityId: 'ADMIN-001', organization: 'Administration' },
      ];

      const hashedPw = await bcrypt.hash('Password123!', 10);
      await User.insertMany(
        DEMO_USERS.map((u) => ({ ...u, password: hashedPw }))
      );

      console.log('✅ Auto-seed successfully completed!');
    } else {
      console.log('ℹ️ Database is already populated. Skipping auto-seed.');
    }
  } catch (error) {
    console.error('⚠️ Auto-seed error:', error);
  }
};

module.exports = autoSeed;
