import React from 'react';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glow = false,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect
          ? 'hover:border-slate-700 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1'
          : ''
      } ${
        glow
          ? 'ring-1 ring-indigo-500/20 shadow-lg shadow-indigo-500/10'
          : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
