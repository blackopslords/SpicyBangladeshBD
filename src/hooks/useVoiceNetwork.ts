import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioSettings, RoomView, UserProfile } from '../data/loungeData';

export interface LivePeerInfo {
  id: string;
  displayName: string;
  avatarSrc: string;
  seatId: string | null;
  isMuted: boolean;
  interests: string[];
}

export interface DuoMatchState {
  status: 'idle' | 'waiting' | 'connected';
  roomId: string | null;
  roomNumber: number | null;
  partnerId: string | null;
  mutualInterests: string[];
  partnerMuted: boolean;
  revealedPartner: {
    displayName: string;
    handle: string;
    bio: string;
    avatarSrc: string;
    interests: string[];
  } | null;
}

interface UseVoiceNetworkOptions {
  profile: UserProfile;
  settings: AudioSettings;
  activeRoom: RoomView;
  inCall: boolean;
  isMicOn: boolean;
  isSpeakerOn: boolean;
  userSeatId: string | null;
  onRemoteIcebreaker?: (fromName: string, text: string) => void;
  onNotice?: (text: string) => void;
}

export function useVoiceNetwork({
  profile,
  settings,
  activeRoom,
  inCall,
  isMicOn,
  isSpeakerOn,
  userSeatId,
  onRemoteIcebreaker,
  onNotice,
}: UseVoiceNetworkOptions) {
  const [wsConnected, setWsConnected] = useState(false);
  const [liveOnlineCount, setLiveOnlineCount] = useState<number>(1);
  const [randomPeers, setRandomPeers] = useState<LivePeerInfo[]>([]);
  const [duoMatch, setDuoMatch] = useState<DuoMatchState>({
    status: 'idle',
    roomId: null,
    roomNumber: null,
    partnerId: null,
    mutualInterests: [],
    partnerMuted: false,
    revealedPartner: null,
  });
  const [myPeerId, setMyPeerId] = useState<string | null>(null);
  const [localMicLevel, setLocalMicLevel] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [connectedVoicePeers, setConnectedVoicePeers] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const pcMapRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteAudioMapRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const iceServersRef = useRef<RTCIceServer[]>([
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ]);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountedRef = useRef(false);

  const onRemoteIcebreakerRef = useRef(onRemoteIcebreaker);
  onRemoteIcebreakerRef.current = onRemoteIcebreaker;
  const onNoticeRef = useRef(onNotice);
  onNoticeRef.current = onNotice;
  const isSpeakerOnRef = useRef(isSpeakerOn);
  isSpeakerOnRef.current = isSpeakerOn;
  const speakerVolumeRef = useRef(settings.speakerVolume);
  speakerVolumeRef.current = settings.speakerVolume;

  const sendWs = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  const refreshConnectedCount = useCallback(() => {
    let count = 0;
    for (const pc of pcMapRef.current.values()) {
      if (pc.connectionState === 'connected') count += 1;
    }
    setConnectedVoicePeers(count);
  }, []);

  const closePeerConnection = useCallback(
    (peerId: string) => {
      const pc = pcMapRef.current.get(peerId);
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        pc.close();
        pcMapRef.current.delete(peerId);
      }
      const audioEl = remoteAudioMapRef.current.get(peerId);
      if (audioEl) {
        audioEl.pause();
        audioEl.srcObject = null;
        audioEl.remove();
        remoteAudioMapRef.current.delete(peerId);
      }
      refreshConnectedCount();
    },
    [refreshConnectedCount]
  );

  const closeAllPeerConnections = useCallback(() => {
    for (const id of Array.from(pcMapRef.current.keys())) {
      closePeerConnection(id);
    }
  }, [closePeerConnection]);

  const createPeerConnection = useCallback(
    (targetId: string) => {
      const existing = pcMapRef.current.get(targetId);
      if (existing) return existing;

      const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });

      // Attach local encrypted audio track if available
      if (localStreamRef.current) {
        for (const track of localStreamRef.current.getAudioTracks()) {
          pc.addTrack(track, localStreamRef.current);
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendWs({
            type: 'rtc:ice',
            targetId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (!stream) return;
        let audioEl = remoteAudioMapRef.current.get(targetId);
        if (!audioEl) {
          audioEl = document.createElement('audio');
          audioEl.autoplay = true;
          audioEl.setAttribute('playsinline', 'true');
          remoteAudioMapRef.current.set(targetId, audioEl);
        }
        audioEl.srcObject = stream;
        audioEl.muted = !isSpeakerOnRef.current;
        audioEl.volume = Math.max(0, Math.min(1, speakerVolumeRef.current / 100));
        audioEl.play().catch(() => {});
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          closePeerConnection(targetId);
        }
        refreshConnectedCount();
      };

      pcMapRef.current.set(targetId, pc);
      return pc;
    },
    [closePeerConnection, refreshConnectedCount, sendWs]
  );

  const ensureLocalAudio = useCallback(async () => {
    if (localStreamRef.current) return localStreamRef.current;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: settings.noiseSuppression,
          echoCancellation: settings.echoCancellation,
          autoGainControl: settings.autoGain,
        },
      });
      localStreamRef.current = stream;
      setMicActive(true);

      // Keep enabled state aligned with mic toggle
      for (const track of stream.getAudioTracks()) {
        track.enabled = isMicOn;
      }

      // Attach to any existing peer connections
      for (const pc of pcMapRef.current.values()) {
        const senders = pc.getSenders();
        for (const track of stream.getAudioTracks()) {
          if (!senders.some((s) => s.track?.id === track.id)) {
            pc.addTrack(track, stream);
          }
        }
      }

      // Start live microphone volume meter
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!localStreamRef.current) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length / 180;
        setLocalMicLevel(Math.min(1, avg));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      return stream;
    } catch {
      onNoticeRef.current?.('Microphone permission unavailable — listening mode active');
      return null;
    }
  }, [isMicOn, settings.autoGain, settings.echoCancellation, settings.noiseSuppression]);

  const stopLocalAudio = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
    setLocalMicLevel(0);
  }, []);

  // Load ICE server list (public STUN + optional Render TURN env vars)
  useEffect(() => {
    fetch('/api/ice-servers')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.iceServers) && data.iceServers.length > 0) {
          iceServersRef.current = data.iceServers;
        }
      })
      .catch(() => {});
  }, []);

  // Connect & auto-reconnect WebSocket signaling
  useEffect(() => {
    unmountedRef.current = false;

    const connect = () => {
      if (unmountedRef.current) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmountedRef.current) {
          ws.close();
          return;
        }
        setWsConnected(true);
      };

      ws.onmessage = async (event) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          return;
        }

        switch (msg.type) {
          case 'welcome':
            if (typeof msg.peerId === 'string') setMyPeerId(msg.peerId);
            if (typeof msg.onlineCount === 'number') setLiveOnlineCount(msg.onlineCount);
            break;

          case 'presence:count':
            if (typeof msg.onlineCount === 'number') setLiveOnlineCount(msg.onlineCount);
            break;

          case 'random:joined': {
            const list = Array.isArray(msg.peers) ? (msg.peers as LivePeerInfo[]) : [];
            setRandomPeers(list);
            await ensureLocalAudio();
            for (const other of list) {
              const pc = createPeerConnection(other.id);
              const offer = await pc.createOffer({ offerToReceiveAudio: true });
              await pc.setLocalDescription(offer);
              sendWs({ type: 'rtc:offer', targetId: other.id, sdp: offer });
            }
            break;
          }

          case 'random:state': {
            const list = Array.isArray(msg.peers) ? (msg.peers as LivePeerInfo[]) : [];
            setRandomPeers(list);
            const activeIds = new Set(list.map((p) => p.id));
            for (const id of Array.from(pcMapRef.current.keys())) {
              if (!activeIds.has(id)) closePeerConnection(id);
            }
            break;
          }

          case 'duo:waiting':
            closeAllPeerConnections();
            setDuoMatch({
              status: 'waiting',
              roomId: null,
              roomNumber: null,
              partnerId: null,
              mutualInterests: [],
              partnerMuted: false,
              revealedPartner: null,
            });
            break;

          case 'duo:matched': {
            const partnerId = typeof msg.partnerId === 'string' ? msg.partnerId : null;
            const roomId = typeof msg.roomId === 'string' ? msg.roomId : null;
            const roomNumber = typeof msg.roomNumber === 'number' ? msg.roomNumber : null;
            const mutualInterests = Array.isArray(msg.mutualInterests)
              ? (msg.mutualInterests as string[])
              : [];
            setDuoMatch({
              status: 'connected',
              roomId,
              roomNumber,
              partnerId,
              mutualInterests,
              partnerMuted: false,
              revealedPartner: null,
            });
            onNoticeRef.current?.(`Matched in Private Room #${roomNumber ?? ''}`);

            if (partnerId) {
              await ensureLocalAudio();
              if (msg.initiator) {
                const pc = createPeerConnection(partnerId);
                const offer = await pc.createOffer({ offerToReceiveAudio: true });
                await pc.setLocalDescription(offer);
                sendWs({ type: 'rtc:offer', targetId: partnerId, sdp: offer });
              }
            }
            break;
          }

          case 'duo:partner-left':
            closeAllPeerConnections();
            setDuoMatch({
              status: 'waiting',
              roomId: null,
              roomNumber: null,
              partnerId: null,
              mutualInterests: [],
              partnerMuted: false,
              revealedPartner: null,
            });
            onNoticeRef.current?.('Stranger left — waiting for next match');
            break;

          case 'duo:partner-mute':
            setDuoMatch((prev) => ({
              ...prev,
              partnerMuted: Boolean(msg.isMuted),
            }));
            break;

          case 'duo:icebreaker':
            if (typeof msg.text === 'string' && typeof msg.fromName === 'string') {
              onRemoteIcebreakerRef.current?.(msg.fromName, msg.text);
            }
            break;

          case 'duo:partner-revealed':
            if (msg.partner && typeof msg.partner === 'object') {
              setDuoMatch((prev) => ({
                ...prev,
                revealedPartner: msg.partner as DuoMatchState['revealedPartner'],
              }));
            }
            break;

          case 'rtc:offer': {
            const fromId = typeof msg.fromId === 'string' ? msg.fromId : null;
            if (!fromId || !msg.sdp) return;
            await ensureLocalAudio();
            const pc = createPeerConnection(fromId);
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp as RTCSessionDescriptionInit));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendWs({ type: 'rtc:answer', targetId: fromId, sdp: answer });
            break;
          }

          case 'rtc:answer': {
            const fromId = typeof msg.fromId === 'string' ? msg.fromId : null;
            if (!fromId || !msg.sdp) return;
            const pc = pcMapRef.current.get(fromId);
            if (!pc) return;
            await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp as RTCSessionDescriptionInit));
            break;
          }

          case 'rtc:ice': {
            const fromId = typeof msg.fromId === 'string' ? msg.fromId : null;
            if (!fromId || !msg.candidate) return;
            const pc = pcMapRef.current.get(fromId);
            if (!pc) return;
            try {
              await pc.addIceCandidate(new RTCIceCandidate(msg.candidate as RTCIceCandidateInit));
            } catch {
              // Ignore late candidate errors
            }
            break;
          }

          default:
            break;
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        closeAllPeerConnections();
        if (!unmountedRef.current) {
          reconnectTimerRef.current = setTimeout(connect, 2200);
        }
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
      closeAllPeerConnections();
      stopLocalAudio();
    };
  }, [closeAllPeerConnections, closePeerConnection, createPeerConnection, ensureLocalAudio, sendWs, stopLocalAudio]);

  // Sync microphone mute state across local tracks and signaling peers
  useEffect(() => {
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getAudioTracks()) {
        track.enabled = isMicOn && inCall;
      }
    }
    sendWs({ type: 'voice:mute', isMuted: !isMicOn || !inCall });
  }, [inCall, isMicOn, sendWs]);

  // Sync speaker mute & volume across all remote WebRTC audio streams
  useEffect(() => {
    for (const audioEl of remoteAudioMapRef.current.values()) {
      audioEl.muted = !isSpeakerOn;
      audioEl.volume = Math.max(0, Math.min(1, settings.speakerVolume / 100));
    }
  }, [isSpeakerOn, settings.speakerVolume]);

  // Sync room membership with server
  useEffect(() => {
    if (!wsConnected) return;
    if (!inCall) {
      sendWs({ type: activeRoom === 'duo' ? 'duo:leave' : 'random:leave' });
      closeAllPeerConnections();
      return;
    }

    if (activeRoom === 'random') {
      sendWs({
        type: 'random:join',
        seatId: userSeatId,
        isMuted: !isMicOn,
        displayName: profile.displayName,
        avatarSrc: profile.avatarSrc,
        interests: profile.interests,
      });
    } else {
      sendWs({
        type: 'duo:queue',
        isMuted: !isMicOn,
        displayName: profile.displayName,
        handle: profile.handle,
        bio: profile.bio,
        avatarSrc: profile.avatarSrc,
        interests: profile.interests,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoom, inCall, wsConnected]);

  // Sync profile edits to signaling server
  useEffect(() => {
    if (!wsConnected) return;
    sendWs({
      type: 'profile:update',
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      avatarSrc: profile.avatarSrc,
      interests: profile.interests,
    });
  }, [profile, sendWs, wsConnected]);

  // Sync seat change
  useEffect(() => {
    if (wsConnected && activeRoom === 'random' && inCall) {
      sendWs({ type: 'random:seat', seatId: userSeatId });
    }
  }, [activeRoom, inCall, sendWs, userSeatId, wsConnected]);

  const queueNextDuo = useCallback(() => {
    closeAllPeerConnections();
    sendWs({
      type: 'duo:queue',
      isMuted: !isMicOn,
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      avatarSrc: profile.avatarSrc,
      interests: profile.interests,
    });
  }, [closeAllPeerConnections, isMicOn, profile, sendWs]);

  const sendDuoIcebreaker = useCallback(
    (text: string) => {
      sendWs({ type: 'duo:icebreaker', text });
    },
    [sendWs]
  );

  const revealProfileToPartner = useCallback(() => {
    sendWs({ type: 'duo:reveal' });
  }, [sendWs]);

  return {
    wsConnected,
    myPeerId,
    liveOnlineCount,
    randomPeers,
    duoMatch,
    localMicLevel,
    micActive,
    connectedVoicePeers,
    ensureLocalAudio,
    stopLocalAudio,
    queueNextDuo,
    sendDuoIcebreaker,
    revealProfileToPartner,
  };
}
