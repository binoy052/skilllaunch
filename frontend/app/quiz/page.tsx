'use client';

import QuizWizard from '@/components/QuizWizard';

export default function QuizPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden py-24">
      {/* Background */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 grid-pattern opacity-30" />

      {/* Floating orbs */}
      <div className="absolute top-1/3 left-1/5 w-64 h-64 bg-violet-600/15 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/3 right-1/5 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl animate-float-delay" />

      <div className="relative z-10 w-full max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">🧠</div>
          <h1 className="font-outfit font-black text-4xl sm:text-5xl text-white mb-3">
            Discover Your{' '}
            <span className="gradient-text">Perfect Business</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Answer 5 quick questions and we'll match you with the best business ideas for your skills and lifestyle.
          </p>
        </div>

        <QuizWizard />

        <p className="text-center text-gray-500 text-sm mt-6">
          🔒 Your answers are private and used only to personalize your experience.
        </p>
      </div>
    </div>
  );
}
