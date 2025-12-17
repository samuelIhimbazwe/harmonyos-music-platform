import React, { useState } from 'react'
import { authApi } from '../../api/auth.js'

export default function ResetPassword({ token: initialToken } = {}) {
  const url = typeof window !== 'undefined' ? new URL(window.location.href) : null
  const queryToken = url ? url.searchParams.get('token') : null
  const [token, setToken] = useState(initialToken || queryToken || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!token) return setError('Reset token is required')
    if (!password || password.length < 6) return setError('Password must be at least 6 characters')
    if (password !== confirm) return setError('Passwords do not match')
    setLoading(true)
    try {
      await authApi.resetPassword(token, password)
      setSuccess('Password reset successful. You can now log in.')
      setPassword('')
      setConfirm('')
    } catch (err) {
      setError(err.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Reset Password</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {success && <div className="text-green-600 mb-2">{success}</div>}
      <form onSubmit={handleReset}>
        <label className="block mb-2">
          <div className="text-sm text-gray-700">Reset Token</div>
          <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="paste reset token or use link" className="w-full border px-2 py-1 rounded" />
        </label>
        <label className="block mb-2">
          <div className="text-sm text-gray-700">New Password</div>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border px-2 py-1 rounded" />
        </label>
        <label className="block mb-4">
          <div className="text-sm text-gray-700">Confirm New Password</div>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full border px-2 py-1 rounded" />
        </label>
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded">{loading ? 'Resetting...' : 'Reset Password'}</button>
      </form>
    </div>
  )
}
