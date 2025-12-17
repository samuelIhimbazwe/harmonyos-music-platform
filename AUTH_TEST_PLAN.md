# HarmonyOS Authentication System - Test Plan

## System Status
- **Backend**: Running on http://localhost:4000
- **Frontend**: Running on http://localhost:3000
- **Database**: PostgreSQL with harmonyos database seeded

## Test Flows

### 1. Login with Demo Account (ARTIST)
- **Email**: luna@harmonyos.com
- **Password**: password123
- **Expected**: User logged in, dashboard shows Artist view
- **Status**: PENDING

### 2. Login with Producer Demo Account
- **Email**: producer@harmonyos.com
- **Password**: password123
- **Expected**: User logged in, dashboard shows Producer view
- **Status**: PENDING

### 3. Login with Label Manager Demo Account
- **Email**: label@harmonyos.com
- **Password**: password123
- **Expected**: User logged in, dashboard shows Label Manager view
- **Status**: PENDING

### 4. Login with Admin Demo Account
- **Email**: admin@harmonyos.com
- **Password**: password123
- **Expected**: User logged in, dashboard shows Admin view
- **Status**: PENDING

### 5. Signup New Account
- **Email**: newuser@test.com
- **Password**: testpass123
- **Name**: Test User
- **Role**: Artist
- **Expected**: Account created, welcome email sent (console or Ethereal), can login
- **Status**: PENDING

### 6. Forgot Password Flow (Dev/Demo Mode)
- **Email**: luna@harmonyos.com
- **Expected**: 
  - Response includes resetToken (since ALLOW_DEMO_RESET=true and no SMTP configured)
  - Success message: "Reset token generated (demo). You may paste it below..."
  - UI switches to reset form with token pre-filled
- **Status**: PENDING

### 7. Reset Password with Demo Token
- **Token**: (from flow 6 response)
- **New Password**: newpassword123
- **Expected**: Password reset success, can login with new password
- **Status**: PENDING

### 8. Reset via URL with Token Query Param
- **URL**: http://localhost:3000/?token=RESET_TOKEN_HERE
- **Expected**: App redirects to ResetPassword page, token auto-fills in form
- **Status**: PENDING

### 9. Real Email Flow (Optional - requires Ethereal setup)
- **Email Setup**: Get credentials from https://ethereal.email
- **Update .env**: SMTP_USER, SMTP_PASS in backend/.env
- **Test**: Signup or forgot password should send real emails to Ethereal
- **Expected**: Check Ethereal inbox for welcome/reset emails
- **Status**: NOT CONFIGURED

## Known Issues & Fixes Applied

1. ✅ DB seed issue (collaborators.email NOT NULL) - Fixed
2. ✅ Frontend/backend connectivity via Vite proxy - Fixed
3. ✅ Reset token persistence in password_resets table - Implemented
4. ✅ Email utility with nodemailer and console fallback - Implemented
5. ✅ Frontend ResetPassword component - Implemented
6. ✅ URL token detection in App.jsx - Implemented

## Configuration

### Backend .env (c:\Users\ihimb\Videos\finalprep\backend\.env)
```
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://postgres:1113@localhost:5432/harmonyos
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
FRONTEND_URL=http://localhost:3000
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_ethereal_email@ethereal.email (OPTIONAL)
SMTP_PASS=your_ethereal_password (OPTIONAL)
SMTP_FROM=noreply@harmonyos.com
SMTP_SECURE=false
ALLOW_DEMO_RESET=true
```

### Frontend .env (c:\Users\ihimb\Videos\finalprep\frontend\.env)
```
VITE_API_BASE_URL=http://localhost:4000
```

## How to Run Tests

1. Open http://localhost:3000 in browser
2. Test flows in order (1-8)
3. Check browser console for errors
4. Check backend console for email sending logs
5. For each flow, verify:
   - No console errors
   - Expected UI changes
   - LocalStorage has authToken and user

## Success Criteria

All flows should complete without:
- Network errors
- Console errors
- Database errors
- Token validation failures
- Email sending errors (will log to console in dev)

✅ System fully functional when all 8 flows pass
