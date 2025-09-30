/*
One-off admin creation script.
Usage: node src/scripts/createAdmin.js admin@example.com password "Admin Name"
It will create an admin user in the DB. Useful if you don't want automatic seeding.
*/
require('dotenv').config();
const connectDB = require('../db');
const User = require('../models/User');

async function run() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.log('Usage: node src/scripts/createAdmin.js email password "Full Name"');
    process.exit(1);
  }
  const [email, password, name] = args;
  await connectDB();
  const exists = await User.findOne({ email });
  if (exists) {
    console.log('User already exists:', email);
    process.exit(0);
  }
  const u = await User.createWithPassword({ name: name || 'Admin', email, password, role: 'admin' });
  console.log('Admin created:', u.email);
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
