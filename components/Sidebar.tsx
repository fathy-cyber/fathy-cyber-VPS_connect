
import React from 'react';
import { useConnectionState, useRoomContext, useRemoteParticipants, useLocalParticipant } from '@livekit/components-react';
import { Server, User, Radio, Activity } from 'lucide-react';

interface SidebarProps {
  serverUrl: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ serverUrl }) => {
  const connectionState = useConnectionState();
  const room = useRoomContext();
  const remoteParticipants = useRemoteParticipants();
  const { participant: localParticipant } = useLocalParticipant();
  const agent = remoteParticipants[0];

  const getIP = (url: string) => {
    try {
      const u = new URL(url.replace('wss://', 'https://').replace('ws://', 'http://'));
      return u.hostname;
    } catch { return url; }
  };

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="p-4 border-b border-[#1a1a1a]">
      <h3 className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
        <div className="w-1 h-1 bg-slate-700 rounded-full" />
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  );

  const Stat: React.FC<{ label: string; value: string; active?: boolean }> = ({ label, value, active }) => (
    <div className="flex flex-col gap-1">
      <span className="text-[9px] text-slate-700 uppercase font-mono">{label}</span>
      <span className={`text-[11px] font-mono truncate ${active ? 'text-cyan-400' : 'text-slate-400'}`}>{value}</span>
    </div>
  );

  return (
    <div className="h-full flex flex-col overflow-y-auto border-r border-[#1a1a1a]">
      <Section title="Environment">
        <Stat label="VPS Node" value={getIP(serverUrl)} />
        <Stat label="Room ID" value={room?.name || 'Unknown'} />
        <Stat label="Session" value={connectionState} active={connectionState === 'connected'} />
      </Section>

      <Section title="Remote Agent">
        {agent ? (
          <>
            <Stat label="Identity" value={agent.identity} active />
            <Stat label="Status" value="Listening..." />
            <div className="flex items-center gap-2 mt-2">
              <div className="flex h-4 items-center gap-0.5">
                 {[...Array(4)].map((_, i) => <div key={i} className="w-0.5 bg-emerald-500/40 rounded-full animate-pulse" style={{ height: `${40 + Math.random() * 60}%`, animationDelay: `${i * 0.1}s` }} />)}
              </div>
              <span className="text-[8px] font-mono text-emerald-500/50 uppercase">Link Stable</span>
            </div>
          </>
        ) : (
          <div className="py-2 px-3 border border-dashed border-[#222] rounded-sm text-center">
            <span className="text-[9px] font-mono text-slate-700 uppercase">Awaiting Handshake</span>
          </div>
        )}
      </Section>

      <Section title="Local User">
        <Stat label="ID" value={localParticipant?.identity || 'None'} />
        <div className="grid grid-cols-2 gap-2 mt-1">
           <div className="p-2 border border-[#1a1a1a] rounded flex items-center justify-center">
             <Radio className={`w-3 h-3 ${localParticipant?.isMicrophoneEnabled ? 'text-cyan-500' : 'text-slate-800'}`} />
           </div>
           <div className="p-2 border border-[#1a1a1a] rounded flex items-center justify-center">
             <Activity className={`w-3 h-3 ${localParticipant?.isCameraEnabled ? 'text-cyan-500' : 'text-slate-800'}`} />
           </div>
        </div>
      </Section>

      <div className="mt-auto p-4 opacity-20 hover:opacity-100 transition-opacity">
        <div className="text-[8px] font-mono text-slate-600 uppercase tracking-widest text-center">
          Diagnostic Hub v2.9
        </div>
      </div>
    </div>
  );
};
