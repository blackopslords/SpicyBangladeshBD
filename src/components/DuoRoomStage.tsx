import { Copy, Check, Lock, Rocket, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { ASSETS, type UserProfile } from '../data/loungeData';
import type { DuoMatchState } from '../hooks/useVoiceNetwork';
import { VoiceWaveIcon } from './BrandMark';

interface DuoRoomStageProps {
  duoMatch: DuoMatchState;
  profile: UserProfile;
  inCall: boolean;
  isMicOn: boolean;
  isSpeakerOn: boolean;
  elapsedSeconds: number;
  hasSharedProfile: boolean;
  activeIcebreaker: { fromName: string; text: string } | null;
  onSendIcebreaker: () => void;
  onRevealProfile: () => void;
  onReconnect: () => void;
}

function formatTimer(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DuoRoomStage({
  duoMatch,
  profile,
  inCall,
  isMicOn,
  isSpeakerOn,
  elapsedSeconds,
  hasSharedProfile,
  activeIcebreaker,
  onSendIcebreaker,
  onRevealProfile,
  onReconnect,
}: DuoRoomStageProps) {
  const [copied, setCopied] = useState(false);

  const isConnected = inCall && duoMatch.status === 'connected';
  const isWaiting = inCall && duoMatch.status !== 'connected';
  const revealed = duoMatch.revealedPartner;
  const displayStrangerName = revealed ? revealed.displayName : 'Stranger';

  const handleCopyInvite = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* User's exact Duo reference image as the full-screen background */}
      <img
        src={ASSETS.duoRoomBg}
        alt="Stranger Lounge Duo Room"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center"
      />

      {/* Top-Left Private Duo Room Pill cleanly covering the reference top-left card */}
      <div className="hidden sm:flex absolute top-[1.8%] left-[15.2%] lg:left-[max(218px,14.8%)] z-20 items-center gap-3 glass-pill-light rounded-2xl px-4 py-2.5 min-w-[270px] max-w-[340px]">
        <div className="w-9 h-9 rounded-full bg-[#F1ECFF] flex items-center justify-center shrink-0">
          <VoiceWaveIcon color="#6B5CE7" className="w-5 h-4" animated={isConnected} />
        </div>
        <div className="min-w-0">
          <div className="font-display text-[13px] font-extrabold text-[#241D42] truncate">
            {isConnected && duoMatch.roomNumber
              ? `Private Duo Chat · Room #${duoMatch.roomNumber}`
              : 'Private Duo Matchmaking'}
          </div>
          <div className="text-[11px] font-medium text-[#5A507A] truncate flex items-center gap-1">
            <Lock className="w-3 h-3 text-[#15803D] shrink-0" />
            <span>
              {!inCall
                ? 'Call ended · Ready to reconnect'
                : isConnected
                  ? `Connected with ${displayStrangerName} (E2E)`
                  : 'Waiting for another stranger...'}
            </span>
          </div>
        </div>
      </div>

      {/* Top-Center Pill: 1-on-1 Voice Chat cleanly covering baked-in pill */}
      <div className="hidden md:flex absolute top-[2.5%] left-1/2 -translate-x-1/2 z-20 glass-pill-light rounded-full px-5 py-2 items-center gap-2 text-[12.5px] font-bold text-[#261F45]">
        <span className="w-2 h-2 rounded-full bg-[#6B5CE7]" />
        <span>1-on-1 Voice Chat</span>
      </div>

      {/* Waiting overlay when alone in Duo queue */}
      {isWaiting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto glass-card-light rounded-[26px] px-6 py-5 text-center max-w-[320px] mx-4">
            <VoiceWaveIcon color="#6B5CE7" className="w-7 h-5 mx-auto" animated />
            <h3 className="mt-2 font-display text-[16px] font-extrabold text-[#241D42]">
              Waiting for a stranger...
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#524774]">
              Open this link in another tab or share it with a friend to start an end-to-end
              encrypted 1-on-1 voice call.
            </p>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white btn-warm-gradient cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Live mic muted / speaker status indicator badges */}
      {isConnected && !isMicOn && (
        <div className="absolute z-10 -translate-x-1/2" style={{ left: '44.5%', top: '34.5%' }}>
          <span className="px-2.5 py-1 rounded-full bg-[#EF5B5B] text-white text-[11px] font-bold shadow-lg">
            Your Mic Muted
          </span>
        </div>
      )}
      {isConnected && (duoMatch.partnerMuted || !isSpeakerOn) && (
        <div className="absolute z-10 -translate-x-1/2" style={{ left: '55%', top: '37%' }}>
          <span className="px-2.5 py-1 rounded-full bg-[#231D37] text-[#FDE68A] text-[11px] font-bold shadow-lg">
            {!isSpeakerOn ? 'Speaker Off' : 'Partner Muted'}
          </span>
        </div>
      )}

      {/* Sent/received Icebreaker floating bubble */}
      {activeIcebreaker && isConnected && (
        <div className="animate-bubble-in absolute z-20 left-1/2 top-[19%] -translate-x-1/2 max-w-[340px] w-[88%]">
          <div className="rounded-2xl px-4 py-3 bg-[#FFF8EE]/96 border border-[#FFD8A8] shadow-[0_14px_34px_rgba(32,20,66,0.3)] backdrop-blur-md text-center">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#C85E2B] uppercase tracking-wide">
              <Sparkles className="w-3 h-3" />
              <span>Icebreaker from {activeIcebreaker.fromName}</span>
            </div>
            <p className="mt-1 text-[13px] font-semibold text-[#2A224D] leading-snug">
              “{activeIcebreaker.text}”
            </p>
          </div>
        </div>
      )}

      {/* Call Ended overlay */}
      {!inCall && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#1C1438]/45 backdrop-blur-[3px]">
          <div className="glass-card-light rounded-[28px] p-7 text-center max-w-[320px] mx-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-white flex items-center justify-center text-[#6B5CE7] shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="mt-3 font-display text-xl font-extrabold text-[#241D42]">
              Duo Call Ended
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4F4572]">
              Rejoin the encrypted queue or click Next Stranger to meet someone new.
            </p>
            <button
              type="button"
              onClick={onReconnect}
              className="mt-4 w-full py-2.5 px-5 rounded-full text-sm font-bold text-white btn-warm-gradient cursor-pointer"
            >
              Find Stranger
            </button>
          </div>
        </div>
      )}

      {/* Right Floating Card cleanly covering baked-in Duo Chat card */}
      <div className="hidden md:block absolute right-[1.2%] top-[33.5%] z-20 w-[198px] lg:w-[214px]">
        <div className="glass-card-light rounded-[26px] p-4.5">
          <div className="flex items-center gap-2">
            <VoiceWaveIcon color="#6B5CE7" className="w-5 h-4" animated={isConnected} />
            <h2 className="font-display text-[15px] font-extrabold text-[#241D42]">Duo Chat</h2>
          </div>

          <div className="mt-1 text-[11.5px] font-medium text-[#5A507A]">
            {isConnected ? `You & ${displayStrangerName}` : 'Queue Active'}
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#4B3A82]/12">
            <div className="text-[11px] font-medium text-[#5A507A]">Time Connected:</div>
            <div className="mt-0.5 font-display text-[19px] font-extrabold text-[#221A40] tabular-nums">
              {formatTimer(isConnected ? elapsedSeconds : 0)}
            </div>
          </div>

          <div className="mt-3">
            <div className="text-[11px] font-medium text-[#5A507A]">Mutual Interests:</div>
            <div className="mt-0.5 text-[12.5px] font-bold text-[#241D42] leading-snug">
              {(isConnected ? duoMatch.mutualInterests : profile.interests).join(', ') || 'Music'}
            </div>
          </div>

          {revealed && (
            <div className="mt-3 p-2.5 rounded-2xl bg-white border border-[#E6DFFF] space-y-1.5 text-[11px] text-[#352C57]">
              <div className="flex items-center gap-2">
                <img
                  src={revealed.avatarSrc || ASSETS.girlAvatar1}
                  alt={revealed.displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-[#241D42] truncate">{revealed.displayName}</div>
                  <div className="text-[10px] text-[#645A85] truncate">{revealed.handle}</div>
                </div>
              </div>
              {revealed.bio && <p className="leading-snug text-[#493E6E]">{revealed.bio}</p>}
            </div>
          )}

          <div className="mt-3.5 space-y-2">
            <button
              type="button"
              onClick={onSendIcebreaker}
              disabled={!isConnected}
              className="w-full py-2 px-3 rounded-xl text-[12px] font-bold text-[#2D2452] bg-white hover:bg-[#F5F2FF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Rocket className="w-3.5 h-3.5 text-[#5E4CE6]" />
              <span>Send Icebreaker</span>
            </button>
            <button
              type="button"
              onClick={onRevealProfile}
              disabled={!isConnected || hasSharedProfile}
              className="w-full py-2 px-3 rounded-xl text-[12px] font-bold text-[#241D42] bg-[#EFEAFF] hover:bg-white border border-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-60"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#6B5CE7]" />
              <span>{hasSharedProfile ? 'Profile Shared' : 'Reveal Profile'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
