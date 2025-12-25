
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ConnectionForm } from './components/ConnectionForm';
import { RoomView } from './components/RoomView';
import { ConnectionDetails, AppState } from './types';

const App: React.FC = () => {
  const [connectionDetails, setConnectionDetails] = useState<ConnectionDetails | null>(null);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleConnect = useCallback((details: ConnectionDetails) => {
    setError(null);
    setConnectionDetails(details);
    setAppState(AppState.CONNECTED);
    setShowModal(false);
  }, []);

  const handleDisconnect = useCallback(() => {
    setAppState(AppState.IDLE);
    setConnectionDetails(null);
    setError(null);
  }, []);

  const handleError = useCallback((err: Error) => {
    console.error('LiveKit Error:', err);
    setError(err.message);
    setAppState(AppState.ERROR);
    setConnectionDetails(null);
  }, []);

  const onConnectClick = () => {
    if (appState === AppState.CONNECTED) {
      handleDisconnect();
    } else {
      setShowModal(true);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-black text-white selection:bg-cyan-500/30">
      <Header 
        onConnectClick={onConnectClick} 
        isConnected={appState === AppState.CONNECTED}
        isConnecting={appState === AppState.CONNECTING}
        serverUrl={connectionDetails?.serverUrl}
      />

      <main className="flex-1 relative overflow-hidden">
        {appState === AppState.CONNECTED && connectionDetails ? (
          <RoomView 
            details={connectionDetails} 
            onDisconnect={handleDisconnect}
            onError={handleError}
          />
        ) : (
          <div className="h-full w-full relative flex items-center justify-center overflow-hidden bg-[#0a0a0a]">
            {/* Background Hero Image - Recreating the vibe of the provided image */}
            <div className="absolute inset-0 z-0">
              <img 
                src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=2000" 
                alt="Agent Interface Hero" 
                className="w-full h-full object-cover opacity-70 scale-100 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
            </div>

            {/* Welcome Content Overlay */}
            <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl -translate-y-12">
              <div className="mb-6">
                <div className="px-4 py-1 border border-cyan-500/30 rounded-full bg-cyan-500/10 backdrop-blur-md">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-[0.4em] font-bold">Protocol Offline</span>
                </div>
              </div>
              
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-6 uppercase drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
                Agent <span className="text-cyan-500">Workbench</span>
              </h2>
              
              <p className="text-sm md:text-lg text-white max-w-xl leading-relaxed font-medium mb-10 drop-shadow-md">
                Secure real-time interface for remote VPS nodes. 
                Seamlessly connect your local media to the cloud.
              </p>
              
              <button 
                onClick={() => setShowModal(true)}
                className="group relative px-16 py-4 bg-cyan-500 text-black text-[13px] font-black uppercase tracking-[0.4em] hover:bg-cyan-400 transition-all duration-300 rounded-sm shadow-[0_15px_40px_rgba(6,182,212,0.4)] active:scale-95"
              >
                Initialize Connection
              </button>
            </div>

            {/* Branding Banner - Exactly as seen in the attached image */}
            <div className="absolute bottom-0 left-0 right-0 z-20 bg-[#1e293b]/90 backdrop-blur-sm border-t border-white/10 py-5 flex items-center justify-center shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
              <p className="text-white text-lg md:text-2xl font-bold tracking-tight text-center px-4">
                Visit <span className="hover:text-cyan-400 transition-colors cursor-pointer">ayecbbusiness.cloud</span> or <span className="hover:text-cyan-400 transition-colors cursor-pointer">ayechmarkety.com</span>
              </p>
            </div>
          </div>
        )}

        {/* Modal Overlay for Connection */}
        {showModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 backdrop-blur-3xl p-4 animate-in fade-in duration-300">
            <div className="w-full max-w-md relative animate-in zoom-in-95 slide-in-from-top-4 duration-300">
              <button 
                onClick={() => setShowModal(false)}
                className="absolute -top-14 right-0 text-slate-500 hover:text-white transition-colors text-[10px] font-mono uppercase tracking-[0.3em] px-4 py-2 border border-slate-800 rounded-full bg-black/50 backdrop-blur-md"
              >
                [ Abort Command ]
              </button>
              <ConnectionForm 
                onConnect={handleConnect} 
                isConnecting={appState === AppState.CONNECTING} 
              />
            </div>
          </div>
        )}

        {error && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[130] bg-red-950/60 border border-red-500/30 px-8 py-4 rounded-xl backdrop-blur-xl animate-in slide-in-from-bottom-8 shadow-[0_20px_50px_rgba(239,68,68,0.3)] flex items-center gap-4">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
             <span className="text-[11px] font-mono text-red-400 uppercase tracking-widest font-black">Critical Error: {error}</span>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
