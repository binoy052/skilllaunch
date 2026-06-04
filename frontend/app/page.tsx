'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';

const categories = [
  { icon: '🧵', label: 'Tailoring', color: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/20 hover:border-pink-500/40', desc: 'Fashion & Alterations' },
  { icon: '🍳', label: 'Food', color: 'from-orange-500/20 to-amber-500/20', border: 'border-orange-500/20 hover:border-orange-500/40', desc: 'Catering & Tiffin' },
  { icon: '💻', label: 'Digital', color: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/20 hover:border-blue-500/40', desc: 'Web & Freelance' },
  { icon: '🔧', label: 'Repair', color: 'from-gray-500/20 to-slate-500/20', border: 'border-gray-500/20 hover:border-gray-500/40', desc: 'Electronics & Home' },
  { icon: '🎨', label: 'Crafts', color: 'from-purple-500/20 to-violet-500/20', border: 'border-purple-500/20 hover:border-purple-500/40', desc: 'Art & Handmade' },
  { icon: '📚', label: 'Education', color: 'from-indigo-500/20 to-blue-500/20', border: 'border-indigo-500/20 hover:border-indigo-500/40', desc: 'Tutoring & Coaching' },
  { icon: '💅', label: 'Beauty', color: 'from-rose-500/20 to-pink-500/20', border: 'border-rose-500/20 hover:border-rose-500/40', desc: 'Salon & Wellness' },
  { icon: '🌱', label: 'Agriculture', color: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/20 hover:border-green-500/40', desc: 'Farm & Organic' },
];

const sampleIdeas = [
  {
    emoji: '🍱', title: 'Tiffin Service', difficulty: 'Beginner', cost: '< ₹5,000',
    earning: '₹15,000-40,000/mo', time: '2-4 weeks', category: 'food',
    desc: 'Start a home-based tiffin service catering to working professionals and students.',
  },
  {
    emoji: '💻', title: 'Freelance Web Design', difficulty: 'Intermediate', cost: '< ₹5,000',
    earning: '₹25,000-80,000/mo', time: '1-2 weeks', category: 'digital',
    desc: 'Offer website design services to local businesses and startups from home.',
  },
  {
    emoji: '🧵', title: 'Boutique Tailoring', difficulty: 'Beginner', cost: '₹5K-20K',
    earning: '₹20,000-50,000/mo', time: '1-3 months', category: 'tailoring',
    desc: 'Custom tailoring and alterations for wedding wear, ethnic, and casual outfits.',
  },
];

const testimonials = [
  {
    name: 'Priya Sharma', location: 'Pune', avatar: '👩', role: 'Tiffin Service Owner',
    quote: 'SkillLaunch helped me turn my cooking passion into a ₹35,000/month business in just 2 months. The roadmap was crystal clear!',
    rating: 5,
  },
  {
    name: 'Rajesh Kumar', location: 'Bangalore', avatar: '👨', role: 'Freelance Developer',
    quote: 'The mentor I connected with through SkillLaunch helped me land my first 3 clients. Now I earn more than my old job!',
    rating: 5,
  },
  {
    name: 'Anita Devi', location: 'Delhi', avatar: '👩‍🦱', role: 'Boutique Owner',
    quote: 'I was hesitant to start my tailoring business. SkillLaunch gave me the confidence and step-by-step plan I needed.',
    rating: 5,
  },
];

const steps = [
  { icon: '🧠', number: '01', title: 'Assess Your Skills', desc: 'Take our smart quiz to discover what you\'re good at and what business suits your lifestyle.' },
  { icon: '💡', number: '02', title: 'Discover Ideas', desc: 'Browse 200+ curated business ideas matched to your skills, budget, and goals.' },
  { icon: '🗺️', number: '03', title: 'Follow the Roadmap', desc: 'Get a detailed step-by-step roadmap with milestones, resources, and timelines.' },
  { icon: '🤝', number: '04', title: 'Connect & Grow', desc: 'Work with experienced mentors and join a community of fellow entrepreneurs.' },
];

const stats = [
  { value: 10000, suffix: '+', label: 'Entrepreneurs', icon: '👥' },
  { value: 200, suffix: '+', label: 'Business Ideas', icon: '💡' },
  { value: 500, suffix: '+', label: 'Expert Mentors', icon: '🎓' },
  { value: 85, suffix: '%', label: 'Success Rate', icon: '📈' },
];

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration, start]);
  return count;
}

function StatCard({ stat, animateStart }: { stat: typeof stats[0]; animateStart: boolean }) {
  const count = useCountUp(stat.value, 2000, animateStart);
  return (
    <div className="text-center">
      <div className="text-3xl mb-2">{stat.icon}</div>
      <div className="font-outfit font-black text-4xl sm:text-5xl gradient-text">
        {count.toLocaleString()}{stat.suffix}
      </div>
      <div className="text-gray-400 mt-1 text-sm">{stat.label}</div>
    </div>
  );
}

export default function HomePage() {
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute inset-0 grid-pattern opacity-40" />

        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl animate-float-delay" />
        <div className="absolute top-1/2 right-1/6 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl animate-float-delay-2" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm mb-8 animate-fadeIn">
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              India's #1 Micro-Business Platform
            </div>

            {/* Headline */}
            <h1 className="font-outfit font-black text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[1.05] mb-6 animate-slideIn">
              Turn Your Skills Into a{' '}
              <span className="gradient-text text-glow">Thriving Business</span>
            </h1>

            {/* Subheadline */}
            <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 animate-fadeIn leading-relaxed">
              Discover business ideas matched to your skills. Follow structured roadmaps. Connect with expert mentors. Join 10,000+ Indian entrepreneurs who started with nothing but their talent.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link
                href="/quiz"
                className="btn-primary text-base px-8 py-4 flex items-center gap-2 hover:scale-105 transition-transform"
              >
                🧠 Take the Skills Quiz
              </Link>
              <Link
                href="/ideas"
                className="btn-glass text-base px-8 py-4 flex items-center gap-2 hover:scale-105 transition-transform"
              >
                💡 Explore Ideas
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Floating stat cards */}
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { icon: '👥', value: '10,000+', label: 'Active Users' },
                { icon: '💡', value: '200+', label: 'Business Ideas' },
                { icon: '🎓', value: '500+', label: 'Expert Mentors' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="glass-card rounded-2xl px-6 py-4 flex items-center gap-3"
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  <span className="text-2xl">{stat.icon}</span>
                  <div className="text-left">
                    <div className="font-outfit font-bold text-lg text-white">{stat.value}</div>
                    <div className="text-xs text-gray-400">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-gray-500">Scroll to explore</span>
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-violet-400 text-sm font-medium uppercase tracking-widest">Simple Process</span>
            <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white mt-3 mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Four simple steps to go from idea to income.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-1/2 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-violet-500/0 via-violet-500/40 to-violet-500/0 -translate-y-8" />

            {steps.map((step, i) => (
              <div key={step.number} className="relative group">
                <div className="glass-card rounded-2xl p-6 h-full hover:-translate-y-2 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30 transition-all duration-300">
                  <div className="text-3xl mb-4">{step.icon}</div>
                  <div className="text-violet-500 font-outfit font-black text-sm mb-2">{step.number}</div>
                  <h3 className="font-outfit font-bold text-white text-lg mb-3">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES ───────────────────────────────────────────────────── */}
      <section className="py-24 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-amber-400 text-sm font-medium uppercase tracking-widest">Business Categories</span>
            <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white mt-3 mb-4">
              Find Your <span className="gradient-text">Perfect Fit</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              From traditional crafts to digital services — every skill has a market.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={`/ideas?category=${cat.label.toLowerCase()}`}
                className={`glass-card rounded-2xl p-6 flex flex-col items-center gap-3 text-center border ${cat.border} bg-gradient-to-br ${cat.color} hover:-translate-y-1 hover:shadow-xl transition-all duration-300 group`}
              >
                <span className="text-4xl group-hover:scale-125 transition-transform duration-300">{cat.icon}</span>
                <div>
                  <div className="font-outfit font-bold text-white">{cat.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{cat.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURED IDEAS ───────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-violet-400 text-sm font-medium uppercase tracking-widest">Featured</span>
              <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white mt-2">
                Popular <span className="gradient-text">Ideas</span>
              </h2>
            </div>
            <Link
              href="/ideas"
              className="text-violet-400 hover:text-violet-300 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              View all 200+ ideas
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleIdeas.map((idea) => (
              <Link
                key={idea.title}
                href={`/ideas?category=${idea.category}`}
                className="glass-card rounded-2xl p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30 transition-all duration-300 group"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    {idea.emoji}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium ${
                    idea.difficulty === 'Beginner'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  }`}>
                    {idea.difficulty}
                  </span>
                </div>
                <h3 className="font-outfit font-bold text-white text-xl mb-2 group-hover:text-violet-300 transition-colors">
                  {idea.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{idea.desc}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/5 rounded-lg p-2">
                    <p className="text-xs text-gray-500">Investment</p>
                    <p className="text-xs font-bold text-amber-400">{idea.cost}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-2">
                    <p className="text-xs text-gray-500">Monthly Earning</p>
                    <p className="text-xs font-bold text-emerald-400">{idea.earning}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────────────────────── */}
      <section ref={statsRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 via-indigo-900/10 to-transparent" />
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white">
              Trusted by <span className="gradient-text">Thousands</span>
            </h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">Real impact, real results across India.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} animateStart={statsVisible} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="py-24 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-emerald-400 text-sm font-medium uppercase tracking-widest">Success Stories</span>
            <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white mt-3">
              Real People, <span className="gradient-text">Real Results</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={t.name} className="glass-card rounded-2xl p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300">
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-lg">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.role} · {t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ───────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600 to-indigo-700" />
            <div className="absolute inset-0 grid-pattern opacity-20" />
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
            <div className="relative z-10 text-center py-16 px-8">
              <div className="text-5xl mb-4">🚀</div>
              <h2 className="font-outfit font-black text-4xl sm:text-5xl text-white mb-4">
                Ready to Start Your Journey?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Take our free 5-minute quiz and get personalized business ideas matched to your unique skills and situation.
              </p>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 px-10 py-4 bg-white text-violet-700 font-bold text-lg rounded-2xl hover:bg-white/90 hover:scale-105 transition-all duration-200 shadow-2xl"
              >
                🧠 Take the Free Quiz
              </Link>
              <p className="text-white/50 text-sm mt-4">No signup required · Takes 5 minutes · 100% free</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
