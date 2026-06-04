'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const SKILLS = [
  'Sewing', 'Cooking', 'Web Design', 'Video Editing', 'Photography',
  'Teaching', 'Accounting', 'Marketing', 'Electrical Work', 'Plumbing',
  'Carpentry', 'Driving', 'Data Entry', 'Social Media', 'Gardening',
  'Hair Styling', 'Makeup', 'Writing', 'Translation', 'Music',
];

const CATEGORIES = [
  { icon: '🧵', label: 'Tailoring', value: 'tailoring' },
  { icon: '🍳', label: 'Food & Catering', value: 'food' },
  { icon: '💻', label: 'Digital Services', value: 'digital' },
  { icon: '🔧', label: 'Repair & Maintenance', value: 'repair' },
  { icon: '🎨', label: 'Arts & Crafts', value: 'crafts' },
  { icon: '📚', label: 'Education', value: 'education' },
  { icon: '💅', label: 'Beauty & Wellness', value: 'beauty' },
  { icon: '🌱', label: 'Agriculture', value: 'agriculture' },
];

const TIME_OPTIONS = [
  { label: '< 2 hours/day', value: 'part-time-1', desc: 'Side hustle' },
  { label: '2–4 hours/day', value: 'part-time-2', desc: 'Moderate commitment' },
  { label: '4–8 hours/day', value: 'full-time-part', desc: 'Serious business' },
  { label: 'Full time', value: 'full-time', desc: 'All in!' },
];

const BUDGET_OPTIONS = [
  { label: '< ₹5,000', value: '< 5K', desc: 'Minimal investment' },
  { label: '₹5,000 – ₹20,000', value: '5K-20K', desc: 'Small budget' },
  { label: '₹20,000 – ₹50,000', value: '20K-50K', desc: 'Medium budget' },
  { label: '₹50,000+', value: '50K+', desc: 'Significant investment' },
];

const GOAL_OPTIONS = [
  { label: '💰 Extra Income', value: 'extra-income', desc: 'Supplement my current salary' },
  { label: '🏢 Build a Business', value: 'full-business', desc: 'Create a full-time venture' },
  { label: '👨‍👩‍👧 Support Family', value: 'support-family', desc: 'Primary family income' },
  { label: '🌟 Other', value: 'other', desc: 'Something else entirely' },
];

interface QuizAnswers {
  skills: string[];
  interests: string[];
  timeAvailable: string;
  budget: string;
  goal: string;
}

export default function QuizWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({
    skills: [],
    interests: [],
    timeAvailable: '',
    budget: '',
    goal: '',
  });

  const steps = ['Your Skills', 'Interests', 'Time Available', 'Budget', 'Your Goal'];

  const toggleSkill = (skill: string) => {
    setAnswers((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const toggleInterest = (cat: string) => {
    setAnswers((prev) => ({
      ...prev,
      interests: prev.interests.includes(cat)
        ? prev.interests.filter((c) => c !== cat)
        : [...prev.interests, cat],
    }));
  };

  const canProceed = () => {
    if (step === 0) return answers.skills.length > 0;
    if (step === 1) return answers.interests.length > 0;
    if (step === 2) return !!answers.timeAvailable;
    if (step === 3) return !!answers.budget;
    if (step === 4) return !!answers.goal;
    return false;
  };

  const handleComplete = () => {
    const params = new URLSearchParams();
    if (answers.interests.length > 0) params.set('category', answers.interests[0]);
    if (answers.budget) params.set('startupCost', answers.budget);
    params.set('recommended', 'true');
    router.push(`/ideas?${params.toString()}`);
  };

  const progress = ((step) / (steps.length - 1)) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="text-sm text-gray-400">Step {step + 1} of {steps.length}</span>
          <span className="text-sm text-violet-400 font-medium">{steps[step]}</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`flex flex-col items-center ${i <= step ? 'text-violet-400' : 'text-gray-600'}`}
            >
              <div className={`w-2 h-2 rounded-full ${i <= step ? 'bg-violet-500' : 'bg-gray-600'}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="glass-card rounded-2xl p-8 min-h-[380px]">
        {/* Step 0: Skills */}
        {step === 0 && (
          <div>
            <h2 className="font-outfit text-2xl font-bold text-white mb-2">What skills do you have?</h2>
            <p className="text-gray-400 text-sm mb-6">Select all that apply — you can have multiple!</p>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill) => (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                    answers.skills.includes(skill)
                      ? 'bg-violet-500/20 text-violet-300 border-violet-500/50 shadow-lg shadow-violet-500/10'
                      : 'bg-white/5 text-gray-300 border-white/10 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Interests */}
        {step === 1 && (
          <div>
            <h2 className="font-outfit text-2xl font-bold text-white mb-2">What are your interests?</h2>
            <p className="text-gray-400 text-sm mb-6">Pick the sectors that excite you most.</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => toggleInterest(cat.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200 ${
                    answers.interests.includes(cat.value)
                      ? 'bg-violet-500/20 border-violet-500/50 text-violet-300 shadow-lg shadow-violet-500/10'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs font-medium text-center">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Time */}
        {step === 2 && (
          <div>
            <h2 className="font-outfit text-2xl font-bold text-white mb-2">How much time can you dedicate?</h2>
            <p className="text-gray-400 text-sm mb-6">This helps us find the right fit for your lifestyle.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setAnswers((p) => ({ ...p, timeAvailable: opt.value }))}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-200 ${
                    answers.timeAvailable === opt.value
                      ? 'bg-violet-500/20 border-violet-500/50 shadow-lg shadow-violet-500/10'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <span className="font-semibold text-white">{opt.label}</span>
                  <span className="text-xs text-gray-400 mt-1">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Budget */}
        {step === 3 && (
          <div>
            <h2 className="font-outfit text-2xl font-bold text-white mb-2">What's your startup budget?</h2>
            <p className="text-gray-400 text-sm mb-6">We'll match ideas to your investment capacity.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setAnswers((p) => ({ ...p, budget: opt.value }))}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-200 ${
                    answers.budget === opt.value
                      ? 'bg-amber-500/20 border-amber-500/50 shadow-lg shadow-amber-500/10'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <span className="font-bold text-white text-lg">{opt.label}</span>
                  <span className="text-xs text-gray-400 mt-1">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Goal */}
        {step === 4 && (
          <div>
            <h2 className="font-outfit text-2xl font-bold text-white mb-2">What's your primary goal?</h2>
            <p className="text-gray-400 text-sm mb-6">This helps us personalize your experience.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setAnswers((p) => ({ ...p, goal: opt.value }))}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-200 ${
                    answers.goal === opt.value
                      ? 'bg-violet-500/20 border-violet-500/50 shadow-lg shadow-violet-500/10'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <span className="font-bold text-white">{opt.label}</span>
                  <span className="text-xs text-gray-400 mt-1">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="px-6 py-2.5 rounded-xl text-sm font-medium text-gray-300 border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          ← Back
        </button>

        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
            className="px-8 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-500/25"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={handleComplete}
            disabled={!canProceed()}
            className="px-8 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-500/30 animate-pulse-slow"
          >
            🚀 See My Matches!
          </button>
        )}
      </div>
    </div>
  );
}
