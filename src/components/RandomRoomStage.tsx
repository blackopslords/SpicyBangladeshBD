import { Lock, Mic, MicOff, Play, Shuffle } from 'lucide-react';
import { ASSETS, type UserProfile, type VoiceSeat } from '../data/loungeData';
import type { LivePeerInfo } from '../hooks/useVoiceNetwork';
import { VoiceWaveIcon } from './BrandMark';

interface RandomRoomStageProps {
  seats: VoiceSeat[];
  livePeers: LivePeerInfo[];
  myPeerId: string | null;
  userSeatId: string | null;
  profile: UserProfile;
  inCall: boolean;
  isMicOn: boolean;
  isUserSpeaking: boolean;
  connectedVoicePeers: number;
  onSelectSeat: (seatId: string) => void;
  onJoinRandom: () => void;
  onLeaveSeat: () => void;
}

export function RandomRoomStage({
  seats,
  livePeers,
  myPeerId,
  userSeatId,
  profile,
  inCall,
  isMicOn,
  isUserSpeaking,
  connectedVoicePeers,
  onSelectSeat,
  onJoinRandom,
  onLeaveSeat,
}: RandomRoomStageProps) {
  const activeSeat = seats.find((s) => s.id === userSeatId);
  const remotePeers = livePeers.filter((p) => p.id !== myPeerId);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* User's exact reference image as the full-screen background */}
      <img
        src={ASSETS.randomRoomBg}
        alt="Stranger Lounge Random Voice Room"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center"
      />

      {/* Top Welcome Pill cleanly covering the reference top pill */}
      <div className="hidden sm:block absolute top-[2%] left-[50%] -translate-x-1/2 z-20 min-w-[300px] max-w-[400px]">
        <div className="glass-pill-light rounded-2xl px-5 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F1ECFF] flex items-center justify-center shrink-0">
            <VoiceWaveIcon color="#6B5CE7" className="w-5 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-[14px] font-extrabold text-[#261F45] leading-tight truncate">
              Welcome to Stranger Lounge!
            </div>
            <div className="text-[11px] font-medium text-[#5A507A] truncate flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-[#15803D] shrink-0" />
              <span>
                {activeSeat && inCall
                  ? `${activeSeat.label} · ${connectedVoicePeers > 0 ? `${connectedVoicePeers} peer voice live` : 'Encrypted room ready'}`
                  : 'Encrypted voice chat — pick any seat'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive seat hotspots over the reference room */}
      <div className="absolute inset-0 z-10">
        {seats.map((seat) => {
          const isMe = seat.id === userSeatId && inCall;
          const remoteOccupant = remotePeers.find((p) => p.seatId === seat.id);
          const occupiedByOther = Boolean(remoteOccupant);
          const speaking = isMe
            ? isMicOn && isUserSpeaking
            : occupiedByOther
              ? !remoteOccupant!.isMuted
              : false;

          return (
            <button
              key={seat.id}
              type="button"
              onClick={() => onSelectSeat(seat.id)}
              title={
                isMe
                  ? `${profile.displayName} (You)`
                  : occupiedByOther
                    ? `${remoteOccupant!.displayName} (Live)`
                    : `Click to sit at ${seat.label}`
              }
              style={{ left: seat.left, top: seat.top }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none"
            >
              <div
                className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full transition-transform duration-150 group-hover:scale-105 ${
                  isMe
                    ? 'ring-[4px] ring-[#FF9966] shadow-[0_0_24px_rgba(255,153,102,0.75)]'
                    : occupiedByOther
                      ? `ring-[3.5px] ${
                          speaking ? 'ring-[#22C55E] animate-speaking-ring' : 'ring-white'
                        } shadow-[0_8px_22px_rgba(20,16,44,0.45)]`
                      : 'ring-0 group-hover:ring-[3px] group-hover:ring-white/90'
                }`}
              >
                {(isMe || occupiedByOther) && (
                  <>
                    <img
                      src={isMe ? profile.avatarSrc : remoteOccupant!.avatarSrc || ASSETS.girlAvatar1}
                      alt={isMe ? profile.displayName : remoteOccupant!.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${
                        (isMe ? !isMicOn : remoteOccupant!.isMuted)
                          ? 'bg-[#EF5B5B] text-white'
                          : 'bg-[#22C55E] text-white'
                      }`}
                    >
                      {(isMe ? !isMicOn : remoteOccupant!.isMuted) ? (
                        <MicOff className="w-2.5 h-2.5" />
                      ) : (
                        <Mic className="w-2.5 h-2.5" />
                      )}
                    </span>
                  </>
                )}
              </div>

              <span className="mt-1 px-2 py-0.5 rounded-full bg-[#1E1836]/90 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md">
                {isMe
                  ? `${profile.displayName} (You)`
                  : occupiedByOther
                    ? `${remoteOccupant!.displayName} · Live`
                    : `Sit: ${seat.label}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Floating Card cleanly covering the reference Voice Chat card */}
      <div className="hidden md:block absolute right-[1.2%] top-[37.5%] z-20 w-[185px] lg:w-[196px]">
        <div className="glass-card-light rounded-[26px] px-4 py-6 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <VoiceWaveIcon color="#6B5CE7" className="w-5 h-4" />
            <h2 className="font-display text-[15px] font-extrabold text-[#241D42]">
              Voice Chat
            </h2>
          </div>

          <p className="mt-2.5 text-[12px] leading-[1.45] font-medium text-[#4A406A]">
            {activeSeat && inCall
              ? `${activeSeat.label} · ${remotePeers.length + 1} in room`
              : 'Join a seat to start chatting!'}
          </p>

          {activeSeat && inCall ? (
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={onJoinRandom}
                className="w-full py-2.5 px-4 rounded-full text-[12.5px] font-bold text-white btn-warm-gradient flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-95"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Switch Seat</span>
              </button>
              <button
                type="button"
                onClick={onLeaveSeat}
                className="w-full py-2 px-4 rounded-full text-[12px] font-semibold text-[#3C3262] bg-white hover:bg-[#F5F2FF] transition-colors cursor-pointer"
              >
                Stand Up
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onJoinRandom}
              className="mt-5 w-full py-2.5 px-4 rounded-full text-[13px] font-bold text-white btn-warm-gradient flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Join Random</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
