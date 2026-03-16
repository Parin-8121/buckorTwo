import React, { useMemo } from 'react';

const BALLOON_COLORS = ['#DC2626', '#1E40AF', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#F97316'];

function Balloon({ color, left, size, delay, duration }) {
  return (
    <div
      className="absolute animate-float-balloon pointer-events-none"
      style={{
        left: `${left}%`,
        bottom: '-60px',
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
      }}
    >
      <svg width={size} height={size * 1.4} viewBox="0 0 40 56" fill="none">
        <ellipse cx="20" cy="18" rx="17" ry="18" fill={color} opacity="0.7" />
        <ellipse cx="20" cy="18" rx="10" ry="12" fill="white" opacity="0.15" />
        <polygon points="17,35 20,40 23,35" fill={color} opacity="0.7" />
        <line x1="20" y1="40" x2="20" y2="56" stroke={color} strokeWidth="1" opacity="0.5" />
      </svg>
    </div>
  );
}

export default function FloatingBalloons({ count = 10 }) {
  const balloons = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      color: BALLOON_COLORS[i % BALLOON_COLORS.length],
      left: 5 + (i * 87 / count) + Math.random() * 5,
      size: 28 + Math.random() * 20,
      delay: i * 1.5 + Math.random() * 3,
      duration: 10 + Math.random() * 8,
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {balloons.map(b => (
        <Balloon key={b.id} {...b} />
      ))}
    </div>
  );
}
