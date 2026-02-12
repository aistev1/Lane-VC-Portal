import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ChangePassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('accessToken');
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      const res = await fetch(`${apiBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword })
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || body.message || 'Failed to change password');
      }

      alert('Password changed successfully! Please log in with your new password.');

      // Clear session and redirect to login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      sessionStorage.removeItem('cachedUser');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-xl bg-[#121212] border border-[#2a2a2a] rounded-2xl p-8 shadow-[0_20px_80px_rgba(0,0,0,0.45)]">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.2em] text-[#D6A354]">Security Check</p>
          <h1 className="text-3xl font-semibold text-white mt-2">Change Password</h1>
          <p className="text-gray-400 mt-2">For security reasons, set a new password before you continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm text-gray-300" htmlFor="new-password">New Password</label>
            <input
              type="password"
              id="new-password"
              name="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg bg-[#0e0e0e] border border-[#2a2a2a] px-4 py-3 text-white focus:outline-none focus:border-[#D6A354] focus:ring-2 focus:ring-[#D6A354]/30"
              placeholder="Enter new password"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-300" htmlFor="confirm-password">Confirm Password</label>
            <input
              type="password"
              id="confirm-password"
              name="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg bg-[#0e0e0e] border border-[#2a2a2a] px-4 py-3 text-white focus:outline-none focus:border-[#D6A354] focus:ring-2 focus:ring-[#D6A354]/30"
              placeholder="Confirm new password"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 text-red-200 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#D6A354] text-black font-semibold py-3 transition transform hover:-translate-y-[1px] hover:shadow-lg hover:shadow-[#D6A354]/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Changing Password…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
