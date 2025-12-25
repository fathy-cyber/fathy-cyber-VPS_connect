import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe, Settings, Mic, Video, Monitor, RotateCcw, X } from 'lucide-react';

interface HeaderProps {
  onConnectClick: () => void;
  isConnected: boolean;
  isConnecting: boolean;
  serverUrl?: string;
}

export const Header: React.FC<HeaderProps> = ({ onConnectClick, isConnected, isConnecting, serverUrl }) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getHost = (url: string) => {
    try {
      const cleanUrl = url.replace('wss://', 'https://').replace('ws://', 'http://');
      const u = new URL(cleanUrl);
      return u.hostname;
    } catch {
      return url;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-[#1a1a1a] bg-black/80 backdrop-blur-md sticky top-0 z-[100]">
      {/* Logo Section */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 flex items-center justify-center bg-cyan-500/10 rounded-lg border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
           <svg width="20" height="20" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4H14V14H4V4Z" fill="#06b6d4"/>
              <path d="M14 14H24V24H14V14Z" fill="#06b6d4"/>
              <path d="M24 24H34V34H24V24Z" fill="#06b6d4" fillOpacity="0.4"/>
           </svg>
        </div>
        <div className="hidden sm:flex flex-col">
          <span className="text-[10px] font-bold text-white uppercase tracking-[0.2em] leading-none">Agent</span>
          <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest leading-none mt-1">Workbench</span>
        </div>
      </div>

      {/* Connection Indicator */}
      <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-4">
        {isConnected ? (
          <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-cyan-500/5 border border-cyan-500/20 shadow-inner">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
              Live Link: {getHost(serverUrl || '')}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 opacity-30">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Standby Mode</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all duration-200 group ${
              isSettingsOpen 
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' 
                : 'bg-[#111] hover:bg-[#1a1a1a] border-[#222] text-slate-400'
            }`}
          >
            <Settings className={`w-3.5 h-3.5 transition-transform duration-500 ${isSettingsOpen ? 'rotate-90' : 'group-hover:rotate-45'}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Config</span>
            <ChevronDown className={`w-3 h-3 text-slate-600 transition-transform duration-200 ${isSettingsOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Settings Dropdown */}
          {isSettingsOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg shadow-2xl p-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-3 py-2 border-b border-[#1a1a1a] mb-2 flex justify-between items-center">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Session Control</span>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-700 hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </div>
              
              <div className="space-y-1">
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition-colors">
                  <Mic className="w-3.5 h-3.5 text-cyan-500/60" />
                  <span>Audio Devices</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition-colors">
                  <Video className="w-3.5 h-3.5 text-cyan-500/60" />
                  <span>Camera Select</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition-colors">
                  <Monitor className="w-3.5 h-3.5 text-cyan-500/60" />
                  <span>Screen Layout</span>
                </button>
                <div className="h-[1px] bg-[#1a1a1a] my-2" />
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] text-red-500/80 hover:text-red-400 hover:bg-red-500/5 rounded-md transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={onConnectClick}
          disabled={isConnecting}
          className={`relative overflow-hidden px-6 py-1.5 rounded-md text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 shadow-lg ${
            isConnected 
              ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' 
              : 'bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-cyan-500/20 active:scale-95'
          }`}
        >
          <span className="relative z-10">
            {isConnecting ? 'Protocol Link...' : isConnected ? 'Kill Session' : 'Connect'}
          </span>
          {!isConnected && !isConnecting && (
            <div className="absolute inset-0 bg-white/20 translate-y-full hover:translate-y-0 transition-transform duration-300" />
          )}
        </button>
      </div>
    </header>
  );
};
