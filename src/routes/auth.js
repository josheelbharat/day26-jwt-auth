// ══════════════════════════════════════
// Auth Routes — register, login, refresh, logout, me
// ══════════════════════════════════════

const express = require('express')
const router  = express.Router()
const bcrypt  = require('bcryptjs')
const User    = require('../models/User')
const { requireAuth } = require('../middleware/auth')
const {
  signAccessToken, signRefreshToken, verifyRefreshToken,
  hashToken, refreshExpiryDate,
} = require('../utils/token')

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ success:false, message:'name, email and password are required' })
    }
    if (password.length < 8) {
      return res.status(400).json({ success:false, message:'password must be at least 8 characters' })
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success:false, message:'Invalid email format' })
    }

    const existing = await User.findByEmail(email)
    if (existing) {
      return res.status(409).json({ success:false, message:'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, passwordHash })

    res.status(201).json({ success:true, message:'Registered', data:user })
  } catch (err) { next(err) }
})

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ success:false, message:'email and password are required' })
    }

    const user = await User.findByEmail(email)
    // Same generic error whether the email doesn't exist or the password is wrong —
    // don't tell an attacker which one it was.
    if (!user || !user.active) {
      return res.status(401).json({ success:false, message:'Invalid email or password' })
    }

    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) {
      return res.status(401).json({ success:false, message:'Invalid email or password' })
    }

    const accessToken  = signAccessToken(user)
    const refreshToken = signRefreshToken(user)
    await User.saveRefreshToken(user.id, hashToken(refreshToken), refreshExpiryDate())

    res.json({
      success: true,
      message: 'Logged in',
      data: {
        user: { id:user.id, name:user.name, email:user.email, role:user.role },
        accessToken,
        refreshToken,
      },
    })
  } catch (err) { next(err) }
})

// POST /api/auth/refresh — exchange a refresh token for a new access token
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      return res.status(400).json({ success:false, message:'refreshToken is required' })
    }

    let payload
    try {
      payload = verifyRefreshToken(refreshToken)
    } catch {
      return res.status(401).json({ success:false, message:'Invalid or expired refresh token' })
    }

    const stored = await User.findRefreshToken(hashToken(refreshToken))
    if (!stored) {
      return res.status(401).json({ success:false, message:'Refresh token revoked or unknown' })
    }

    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ success:false, message:'User no longer exists' })

    const accessToken = signAccessToken(user)
    res.json({ success:true, data:{ accessToken } })
  } catch (err) { next(err) }
})

// POST /api/auth/logout — revoke a specific refresh token
router.post('/logout', async (req, res, next) => {
  try {
    const { refreshToken } = req.body
    if (refreshToken) {
      await User.revokeRefreshToken(hashToken(refreshToken))
    }
    res.json({ success:true, message:'Logged out' })
  } catch (err) { next(err) }
})

// GET /api/auth/me — protected, proves the middleware works
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    res.json({ success:true, data:user })
  } catch (err) { next(err) }
})

module.exports = router