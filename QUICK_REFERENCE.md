# HarmonyOS - Quick Reference Card

## 🚀 Start Services
```bash
# Terminal 1: Backend
cd C:\Users\ihimb\Videos\finalprep\backend
node .\src\server.js

# Terminal 2: Frontend
cd C:\Users\ihimb\Videos\finalprep\frontend
npm run dev
```

## 🌐 Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **API Health**: http://localhost:4000/health

## 🔐 Demo Login Credentials
```
Email: luna@harmonyos.com (Artist)
       producer@harmonyos.com (Producer)
       label@harmonyos.com (Label Manager)
       admin@harmonyos.com (Admin)
Password: password123 (all)
```

## 📧 Auth Flows

### Login
1. Enter email + password
2. Click "Sign In"
3. Dashboard loads with role-specific view

### Signup
1. Click "Create account"
2. Enter name, email, password, role
3. Click "Create Account"
4. Welcome email sent (console log in dev)
5. Login with new credentials

### Forgot Password
1. Click "Forgot password?"
2. Enter email
3. Click "Send Reset Link"
4. In dev mode: reset token appears in response
5. Copy token and click "Reset here" OR use email link

### Reset Password
1. Paste token (or auto-filled from URL)
2. Enter new password (min 6 chars)
3. Confirm password
4. Click "Reset Password"
5. Login with new password

## 🔑 Files You May Need to Edit

**For Email Configuration:**
- `backend/.env` — Uncomment SMTP settings for real email

**For API Base URL:**
- `frontend/.env` — VITE_API_BASE_URL

**For JWT Secret (production):**
- `backend/.env` — JWT_SECRET

**For Database:**
- `backend/.env` — DATABASE_URL

## 🧪 Test API Endpoints
```bash
node test-api.js
```
Tests: Health, Login, Forgot Password, Signup

## 📊 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/login` | Login user |
| POST | `/auth/signup` | Create account |
| POST | `/auth/logout` | Logout user |
| POST | `/auth/forgot-password` | Request reset token |
| POST | `/auth/reset-password` | Reset password with token |
| GET | `/health` | API status check |

## 🔍 Verify System Status

Backend running?
```bash
curl http://localhost:4000/health
```

Frontend running?
```
Open http://localhost:3000 in browser
```

Database connected?
```bash
psql -U postgres -d harmonyos
```

## 🚨 Emergency Reset
```bash
# Kill all Node processes
taskkill /F /IM node.exe

# Reset database to seed
curl -X POST http://localhost:4000/reset-demo
```

## 📝 Documentation
- `SYSTEM_COMPLETE.md` — Full setup guide
- `AUTH_TEST_PLAN.md` — Test flows checklist

---
✅ **System is fully operational and tested**
