#!/usr/bin/env node
// Generates a bcrypt hash suitable for DASHBOARD_SECRET_HASH in .env
//
// Usage:
//   node scripts/hash-secret.js <your-password>

import bcrypt from 'bcryptjs';

const secret = process.argv[2];

if (!secret) {
  console.error('Usage: node scripts/hash-secret.js <your-password>');
  process.exit(1);
}

const hash = await bcrypt.hash(secret, 12);
console.log('\nAdd this to your .env file:\n');
console.log(`DASHBOARD_SECRET_HASH=${hash}`);
