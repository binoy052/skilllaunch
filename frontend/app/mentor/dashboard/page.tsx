'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mentorsApi, resourcesApi } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { Session, Resource } from '@/types';
import { PageLoader } from '@/components/LoadingSpinner';

export default function MentorDashboardPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [myResources, setMyResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [resourceForm, setResourceForm] = useState({ title: '', url: '', type: 'video', category: 'general', description: '', duration: '' });
  const [resourceLoading, setResourceLoading] = useState(false);
  const [resourceSuccess, setResourceSuccess] = useState('');
  const [resourceError, setResourceError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    const user = getUser();
    if (user?.role !== 'mentor' && user?.role !== 'admin') { router.push('/dashboard'); return; }

    const load = async () => {
      try {
        const [sessRes, resRes] = await Promise.allSettled([
          mentorsApi.getSessions(),
          resourcesApi.getAllResources({ limit: 50 }),
        ]);
        if (sessRes.status === 'fulfilled') setSessions(sessRes.value.data.data || []);
        if (resRes.status === 'fulfilled') setMyResources(resRes.value.data.data || []);
      } catch { setError('Failed to load dashboard data.'); }
      finally { setLoading(false); }
    };
    load();
  }, [router]);

  const handleSessionAction = async (sessionId: string, status: 'confirmed' | 'cancelled') => {
    setActionLoading(sessionId);
    try {
      const res = await mentorsApi.updateSession(sessionId, { status });
      setSessions((prev) => prev.map((s) => s._id === sessionId ? res.data.data : s));
    } catch { setError('Failed to update session.'); }
    finally { setActionLoading(null); }
  };

  const handleResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResourceLoading(true);
    setResourceError('');
    try {
      const res = await resourcesApi.createResource(resourceForm as any);
      setMyResources((prev) => [res.data.data, ...prev]);
      setResourceSuccess('Resource submitted for review!');
      setResourceForm({ title: '', url: '', type: 'video', category: 'general', description: '', duration: '' });
      setTimeout(() => setResourceSuccess(''), 3000);
    } catch (err: any) {
      setResourceError(err.response?.data?.message || 'Failed to upload resource.');
    } finally {
      setResourceLoading(false);
    }
  };

  const pendingSessions = sessions.filter((s) => s.status === 'pending');
  const upcomingSessions = sessions.filter((s) => s.status === 'confirmed');
  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const totalRating = sessions.filter((s) => s.rating).reduce((acc, s) => acc + (s.rating || 0), 0);
  const avgRating = completedSessions.length > 0 ? (totalRating / completedSessions.filter(s => s.rating).length).toFixed(1) : '—';

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-outfit font-black text-3xl text-white">🎓 Mentor Dashboard</h1>
          <p className="text-gray-400 mt-1">Manage your sessions, resources, and mentee interactions</p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Sessions', value: sessions.length, icon: '🎓', color: 'from-violet-500/20 to-indigo-500/20' },
            { label: 'Pending Requests', value: pendingSessions.length, icon: '⏳', color: 'from-amber-500/20 to-orange-500/20' },
            { label: 'Avg Rating', value: avgRating, icon: '⭐', color: 'from-yellow-500/20 to-amber-500/20' },
            { label: 'My Resources', value: myResources.length, icon: '📚', color: 'from-emerald-500/20 to-green-500/20' },
          ].map((stat) => (
            <div key={stat.label} className={`glass-card rounded-2xl p-5 bg-gradient-to-br ${stat.color}`}>
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="font-outfit font-black text-3xl text-white">{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Requests */}
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">⏳ Pending Session Requests</h2>
              {pendingSessions.length === 0 ? (
                <div className="glass-card rounded-2xl p-6 text-center">
                  <p className="text-gray-400 text-sm">No pending requests. Check back later!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingSessions.map((session) => {
                    const user = typeof session.userId === 'object' ? session.userId : null;
                    return (
                      <div key={session._id} className="glass-card rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                              {(user as any)?.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                              <p className="text-white font-medium">{(user as any)?.name || 'User'}</p>
                              <p className="text-gray-400 text-sm">{session.topic}</p>
                              <p className="text-gray-500 text-xs mt-0.5">
                                📅 {new Date(session.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                {session.duration && ` · ${session.duration} min`}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button
                              onClick={() => handleSessionAction(session._id, 'confirmed')}
                              disabled={actionLoading === session._id}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
                            >
                              {actionLoading === session._id ? '...' : '✓ Accept'}
                            </button>
                            <button
                              onClick={() => handleSessionAction(session._id, 'cancelled')}
                              disabled={actionLoading === session._id}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all disabled:opacity-50"
                            >
                              ✗ Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upcoming Sessions */}
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">📅 Upcoming Sessions</h2>
              {upcomingSessions.length === 0 ? (
                <div className="glass-card rounded-2xl p-6 text-center">
                  <p className="text-gray-400 text-sm">No confirmed sessions yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingSessions.map((session) => {
                    const user = typeof session.userId === 'object' ? session.userId : null;
                    return (
                      <div key={session._id} className="glass-card rounded-xl px-5 py-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-sm font-bold text-white">
                          {(user as any)?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium">{(user as any)?.name || 'User'}</p>
                          <p className="text-gray-400 text-sm">{session.topic}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white text-sm font-medium">
                            {new Date(session.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </p>
                          <span className="text-xs text-emerald-400">Confirmed</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* My Resources */}
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">📚 My Resources</h2>
              {myResources.length === 0 ? (
                <div className="glass-card rounded-2xl p-6 text-center">
                  <p className="text-gray-400 text-sm">No resources uploaded yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myResources.slice(0, 5).map((resource) => (
                    <div key={resource._id} className="glass-card rounded-xl px-5 py-4 flex items-center gap-3">
                      <span className="text-xl">{resource.type === 'video' ? '🎥' : resource.type === 'article' ? '📝' : '✅'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{resource.title}</p>
                        <p className="text-gray-500 text-xs capitalize">{resource.type} · {resource.category}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        resource.isApproved
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}>
                        {resource.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upload Resource Form */}
          <div>
            <h2 className="font-outfit font-bold text-xl text-white mb-4">📤 Upload Resource</h2>
            <div className="glass-card rounded-2xl p-6 sticky top-24">
              {resourceSuccess && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                  {resourceSuccess}
                </div>
              )}
              {resourceError && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {resourceError}
                </div>
              )}
              <form onSubmit={handleResourceSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Title *</label>
                  <input
                    type="text"
                    required
                    value={resourceForm.title}
                    onChange={(e) => setResourceForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                    placeholder="Resource title"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">URL *</label>
                  <input
                    type="url"
                    required
                    value={resourceForm.url}
                    onChange={(e) => setResourceForm((p) => ({ ...p, url: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Type *</label>
                    <select
                      value={resourceForm.type}
                      onChange={(e) => setResourceForm((p) => ({ ...p, type: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 focus:border-violet-500/50 outline-none text-sm"
                    >
                      {['video', 'article', 'checklist', 'template', 'tool'].map((t) => (
                        <option key={t} value={t} className="bg-[#111118] capitalize">{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Category *</label>
                    <select
                      value={resourceForm.category}
                      onChange={(e) => setResourceForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 focus:border-violet-500/50 outline-none text-sm"
                    >
                      {['general', 'tailoring', 'food', 'digital', 'repair', 'crafts', 'education', 'beauty', 'agriculture'].map((c) => (
                        <option key={c} value={c} className="bg-[#111118] capitalize">{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Duration</label>
                  <input
                    type="text"
                    value={resourceForm.duration}
                    onChange={(e) => setResourceForm((p) => ({ ...p, duration: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                    placeholder="e.g. 15 min"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Description *</label>
                  <textarea
                    required
                    value={resourceForm.description}
                    onChange={(e) => setResourceForm((p) => ({ ...p, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm resize-none"
                    placeholder="Describe this resource..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={resourceLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  {resourceLoading ? (
                    <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Submitting...</>
                  ) : '📤 Submit Resource'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
