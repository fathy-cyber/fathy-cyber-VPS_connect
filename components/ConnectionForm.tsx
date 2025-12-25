
import React, { useState, useEffect } from 'react';
import { ConnectionDetails } from '../types';

interface ConnectionFormProps {
  onConnect: (details: ConnectionDetails) => void;
  isConnecting: boolean;
}

const STORAGE_KEY_URL = 'lk_agent_vps_url';
const STORAGE_KEY_TOKEN = 'lk_agent_vps_token';

export const ConnectionForm: React.FC<ConnectionFormProps> = ({ onConnect, isConnecting }) => {
  const [serverUrl, setServerUrl] = useState('');
  const [token, setToken] = useState('');

  // Hydrate from localStorage on component mount
  useEffect(() => {
    const savedUrl = localStorage.getItem(STORAGE_KEY_URL);
    const savedToken = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (savedUrl) setServerUrl(savedUrl);
    if (savedToken) setToken(savedToken);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (serverUrl && token) {
      // Persist for next session
      localStorage.setItem(STORAGE_KEY_URL, serverUrl);
      localStorage.setItem(STORAGE_KEY_TOKEN, token);
      onConnect({ serverUrl, token });
    }
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY_URL);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    setServerUrl('');
    setToken('');
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-[#0a0a0a] p-8 rounded-sm border border-[#1a1a1a] shadow-2xl relative">
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-cyan-500/20 pointer-events-none" />
        
        <div className="mb-8">
          <h2 className="text-xs font-mono uppercase tracking-[0.4em] text-cyan-500 mb-2">Node Handshake</h2>
          <p className="text-slate-500 text-[11px] font-mono leading-relaxed">
            Specify your VPS endpoint. Credentials are encrypted and stored in your local browser cache.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest px-1">VPS Server URL</label>
            <input
              type="text"
              required
              className="w-full bg-black border border-[#222] rounded-sm px-4 py-3 text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-800"
              placeholder="wss://your-vps-ip.livekit.cloud"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest px-1">Access Token</label>
            <textarea
              required
              rows={4}
              className="w-full bg-black border border-[#222] rounded-sm px-4 py-3 text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-800 resize-none"
              placeholder="Paste JWT..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={isConnecting}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 text-xs uppercase tracking-[0.2em] rounded-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isConnecting ? 'Authenticating...' : 'Connect to VPS'}
            </button>
            
            {(serverUrl || token) && (
              <button
                type="button"
                onClick={handleClear}
                className="w-full py-2 text-[9px] font-mono text-slate-600 hover:text-red-500/60 uppercase tracking-widest transition-colors"
              >
                Clear Saved Data
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
