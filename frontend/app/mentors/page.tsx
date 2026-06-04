'use client';

import { useEffect, useState, useCallback } from 'react';
import { mentorsApi } from '@/lib/api';
import { Mentor } from '@/types';
import MentorCard from '@/components/MentorCard';

const EXPERTISE_OPTIONS = ['all', 'tailoring', 'food', 'digital marketing', 'web design', 'accounting', 'photography', 'teaching', 'crafts', 'beauty'];
const AVAILABILITY_OPTIONS = ['all', 'available', 'busy'];

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-full skeleton" />
        <div className="flex-1">
          <div className="h-4 rounded skeleton mb-2 w-3/4" />
          <div className="h-3 rounded skeleton w-1/2" />
        </div>
      </div>
      <div className="h-8 rounded-lg skeleton mb-4" />
      <div className="flex gap-2 mb-4">
        <div className="h-6 w-20 rounded-lg skeleton" />
        <div className="h-6 w-16 rounded-lg skeleton" />
      </div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="h-14 rounded-lg skeleton" />
        <div className="h-14 rounded-lg skeleton" />
      </div>
      <div className="h-10 rounded-xl skeleton" />
    </div>
  );
}

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expertise, setExpertise] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 12;

  const fetchMentors = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (expertise !== 'all') params.expertise = expertise;
      if (availability !== 'all') params.availability = availability;
      if (search) params.search = search;

      const res = await mentorsApi.getAllMentors(params as any);
      setMentors(res.data.data || []);
      setTotal(res.data.pagination?.total || res.data.count || 0);
    } catch {
      setMentors([]);
    } finally {
      setLoading(false);
    }
  }, [expertise, availability, search, page]);

  useEffect(() => { setPage(1); }, [expertise, availability, search]);
  useEffect(() => { fetchMentors(); }, [fetchMentors]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-violet-400 text-sm font-medium uppercase tracking-widest">Expert Network</span>
          <h1 className="font-outfit font-black text-3xl sm:text-4xl text-white mt-2 mb-2">
            Find Your <span className="gradient-text">Mentor</span>
          </h1>
          <p className="text-gray-400 mb-6">Connect with experienced entrepreneurs who've been in your shoes</p>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                placeholder="Search mentors..."
              />
            </div>
            <select
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 focus:border-violet-500/50 transition-all outline-none text-sm capitalize"
            >
              {EXPERTISE_OPTIONS.map((e) => (
                <option key={e} value={e} className="bg-[#111118]">{e === 'all' ? 'All Expertise' : e}</option>
              ))}
            </select>
          </div>

          {/* Availability filter */}
          <div className="flex gap-2 mt-4">
            {AVAILABILITY_OPTIONS.map((av) => (
              <button
                key={av}
                onClick={() => setAvailability(av)}
                className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${
                  availability === av
                    ? av === 'available' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      av === 'busy' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-gray-400 border border-white/10 hover:text-white hover:border-white/20'
                }`}
              >
                {av === 'all' ? '👥 All' : av === 'available' ? '🟢 Available' : '🟡 Busy'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-400">
            {loading ? 'Loading...' : `${mentors.length > 0 ? `Showing ${mentors.length} of ${total}` : '0'} mentors`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : mentors.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-outfit font-bold text-xl text-white mb-2">No mentors found</h3>
            <p className="text-gray-400">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {mentors.map((mentor) => <MentorCard key={mentor._id} mentor={mentor} />)}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl text-sm text-gray-300 border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ← Prev
                </button>
                {[...Array(Math.min(totalPages, 5))].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                      page === i + 1
                        ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                        : 'text-gray-400 border border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-xl text-sm text-gray-300 border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
