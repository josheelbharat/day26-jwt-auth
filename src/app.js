// ══════════════════════════════════════
// Express App — Day 26 JWT Auth
// ══════════════════════════════════════

const express = require('express')
const cors    = require('cors')
const path    = require('path')
require('dotenv').config()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'public')))

app.use((req, res, next) => {
  console.log(`\x1b[36m${req.method}\x1b[0m ${req.originalUrl}`)
  next()
})

app.use('/api/auth', require('./routes/auth'))

app.get('/api', (req, res) => {
  res.json({
    name: 'Day 26 — JWT Authentication',
    endpoints: {
      register: 'POST /api/auth/register',
      login:    'POST /api/auth/login',
      refresh:  'POST /api/auth/refresh',
      logout:   'POST /api/auth/logout',
      me:       'GET  /api/auth/me (requires Bearer token)',
    },
  })
})

app.use((req, res) => {
  res.status(404).json({ success:false, message:`Not found: ${req.method} ${req.originalUrl}` })
})

app.use((err, req, res, next) => {
  console.error('\x1b[31m[ERR]\x1b[0m', err.message)
  res.status(err.status || 500).json({ success:false, message:err.message })
})

module.exports = app