'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user' as 'user' | 'mentor',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      const { token, user } = res.data.data;
      setToken(token);
      setUser(user);
      router.push(form.role === 'mentor' ? '/mentor/dashboard' : '/quiz');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 pt-24">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-2xl">🚀</span>
            <span className="font-outfit font-bold text-xl gradient-text">SkillLaunch</span>
          </Link>
          <h1 className="font-outfit font-black text-3xl text-white mb-2">Create Your Account</h1>
          <p className="text-gray-400">Already have one?{' '}
            <Link href="/auth/login" className="text-violet-400 hover:text-violet-300 font-medium">Sign in →</Link>
          </p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <div className="glass-card rounded-2xl p-8">
          {/* Role Selection */}
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-300 mb-3">I want to join as...</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'user', icon: '🚀', title: 'Entrepreneur', desc: 'Discover ideas & grow my business' },
                { value: 'mentor', icon: '🎓', title: 'Mentor', desc: 'Guide others with my expertise' },
              ].map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role: role.value as 'user' | 'mentor' }))}
                  className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                    form.role === role.value
                      ? 'border-violet-500/50 bg-violet-500/10 shadow-lg shadow-violet-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-2xl mb-2">{role.icon}</div>
                  <div className="font-semibold text-white text-sm">{role.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{role.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none"
                  placeholder="Priya Sharma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none"
                  placeholder="Min 6 characters"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none ${
                    form.confirmPassword && form.password !== form.confirmPassword
                      ? 'border-red-500/50'
                      : 'border-white/10'
                  }`}
                  placeholder="Repeat password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Creating Account...
                </>
              ) : (
                `Create ${form.role === 'mentor' ? 'Mentor' : ''} Account →`
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 text-xs mt-6">
            By creating an account, you agree to our{' '}
            <Link href="#" className="text-gray-400 hover:text-white">Terms of Service</Link>
            {' '}and{' '}
            <Link href="#" className="text-gray-400 hover:text-white">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
