require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');

(async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, '../../schema.sql'), 'utf8'));
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@12345', 10);
  await pool.query(
    `INSERT INTO users (name, email, address, password_hash, role)
     VALUES ('System Administrator Account', $1, 'Head Office', $2, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [email, hash]
  );
  console.log(`Schema ready. Admin login: ${email}`);
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
