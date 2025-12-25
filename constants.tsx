
import React from 'react';
import { Shield, Mic, Video, Server, Activity } from 'lucide-react';

export const UI_ICONS = {
  Shield: <Shield className="w-5 h-5" />,
  Mic: <Mic className="w-5 h-5" />,
  Video: <Video className="w-5 h-5" />,
  Server: <Server className="w-5 h-5" />,
  Activity: <Activity className="w-5 h-5 text-emerald-400" />
};

export const DEFAULT_SERVER_URL = "wss://your-livekit-server.com";
