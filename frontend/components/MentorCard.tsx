'use client';

import { useRouter } from 'next/navigation';
import { Mentor } from '@/types';

interface MentorCardProps {
  mentor: Mentor;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-600'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-400 ml-1">{rating?.toFixed(1)}</span>
    </div>
  );
}

export default function MentorCard({ mentor }: MentorCardProps) {
  const router = useRouter();

  const availabilityConfig = {
    available: { label: 'Available', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    busy: { label: 'Busy', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    unavailable: { label: 'Unavailable', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  };

  const availability = availabilityConfig[mentor.availability] || availabilityConfig.unavailable;
  const name = mentor.name || (typeof mentor.userId === 'object' ? mentor.userId?.name : 'Unknown');
  const initials = name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'M';

  return (
    <div className="glass-card rounded-2xl p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30 transition-all duration-300 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative flex-shrink-0">
          {mentor.avatar ? (
            <img
              src={mentor.avatar}
              alt={name}
              className="w-14 h-14 rounded-full object-cover ring-2 ring-violet-500/50 ring-offset-2 ring-offset-[#111118]"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-lg font-bold text-white ring-2 ring-violet-500/50 ring-offset-2 ring-offset-[#111118]">
              {initials}
            </div>
          )}
          <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#111118] ${
            mentor.availability === 'available' ? 'bg-emerald-400' :
            mentor.availability === 'busy' ? 'bg-amber-400' : 'bg-gray-500'
          }`} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-outfit font-bold text-white text-base truncate">{name}</h3>
          <StarRating rating={mentor.rating || 0} />
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs px-2 py-0.5 rounded-full border ${availability.color}`}>
              {availability.label}
            </span>
          </div>
        </div>
      </div>

      {/* Bio */}
      {mentor.bio && (
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{mentor.bio}</p>
      )}

      {/* Expertise tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {mentor.expertise?.slice(0, 3).map((exp) => (
          <span
            key={exp}
            className="text-xs px-2 py-1 rounded-lg bg-violet-500/10 text-violet-300 border border-violet-500/20"
          >
            {exp}
          </span>
        ))}
        {(mentor.expertise?.length || 0) > 3 && (
          <span className="text-xs px-2 py-1 rounded-lg bg-white/5 text-gray-400 border border-white/10">
            +{mentor.expertise.length - 3}
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white/5 rounded-lg px-3 py-2 text-center">
          <p className="text-xs text-gray-500">Experience</p>
          <p className="text-sm font-bold text-white">{mentor.experience}yr{mentor.experience !== 1 ? 's' : ''}</p>
        </div>
        <div className="bg-white/5 rounded-lg px-3 py-2 text-center">
          <p className="text-xs text-gray-500">Session Rate</p>
          <p className="text-sm font-bold text-amber-400">
            {mentor.sessionRate === 0 ? 'Free' : `₹${mentor.sessionRate}/hr`}
          </p>
        </div>
      </div>

      {/* Book button */}
      <button
        onClick={() => router.push(`/mentors/${mentor._id}`)}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all duration-200 shadow-lg shadow-violet-500/25 mt-auto"
      >
        Book a Session
      </button>
    </div>
  );
}
