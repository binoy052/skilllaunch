'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ideasApi } from '@/lib/api';
import { BusinessIdea } from '@/types';
import IdeaCard from '@/components/IdeaCard';
import LoadingSpinner from '@/components/LoadingSpinner';

const CATEGORIES = ['all', 'tailoring', 'food', 'digital', 'repair', 'crafts', 'education', 'beauty', 'agriculture', 'retail', 'health'];
const DIFFICULTIES = ['all', 'beginner', 'intermediate', 'advanced'];
const COST_OPTIONS = ['all', '< 5K', '5K-20K', '20K-50K', '50K+'];

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl skeleton" />
        <div className="w-20 h-5 rounded-full skeleton" />
      </div>
      <div className="h-5 rounded-lg skeleton mb-2" />
      <div className="h-4 rounded-lg skeleton mb-1 w-3/4" />
      <div className="h-4 rounded-lg skeleton w-1/2 mb-4" />
      <div className="grid grid-cols-2 gap-2">
        <div className="h-14 rounded-lg skeleton" />
        <div className="h-14 rounded-lg skeleton" />
        <div className="h-10 rounded-lg skeleton col-span-2" />
      </div>
    </div>
  );
}

function IdeasContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const LIMIT = 12;

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    difficulty: 'all',
    startupCost: searchParams.get('startupCost') || 'all',
    search: searchParams.get('search') || '',
  });

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.difficulty !== 'all') params.difficulty = filters.difficulty;
      if (filters.startupCost !== 'all') params.startupCost = filters.startupCost;
      if (filters.search) params.search = filters.search;

      const res = await ideasApi.getAllIdeas(params as any);
      setIdeas(res.data.data || []);
      setTotal(res.data.pagination?.total || res.data.count || 0);
    } catch (err) {
      console.error(err);
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const totalPages = Math.ceil(total / LIMIT);

  const FilterSection = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
            placeholder="Search ideas..."
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">Category</label>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="category"
                value={cat}
                checked={filters.category === cat}
                onChange={() => setFilters((p) => ({ ...p, category: cat }))}
                className="accent-violet-500"
              />
              <span className={`text-sm capitalize transition-colors ${filters.category === cat ? 'text-violet-400' : 'text-gray-400 group-hover:text-white'}`}>
                {cat === 'all' ? 'All Categories' : cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">Difficulty</label>
        <div className="space-y-1.5">
          {DIFFICULTIES.map((d) => (
            <label key={d} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="difficulty"
                value={d}
                checked={filters.difficulty === d}
                onChange={() => setFilters((p) => ({ ...p, difficulty: d }))}
                className="accent-violet-500"
              />
              <span className={`text-sm capitalize transition-colors ${filters.difficulty === d ? 'text-violet-400' : 'text-gray-400 group-hover:text-white'}`}>
                {d === 'all' ? 'All Levels' : d}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Cost */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">Startup Cost</label>
        <div className="space-y-1.5">
          {COST_OPTIONS.map((c) => (
            <label key={c} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="cost"
                value={c}
                checked={filters.startupCost === c}
                onChange={() => setFilters((p) => ({ ...p, startupCost: c }))}
                className="accent-violet-500"
              />
              <span className={`text-sm transition-colors ${filters.startupCost === c ? 'text-violet-400' : 'text-gray-400 group-hover:text-white'}`}>
                {c === 'all' ? 'Any Budget' : `₹${c}`}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={() => setFilters({ category: 'all', difficulty: 'all', startupCost: 'all', search: '' })}
        className="w-full py-2 rounded-xl text-sm text-gray-400 border border-white/10 hover:bg-white/5 hover:text-white transition-all"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-outfit font-black text-3xl sm:text-4xl text-white mb-2">
            Business <span className="gradient-text">Ideas Explorer</span>
          </h1>
          <p className="text-gray-400">Discover {total > 0 ? `${total}+` : ''} curated business opportunities matched to your skills</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile filter toggle */}
        <button
          className="lg:hidden w-full mb-4 flex items-center justify-between px-4 py-3 glass-card rounded-xl text-sm text-gray-300"
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </span>
          <svg className={`w-4 h-4 transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {mobileFiltersOpen && (
          <div className="lg:hidden glass-card rounded-2xl p-5 mb-6">
            <FilterSection />
          </div>
        )}

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="glass-card rounded-2xl p-5 sticky top-24">
              <h2 className="font-outfit font-bold text-white mb-5">Filters</h2>
              <FilterSection />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Results header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-400">
                {loading ? 'Loading...' : `${ideas.length > 0 ? `Showing ${ideas.length} of ${total}` : '0'} ideas`}
              </p>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : ideas.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="font-outfit font-bold text-xl text-white mb-2">No ideas found</h3>
                <p className="text-gray-400 mb-6">Try adjusting your filters or search term.</p>
                <button
                  onClick={() => setFilters({ category: 'all', difficulty: 'all', startupCost: 'all', search: '' })}
                  className="px-6 py-2.5 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/30 hover:bg-violet-500/30 transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {ideas.map((idea) => (
                    <IdeaCard key={idea._id} idea={idea} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-xl text-sm text-gray-300 border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      ← Prev
                    </button>
                    {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                      const p = i + 1;
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                            page === p
                              ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                              : 'text-gray-400 border border-white/10 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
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
      </div>
    </div>
  );
}

export default function IdeasPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    }>
      <IdeasContent />
    </Suspense>
  );
}
