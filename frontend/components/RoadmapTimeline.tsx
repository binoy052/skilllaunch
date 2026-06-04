'use client';

import { useState } from 'react';
import { Roadmap, RoadmapPhase, RoadmapStep, Progress } from '@/types';

interface RoadmapTimelineProps {
  roadmap: Roadmap;
  progress?: Progress;
  onStepToggle?: (phaseId: string, stepId: string, isCompleted: boolean) => Promise<void>;
  readonly?: boolean;
}

function isStepCompleted(progress: Progress | undefined, phaseId: string, stepId: string): boolean {
  if (!progress) return false;
  const phase = progress.phases?.find((p) => p.phaseId === phaseId);
  if (!phase) return false;
  const step = phase.steps?.find((s) => s.stepId === stepId);
  return step?.isCompleted || false;
}

export default function RoadmapTimeline({ roadmap, progress, onStepToggle, readonly = false }: RoadmapTimelineProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set([roadmap?.phases?.[0]?._id]));
  const [loadingSteps, setLoadingSteps] = useState<Set<string>>(new Set());

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev);
      if (next.has(phaseId)) {
        next.delete(phaseId);
      } else {
        next.add(phaseId);
      }
      return next;
    });
  };

  const handleStepToggle = async (phase: RoadmapPhase, step: RoadmapStep) => {
    if (readonly || !onStepToggle) return;
    const key = `${phase._id}-${step._id}`;
    setLoadingSteps((prev) => new Set([...prev, key]));
    try {
      const currentState = isStepCompleted(progress, phase._id, step._id);
      await onStepToggle(phase._id, step._id, !currentState);
    } finally {
      setLoadingSteps((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  if (!roadmap?.phases?.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>No roadmap available for this idea yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {roadmap.phases.map((phase, phaseIdx) => {
        const isExpanded = expandedPhases.has(phase._id);
        const phaseStepsCompleted = phase.steps?.filter((s) =>
          isStepCompleted(progress, phase._id, s._id)
        ).length || 0;
        const phaseTotal = phase.steps?.length || 0;
        const phasePercent = phaseTotal > 0 ? Math.round((phaseStepsCompleted / phaseTotal) * 100) : 0;

        return (
          <div key={phase._id} className="relative">
            {/* Phase connector line */}
            {phaseIdx < roadmap.phases.length - 1 && (
              <div className="absolute left-5 top-full w-0.5 h-4 bg-violet-500/20 z-0" />
            )}

            <div className="glass-card rounded-2xl overflow-hidden">
              {/* Phase Header */}
              <button
                onClick={() => togglePhase(phase._id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/5 transition-colors"
              >
                {/* Phase number */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  phasePercent === 100
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : phasePercent > 0
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/40'
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}>
                  {phasePercent === 100 ? '✓' : phaseIdx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-outfit font-bold text-white text-base truncate">{phase.title}</h3>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-gray-500">{phaseStepsCompleted}/{phaseTotal}</span>
                      <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700"
                      style={{ width: `${phasePercent}%` }}
                    />
                  </div>
                  {phase.duration && (
                    <p className="text-xs text-gray-500 mt-1">⏱ {phase.duration}</p>
                  )}
                </div>
              </button>

              {/* Steps */}
              {isExpanded && (
                <div className="border-t border-white/10 divide-y divide-white/5">
                  {phase.steps?.map((step, stepIdx) => {
                    const completed = isStepCompleted(progress, phase._id, step._id);
                    const loading = loadingSteps.has(`${phase._id}-${step._id}`);

                    return (
                      <div
                        key={step._id}
                        className={`flex items-start gap-4 px-5 py-4 transition-colors ${
                          completed ? 'bg-emerald-500/5' : 'hover:bg-white/3'
                        }`}
                      >
                        {/* Checkbox */}
                        <button
                          onClick={() => handleStepToggle(phase, step)}
                          disabled={readonly || loading}
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                            completed
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-white/20 hover:border-violet-400 bg-transparent'
                          } ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          {loading ? (
                            <div className="w-3 h-3 rounded-full border border-white border-t-transparent animate-spin" />
                          ) : completed ? (
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          ) : null}
                        </button>

                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium text-sm ${completed ? 'text-emerald-400 line-through' : 'text-white'}`}>
                            Step {stepIdx + 1}: {step.title}
                          </h4>
                          {step.description && (
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed">{step.description}</p>
                          )}
                          {step.duration && (
                            <span className="text-xs text-gray-500 mt-1 inline-flex items-center gap-1">
                              ⏱ {step.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
