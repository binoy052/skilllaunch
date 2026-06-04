'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usersApi } from '@/lib/api';
import { isAuthenticated, getUser, logout } from '@/lib/auth';
import { DashboardData } from '@/types';
import { PageLoader } from '@/components/LoadingSpinner';
import ProgressRing from '@/components/ProgressRing';
import Link from 'next/link';

const categoryEmojis: Record<string, string> = {
  tailoring: '🧵', food: '🍳', digital: '💻', repair: '🔧',
  crafts: '🎨', education: '📚', beauty: '💅', agriculture: '🌱', default: '💡',
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    const load = async () => {
      try {
        const res = await usersApi.getDashboard();
        setData(res.data.data);
        setEditName(res.data.data.user?.name || '');
      } catch (err: any) {
        setError('Failed to load dashboard. Please refresh.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const handleSaveProfile = async () => {
    if (!data?.user) return;
    setSaveLoading(true);
    try {
      await usersApi.updateProfile(data.user._id, { name: editName });
      setData((prev) => prev ? { ...prev, user: { ...prev.user, name: editName } } : prev);
      setEditMode(false);
    } catch {
      setError('Failed to update profile.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!data) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <p className="text-gray-400">{error || 'Something went wrong.'}</p>
        <button onClick={() => router.push('/')} className="mt-4 px-6 py-2 rounded-xl bg-violet-500/20 text-violet-400">Go Home</button>
      </div>
    </div>
  );

  const { user, activeRoadmaps = [], bookmarks = [], upcomingSessions = [], recentResources = [], stats } = data;

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-gray-400 text-sm">Welcome back 👋</p>
            <div className="flex items-center gap-3">
              {editMode ? (
                <div className="flex items-center gap-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="px-3 py-1 rounded-lg bg-white/5 border border-violet-500/50 text-white outline-none text-2xl font-bold"
                  />
                  <button onClick={handleSaveProfile} disabled={saveLoading} className="px-3 py-1 rounded-lg bg-violet-500/20 text-violet-400 text-sm border border-violet-500/30">
                    {saveLoading ? '...' : 'Save'}
                  </button>
                  <button onClick={() => setEditMode(false)} className="px-3 py-1 rounded-lg bg-white/5 text-gray-400 text-sm">Cancel</button>
                </div>
              ) : (
                <>
                  <h1 className="font-outfit font-black text-2xl sm:text-3xl text-white">{user.name}</h1>
                  <button onClick={() => setEditMode(true)} className="text-gray-500 hover:text-violet-400 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </>
              )}
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30 capitalize">{user.role}</span>
          </div>
          <div className="flex gap-3">
            {user.role === 'mentor' && (
              <Link href="/mentor/dashboard" className="px-4 py-2 rounded-xl text-sm font-medium bg-violet-500/20 text-violet-400 border border-violet-500/30 hover:bg-violet-500/30 transition-all">
                🎓 Mentor Dashboard
              </Link>
            )}
            <button onClick={logout} className="px-4 py-2 rounded-xl text-sm font-medium text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Roadmaps', value: stats?.activeRoadmaps ?? activeRoadmaps.length, icon: '🗺️', color: 'from-violet-500/20 to-indigo-500/20' },
            { label: 'Completed', value: stats?.completedRoadmaps ?? 0, icon: '✅', color: 'from-emerald-500/20 to-green-500/20' },
            { label: 'Bookmarks', value: stats?.bookmarks ?? bookmarks.length, icon: '🔖', color: 'from-amber-500/20 to-orange-500/20' },
            { label: 'Sessions', value: stats?.sessions ?? upcomingSessions.length, icon: '🎓', color: 'from-blue-500/20 to-cyan-500/20' },
          ].map((stat) => (
            <div key={stat.label} className={`glass-card rounded-2xl p-5 bg-gradient-to-br ${stat.color}`}>
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="font-outfit font-black text-3xl text-white">{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Roadmaps */}
          <div className="lg:col-span-2">
            <h2 className="font-outfit font-bold text-xl text-white mb-4">🗺️ Active Roadmaps</h2>
            {activeRoadmaps.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="text-gray-400 mb-4">No active roadmaps yet. Start exploring ideas!</p>
                <Link href="/ideas" className="px-5 py-2.5 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/30 text-sm hover:bg-violet-500/30 transition-all">
                  Explore Ideas
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {activeRoadmaps.map(({ idea, progress, roadmap }) => (
                  <div key={progress._id} className="glass-card rounded-2xl p-5 flex items-center gap-5 hover:border-violet-500/30 transition-all">
                    <ProgressRing
                      percent={progress.overallPercent || 0}
                      size={70}
                      color="#6C3DE8"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{categoryEmojis[idea.category] || categoryEmojis.default}</span>
                        <h3 className="font-outfit font-bold text-white truncate">{idea.title}</h3>
                      </div>
                      <p className="text-gray-400 text-sm">{roadmap.title}</p>
                      <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${progress.overallPercent || 0}%` }} />
                      </div>
                    </div>
                    <Link
                      href={`/ideas/${idea._id}?tab=roadmap`}
                      className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium bg-violet-500/20 text-violet-400 border border-violet-500/30 hover:bg-violet-500/30 transition-all"
                    >
                      Resume →
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Bookmarks */}
            <h2 className="font-outfit font-bold text-xl text-white mt-8 mb-4">🔖 Saved Ideas</h2>
            {bookmarks.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-gray-400 text-sm">No bookmarked ideas. Browse and save your favorites!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarks.slice(0, 4).map((idea) => (
                  <Link
                    key={idea._id}
                    href={`/ideas/${idea._id}`}
                    className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 hover:border-violet-500/30 transition-all group"
                  >
                    <span className="text-xl">{categoryEmojis[idea.category] || categoryEmojis.default}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate group-hover:text-violet-300 transition-colors">{idea.title}</p>
                      <p className="text-gray-500 text-xs capitalize">{idea.category} · {idea.difficulty}</p>
                    </div>
                    <svg className="w-4 h-4 text-gray-500 group-hover:text-violet-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* Upcoming Sessions */}
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">📅 Upcoming Sessions</h2>
              {upcomingSessions.length === 0 ? (
                <div className="glass-card rounded-2xl p-5 text-center">
                  <div className="text-3xl mb-2">📅</div>
                  <p className="text-gray-400 text-sm mb-3">No sessions scheduled.</p>
                  <Link href="/mentors" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    Find a Mentor →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingSessions.slice(0, 3).map((session) => {
                    const mentor = typeof session.mentorId === 'object' ? session.mentorId : null;
                    return (
                      <div key={session._id} className="glass-card rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                            {mentor?.name?.charAt(0) || 'M'}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{mentor?.name || 'Mentor'}</p>
                            <p className="text-gray-400 text-xs">{session.topic}</p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(session.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border mt-1 inline-block ${
                          session.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                          session.status === 'pending' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                          'bg-gray-500/20 text-gray-400 border-gray-500/30'
                        }`}>
                          {session.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Resources */}
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">📚 Recent Resources</h2>
              {recentResources.length === 0 ? (
                <div className="glass-card rounded-2xl p-5 text-center">
                  <p className="text-gray-400 text-sm">No resources viewed yet.</p>
                  <Link href="/resources" className="text-xs text-violet-400 mt-2 block hover:text-violet-300">
                    Browse Resources →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentResources.slice(0, 4).map((resource) => (
                    <a
                      key={resource._id}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 hover:border-violet-500/30 transition-all group"
                    >
                      <span>{resource.type === 'video' ? '🎥' : resource.type === 'article' ? '📝' : '✅'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate group-hover:text-violet-300 transition-colors">{resource.title}</p>
                        <p className="text-gray-500 text-xs capitalize">{resource.type} · {resource.category}</p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
