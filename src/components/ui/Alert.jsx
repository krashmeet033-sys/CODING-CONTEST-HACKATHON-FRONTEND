import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const alertStyles = {
  error: {
    container: 'bg-rose-950/40 border-rose-800/60 text-rose-200',
    icon: AlertCircle,
    iconColor: 'text-rose-400',
  },
  success: {
    container: 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  warning: {
    container: 'bg-amber-950/40 border-amber-800/60 text-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
  },
  info: {
    container: 'bg-sky-950/40 border-sky-800/60 text-sky-200',
    icon: Info,
    iconColor: 'text-sky-400',
  },
};

export const Alert = ({
  type = 'info',
  title,
  message,
  children,
  onClose,
  className = '',
}) => {
  const config = alertStyles[type] || alertStyles.info;
  const IconComponent = config.icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-sm transition-all duration-200 ${config.container} ${className}`}
    >
      <IconComponent className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="flex-1 text-sm">
        {title && <h5 className="font-semibold mb-0.5 leading-snug">{title}</h5>}
        {message && <p className="leading-relaxed opacity-90">{message}</p>}
        {children}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          aria-label="Close alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;
