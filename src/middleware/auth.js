// ══════════════════════════════════════
// Auth middleware — protects routes
// ══════════════════════════════════════

const { verifyAccessToken } = require('../utils/token')

// Requires a valid access token. Blocks the request if missing/invalid.
function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success:false, message:'Missing or malformed Authorization header' })
  }

  const token = header.split(' ')[1]
  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email, role: payload.role }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success:false, message:'Access token expired', code:'TOKEN_EXPIRED' })
    }
    return res.status(401).json({ success:false, message:'Invalid access token' })
  }
}

// Requires requireAuth to have run first — checks role
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success:false, message:'Not authenticated' })
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success:false, message:'Insufficient permissions' })
    }
    next()
  }
}

module.exports = { requireAuth, requireRole }