'use client';

import { useEffect, useRef, useState } from 'react';

interface ProgressRingProps {
  percent: number;
  size?: number;
  color?: string;
  strokeWidth?: number;
  label?: string;
}

export default function ProgressRing({
  percent,
  size = 80,
  color = '#6C3DE8',
  strokeWidth = 6,
  label,
}: ProgressRingProps) {
  const [displayPercent, setDisplayPercent] = useState(0);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (displayPercent / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayPercent(percent);
    }, 100);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]">
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s ease-in-out',
              filter: `drop-shadow(0 0 6px ${color}60)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-white">{Math.round(displayPercent)}%</span>
        </div>
      </div>
      {label && (
        <p className="text-xs text-gray-400 text-center max-w-[80px] truncate">{label}</p>
      )}
    </div>
  );
}
