'use client';

import { useEffect, useState, useCallback } from 'react';
import { resourcesApi } from '@/lib/api';
import { Resource } from '@/types';
import ResourceCard from '@/components/ResourceCard';

const TABS = [
  { key: 'all', label: '📦 All' },
  { key: 'video', label: '🎥 Videos' },
  { key: 'article', label: '📝 Articles' },
  { key: 'checklist', label: '✅ Checklists' },
  { key: 'template', label: '📋 Templates' },
];

const CATEGORIES = ['all', 'tailoring', 'food', 'digital', 'repair', 'crafts', 'education', 'beauty', 'agriculture', 'general'];

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl skeleton" />
        <div className="flex gap-2">
          <div className="w-16 h-5 rounded-full skeleton" />
          <div className="w-20 h-5 rounded-full skeleton" />
        </div>
      </div>
      <div className="h-5 rounded-lg skeleton mb-2" />
      <div className="h-4 rounded-lg skeleton mb-1 w-3/4" />
      <div className="h-4 rounded-lg skeleton w-1/2 mb-4" />
      <div className="h-8 rounded-lg skeleton w-1/3 ml-auto" />
    </div>
  );
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 12;

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (activeType !== 'all') params.type = activeType;
      if (activeCategory !== 'all') params.category = activeCategory;
      if (search) params.search = search;

      const res = await resourcesApi.getAllResources(params as any);
      setResources(res.data.data || []);
      setTotal(res.data.pagination?.total || res.data.count || 0);
    } catch {
      setResources([]);
    } finally {
      setLoading(false);
    }
  }, [activeType, activeCategory, search, page]);

  useEffect(() => { setPage(1); }, [activeType, activeCategory, search]);
  useEffect(() => { fetchResources(); }, [fetchResources]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-violet-400 text-sm font-medium uppercase tracking-widest">Learning Hub</span>
              <h1 className="font-outfit font-black text-3xl sm:text-4xl text-white mt-2">
                Training <span className="gradient-text">Resources</span>
              </h1>
              <p className="text-gray-400 mt-2">Curated guides, videos, and tools to grow your business</p>
            </div>
            {/* Search */}
            <div className="relative sm:w-72">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                placeholder="Search resources..."
              />
            </div>
          </div>

          {/* Type Tabs */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveType(tab.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeType === tab.key
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-gray-400 border border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all capitalize ${
                activeCategory === cat
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  : 'text-gray-400 border border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-400">
            {loading ? 'Loading...' : `${resources.length > 0 ? `Showing ${resources.length} of ${total}` : '0'} resources`}
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : resources.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="font-outfit font-bold text-xl text-white mb-2">No resources found</h3>
            <p className="text-gray-400">Try a different type or category.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resources.map((resource) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))}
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
