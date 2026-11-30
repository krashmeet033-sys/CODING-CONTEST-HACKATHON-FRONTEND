import React from 'react';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, AlertTriangle } from 'lucide-react';
import Button from '../components/ui/Button';

export const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-black text-white mb-2">404</h1>
        <h2 className="text-xl font-bold text-slate-200 mb-3">Page Not Found</h2>
        <p className="text-sm text-slate-400 mb-8 leading-relaxed">
          The contest page or resource you requested does not exist on CodeArena.
        </p>
        <Link to="/">
          <Button variant="primary" icon={HomeIcon}>
            Back to CodeArena Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
