import React from 'react';
import { Terminal, GraduationCap } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/60 mt-auto py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-slate-100 text-sm tracking-tight">
                CodeArena
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Collegiate Coding Contest and Hackathon Management System engineered for competition governance, dynamic team assembly, project submissions, and structured judging.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Academic Project Attribution
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                <span><strong>Case Study:</strong> 161</span>
              </li>
              <li>
                <strong>Student:</strong> Rashmeet Kaur Nanade
              </li>
              <li>
                <strong>Course:</strong> B.Tech Computer Science Engineering
              </li>
              <li>
                <strong>University:</strong> ITM Skills University
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Core Tech Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                React.js + Vite
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                React Router DOM
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                Node.js + Express.js
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                MongoDB Atlas + Mongoose
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                JWT Auth
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700/60">
                Lucide React
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} CodeArena • Coding Contest and Hackathon Management System.
          </p>
          <p className="text-slate-400">
            Student, Organizer & Admin Portals • REST API Architecture
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
