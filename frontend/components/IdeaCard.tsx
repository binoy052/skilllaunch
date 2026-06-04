'use client';

import { useRouter } from 'next/navigation';
import { BusinessIdea } from '@/types';
import { usersApi } from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import { useState } from 'react';

const categoryEmojis: Record<string, string> = {
  tailoring: '🧵',
  food: '🍳',
  digital: '💻',
  repair: '🔧',
  crafts: '🎨',
  education: '📚',
  beauty: '💅',
  agriculture: '🌱',
  retail: '🛍️',
  finance: '💰',
  health: '🏥',
  transport: '🚗',
  default: '💡',
};

const difficultyConfig: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  intermediate: { label: 'Intermediate', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  advanced: { label: 'Advanced', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

interface IdeaCardProps {
  idea: BusinessIdea;
  bookmarked?: boolean;
  onBookmarkToggle?: (ideaId: string, newState: boolean) => void;
}

export default function IdeaCard({ idea, bookmarked = false, onBookmarkToggle }: IdeaCardProps) {
  const router = useRouter();
  const [isBookmarked, setIsBookmarked] = useState(bookmarked);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const emoji = categoryEmojis[idea.category?.toLowerCase()] || categoryEmojis.default;
  const difficulty = difficultyConfig[idea.difficulty] || difficultyConfig.beginner;

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    setBookmarkLoading(true);
    try {
      if (isBookmarked) {
        await usersApi.removeBookmark(idea._id);
        setIsBookmarked(false);
        onBookmarkToggle?.(idea._id, false);
      } else {
        await usersApi.addBookmark(idea._id);
        setIsBookmarked(true);
        onBookmarkToggle?.(idea._id, true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  return (
    <div
      onClick={() => router.push(`/ideas/${idea._id}`)}
      className="glass-card rounded-2xl p-5 cursor-pointer group hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30 transition-all duration-300 flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
            {emoji}
          </div>
          <div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${difficulty.color}`}>
              {difficulty.label}
            </span>
          </div>
        </div>
        <button
          onClick={handleBookmark}
          disabled={bookmarkLoading}
          className={`p-2 rounded-lg transition-all duration-200 ${
            isBookmarked
              ? 'text-amber-400 bg-amber-500/10'
              : 'text-gray-500 hover:text-amber-400 hover:bg-amber-500/10'
          }`}
          title={isBookmarked ? 'Remove bookmark' : 'Bookmark this idea'}
        >
          <svg className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <h3 className="font-outfit font-bold text-white text-lg mb-2 group-hover:text-violet-300 transition-colors line-clamp-2">
        {idea.title}
      </h3>
      <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-1">{idea.shortDescription}</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white/5 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 mb-0.5">Startup Cost</p>
          <p className="text-xs font-semibold text-amber-400">{idea.startupCost}</p>
        </div>
        <div className="bg-white/5 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 mb-0.5">Earning Range</p>
          <p className="text-xs font-semibold text-emerald-400">{idea.earningRange}</p>
        </div>
        <div className="bg-white/5 rounded-lg px-3 py-2 col-span-2">
          <p className="text-xs text-gray-500 mb-0.5">Time to Launch</p>
          <p className="text-xs font-semibold text-violet-400">{idea.timeToLaunch}</p>
        </div>
      </div>

      {/* Category chip */}
      <div className="flex items-center justify-between">
        <span className="text-xs px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 capitalize">
          {idea.category}
        </span>
        <span className="text-xs text-gray-500 group-hover:text-violet-400 transition-colors flex items-center gap-1">
          View Details
          <svg className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </div>
  );
}
