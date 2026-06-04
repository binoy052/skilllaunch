'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { mentorsApi } from '@/lib/api';
import { Mentor, Session } from '@/types';
import { isAuthenticated } from '@/lib/auth';
import { PageLoader } from '@/components/LoadingSpinner';

function StarRating({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (r: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => interactive && onRate?.(star)}
          onMouseEnter={() => interactive && setHovered(star)}
          onMouseLeave={() => interactive && setHovered(0)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
          disabled={!interactive}
        >
          <svg
            className={`w-5 h-5 ${star <= (interactive ? hovered || rating : rating) ? 'text-amber-400' : 'text-gray-600'}`}
            fill="currentColor" viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export default function MentorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({ topic: '', scheduledDate: '', duration: 60 });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await mentorsApi.getMentorById(id);
        setMentor(res.data.data);
      } catch {
        router.push('/mentors');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, router]);

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated()) { router.push('/auth/login'); return; }
    if (!bookingForm.topic || !bookingForm.scheduledDate) {
      setBookingError('Please fill all fields.');
      return;
    }
    setBookingLoading(true);
    setBookingError('');
    try {
      await mentorsApi.requestSession({
        mentorId: id,
        topic: bookingForm.topic,
        scheduledDate: bookingForm.scheduledDate,
        duration: bookingForm.duration,
      });
      setBookingSuccess(true);
      setBookingForm({ topic: '', scheduledDate: '', duration: 60 });
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Failed to book session. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!mentor) return null;

  const name = mentor.name || (typeof mentor.userId === 'object' ? (mentor.userId as any)?.name : 'Mentor');
  const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="min-h-screen pt-16">
      {/* Back button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button onClick={() => router.push('/mentors')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors mb-6">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Mentors
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Profile */}
          <div className="flex-1">
            {/* Profile header */}
            <div className="glass-card rounded-2xl p-8 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="relative">
                  {mentor.avatar ? (
                    <img src={mentor.avatar} alt={name} className="w-24 h-24 rounded-2xl object-cover ring-4 ring-violet-500/30" />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-3xl font-black text-white ring-4 ring-violet-500/30">
                      {initials}
                    </div>
                  )}
                  <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#111118] ${
                    mentor.availability === 'available' ? 'bg-emerald-400' :
                    mentor.availability === 'busy' ? 'bg-amber-400' : 'bg-gray-500'
                  }`} />
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h1 className="font-outfit font-black text-3xl text-white mb-1">{name}</h1>
                      <StarRating rating={mentor.rating || 0} />
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                          mentor.availability === 'available' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                          mentor.availability === 'busy' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                          'bg-gray-500/20 text-gray-400 border-gray-500/30'
                        }`}>
                          {mentor.availability}
                        </span>
                        <span className="text-sm text-gray-400">{mentor.experience} years experience</span>
                        {mentor.sessionRate === 0 ? (
                          <span className="text-sm font-bold text-emerald-400">Free Sessions</span>
                        ) : (
                          <span className="text-sm font-bold text-amber-400">₹{mentor.sessionRate}/hr</span>
                        )}
                      </div>
                    </div>
                    {mentor.isVerified && (
                      <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-medium flex items-center gap-1">
                        ✓ Verified Expert
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Expertise */}
              {mentor.expertise?.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">Expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {mentor.expertise.map((exp) => (
                      <span key={exp} className="px-3 py-1.5 rounded-xl bg-violet-500/10 text-violet-300 border border-violet-500/20 text-sm capitalize">
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {mentor.languages?.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {mentor.languages.map((lang) => (
                      <span key={lang} className="px-3 py-1 rounded-lg bg-white/5 text-gray-300 border border-white/10 text-sm">
                        🗣 {lang}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bio */}
            {mentor.bio && (
              <div className="glass-card rounded-2xl p-6 mb-6">
                <h2 className="font-outfit font-bold text-xl text-white mb-4">About</h2>
                <p className="text-gray-300 leading-relaxed">{mentor.bio}</p>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: 'Sessions', value: mentor.totalSessions || 0, icon: '🎓' },
                { label: 'Rating', value: `${(mentor.rating || 0).toFixed(1)}/5`, icon: '⭐' },
                { label: 'Experience', value: `${mentor.experience}yrs`, icon: '💼' },
              ].map((s) => (
                <div key={s.label} className="glass-card rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="font-outfit font-bold text-xl text-white">{s.value}</div>
                  <div className="text-xs text-gray-400">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="glass-card rounded-2xl p-6 sticky top-24">
              <h2 className="font-outfit font-bold text-xl text-white mb-5">Book a Session</h2>

              {bookingSuccess ? (
                <div className="text-center py-6">
                  <div className="text-5xl mb-4">🎉</div>
                  <h3 className="font-outfit font-bold text-lg text-white mb-2">Request Sent!</h3>
                  <p className="text-gray-400 text-sm">The mentor will confirm your session shortly.</p>
                  <button
                    onClick={() => setBookingSuccess(false)}
                    className="mt-4 px-4 py-2 rounded-xl text-sm text-violet-400 border border-violet-500/30 hover:bg-violet-500/10 transition-all"
                  >
                    Book Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookSession} className="space-y-4">
                  {bookingError && (
                    <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                      {bookingError}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Session Topic</label>
                    <input
                      type="text"
                      required
                      value={bookingForm.topic}
                      onChange={(e) => setBookingForm((p) => ({ ...p, topic: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 transition-all outline-none text-sm"
                      placeholder="e.g. Starting a tiffin service"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Preferred Date</label>
                    <input
                      type="date"
                      required
                      min={minDateStr}
                      value={bookingForm.scheduledDate}
                      onChange={(e) => setBookingForm((p) => ({ ...p, scheduledDate: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-violet-500/50 transition-all outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
                    <select
                      value={bookingForm.duration}
                      onChange={(e) => setBookingForm((p) => ({ ...p, duration: Number(e.target.value) }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 focus:border-violet-500/50 transition-all outline-none text-sm"
                    >
                      <option value={30} className="bg-[#111118]">30 minutes</option>
                      <option value={60} className="bg-[#111118]">1 hour</option>
                      <option value={90} className="bg-[#111118]">1.5 hours</option>
                    </select>
                  </div>

                  {/* Price estimate */}
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Session cost</span>
                      <span className="font-bold text-amber-400">
                        {mentor.sessionRate === 0 ? 'Free' : `₹${Math.round(mentor.sessionRate * bookingForm.duration / 60)}`}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading || mentor.availability === 'unavailable'}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2"
                  >
                    {bookingLoading ? (
                      <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Booking...</>
                    ) : mentor.availability === 'unavailable' ? (
                      'Currently Unavailable'
                    ) : (
                      '📅 Request Session'
                    )}
                  </button>

                  {!isAuthenticated() && (
                    <p className="text-xs text-center text-gray-500">
                      <button onClick={() => router.push('/auth/login')} className="text-violet-400 hover:text-violet-300">Sign in</button> to book a session
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
