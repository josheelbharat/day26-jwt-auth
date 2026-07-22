require('dotenv').config()
const app  = require('./src/app')
const { testConnection } = require('./src/db/connection')
const PORT = process.env.PORT || 3000

async function start() {
  await testConnection()
  app.listen(PORT, () => {
    console.log('\n╔══════════════════════════════════════╗')
    console.log('║   Day 26 — JWT Authentication        ║')
    console.log(`║   http://localhost:${PORT}                ║`)
    console.log('╚══════════════════════════════════════╝\n')
    console.log('  POST /api/auth/register')
    console.log('  POST /api/auth/login')
    console.log('  POST /api/auth/refresh')
    console.log('  POST /api/auth/logout')
    console.log('  GET  /api/auth/me      (Bearer token required)')
    console.log('\n  Open http://localhost:3000 for the tester UI\n')
  })
}

start().catch(err => {
  console.error('Failed to start:', err.message)
  process.exit(1)
})