// ══════════════════════════════════════
// JWT helpers — sign, verify, hash refresh tokens
// ══════════════════════════════════════

const jwt    = require('jsonwebtoken')
const crypto = require('crypto')
require('dotenv').config()

// Short-lived access token — sent with every request
function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  )
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET)
}

// Long-lived refresh token — used only to get a new access token
function signRefreshToken(user) {
  return jwt.sign(
    { sub: user.id },
    process.env.REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRES_IN || '7d' }
  )
}

function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.REFRESH_SECRET)
}

// We never store the raw refresh token in the DB — only its hash.
// If the DB leaks, the tokens inside it are useless without the raw value.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function refreshExpiryDate() {
  const days = parseInt((process.env.REFRESH_EXPIRES_IN || '7d').replace('d', ''))
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
}

module.exports = {
  signAccessToken, verifyAccessToken,
  signRefreshToken, verifyRefreshToken,
  hashToken, refreshExpiryDate,
}