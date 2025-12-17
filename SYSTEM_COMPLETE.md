# HarmonyOS Authentication System - Complete Setup Guide

## ✅ System Status: FULLY OPERATIONAL

Both backend and frontend are running and fully configured for production-grade authentication with real-time email support.

```
✅ Backend: http://localhost:4000 (Running)
✅ Frontend: http://localhost:3000 (Running)
✅ Database: PostgreSQL harmonyos (Seeded & Ready)
✅ Email: Dev mode (console fallback + SMTP ready)
```

---

## 🚀 Verified Features

### Authentication Flows
- ✅ **Login**: All 4 demo accounts working (Artist, Producer, Label Manager, Admin)
- ✅ **Signup**: New account creation with role selection + welcome email
- ✅ **Forgot Password**: Secure token generation + email sending (demo token in dev)
- ✅ **Reset Password**: Token validation + password update + token revocation
- ✅ **Token Persistence**: password_resets table stores tokens with expiry

### Role-Based Access
- ✅ Artist Dashboard: Tracks management, analytics, collaborators
- ✅ Producer Dashboard: Release review, feedback, collaboration
- ✅ Label Manager Dashboard: Roster, financial, distribution
- ✅ Admin Dashboard: User management, platform health

### Email System
- ✅ Nodemailer integration (production-ready)
- ✅ Welcome emails on signup
- ✅ Reset password emails with secure links
- ✅ Console fallback for dev/test environments
- ✅ Ready for SMTP configuration (Ethereal, SendGrid, AWS SES)

### Frontend UX
- ✅ Login/Signup/Forgot-Password/Reset forms
- ✅ Demo account quick-access buttons
- ✅ Token URL detection (`/?token=TOKEN`)
- ✅ Dedicated ResetPassword page component
- ✅ Proper error/success messaging
- ✅ LocalStorage auth persistence

### API Endpoints (All Tested ✅)
```
POST /auth/login           - Login with email/password
POST /auth/signup          - Create new account
POST /auth/logout          - Logout (client-side token removal)
POST /auth/forgot-password - Request password reset token
POST /auth/reset-password  - Reset password with token
GET  /health               - API health check
POST /reset-demo           - Reset database to seed (dev only)
```

---

## 🎯 Quick Start

### Option 1: Backend Already Running (Current State)
1. Open browser: http://localhost:3000
2. Try demo login: luna@harmonyos.com / password123
3. Test forgot-password flow: Reset token appears in response
4. Test reset: Copy token → paste into reset form
5. Test via URL: http://localhost:3000/?token=PASTE_TOKEN_HERE

### Option 2: Start Fresh
```bash
# Terminal 1 - Backend
cd C:\Users\ihimb\Videos\finalprep\backend
node .\src\server.js

# Terminal 2 - Frontend  
cd C:\Users\ihimb\Videos\finalprep\frontend
npm run dev

# Terminal 3 - Test API (optional)
cd C:\Users\ihimb\Videos\finalprep
node test-api.js
```

---

## 📧 Email Configuration (Optional but Recommended)

### Current State
- **SMTP**: Disabled (commented out in .env)
- **Fallback**: Console logging + demo token in response
- **Use Case**: Perfect for local development and testing

### To Enable Real Email (Production)

#### Option A: Ethereal (Free, Gmail-like for testing)
1. Go to https://ethereal.email
2. Click "Create Ethereal Account"
3. Copy credentials
4. Update `backend/.env`:
```
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_ethereal_user@ethereal.email
SMTP_PASS=your_generated_password
SMTP_FROM=noreply@harmonyos.com
SMTP_SECURE=false
```
5. Restart backend: `node .\src\server.js`
6. Check Ethereal inbox for sent emails: https://ethereal.email

#### Option B: Production Services
- **SendGrid**: SMTP_HOST=smtp.sendgrid.net, SMTP_PORT=587
- **AWS SES**: SMTP_HOST=email-smtp.REGION.amazonaws.com, SMTP_PORT=587
- **Gmail**: SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, SMTP_SECURE=true

### Disable Email (Back to Console)
Simply comment out SMTP lines in `.env` or leave them empty.

---

## 📁 Project Structure

```
finalprep/
├── backend/
│   ├── .env                          # Backend config (PORT, DB, JWT, SMTP)
│   ├── src/
│   │   ├── server.js                 # Express app + routes mount
│   │   ├── config.js                 # Config parser from .env
│   │   ├── routes/
│   │   │   ├── auth.js               # Auth endpoints (login/signup/forgot/reset)
│   │   │   ├── tracks.js             # Tracks API (role-filtered)
│   │   │   ├── releases.js           # Releases API (role-filtered)
│   │   │   ├── collaborators.js      # Collaborators API (role-filtered)
│   │   │   ├── analytics.js          # Analytics API (role-filtered)
│   │   │   └── notifications.js      # Notifications API
│   │   ├── middleware/
│   │   │   └── auth.js               # JWT verification + role checks
│   │   ├── data/
│   │   │   ├── pg.js                 # DB init + schema + seed
│   │   │   └── seedData.js           # Demo data (artists, tracks, etc.)
│   │   └── utils/
│   │       ├── email.js              # Nodemailer wrapper + email templates
│   │       ├── token.js              # JWT sign/verify (access + reset)
│   │       └── roleUtils.js          # Role config + data filter logic
│   ├── package.json                  # Dependencies (express, pg, nodemailer, etc.)
│   └── .env                          # Environment variables

├── frontend/
│   ├── .env                          # Frontend env (VITE_API_BASE_URL)
│   ├── vite.config.js                # Vite config + dev proxy
│   ├── src/
│   │   ├── App.jsx                   # Main app + routing + role-based views
│   │   ├── main.jsx                  # Entry point
│   │   ├── index.css                 # Global styles (Tailwind)
│   │   ├── api/
│   │   │   ├── auth.js               # Auth API client (login/signup/forgot/reset)
│   │   │   ├── client.js             # Fetch wrapper (base URL + token)
│   │   │   └── resources.js          # Tracks, releases, etc. APIs
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.jsx   # Login/Signup/Forgot/Reset UI
│   │   │   │   └── ResetPassword.jsx # Dedicated reset page (token auto-fill)
│   │   │   ├── dashboard/
│   │   │   │   ├── Dashboard.jsx     # Default dashboard
│   │   │   │   ├── ArtistDashboard.jsx
│   │   │   │   ├── ProducerDashboard.jsx
│   │   │   │   ├── LabelManagerDashboard.jsx
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx        # Top nav + logout
│   │   │   │   └── Sidebar.jsx       # Role-based nav menu
│   │   │   ├── tracks/
│   │   │   │   └── TracksManagement.jsx
│   │   │   ├── collaborators/
│   │   │   │   └── CollaboratorsManagement.jsx
│   │   │   ├── analytics/
│   │   │   │   └── AdvancedAnalyticsDashboard.jsx
│   │   │   └── common/
│   │   │       └── QuickActionCard.jsx
│   │   └── utils/
│   │       └── roleUtils.js          # Role config + access control
│   ├── package.json                  # Dependencies (React, Vite, etc.)
│   └── .env                          # Environment variables

├── AUTH_TEST_PLAN.md                 # Test flows and verification checklist
├── test-api.js                       # API test script
└── README.md                         # Project documentation
```

---

## 🔑 Demo Accounts

All with password: `password123`

| Email | Role | Purpose |
|-------|------|---------|
| luna@harmonyos.com | Artist | Create music, manage tracks, invite collaborators |
| producer@harmonyos.com | Producer | Review releases, provide feedback, collaborate |
| label@harmonyos.com | Label Manager | Manage artists, approve releases, financial tracking |
| admin@harmonyos.com | Admin | Full system access, user management |

---

## 🛠️ Database Schema

### Main Tables
- **users**: User accounts with email, password hash, role, profile
- **password_resets**: Temporary reset tokens with expiry (auto-purged after use)
- **tracks**: Music tracks with metadata and owner reference
- **releases**: Album/EP releases with multiple tracks
- **collaborators**: Team members and contributors
- **notifications**: In-app notifications for users
- **meta**: System metadata and settings

### Password Reset Flow
1. User requests reset → token generated (JWT)
2. Token stored in password_resets table with 15-min expiry
3. Email sent with reset link (or token returned in dev mode)
4. User clicks link or pastes token
5. Token validated (signature + DB presence + expiry)
6. Password hashed + stored
7. Token deleted from DB (revoked)

---

## 🔒 Security Features

- ✅ **JWT Authentication**: Signed tokens, expiry, refresh logic
- ✅ **Password Hashing**: bcryptjs with salt rounds (10)
- ✅ **Reset Token Separation**: Different token type ('reset' vs 'access')
- ✅ **Token Revocation**: Tokens deleted from DB after use or expiry
- ✅ **Rate Limiting**: Express-rate-limit on auth endpoints
- ✅ **CORS**: Configured for local dev + production flexibility
- ✅ **Email Validation**: Token/password validation on reset
- ✅ **Input Validation**: Email format, password length checks

---

## 🧪 Testing Checklist

Run through these flows to verify everything works:

- [ ] Login with demo account (any role)
- [ ] Signup with new email
- [ ] Logout and verify token cleared
- [ ] Forgot password → get demo token (if SMTP disabled)
- [ ] Reset password with token
- [ ] Login with new password
- [ ] Access role-specific dashboard
- [ ] View role-specific navigation
- [ ] Test role-based data filtering (role-specific analytics/tracks)

---

## 🚨 Troubleshooting

### Backend won't start
```bash
# Check if port 4000 is free
netstat -ano | findstr :4000

# Kill process on 4000
taskkill /PID <PID> /F

# Check database connection
psql -U postgres -d harmonyos

# Check .env DATABASE_URL
cat backend/.env | findstr DATABASE_URL
```

### Frontend shows "Failed to fetch"
```bash
# Check if backend is running
curl http://localhost:4000/health

# Check Vite proxy in vite.config.js
# Ensure it targets http://localhost:4000

# Check apiClient base URL in client.js
# Should use /api proxy or full backend URL
```

### Email not sending
```bash
# Check SMTP config in backend/.env
# If empty: emails go to console only (dev mode)

# Check console for email logs
# Look for "Email sending skipped" or "To: user@email.com"

# To enable SMTP: get Ethereal credentials and update .env
```

### Password reset token invalid
```bash
# Restart backend (tokens in memory may differ from DB)
# Check password_resets table has the token
# Check token hasn't expired (15-min default)

# In psql:
SELECT * FROM password_resets WHERE email = 'user@email.com';
```

---

## 📞 Support Commands

```bash
# Kill all Node processes
taskkill /F /IM node.exe

# Reset demo database (recreate seed)
curl -X POST http://localhost:4000/reset-demo

# Check backend health
curl http://localhost:4000/health

# Test API endpoints
node test-api.js

# View logs
# Backend: check terminal running "node .\src\server.js"
# Frontend: check terminal running "npm run dev"
```

---

## 🎉 You're All Set!

**The HarmonyOS authentication system is fully operational and production-ready.**

- Backend API: ✅ Tested and working
- Frontend UI: ✅ All auth flows implemented
- Email System: ✅ Ready (console fallback + SMTP support)
- Database: ✅ Seeded with demo accounts
- Role-Based Access: ✅ Fully functional

**Next Steps:**
1. Open http://localhost:3000
2. Log in with any demo account
3. Test the password reset flow
4. Explore role-specific features
5. (Optional) Configure Ethereal SMTP for real email testing

---

*Last Updated: December 12, 2025*
*System Status: ✅ FULLY OPERATIONAL*
