import {
  Flag,
  Lock,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RoomView } from '../data/loungeData';

interface BottomDockProps {
  activeRoom: RoomView;
  inCall: boolean;
  isMicOn: boolean;
  isSpeakerOn: boolean;
  onlineCount: number;
  wsConnected: boolean;
  duoStatus: 'idle' | 'waiting' | 'connected';
  micPermissionNote: string | null;
  onToggleMic: () => void;
  onToggleSpeaker: () => void;
  onEndOrRejoinCall: () => void;
  onNext: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
}

export function BottomDock({
  activeRoom,
  inCall,
  isMicOn,
  isSpeakerOn,
  onlineCount,
  wsConnected,
  duoStatus,
  micPermissionNote,
  onToggleMic,
  onToggleSpeaker,
  onEndOrRejoinCall,
  onNext,
  onOpenReport,
  onOpenSettings,
}: BottomDockProps) {
  return (
    <div className="absolute bottom-[1.8%] left-3 right-3 lg:left-[calc(max(208px,14.2%)+14px)] lg:right-4 z-20 flex flex-col md:flex-row items-center justify-between gap-2.5 pointer-events-none">
      {/* Left status pill: Real online users & E2E encryption status */}
      <div className="pointer-events-auto glass-pill-light rounded-2xl px-3.5 py-2.5 flex items-center gap-2 self-start md:self-auto">
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
            wsConnected && inCall ? 'bg-[#22C55E] animate-speaking-ring' : 'bg-[#F59E0B]'
          }`}
          aria-hidden="true"
        />
        <span className="text-[12px] font-semibold text-[#231B42] whitespace-nowrap tabular-nums">
          {activeRoom === 'random'
            ? `${onlineCount.toLocaleString()} online now`
            : !inCall
              ? `Call Ended · ${onlineCount.toLocaleString()} online`
              : duoStatus === 'connected'
                ? 'Duo Connected · Safe Space'
                : `Matching... · ${onlineCount.toLocaleString()} online`}
        </span>
        <span
          title="WebRTC DTLS-SRTP End-to-End Encrypted Audio"
          className="inline-flex items-center gap-1 pl-2 ml-0.5 border-l border-[#4A3B7A]/15 text-[10.5px] font-bold text-[#15803D] whitespace-nowrap"
        >
          <Lock className="w-3 h-3" />
          <span>E2E</span>
        </span>
      </div>

      {/* Center dark slate call control dock */}
      <div className="pointer-events-auto flex flex-col items-center gap-1">
        {micPermissionNote && (
          <div className="px-3 py-1 rounded-full bg-[#1F1A38]/85 text-white text-[11px] font-medium backdrop-blur-md">
            {micPermissionNote}
          </div>
        )}
        <div className="glass-dock-dark rounded-[26px] px-3 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2.5">
          {/* Mic On / Mute */}
          <button
            type="button"
            onClick={onToggleMic}
            aria-label={isMicOn ? 'Mute microphone' : 'Unmute microphone'}
            className={`flex flex-col items-center justify-center min-w-[58px] sm:min-w-[66px] px-2 py-1.5 rounded-2xl transition-colors cursor-pointer ${
              isMicOn
                ? 'text-white hover:bg-white/10'
                : 'text-[#FCA5A5] bg-red-500/20 hover:bg-red-500/30'
            }`}
          >
            {isMicOn ? <Mic className="w-[18px] h-[18px]" /> : <MicOff className="w-[18px] h-[18px]" />}
            <span className="mt-1 text-[10.5px] font-medium whitespace-nowrap">
              {isMicOn ? 'Mic On' : 'Muted'}
            </span>
          </button>

          {/* Speaker On / Off */}
          <button
            type="button"
            onClick={onToggleSpeaker}
            aria-label={isSpeakerOn ? 'Mute speaker' : 'Turn speaker on'}
            className={`flex flex-col items-center justify-center min-w-[58px] sm:min-w-[66px] px-2 py-1.5 rounded-2xl transition-colors cursor-pointer ${
              isSpeakerOn
                ? 'text-white hover:bg-white/10'
                : 'text-[#FDE68A] bg-amber-400/20 hover:bg-amber-400/30'
            }`}
          >
            {isSpeakerOn ? (
              <Volume2 className="w-[18px] h-[18px]" />
            ) : (
              <VolumeX className="w-[18px] h-[18px]" />
            )}
            <span className="mt-1 text-[10.5px] font-medium whitespace-nowrap">
              {isSpeakerOn ? 'Speaker' : 'Muted'}
            </span>
          </button>

          {/* Leave / End Call / Rejoin */}
          <button
            type="button"
            onClick={onEndOrRejoinCall}
            className={`mx-1 flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full text-[13.5px] font-bold text-white transition-all cursor-pointer whitespace-nowrap shadow-lg ${
              inCall
                ? 'bg-[#EF5B5B] hover:bg-[#E04848] shadow-[#EF5B5B]/35'
                : 'bg-[#22C55E] hover:bg-[#16A34A] shadow-[#22C55E]/35'
            }`}
          >
            {inCall ? (
              <>
                <PhoneOff className="w-4 h-4" />
                <span>{activeRoom === 'duo' ? 'End Call' : 'Leave'}</span>
              </>
            ) : (
              <>
                <PhoneCall className="w-4 h-4" />
                <span>{activeRoom === 'duo' ? 'Reconnect' : 'Join Call'}</span>
              </>
            )}
          </button>

          {/* Next / Next Stranger */}
          <button
            type="button"
            onClick={onNext}
            className="flex flex-col items-center justify-center min-w-[62px] sm:min-w-[74px] px-2 py-1.5 rounded-2xl text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <SkipForward className="w-[18px] h-[18px]" />
            <span className="mt-1 text-[10.5px] font-medium whitespace-nowrap">
              {activeRoom === 'duo' ? 'Next Stranger' : 'Next'}
            </span>
          </button>
        </div>
      </div>

      {/* Right utility pills: Report & Settings */}
      <div className="hidden sm:flex pointer-events-auto items-center gap-2">
        <button
          type="button"
          onClick={onOpenReport}
          className="glass-pill-light rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-[#2B224C] hover:bg-white/95 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Flag className="w-4 h-4 text-[#E05353]" />
          <span>Report</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="glass-pill-light rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-[#2B224C] hover:bg-white/95 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Settings className="w-4 h-4 text-[#3E3366]" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
