
import React from 'react';
import { ConnectionDetails } from '../types';
import { UI_ICONS } from '../constants';

interface ConnectingViewProps {
  details: ConnectionDetails;
}

export const ConnectingView: React.FC<ConnectingViewProps> = ({ details }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse" />
        <div className="relative bg-slate-900 border border-slate-800 p-8 rounded-full shadow-2xl">
          <div className="text-indigo-500 animate-bounce">
            {UI_ICONS.Server}
          </div>
        </div>
        <div className="absolute -top-2 -right-2">
           <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 border border-slate-700">
             <div className="h-2 w-2 animate-ping rounded-full bg-indigo-400 opacity-75"></div>
             <div className="relative h-2 w-2 rounded-full bg-indigo-500"></div>
           </div>
        </div>
      </div>

      <div className="text-center space-y-4 max-w-sm">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-white tracking-tight">Handshaking...</h2>
          <p className="text-slate-400 text-sm font-medium">Establishing secure WebRTC bridge</p>
        </div>
        
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm">
          <div className="flex flex-col gap-2">
             <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
               <span>Target Node</span>
               <span className="text-emerald-500 uppercase">Active</span>
             </div>
             <div className="text-indigo-400 font-mono text-xs truncate py-1">
               {details.serverUrl}
             </div>
          </div>
        </div>

        <div className="w-full bg-slate-800/50 h-1 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 animate-progress origin-left w-full" />
        </div>

        <div className="grid grid-cols-1 gap-2">
           <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
             <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse" />
             <span>Syncing cryptographic tokens</span>
           </div>
           <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-tighter opacity-60">
             <div className="w-1 h-1 bg-slate-700 rounded-full" />
             <span>Negotiating ICE candidates</span>
           </div>
        </div>
      </div>

      <style>{`
        @keyframes progress {
          0% { transform: scaleX(0); }
          50% { transform: scaleX(0.7); }
          100% { transform: scaleX(1); }
        }
        .animate-progress {
          animation: progress 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
