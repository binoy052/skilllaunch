'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi, ideasApi } from '@/lib/api';
import { isAuthenticated, getUser } from '@/lib/auth';
import { AdminStats, User, Mentor, Resource, BusinessIdea, Feedback } from '@/types';
import { PageLoader } from '@/components/LoadingSpinner';

type AdminTab = 'users' | 'mentors' | 'ideas' | 'resources' | 'feedback';

const TABS: { key: AdminTab; label: string; icon: string }[] = [
  { key: 'users', label: 'Users', icon: '👥' },
  { key: 'mentors', label: 'Mentors', icon: '🎓' },
  { key: 'ideas', label: 'Ideas', icon: '💡' },
  { key: 'resources', label: 'Resources', icon: '📚' },
  { key: 'feedback', label: 'Feedback', icon: '💬' },
];

function IdeaModal({ onClose, onCreated }: { onClose: () => void; onCreated: (idea: BusinessIdea) => void }) {
  const [form, setForm] = useState({
    title: '', shortDescription: '', description: '', category: 'food',
    difficulty: 'beginner', startupCost: '< 5K', earningRange: '', timeToLaunch: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await ideasApi.createIdea({ ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) } as any);
      onCreated(res.data.data);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create idea.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-card-strong rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-outfit font-bold text-xl text-white">Add New Business Idea</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {error && <div className="mb-4 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Title *</label>
            <input type="text" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="e.g. Tiffin Service" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Short Description *</label>
            <input type="text" required value={form.shortDescription} onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="One-line description" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Full Description</label>
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm resize-none" placeholder="Detailed description..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Category *</label>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 outline-none text-sm">
                {['food', 'tailoring', 'digital', 'repair', 'crafts', 'education', 'beauty', 'agriculture', 'retail', 'health'].map((c) => (
                  <option key={c} value={c} className="bg-[#111118] capitalize">{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Difficulty *</label>
              <select value={form.difficulty} onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 outline-none text-sm">
                {['beginner', 'intermediate', 'advanced'].map((d) => (
                  <option key={d} value={d} className="bg-[#111118] capitalize">{d}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Startup Cost *</label>
              <input type="text" required value={form.startupCost} onChange={(e) => setForm((p) => ({ ...p, startupCost: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="e.g. < 5K" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Earning Range *</label>
              <input type="text" required value={form.earningRange} onChange={(e) => setForm((p) => ({ ...p, earningRange: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="e.g. ₹15K-40K/mo" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Time to Launch *</label>
              <input type="text" required value={form.timeToLaunch} onChange={(e) => setForm((p) => ({ ...p, timeToLaunch: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="e.g. 2-4 weeks" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm" placeholder="cooking, home, startup" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm">
            {loading ? <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Creating...</> : '✨ Create Idea'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pendingMentors, setPendingMentors] = useState<Mentor[]>([]);
  const [verifiedMentors, setVerifiedMentors] = useState<Mentor[]>([]);
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [pendingResources, setPendingResources] = useState<Resource[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [showIdeaModal, setShowIdeaModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    const user = getUser();
    if (user?.role !== 'admin') { router.push('/dashboard'); return; }

    const load = async () => {
      try {
        const [statsRes, usersRes, pmRes, ideasRes, prRes, fbRes] = await Promise.allSettled([
          adminApi.getStats(),
          adminApi.getAllUsers(),
          adminApi.getPendingMentors(),
          ideasApi.getAllIdeas({ limit: 50 }),
          adminApi.getPendingResources(),
          adminApi.getAllFeedback(),
        ]);
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);
        if (usersRes.status === 'fulfilled') setUsers(usersRes.value.data.data || []);
        if (pmRes.status === 'fulfilled') setPendingMentors(pmRes.value.data.data || []);
        if (ideasRes.status === 'fulfilled') setIdeas(ideasRes.value.data.data || []);
        if (prRes.status === 'fulfilled') setPendingResources(prRes.value.data.data || []);
        if (fbRes.status === 'fulfilled') setFeedback(fbRes.value.data.data || []);
      } catch { setError('Failed to load admin data.'); }
      finally { setLoading(false); }
    };
    load();
  }, [router]);

  const handleToggleUser = async (userId: string) => {
    setActionLoading(userId);
    try {
      const res = await adminApi.toggleUserStatus(userId);
      setUsers((prev) => prev.map((u) => u._id === userId ? res.data.data : u));
    } catch { setError('Failed to toggle user status.'); }
    finally { setActionLoading(null); }
  };

  const handleVerifyMentor = async (mentorId: string) => {
    setActionLoading(mentorId);
    try {
      const res = await adminApi.verifyMentor(mentorId);
      setPendingMentors((prev) => prev.filter((m) => m._id !== mentorId));
      setVerifiedMentors((prev) => [res.data.data, ...prev]);
    } catch { setError('Failed to verify mentor.'); }
    finally { setActionLoading(null); }
  };

  const handleApproveResource = async (resourceId: string) => {
    setActionLoading(resourceId);
    try {
      await adminApi.approveResource(resourceId);
      setPendingResources((prev) => prev.filter((r) => r._id !== resourceId));
    } catch { setError('Failed to approve resource.'); }
    finally { setActionLoading(null); }
  };

  const handleDeleteResource = async (resourceId: string) => {
    setActionLoading(resourceId);
    try {
      await adminApi.deleteResource(resourceId);
      setPendingResources((prev) => prev.filter((r) => r._id !== resourceId));
    } catch { setError('Failed to delete resource.'); }
    finally { setActionLoading(null); }
  };

  const handleDeleteIdea = async (ideaId: string) => {
    setActionLoading(ideaId);
    try {
      await adminApi.deleteIdea(ideaId);
      setIdeas((prev) => prev.filter((i) => i._id !== ideaId));
    } catch { setError('Failed to delete idea.'); }
    finally { setActionLoading(null); }
  };

  const handleApproveIdea = async (ideaId: string) => {
    setActionLoading(ideaId);
    try {
      const res = await adminApi.approveIdea(ideaId);
      setIdeas((prev) => prev.map((i) => i._id === ideaId ? res.data.data : i));
    } catch { setError('Failed to approve idea.'); }
    finally { setActionLoading(null); }
  };

  const filteredUsers = users.filter((u) =>
    !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen pt-20 pb-12">
      {showIdeaModal && (
        <IdeaModal
          onClose={() => setShowIdeaModal(false)}
          onCreated={(idea) => setIdeas((prev) => [idea, ...prev])}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-outfit font-black text-3xl text-white">⚙️ Admin Dashboard</h1>
          <p className="text-gray-400 mt-1">Manage the SkillLaunch platform</p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center justify-between">
            {error}
            <button onClick={() => setError('')} className="ml-4 text-red-300 hover:text-red-200">✕</button>
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {[
              { label: 'Users', value: stats.totalUsers, icon: '👥', color: 'text-violet-400' },
              { label: 'Mentors', value: stats.totalMentors, icon: '🎓', color: 'text-blue-400' },
              { label: 'Ideas', value: stats.totalIdeas, icon: '💡', color: 'text-amber-400' },
              { label: 'Resources', value: stats.totalResources, icon: '📚', color: 'text-emerald-400' },
              { label: 'Pending Mentors', value: stats.pendingMentors, icon: '⏳', color: 'text-orange-400' },
              { label: 'Pending Resources', value: stats.pendingResources, icon: '📥', color: 'text-pink-400' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-xl p-4 text-center">
                <div className="text-xl mb-1">{stat.icon}</div>
                <div className={`font-outfit font-black text-2xl ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.key
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.icon} {tab.label}
              {tab.key === 'mentors' && pendingMentors.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500/30 text-amber-400 text-xs">{pendingMentors.length}</span>
              )}
              {tab.key === 'resources' && pendingResources.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500/30 text-amber-400 text-xs">{pendingResources.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab: Users */}
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-4 gap-4">
              <div className="relative flex-1 max-w-sm">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 outline-none text-sm"
                  placeholder="Search users..."
                />
              </div>
              <p className="text-sm text-gray-400">{filteredUsers.length} users</p>
            </div>
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Joined</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-white/3 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                              {user.name?.charAt(0)}
                            </div>
                            <span className="text-white text-sm font-medium">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm">{user.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                            user.role === 'admin' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                            user.role === 'mentor' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                            'bg-gray-500/20 text-gray-400 border-gray-500/30'
                          }`}>{user.role}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${
                            user.isActive ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'
                          }`}>
                            {user.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm">
                          {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleUser(user._id)}
                            disabled={actionLoading === user._id}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all disabled:opacity-50 ${
                              user.isActive
                                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                            }`}
                          >
                            {actionLoading === user._id ? '...' : user.isActive ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Mentors */}
        {activeTab === 'mentors' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-outfit font-bold text-lg text-white mb-4">⏳ Pending Verification ({pendingMentors.length})</h2>
              {pendingMentors.length === 0 ? (
                <div className="glass-card rounded-2xl p-6 text-center">
                  <p className="text-gray-400 text-sm">No pending mentor verifications.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {pendingMentors.map((mentor) => {
                    const name = mentor.name || (typeof mentor.userId === 'object' ? (mentor.userId as any)?.name : 'Mentor');
                    return (
                      <div key={mentor._id} className="glass-card rounded-2xl p-5">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                            {name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white font-medium">{name}</p>
                            <p className="text-gray-400 text-xs">{mentor.experience} years · {mentor.sessionRate === 0 ? 'Free' : `₹${mentor.sessionRate}/hr`}</p>
                          </div>
                        </div>
                        {mentor.expertise?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {mentor.expertise.slice(0, 3).map((exp) => (
                              <span key={exp} className="text-xs px-2 py-0.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20">{exp}</span>
                            ))}
                          </div>
                        )}
                        <button
                          onClick={() => handleVerifyMentor(mentor._id)}
                          disabled={actionLoading === mentor._id}
                          className="w-full py-2 rounded-xl text-sm font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
                        >
                          {actionLoading === mentor._id ? '...' : '✓ Verify Mentor'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Ideas */}
        {activeTab === 'ideas' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-outfit font-bold text-lg text-white">All Ideas ({ideas.length})</h2>
              <button
                onClick={() => setShowIdeaModal(true)}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:opacity-90 transition-all"
              >
                + Add New Idea
              </button>
            </div>
            <div className="space-y-3">
              {ideas.map((idea) => (
                <div key={idea._id} className="glass-card rounded-xl px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white text-sm">{idea.title}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full border capitalize ${
                        idea.difficulty === 'beginner' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                        idea.difficulty === 'intermediate' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                        'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}>{idea.difficulty}</span>
                    </div>
                    <p className="text-gray-400 text-xs mt-0.5 capitalize">{idea.category} · {idea.startupCost}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                      idea.isApproved ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    }`}>
                      {idea.isApproved ? 'Approved' : 'Pending'}
                    </span>
                    {!idea.isApproved && (
                      <button
                        onClick={() => handleApproveIdea(idea._id)}
                        disabled={actionLoading === idea._id}
                        className="px-2 py-1 rounded-lg text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
                      >
                        {actionLoading === idea._id ? '...' : '✓'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteIdea(idea._id)}
                      disabled={actionLoading === idea._id}
                      className="px-2 py-1 rounded-lg text-xs bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all disabled:opacity-50"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Resources */}
        {activeTab === 'resources' && (
          <div>
            <h2 className="font-outfit font-bold text-lg text-white mb-4">📥 Pending Approval ({pendingResources.length})</h2>
            {pendingResources.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-gray-400 text-sm">No resources pending approval.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingResources.map((resource) => (
                  <div key={resource._id} className="glass-card rounded-xl px-5 py-4 flex items-center gap-4">
                    <span className="text-xl">{resource.type === 'video' ? '🎥' : resource.type === 'article' ? '📝' : '✅'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">{resource.title}</p>
                      <p className="text-gray-400 text-xs capitalize">{resource.type} · {resource.category}</p>
                      <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-violet-400 text-xs hover:text-violet-300 truncate block max-w-xs">{resource.url}</a>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveResource(resource._id)}
                        disabled={actionLoading === resource._id}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 disabled:opacity-50"
                      >
                        {actionLoading === resource._id ? '...' : '✓ Approve'}
                      </button>
                      <button
                        onClick={() => handleDeleteResource(resource._id)}
                        disabled={actionLoading === resource._id}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 disabled:opacity-50"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Feedback */}
        {activeTab === 'feedback' && (
          <div>
            <h2 className="font-outfit font-bold text-lg text-white mb-4">💬 User Feedback ({feedback.length})</h2>
            {feedback.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-gray-400 text-sm">No feedback yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {feedback.map((fb) => {
                  const user = typeof fb.userId === 'object' ? fb.userId : null;
                  return (
                    <div key={fb._id} className="glass-card rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                            {(user as any)?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{(user as any)?.name || 'Anonymous'}</p>
                            <p className="text-gray-500 text-xs capitalize">{fb.type} feedback</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map((star) => (
                            <svg key={star} className={`w-4 h-4 ${star <= fb.rating ? 'text-amber-400' : 'text-gray-600'}`} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm italic">"{fb.comment}"</p>
                      <p className="text-gray-500 text-xs mt-2">{new Date(fb.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
