// ══════════════════════════════════════
// MySQL Connection Pool — Day 26
// ══════════════════════════════════════

const mysql = require('mysql2/promise')
require('dotenv').config()

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || 'root123',
  database:           process.env.DB_NAME     || 'auth_db',
  waitForConnections: true,
  connectionLimit:    10,
  timezone:           'Z',
})

async function query(sql, params = []) {
  try {
    const [rows] = await pool.execute(sql, params)
    if (process.env.NODE_ENV === 'development') {
      console.log(`\x1b[36m[SQL]\x1b[0m ${sql.replace(/\s+/g,' ').trim().slice(0,70)}`)
    }
    return rows
  } catch (err) {
    console.error('\x1b[31m[SQL ERR]\x1b[0m', err.message)
    throw err
  }
}

async function testConnection() {
  try {
    const conn = await pool.getConnection()
    console.log(`\x1b[32m✅ MySQL connected — ${process.env.DB_NAME}\x1b[0m`)
    conn.release()
  } catch (err) {
    console.error('\x1b[31m❌ MySQL failed:\x1b[0m', err.message)
    process.exit(1)
  }
}

module.exports = { pool, query, testConnection }