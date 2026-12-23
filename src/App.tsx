import { useCallback, useEffect, useState } from 'react';
import { Bell, Maximize2, Menu, Minimize2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { RandomRoomStage } from './components/RandomRoomStage';
import { DuoRoomStage } from './components/DuoRoomStage';
import { BottomDock } from './components/BottomDock';
import { LoungeModals } from './components/LoungeModals';
import { useVoiceNetwork } from './hooks/useVoiceNetwork';
import {
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  ICEBREAKERS,
  INITIAL_SEATS,
  type AudioSettings,
  type LoungeNotification,
  type ModalView,
  type RoomView,
  type UserProfile,
} from './data/loungeData';

const PROFILE_KEY = 'stranger_lounge_profile_v1';
const SETTINGS_KEY = 'stranger_lounge_settings_v1';

function playSoftChime(enabled: boolean, pitch = 587.33) {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 320);
  } catch {
    // Audio playback blocked or unsupported
  }
}

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomView>('random');
  const [activeModal, setActiveModal] = useState<ModalView>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Room & call state
  const [userSeatId, setUserSeatId] = useState<string | null>('rug-2');
  const [inCall, setInCall] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [micPermissionNote, setMicPermissionNote] = useState<string | null>(null);
  const [sessionCalls, setSessionCalls] = useState(1);
  const [icebreakersSent, setIcebreakersSent] = useState(0);

  // Duo call UI state
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hasSharedProfile, setHasSharedProfile] = useState(false);
  const [activeIcebreaker, setActiveIcebreaker] = useState<{
    fromName: string;
    text: string;
  } | null>(null);

  // Notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<LoungeNotification[]>(DEFAULT_NOTIFICATIONS);

  // Persisted user profile & audio settings
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [settings, setSettings] = useState<AudioSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const showTempNote = useCallback((text: string) => {
    setMicPermissionNote(text);
    setTimeout(() => {
      setMicPermissionNote((curr) => (curr === text ? null : curr));
    }, 2600);
  }, []);

  const handleRemoteIcebreaker = useCallback(
    (fromName: string, text: string) => {
      setActiveIcebreaker({ fromName, text });
      playSoftChime(settings.soundEffects, 783.99);
      setTimeout(() => {
        setActiveIcebreaker((curr) => (curr?.text === text ? null : curr));
      }, 6500);
    },
    [settings.soundEffects]
  );

  // Real WebSocket signaling + End-to-End Encrypted WebRTC voice hook
  const voice = useVoiceNetwork({
    profile,
    settings,
    activeRoom,
    inCall,
    isMicOn,
    isSpeakerOn,
    userSeatId,
    onRemoteIcebreaker: handleRemoteIcebreaker,
    onNotice: showTempNote,
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota issues
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota issues
    }
  }, [settings]);

  // Reset Duo timer & reveal state when a new match starts
  useEffect(() => {
    if (voice.duoMatch.status === 'connected') {
      setElapsedSeconds(0);
      setHasSharedProfile(false);
      setActiveIcebreaker(null);
    }
  }, [voice.duoMatch.roomId, voice.duoMatch.status]);

  // Live Duo connected timer (ticks only when genuinely connected to a peer)
  useEffect(() => {
    if (activeRoom !== 'duo' || !inCall || voice.duoMatch.status !== 'connected') return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [activeRoom, inCall, voice.duoMatch.status]);

  // Fullscreen sync
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Keyboard Push-to-Talk support when enabled
  useEffect(() => {
    if (!settings.pushToTalk) return;
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsMicOn(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        setIsMicOn(false);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [settings.pushToTalk]);

  const handleToggleMic = async () => {
    if (isMicOn) {
      setIsMicOn(false);
      showTempNote('Microphone muted');
      return;
    }
    setIsMicOn(true);
    await voice.ensureLocalAudio();
    showTempNote('Microphone live (DTLS-SRTP)');
  };

  const handleToggleSpeaker = () => {
    setIsSpeakerOn((prev) => {
      showTempNote(!prev ? 'Speaker audio enabled' : 'Speaker muted');
      return !prev;
    });
  };

  const handleSelectRoom = (room: RoomView) => {
    setActiveRoom(room);
    setActiveModal(null);
    setInCall(true);
    setActiveIcebreaker(null);
    setHasSharedProfile(false);
    playSoftChime(settings.soundEffects, room === 'duo' ? 659.25 : 523.25);
  };

  const handleSelectSeat = (seatId: string) => {
    setUserSeatId(seatId);
    setInCall(true);
    setSessionCalls((prev) => prev + 1);
    voice.ensureLocalAudio();
    playSoftChime(settings.soundEffects, 587.33);
    const chosen = INITIAL_SEATS.find((s) => s.id === seatId);
    if (chosen) showTempNote(`Seated at ${chosen.label}`);
  };

  const handleJoinRandom = () => {
    const candidates = INITIAL_SEATS.filter((s) => s.id !== userSeatId);
    const nextSeat = candidates[Math.floor(Math.random() * candidates.length)] || INITIAL_SEATS[0];
    setUserSeatId(nextSeat.id);
    setInCall(true);
    setSessionCalls((prev) => prev + 1);
    voice.ensureLocalAudio();
    playSoftChime(settings.soundEffects, 620);
    showTempNote(`Seated at ${nextSeat.label}`);
  };

  const handleEndOrRejoinCall = () => {
    if (inCall) {
      setInCall(false);
      voice.stopLocalAudio();
      showTempNote(activeRoom === 'duo' ? 'Call ended' : 'Left voice room');
    } else {
      setInCall(true);
      setSessionCalls((prev) => prev + 1);
      voice.ensureLocalAudio();
      playSoftChime(settings.soundEffects, 587.33);
      if (activeRoom === 'random' && !userSeatId) setUserSeatId('rug-2');
      showTempNote(activeRoom === 'duo' ? 'Searching for a stranger...' : 'Rejoined voice room');
    }
  };

  const handleNext = () => {
    playSoftChime(settings.soundEffects, 698.46);
    if (activeRoom === 'duo') {
      setElapsedSeconds(0);
      setHasSharedProfile(false);
      setActiveIcebreaker(null);
      setInCall(true);
      setSessionCalls((prev) => prev + 1);
      voice.queueNextDuo();
      showTempNote('Searching for next stranger...');
    } else {
      handleJoinRandom();
    }
  };

  const handleSendIcebreaker = () => {
    const prompt = ICEBREAKERS[Math.floor(Math.random() * ICEBREAKERS.length)];
    voice.sendDuoIcebreaker(prompt);
    setActiveIcebreaker({ fromName: profile.displayName, text: prompt });
    setIcebreakersSent((prev) => prev + 1);
    playSoftChime(settings.soundEffects, 783.99);
    setTimeout(() => {
      setActiveIcebreaker((curr) => (curr?.text === prompt ? null : curr));
    }, 6500);
  };

  const handleRevealProfile = () => {
    voice.revealProfileToPartner();
    setHasSharedProfile(true);
    showTempNote('Your profile was shared with your partner');
  };

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Fullscreen unavailable in restricted iframe
    }
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#241B46]">
      {/* Left Sidebar (ONLY Random Voice Room, Duo Room, Account, Settings) */}
      <Sidebar
        activeRoom={activeRoom}
        activeModal={activeModal}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectRoom={handleSelectRoom}
        onOpenModal={(modal) => setActiveModal(modal)}
      />

      {/* Full-Screen Reference Image Stage */}
      <main className="relative w-full h-full overflow-hidden">
        {activeRoom === 'random' ? (
          <RandomRoomStage
            seats={INITIAL_SEATS}
            livePeers={voice.randomPeers}
            myPeerId={voice.myPeerId}
            userSeatId={userSeatId}
            profile={profile}
            inCall={inCall}
            isMicOn={isMicOn}
            isUserSpeaking={voice.localMicLevel > 0.22}
            connectedVoicePeers={voice.connectedVoicePeers}
            onSelectSeat={handleSelectSeat}
            onJoinRandom={handleJoinRandom}
            onLeaveSeat={() => {
              setUserSeatId(null);
              showTempNote('Left your seat');
            }}
          />
        ) : (
          <DuoRoomStage
            duoMatch={voice.duoMatch}
            profile={profile}
            inCall={inCall}
            isMicOn={isMicOn}
            isSpeakerOn={isSpeakerOn}
            elapsedSeconds={elapsedSeconds}
            hasSharedProfile={hasSharedProfile}
            activeIcebreaker={activeIcebreaker}
            onSendIcebreaker={handleSendIcebreaker}
            onRevealProfile={handleRevealProfile}
            onReconnect={() => {
              setInCall(true);
              voice.ensureLocalAudio();
              playSoftChime(settings.soundEffects, 659.25);
            }}
          />
        )}

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          className="lg:hidden absolute top-3.5 left-3.5 z-30 glass-pill-light w-10 h-10 rounded-full flex items-center justify-center text-[#261F45] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Top-Right Floating Controls */}
        <div className="absolute top-3.5 sm:top-4 right-3.5 sm:right-5 z-30 flex items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
              }}
              aria-label="Notifications"
              className="relative glass-pill-light w-10 h-10 rounded-full flex items-center justify-center text-[#282047] hover:bg-white transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#EF5B5B]" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-[270px] rounded-2xl bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_42px_rgba(24,16,52,0.28)] p-3 z-40">
                <div className="px-2 pb-2 text-xs font-extrabold text-[#261F45] border-b border-[#4A3B7A]/10">
                  Lounge Updates
                </div>
                <div className="divide-y divide-[#4A3B7A]/10">
                  {notifications.map((note) => (
                    <div key={note.id} className="px-2 py-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-[#241D42]">{note.title}</span>
                        <span className="text-[10px] text-[#7D739C] shrink-0">{note.time}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#564B78] leading-snug">
                        {note.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="hidden sm:flex glass-pill-light w-10 h-10 rounded-full items-center justify-center text-[#282047] hover:bg-white transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-[17px] h-[17px]" />
            ) : (
              <Maximize2 className="w-[17px] h-[17px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('account')}
            aria-label="Open Account profile"
            className="relative w-10 h-10 rounded-full ring-2 ring-white shadow-[0_8px_22px_rgba(26,18,56,0.28)] cursor-pointer transition-transform hover:scale-105"
          >
            <img
              src={profile.avatarSrc}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover"
            />
            {profile.showOnlineStatus && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#22C55E] border-2 border-white" />
            )}
          </button>
        </div>

        {/* Bottom Floating Call Dock */}
        <BottomDock
          activeRoom={activeRoom}
          inCall={inCall}
          isMicOn={isMicOn}
          isSpeakerOn={isSpeakerOn}
          onlineCount={voice.liveOnlineCount}
          wsConnected={voice.wsConnected}
          duoStatus={voice.duoMatch.status}
          micPermissionNote={micPermissionNote}
          onToggleMic={handleToggleMic}
          onToggleSpeaker={handleToggleSpeaker}
          onEndOrRejoinCall={handleEndOrRejoinCall}
          onNext={handleNext}
          onOpenReport={() => setActiveModal('report')}
          onOpenSettings={() => setActiveModal('settings')}
        />
      </main>

      <LoungeModals
        activeModal={activeModal}
        profile={profile}
        settings={settings}
        micLevel={voice.localMicLevel}
        sessionCalls={sessionCalls}
        icebreakersSent={icebreakersSent}
        strangerLabel={
          activeRoom === 'duo' && voice.duoMatch.roomNumber
            ? `Duo Room #${voice.duoMatch.roomNumber}`
            : 'Random Voice Room'
        }
        onClose={() => setActiveModal(null)}
        onUpdateProfile={setProfile}
        onUpdateSettings={setSettings}
        onSubmitReport={() => showTempNote('Report received — thank you')}
      />
    </div>
  );
}
