// ══════════════════════════════════════
// Database Setup — Run once
// node src/db/setup.js
// ══════════════════════════════════════

const mysql = require('mysql2/promise')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const SCHEMA = `
CREATE DATABASE IF NOT EXISTS auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE auth_db;

CREATE TABLE IF NOT EXISTS users (
  id            INT          NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','admin') NOT NULL DEFAULT 'user',
  active        BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         INT          NOT NULL AUTO_INCREMENT,
  user_id    INT          NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP    NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked    BOOLEAN      NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`

async function setup() {
  console.log('\n╔══════════════════════════════════════╗')
  console.log('║  Day 26 — JWT Auth Setup             ║')
  console.log('╚══════════════════════════════════════╝\n')

  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || 'root123',
    multipleStatements: true,
  })

  try {
    console.log('── Creating schema...')
    await conn.query(SCHEMA)
    console.log('✅ Schema ready')

    // Seed one known test user so login can be tested immediately
    const hash = await bcrypt.hash('password123', 10)
    await conn.query('USE auth_db')
    await conn.query(
      `INSERT IGNORE INTO users (name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`,
      ['Josheel Bharat', 'jbofficials17@gmail.com', hash, 'admin']
    )
    console.log('✅ Seed user ready → jbofficials17@gmail.com / password123')

    console.log('\n╔══════════════════════════════════════╗')
    console.log('║  Done! Run: node server.js           ║')
    console.log('╚══════════════════════════════════════╝\n')
  } catch (err) {
    console.error('❌ Setup failed:', err.message)
  } finally {
    await conn.end()
  }
}

setup()