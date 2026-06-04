'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(form.email, form.password);
      const { token, user } = res.data.data;
      setToken(token);
      setUser(user);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900 via-indigo-900 to-[#0A0A0F]" />
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-violet-600/30 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl animate-float-delay" />

        <div className="relative z-10 flex flex-col items-center justify-center p-12 text-center">
          <div className="text-6xl mb-6 animate-float">🚀</div>
          <h2 className="font-outfit font-black text-4xl text-white mb-4">
            Welcome Back!
          </h2>
          <p className="text-gray-300 text-lg max-w-sm leading-relaxed">
            Continue your entrepreneurial journey. Your roadmap and mentors are waiting.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-4 w-full max-w-xs">
            {[
              { icon: '🎯', text: '200+ Business Ideas' },
              { icon: '🗺️', text: 'Step-by-step Roadmaps' },
              { icon: '🎓', text: '500+ Expert Mentors' },
            ].map((f) => (
              <div key={f.text} className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 text-left">
                <span className="text-xl">{f.icon}</span>
                <span className="text-white text-sm font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="text-2xl">🚀</span>
              <span className="font-outfit font-bold text-xl gradient-text">SkillLaunch</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="font-outfit font-black text-3xl text-white mb-2">Sign In</h1>
            <p className="text-gray-400">Don't have an account?{' '}
              <Link href="/auth/register" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
                Create one free →
              </Link>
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:bg-white/8 transition-all outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                <Link href="#" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:bg-white/8 transition-all outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In →'
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 text-xs mt-8">
            By continuing, you agree to our{' '}
            <Link href="#" className="text-gray-400 hover:text-white transition-colors">Terms</Link>
            {' '}and{' '}
            <Link href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
