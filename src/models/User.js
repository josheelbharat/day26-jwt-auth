// ══════════════════════════════════════
// User Model — auth-aware
// ══════════════════════════════════════

const { query } = require('../db/connection')

const User = {
  findByEmail: async (email) => {
    const [row] = await query('SELECT * FROM users WHERE email = ?', [email])
    return row || null
  },

  findById: async (id) => {
    const [row] = await query(
      'SELECT id, name, email, role, active, created_at FROM users WHERE id = ?', [id]
    )
    return row || null
  },

  create: async ({ name, email, passwordHash, role = 'user' }) => {
    const result = await query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role]
    )
    return User.findById(result.insertId)
  },

  saveRefreshToken: async (userId, tokenHash, expiresAt) => {
    await query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [userId, tokenHash, expiresAt]
    )
  },

  findRefreshToken: async (tokenHash) => {
    const [row] = await query(
      `SELECT * FROM refresh_tokens
       WHERE token_hash = ? AND revoked = FALSE AND expires_at > NOW()`,
      [tokenHash]
    )
    return row || null
  },

  revokeRefreshToken: async (tokenHash) => {
    await query('UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = ?', [tokenHash])
  },

  revokeAllRefreshTokens: async (userId) => {
    await query('UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = ?', [userId])
  },
}

module.exports = User