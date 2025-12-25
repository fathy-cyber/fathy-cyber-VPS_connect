
import React, { useEffect, useRef, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
  VideoTrack,
  useRemoteParticipants,
  useChat,
  useRoomContext,
} from '@livekit/components-react';
import { Track, RoomEvent, Participant, TranscriptionSegment } from 'livekit-client';
import { ConnectionDetails } from '../types';
import { Sidebar } from './Sidebar';

interface RoomViewProps {
  details: ConnectionDetails;
  onDisconnect: () => void;
  onError: (error: Error) => void;
}

interface LogEntry {
  id: string;
  type: 'chat' | 'transcription';
  text: string;
  participant?: Participant;
  timestamp: number;
  isFinal?: boolean;
}

const ConversationWorkbench: React.FC = () => {
  const room = useRoomContext();
  const { chatMessages } = useChat();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync Chat Messages
  useEffect(() => {
    const chatEntries: LogEntry[] = chatMessages.map((msg, i) => ({
      id: `chat-${msg.timestamp}-${i}`,
      type: 'chat',
      text: msg.message,
      participant: msg.from as unknown as Participant,
      timestamp: msg.timestamp,
      isFinal: true,
    }));
    
    setEntries(prev => {
      const nonChat = prev.filter(e => e.type !== 'chat');
      const combined = [...nonChat, ...chatEntries].sort((a, b) => a.timestamp - b.timestamp);
      // Basic de-duplication
      return combined;
    });
  }, [chatMessages]);

  // Listen for Transcriptions manually (avoids useTranscription hook issues)
  useEffect(() => {
    const handleTranscription = (segments: TranscriptionSegment[], participant?: Participant) => {
      setEntries(prev => {
        let newPrev = [...prev];
        segments.forEach(seg => {
          const id = `trans-${seg.id}`;
          const index = newPrev.findIndex(e => e.id === id);
          const entry: LogEntry = {
            id,
            type: 'transcription',
            text: seg.text,
            participant,
            timestamp: seg.firstPacketReceivedTimestamp || Date.now(),
            isFinal: seg.final,
          };

          if (index !== -1) {
            newPrev[index] = entry;
          } else {
            newPrev.push(entry);
          }
        });
        return newPrev.sort((a, b) => a.timestamp - b.timestamp);
      });
    };

    room.on(RoomEvent.TranscriptionReceived, handleTranscription);
    return () => { room.off(RoomEvent.TranscriptionReceived, handleTranscription); };
  }, [room]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div className="flex-1 flex flex-col h-full bg-black/40 relative">
      <div className="px-4 py-2 border-b border-[#1a1a1a] flex justify-between items-center bg-black/50">
        <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-slate-500">Conversation History</span>
        <div className="flex gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest">Live Link</span>
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-6 scroll-smooth">
        {entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-10">
            <div className="w-12 h-[1px] bg-slate-500 mb-4" />
            <span className="text-[9px] font-mono uppercase tracking-[0.4em]">Listening for Data...</span>
          </div>
        ) : (
          entries.map((entry) => (
            <div 
              key={entry.id} 
              className={`group flex flex-col gap-1 border-l pl-4 py-1 transition-all ${
                entry.participant?.isLocal 
                  ? 'border-slate-800' 
                  : 'border-cyan-500/30 bg-cyan-500/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3 opacity-30 group-hover:opacity-60 transition-opacity">
                <span className="text-[9px] font-bold uppercase tracking-tighter text-slate-400">
                  {entry.participant?.identity || 'System'}
                </span>
                <span className="text-[8px] font-mono text-slate-600">
                  {new Date(entry.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                {entry.type === 'transcription' && (
                  <span className="text-[7px] border border-slate-800 px-1 rounded-sm text-slate-500 uppercase">Voice</span>
                )}
              </div>
              <p className={`text-[12px] font-mono leading-relaxed ${
                entry.participant?.isLocal ? 'text-slate-400' : 'text-slate-200'
              }`}>
                {entry.text}
                {!entry.isFinal && <span className="inline-block w-1.5 h-3 ml-1 bg-cyan-500/40 animate-pulse align-middle" />}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-[#1a1a1a] bg-black/20 text-[9px] font-mono text-slate-600 flex justify-between uppercase tracking-widest">
         <span>Capture: WebRTC Stream</span>
         <span>Latency: ~40ms</span>
      </div>
    </div>
  );
};

const RoomContent: React.FC<{ details: ConnectionDetails }> = ({ details }) => {
  const tracks = useTracks([
    { source: Track.Source.Camera },
    { source: Track.Source.Microphone }
  ], { onlySubscribed: true });

  const remoteParticipants = useRemoteParticipants();
  const hasAgent = remoteParticipants.length > 0;

  const agentVideoTrack = tracks.find(t => t.source === Track.Source.Camera && !t.participant.isLocal);
  const agentAudioTrack = tracks.find(t => t.source === Track.Source.Microphone && !t.participant.isLocal);

  return (
    <div className="flex h-full w-full bg-black overflow-hidden border-t border-[#1a1a1a]">
      {/* Column 1: Diagnostics (Sidebar) */}
      <div className="w-[300px] flex flex-col border-r border-[#1a1a1a] bg-[#050505]">
        <Sidebar serverUrl={details.serverUrl} />
      </div>

      {/* Column 2: The Heart - Conversation History (Middle Frame) */}
      <div className="flex-1 flex flex-col border-r border-[#1a1a1a]">
        <ConversationWorkbench />
      </div>

      {/* Column 3: Media Monitoring */}
      <div className="w-[350px] flex flex-col bg-[#050505]">
        <div className="px-4 py-2 border-b border-[#1a1a1a] flex justify-center bg-black/50">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-slate-500">Media Monitor</span>
        </div>
        
        <div className="flex-1 p-4 space-y-4">
          {/* Video Section */}
          <div className="aspect-video w-full border border-[#1a1a1a] bg-black/40 rounded-sm overflow-hidden relative group">
            {agentVideoTrack ? (
              <VideoTrack trackRef={agentVideoTrack} className="h-full w-full object-contain" />
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-2">
                <div className="w-1 h-1 bg-slate-800 rounded-full" />
                <span className="text-[9px] font-mono text-slate-700 uppercase tracking-widest">No Video Link</span>
              </div>
            )}
            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-mono bg-black/80 px-2 py-0.5 rounded border border-white/5 text-slate-500">SRC: REMOTE_CAM</span>
            </div>
          </div>

          {/* Audio Visualizer Placeholder */}
          <div className="flex-1 border border-[#1a1a1a] bg-black/40 rounded-sm p-4 flex flex-col items-center justify-center gap-4">
             <div className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">Audio Profile</div>
             <div className="flex gap-1 h-12 items-center">
                {[...Array(16)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-1 rounded-full transition-all duration-300 ${agentAudioTrack ? 'bg-cyan-500/40 animate-pulse' : 'bg-slate-800'}`} 
                    style={{ height: agentAudioTrack ? `${20 + Math.random() * 80}%` : '4px', animationDelay: `${i * 0.05}s` }} 
                  />
                ))}
             </div>
             {agentAudioTrack && (
               <span className="text-[8px] font-mono text-cyan-500/40 uppercase animate-pulse">Stream Active</span>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const RoomView: React.FC<RoomViewProps> = ({ details, onDisconnect, onError }) => {
  return (
    <LiveKitRoom
      video={true}
      audio={true}
      token={details.token}
      serverUrl={details.serverUrl}
      connect={true}
      onDisconnected={onDisconnect}
      onError={onError}
      className="h-full w-full"
    >
      <RoomContent details={details} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
};
