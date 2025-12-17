import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Music } from 'lucide-react';
import { authApi } from '../../api/auth.js';

export const LoginScreen = ({ onLogin }) => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('ARTIST');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await authApi.login(email, password);
      onLogin(result.user);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }
    try {
      await authApi.signup({ email, password, name, role });
      setSuccess('Account created. Please login.');
      setTimeout(() => setMode('login'), 1200);
    } catch (err) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await authApi.forgotPassword(email);
      // If API returned a resetToken (dev/demo fallback), expose it to the user
      if (result.resetToken) {
        setSuccess('Reset token generated (demo). You may paste it below or use the Reset Password page.');
        setResetToken(result.resetToken);
        setMode('reset');
      } else {
        // Production flow: token sent by email
        setSuccess('If the email exists in our system, a password reset link has been sent. Check your inbox.');
      }
    } catch (err) {
      setError(err.message || 'Email not found');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    try {
      await authApi.resetPassword(resetToken, password);
      setSuccess('Password reset. Please login.');
      setTimeout(() => {
        setMode('login');
        setResetToken('');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const renderError = error && (
    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
      <AlertCircle size={20} className="text-red-600 mt-0.5" />
      <p className="text-sm text-red-700">{error}</p>
    </div>
  );

  const renderSuccess = success && (
    <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
      <CheckCircle size={20} className="text-green-600 mt-0.5" />
      <p className="text-sm text-green-700">{success}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Music className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">HarmonyOS</h1>
              <p className="text-sm text-gray-600">Professional Music Platform</p>
            </div>
          </div>

          {mode === 'login' && (
            <>
              <h2 className="text-2xl font-semibold mb-2">Welcome Back</h2>
              <p className="text-gray-600 text-sm mb-6">Sign in to manage your music</p>
            </>
          )}
          {mode === 'signup' && (
            <>
              <h2 className="text-2xl font-semibold mb-2">Create Account</h2>
              <p className="text-gray-600 text-sm mb-6">Join HarmonyOS and launch your music</p>
            </>
          )}
          {mode === 'forgot' && (
            <>
              <h2 className="text-2xl font-semibold mb-2">Forgot Password</h2>
              <p className="text-gray-600 text-sm mb-6">Enter your email to reset your password</p>
            </>
          )}
          {mode === 'reset' && (
            <>
              <h2 className="text-2xl font-semibold mb-2">Reset Password</h2>
              <p className="text-gray-600 text-sm mb-6">Enter your new password</p>
            </>
          )}

          {renderError}
          {renderSuccess}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="your@email.com" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="••••••••" required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="your@email.com" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">I am a...</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field" required>
                  <option value="ARTIST">Artist / Musician</option>
                  <option value="PRODUCER">Producer / Engineer</option>
                  <option value="LABEL">Label Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Min. 8 characters" required minLength={8} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Confirm Password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="••••••••" required minLength={8} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="your@email.com" required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">Reset Token</label>
                <input type="text" value={resetToken} onChange={(e) => setResetToken(e.target.value)} className="input-field" placeholder="Paste token from email (demo)" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">New Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="Min. 8 characters" required minLength={8} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Confirm New Password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field" placeholder="••••••••" required minLength={8} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between text-sm">
            {mode === 'login' && (
              <>
                <div className="flex items-center gap-4">
                  <button onClick={() => setMode('forgot')} className="text-blue-600 hover:text-blue-700 font-medium">
                    Forgot password?
                  </button>
                  <button onClick={() => window.location.href = '/reset-password'} className="text-sm text-gray-600 hover:text-gray-800">
                    Have a token? Reset here
                  </button>
                </div>
                <button onClick={() => setMode('signup')} className="text-blue-600 hover:text-blue-700 font-medium">
                  Create account
                </button>
              </>
            )}
            {(mode === 'signup' || mode === 'forgot' || mode === 'reset') && (
              <button onClick={() => setMode('login')} className="text-blue-600 hover:text-blue-700 font-medium">
                ← Back to login
              </button>
            )}
          </div>
          {mode === 'login' && (
            <p className="text-xs text-gray-500 text-center mt-4">
              Demo password: <strong>password123</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

