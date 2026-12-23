import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

type RoomMode = 'idle' | 'random' | 'duo';

interface PeerState {
  id: string;
  ws: WebSocket;
  mode: RoomMode;
  seatId: string | null;
  duoRoomId: string | null;
  duoPartnerId: string | null;
  displayName: string;
  handle: string;
  bio: string;
  avatarSrc: string;
  interests: string[];
  isMuted: boolean;
  msgCount: number;
  msgWindowStart: number;
  alive: boolean;
}

interface SignalMessage {
  type?: string;
  room?: string;
  seatId?: string | null;
  targetId?: string;
  displayName?: string;
  handle?: string;
  bio?: string;
  avatarSrc?: string;
  interests?: string[];
  isMuted?: boolean;
  text?: string;
  sdp?: unknown;
  candidate?: unknown;
}

const MAX_STRING_LEN = 180;
const MAX_PAYLOAD_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 5000;
const RATE_LIMIT_MAX_MSGS = 60;

const peers = new Map<string, PeerState>();
const duoQueue: string[] = [];

function cleanText(value: unknown, fallback = '', maxLen = MAX_STRING_LEN): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen) || fallback;
}

function cleanAvatarUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  // Allow only safe local relative paths or https URLs
  if (trimmed.startsWith('/src/') || trimmed.startsWith('/assets/')) return trimmed.slice(0, 200);
  if (trimmed.startsWith('https://')) return trimmed.slice(0, 260);
  return '';
}

function cleanInterests(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => cleanText(item, '', 32))
    .filter(Boolean)
    .slice(0, 8);
}

function safeSend(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // Ignore send error on closing socket
    }
  }
}

function serializePeerPublic(peer: PeerState) {
  return {
    id: peer.id,
    displayName: peer.displayName,
    avatarSrc: peer.avatarSrc,
    seatId: peer.seatId,
    isMuted: peer.isMuted,
    interests: peer.interests,
  };
}

function serializePeerFull(peer: PeerState) {
  return {
    ...serializePeerPublic(peer),
    handle: peer.handle,
    bio: peer.bio,
  };
}

function broadcastOnlineCount() {
  const count = peers.size;
  const randomPeers = Array.from(peers.values()).filter((p) => p.mode === 'random').length;
  for (const peer of peers.values()) {
    safeSend(peer.ws, {
      type: 'presence:count',
      onlineCount: count,
      randomCount: randomPeers,
    });
  }
}

function broadcastRandomState() {
  const roomPeers = Array.from(peers.values()).filter((p) => p.mode === 'random');
  const snapshot = roomPeers.map(serializePeerPublic);
  for (const peer of roomPeers) {
    safeSend(peer.ws, {
      type: 'random:state',
      peers: snapshot,
    });
  }
}

function removeFromDuoQueue(peerId: string) {
  const idx = duoQueue.indexOf(peerId);
  if (idx !== -1) duoQueue.splice(idx, 1);
}

function detachDuoPartner(peer: PeerState, notifyPartner = true) {
  if (!peer.duoPartnerId) return;
  const partnerId = peer.duoPartnerId;
  const roomId = peer.duoRoomId;
  peer.duoPartnerId = null;
  peer.duoRoomId = null;

  const partner = peers.get(partnerId);
  if (partner && partner.duoPartnerId === peer.id && partner.duoRoomId === roomId) {
    partner.duoPartnerId = null;
    partner.duoRoomId = null;
    if (notifyPartner) {
      safeSend(partner.ws, {
        type: 'duo:partner-left',
        roomId,
      });
    }
  }
}

function computeMutualInterests(a: PeerState, b: PeerState): string[] {
  const setB = new Set(b.interests.map((i) => i.toLowerCase()));
  const shared = a.interests.filter((i) => setB.has(i.toLowerCase()));
  if (shared.length > 0) return shared.slice(0, 4);
  return ['Late Night Talk', 'Music', 'Chill Vibes'];
}

function tryMatchDuoQueue() {
  while (duoQueue.length >= 2) {
    const idA = duoQueue.shift()!;
    const peerA = peers.get(idA);
    if (!peerA || peerA.mode !== 'duo' || peerA.duoPartnerId) continue;

    let matchIndex = -1;
    // Prefer matching peers sharing at least one interest
    for (let i = 0; i < duoQueue.length; i++) {
      const candidate = peers.get(duoQueue[i]);
      if (!candidate || candidate.mode !== 'duo' || candidate.duoPartnerId || candidate.id === peerA.id) {
        continue;
      }
      const shared = computeMutualInterests(peerA, candidate);
      if (matchIndex === -1 || shared.some((s) => peerA.interests.includes(s))) {
        matchIndex = i;
        if (shared.some((s) => peerA.interests.includes(s))) break;
      }
    }

    if (matchIndex === -1) {
      duoQueue.unshift(idA);
      break;
    }

    const [idB] = duoQueue.splice(matchIndex, 1);
    const peerB = peers.get(idB);
    if (!peerB) {
      duoQueue.unshift(idA);
      continue;
    }

    const roomNumber = Math.floor(100 + Math.random() * 899);
    const roomId = `duo-${roomNumber}-${crypto.randomBytes(3).toString('hex')}`;
    const mutualInterests = computeMutualInterests(peerA, peerB);

    peerA.duoRoomId = roomId;
    peerA.duoPartnerId = peerB.id;
    peerB.duoRoomId = roomId;
    peerB.duoPartnerId = peerA.id;

    safeSend(peerA.ws, {
      type: 'duo:matched',
      roomId,
      roomNumber,
      initiator: true,
      partnerId: peerB.id,
      mutualInterests,
    });

    safeSend(peerB.ws, {
      type: 'duo:matched',
      roomId,
      roomNumber,
      initiator: false,
      partnerId: peerA.id,
      mutualInterests,
    });
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline HTTP security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'stranger-bangladesh',
      onlineUsers: peers.size,
      duoQueue: duoQueue.length,
    });
  });

  app.get('/api/ice-servers', (_req, res) => {
    const iceServers: Array<Record<string, unknown>> = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ];

    const turnUrl = process.env.TURN_URL?.trim();
    const turnUsername = process.env.TURN_USERNAME?.trim();
    const turnCredential = process.env.TURN_CREDENTIAL?.trim();

    if (turnUrl && turnUsername && turnCredential) {
      iceServers.push({
        urls: turnUrl,
        username: turnUsername,
        credential: turnCredential,
      });
    }

    res.json({ iceServers });
  });

  const server = http.createServer(app);

  // WebSocket signaling server on /ws (same port as HTTP for Render compatibility)
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: MAX_PAYLOAD_BYTES,
    verifyClient: ({ origin, req }: { origin?: string; req: http.IncomingMessage }) => {
      if (!origin || !isProduction) return true;
      try {
        const originHost = new URL(origin).host;
        const reqHost = req.headers['x-forwarded-host'] || req.headers.host;
        return typeof reqHost === 'string' && originHost === reqHost;
      } catch {
        return false;
      }
    },
  });

  wss.on('connection', (ws) => {
    const peerId = crypto.randomUUID();
    const peer: PeerState = {
      id: peerId,
      ws,
      mode: 'idle',
      seatId: null,
      duoRoomId: null,
      duoPartnerId: null,
      displayName: 'Stranger',
      handle: '@stranger',
      bio: '',
      avatarSrc: '',
      interests: ['Music'],
      isMuted: true,
      msgCount: 0,
      msgWindowStart: Date.now(),
      alive: true,
    };

    peers.set(peerId, peer);
    safeSend(ws, {
      type: 'welcome',
      peerId,
      onlineCount: peers.size,
      encryption: 'DTLS-SRTP',
    });
    broadcastOnlineCount();

    ws.on('pong', () => {
      peer.alive = true;
    });

    ws.on('message', (raw) => {
      // Per-socket sliding rate limit
      const now = Date.now();
      if (now - peer.msgWindowStart > RATE_LIMIT_WINDOW_MS) {
        peer.msgWindowStart = now;
        peer.msgCount = 0;
      }
      peer.msgCount += 1;
      if (peer.msgCount > RATE_LIMIT_MAX_MSGS) return;

      let msg: SignalMessage;
      try {
        msg = JSON.parse(raw.toString()) as SignalMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      switch (msg.type) {
        case 'profile:update': {
          peer.displayName = cleanText(msg.displayName, peer.displayName, 40);
          peer.handle = cleanText(msg.handle, peer.handle, 36);
          peer.bio = cleanText(msg.bio, peer.bio, 180);
          const safeAvatar = cleanAvatarUrl(msg.avatarSrc);
          if (safeAvatar) peer.avatarSrc = safeAvatar;
          peer.interests = cleanInterests(msg.interests);
          if (peer.mode === 'random') broadcastRandomState();
          break;
        }

        case 'random:join': {
          removeFromDuoQueue(peer.id);
          detachDuoPartner(peer, true);
          peer.mode = 'random';
          if (typeof msg.seatId === 'string') {
            peer.seatId = cleanText(msg.seatId, 'sofa-1', 24);
          }
          if (typeof msg.isMuted === 'boolean') peer.isMuted = msg.isMuted;
          if (msg.displayName) peer.displayName = cleanText(msg.displayName, peer.displayName, 40);
          const safeAvatar = cleanAvatarUrl(msg.avatarSrc);
          if (safeAvatar) peer.avatarSrc = safeAvatar;
          if (msg.interests) peer.interests = cleanInterests(msg.interests);

          const otherRandomPeers = Array.from(peers.values()).filter(
            (p) => p.mode === 'random' && p.id !== peer.id
          );
          safeSend(ws, {
            type: 'random:joined',
            peers: otherRandomPeers.map(serializePeerPublic),
          });
          broadcastRandomState();
          broadcastOnlineCount();
          break;
        }

        case 'random:seat': {
          if (peer.mode !== 'random') return;
          peer.seatId = typeof msg.seatId === 'string' ? cleanText(msg.seatId, '', 24) || null : null;
          broadcastRandomState();
          break;
        }

        case 'random:leave': {
          if (peer.mode === 'random') {
            peer.mode = 'idle';
            peer.seatId = null;
            broadcastRandomState();
            broadcastOnlineCount();
          }
          break;
        }

        case 'duo:queue': {
          const prevMode = peer.mode;
          detachDuoPartner(peer, true);
          removeFromDuoQueue(peer.id);
          peer.mode = 'duo';
          peer.seatId = null;
          if (msg.displayName) peer.displayName = cleanText(msg.displayName, peer.displayName, 40);
          if (msg.handle) peer.handle = cleanText(msg.handle, peer.handle, 36);
          if (msg.bio) peer.bio = cleanText(msg.bio, peer.bio, 180);
          const safeAvatar = cleanAvatarUrl(msg.avatarSrc);
          if (safeAvatar) peer.avatarSrc = safeAvatar;
          if (msg.interests) peer.interests = cleanInterests(msg.interests);
          if (typeof msg.isMuted === 'boolean') peer.isMuted = msg.isMuted;

          duoQueue.push(peer.id);
          safeSend(ws, { type: 'duo:waiting' });
          if (prevMode === 'random') broadcastRandomState();
          broadcastOnlineCount();
          tryMatchDuoQueue();
          break;
        }

        case 'duo:leave': {
          removeFromDuoQueue(peer.id);
          detachDuoPartner(peer, true);
          peer.mode = 'idle';
          broadcastOnlineCount();
          break;
        }

        case 'duo:icebreaker': {
          if (peer.mode !== 'duo' || !peer.duoPartnerId) return;
          const partner = peers.get(peer.duoPartnerId);
          const text = cleanText(msg.text, '', 180);
          if (partner && text) {
            safeSend(partner.ws, {
              type: 'duo:icebreaker',
              fromName: peer.displayName,
              text,
            });
          }
          break;
        }

        case 'duo:reveal': {
          if (peer.mode !== 'duo' || !peer.duoPartnerId) return;
          const partner = peers.get(peer.duoPartnerId);
          if (partner) {
            safeSend(partner.ws, {
              type: 'duo:partner-revealed',
              partner: serializePeerFull(peer),
            });
          }
          break;
        }

        case 'voice:mute': {
          peer.isMuted = Boolean(msg.isMuted);
          if (peer.mode === 'random') {
            broadcastRandomState();
          } else if (peer.mode === 'duo' && peer.duoPartnerId) {
            const partner = peers.get(peer.duoPartnerId);
            if (partner) {
              safeSend(partner.ws, {
                type: 'duo:partner-mute',
                isMuted: peer.isMuted,
              });
            }
          }
          break;
        }

        // End-to-end encrypted WebRTC signaling relay (server never sees voice audio)
        case 'rtc:offer':
        case 'rtc:answer':
        case 'rtc:ice': {
          if (typeof msg.targetId !== 'string') return;
          const target = peers.get(msg.targetId);
          if (!target) return;

          const sameRandom = peer.mode === 'random' && target.mode === 'random';
          const sameDuo = peer.mode === 'duo' && peer.duoPartnerId === target.id;
          if (!sameRandom && !sameDuo) return;

          safeSend(target.ws, {
            type: msg.type,
            fromId: peer.id,
            ...(msg.type === 'rtc:ice' ? { candidate: msg.candidate } : { sdp: msg.sdp }),
          });
          break;
        }

        default:
          break;
      }
    });

    ws.on('close', () => {
      removeFromDuoQueue(peerId);
      detachDuoPartner(peer, true);
      const wasRandom = peer.mode === 'random';
      peers.delete(peerId);
      if (wasRandom) broadcastRandomState();
      broadcastOnlineCount();
    });
  });

  // Heartbeat keeps Render WebSocket proxies healthy
  const heartbeat = setInterval(() => {
    for (const [id, peer] of peers.entries()) {
      if (!peer.alive) {
        peer.ws.terminate();
        removeFromDuoQueue(id);
        detachDuoPartner(peer, true);
        peers.delete(id);
        continue;
      }
      peer.alive = false;
      peer.ws.ping();
    }
  }, 30000);

  server.on('close', () => clearInterval(heartbeat));

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    const indexPath = path.resolve(distDir, 'index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/') || req.path.startsWith('/ws')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.sendFile(indexPath);
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Stranger Lounge server listening on port ${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Stranger Lounge server:', err);
  process.exit(1);
});
