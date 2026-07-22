# Day 26 - JWT Authentication

## The two-token pattern
Access token  — short-lived (15m), sent with every API request in the Authorization header
Refresh token — long-lived (7d), stored, only used to mint a new access token

Why two tokens instead of one long-lived one:
If an access token leaks, it's only dangerous for 15 minutes.
Refresh tokens are stored (hashed) server-side, so they can be revoked on logout.

## Password hashing
NEVER store plaintext passwords.
bcrypt.hash(password, 10)   — 10 = salt rounds, higher = slower = more secure
bcrypt.compare(input, hash) — returns true/false, never decrypt a hash

## JWT structure
header.payload.signature
jwt.sign(payload, secret, { expiresIn })   — creates a token
jwt.verify(token, secret)                  — throws if invalid/expired

Payload should be minimal: user id, email, role. Never put passwords in a JWT —
the payload is base64 encoded, not encrypted, anyone can read it.

## Middleware pattern
requireAuth  — reads Authorization: Bearer <token>, verifies it, attaches req.user
requireRole(...roles) — runs after requireAuth, checks req.user.role

router.get('/admin-only', requireAuth, requireRole('admin'), handler)

## Refresh token storage
Never store the raw refresh token in the DB — store its SHA-256 hash instead.
If the database leaks, the tokens inside are useless without the raw value
(same principle as password hashing, just a fast hash since we're not
protecting against brute force here, only DB leaks).

On logout: mark the refresh token row as revoked = TRUE.
On refresh: check the token is not revoked and not expired before issuing a new access token.

## Generic error messages
Login always returns "Invalid email or password" whether the email doesn't
exist or the password is wrong. Never reveal which one — that tells an
attacker which emails are registered.

## What I built today
- users table with password_hash, refresh_tokens table for revocable sessions
- POST /register — validates, hashes password, creates user
- POST /login — verifies password, issues access + refresh token pair
- POST /refresh — exchanges a valid refresh token for a new access token
- POST /logout — revokes a refresh token
- GET /me — protected route, proves requireAuth middleware works
- requireAuth and requireRole middleware
- Tester UI that stores tokens in memory and auto-attaches the Bearer header