import React from 'react';

const badgeStyles = {
  student: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/50',
  organizer: 'bg-amber-950/80 text-amber-300 border-amber-700/50',
  admin: 'bg-rose-950/80 text-rose-300 border-rose-700/50',
  danger: 'bg-rose-950/80 text-rose-300 border-rose-700/50',
  open: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50',
  full: 'bg-rose-950/80 text-rose-300 border-rose-700/50',
  info: 'bg-sky-950/80 text-sky-300 border-sky-700/50',
  neutral: 'bg-slate-800 text-slate-300 border-slate-700',
};

export const Badge = ({
  children,
  variant = 'neutral',
  size = 'sm',
  className = '',
  dot = false,
}) => {
  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  const styleClass = badgeStyles[variant] || badgeStyles.neutral;

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${styleClass} ${sizeClass} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            variant === 'open'
              ? 'bg-emerald-400 animate-pulse'
              : variant === 'full'
              ? 'bg-rose-400'
              : variant === 'organizer'
              ? 'bg-amber-400'
              : 'bg-indigo-400'
          }`}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;
