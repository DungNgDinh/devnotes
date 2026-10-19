// backend/scripts/createAdmin.js
// One-off script to create an admin account directly in the DB —
// admin accounts are never created through a public HTTP endpoint.
// Usage: node scripts/createAdmin.js <username> <email> <password>
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const User = require('../src/models/user.model');

async function main() {
  const [username, email, password] = process.argv.slice(2);
  if (!username || !email || !password) {
    console.error('Usage: node scripts/createAdmin.js <username> <email> <password>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ $or: [{ username }, { email }] });
  if (existing) {
    console.error(`User with username "${username}" or email "${email}" already exists`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const admin = new User({ username, email, password, role: 'admin' });
  await admin.save();

  console.log(`✅ Admin "${username}" created successfully`);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
