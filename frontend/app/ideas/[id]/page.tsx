'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ideasApi, roadmapsApi, resourcesApi, progressApi, usersApi } from '@/lib/api';
import { BusinessIdea, Roadmap, Resource, Progress } from '@/types';
import { isAuthenticated } from '@/lib/auth';
import LoadingSpinner, { PageLoader } from '@/components/LoadingSpinner';
import RoadmapTimeline from '@/components/RoadmapTimeline';
import ResourceCard from '@/components/ResourceCard';

const difficultyConfig: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  intermediate: { label: 'Intermediate', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  advanced: { label: 'Advanced', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

const categoryEmojis: Record<string, string> = {
  tailoring: '🧵', food: '🍳', digital: '💻', repair: '🔧',
  crafts: '🎨', education: '📚', beauty: '💅', agriculture: '🌱', default: '💡',
};

export default function IdeaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [idea, setIdea] = useState<BusinessIdea | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'roadmap' | 'resources'>('overview');
  const [bookmarked, setBookmarked] = useState(false);
  const [startLoading, setStartLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [ideaRes, roadmapRes] = await Promise.allSettled([
          ideasApi.getIdeaById(id),
          roadmapsApi.getRoadmapByIdeaId(id),
        ]);

        if (ideaRes.status === 'fulfilled') setIdea(ideaRes.value.data.data);
        if (roadmapRes.status === 'fulfilled') {
          const rm = roadmapRes.value.data.data;
          setRoadmap(rm);
          if (isAuthenticated() && rm?._id) {
            try {
              const progRes = await progressApi.getRoadmapProgress(rm._id);
              setProgress(progRes.data.data);
            } catch {}
          }
        }

        // Fetch related resources
        try {
          const resRes = await resourcesApi.getAllResources({ category: ideaRes.status === 'fulfilled' ? ideaRes.value.data.data.category : undefined, limit: 6 });
          setResources(resRes.data.data || []);
        } catch {}
      } catch (err) {
        setError('Failed to load idea details.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStepToggle = async (phaseId: string, stepId: string, isCompleted: boolean) => {
    if (!roadmap) return;
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    try {
      const res = await progressApi.updateStepProgress(roadmap._id, phaseId, stepId, isCompleted);
      setProgress(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartJourney = async () => {
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    setStartLoading(true);
    try {
      if (roadmap) {
        router.push(`/ideas/${id}?tab=roadmap`);
        setActiveTab('roadmap');
      }
    } finally {
      setStartLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    try {
      if (bookmarked) {
        await usersApi.removeBookmark(id);
        setBookmarked(false);
      } else {
        await usersApi.addBookmark(id);
        setBookmarked(true);
      }
    } catch {}
  };

  if (loading) return <PageLoader />;
  if (!idea) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="font-outfit font-bold text-2xl text-white mb-2">Idea not found</h2>
        <button onClick={() => router.push('/ideas')} className="mt-4 px-6 py-2.5 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/30">
          ← Back to Ideas
        </button>
      </div>
    </div>
  );

  const emoji = categoryEmojis[idea.category?.toLowerCase()] || categoryEmojis.default;
  const difficulty = difficultyConfig[idea.difficulty] || difficultyConfig.beginner;

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <div className="relative border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 to-[#0A0A0F]" />
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <button onClick={() => router.push('/ideas')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Ideas
          </button>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main info */}
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center text-4xl">
                  {emoji}
                </div>
                <div>
                  <span className="text-xs text-violet-400 capitalize mb-1 block">{idea.category}</span>
                  <h1 className="font-outfit font-black text-3xl sm:text-4xl text-white">{idea.title}</h1>
                </div>
              </div>
              <p className="text-gray-300 text-lg mb-6 leading-relaxed">{idea.shortDescription}</p>

              {/* Badges */}
              <div className="flex flex-wrap gap-3">
                <span className={`text-sm px-3 py-1.5 rounded-xl border font-medium ${difficulty.color}`}>
                  {difficulty.label}
                </span>
                <span className="text-sm px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 font-medium">
                  💰 {idea.startupCost}
                </span>
                <span className="text-sm px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium">
                  📈 {idea.earningRange}
                </span>
                <span className="text-sm px-3 py-1.5 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/30 font-medium">
                  ⏱ {idea.timeToLaunch}
                </span>
              </div>
            </div>

            {/* Sticky action card */}
            <div className="lg:w-72 flex-shrink-0">
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <button
                  onClick={handleStartJourney}
                  disabled={startLoading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2"
                >
                  {startLoading ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> : '🗺️ Start This Journey'}
                </button>
                <button
                  onClick={handleBookmark}
                  className={`w-full py-3 rounded-xl border font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                    bookmarked ? 'border-amber-500/50 bg-amber-500/10 text-amber-400' : 'border-white/10 text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <svg className="w-4 h-4" fill={bookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  {bookmarked ? 'Bookmarked' : 'Save for Later'}
                </button>
                <div className="pt-2 border-t border-white/10">
                  <p className="text-xs text-gray-500 text-center">Share this idea</p>
                  <div className="flex justify-center gap-3 mt-2">
                    {['🔗', '📱', '✉️'].map((icon, i) => (
                      <button key={i} className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-sm">
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            {(['overview', 'roadmap', 'resources'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-4 text-sm font-medium capitalize border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-violet-500 text-violet-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'overview' ? '📋 Overview' : tab === 'roadmap' ? '🗺️ Roadmap' : '📚 Resources'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {activeTab === 'overview' && (
          <div className="max-w-3xl space-y-8">
            <div>
              <h2 className="font-outfit font-bold text-xl text-white mb-4">About This Business</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{idea.description || idea.shortDescription}</p>
            </div>
            {idea.requiredSkills?.length > 0 && (
              <div>
                <h3 className="font-outfit font-bold text-lg text-white mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {idea.requiredSkills.map((skill) => (
                    <span key={typeof skill === 'string' ? skill : skill._id} className="px-3 py-1.5 rounded-xl bg-violet-500/10 text-violet-300 border border-violet-500/20 text-sm">
                      {typeof skill === 'string' ? skill : skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {idea.tags?.length > 0 && (
              <div>
                <h3 className="font-outfit font-bold text-lg text-white mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {idea.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-lg bg-white/5 text-gray-400 border border-white/10 text-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="max-w-3xl">
            {roadmap ? (
              <>
                <div className="mb-6">
                  <h2 className="font-outfit font-bold text-xl text-white mb-1">{roadmap.title}</h2>
                  {roadmap.description && <p className="text-gray-400">{roadmap.description}</p>}
                  {progress && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${progress.overallPercent || 0}%` }} />
                      </div>
                      <span className="text-sm text-violet-400 font-medium">{progress.overallPercent || 0}% Complete</span>
                    </div>
                  )}
                </div>
                <RoadmapTimeline
                  roadmap={roadmap}
                  progress={progress || undefined}
                  onStepToggle={handleStepToggle}
                  readonly={!isAuthenticated()}
                />
              </>
            ) : (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🗺️</div>
                <h3 className="font-outfit font-bold text-xl text-white mb-2">Roadmap Coming Soon</h3>
                <p className="text-gray-400">Our experts are crafting the perfect roadmap for this idea.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div>
            <h2 className="font-outfit font-bold text-xl text-white mb-6">Training Resources</h2>
            {resources.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {resources.map((res) => <ResourceCard key={res._id} resource={res} />)}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">📚</div>
                <p className="text-gray-400">No resources found for this category yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
