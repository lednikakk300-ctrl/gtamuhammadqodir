import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

interface PlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  ry: number;
  vx: number;
  vz: number;
  mode: 'walk' | 'swim' | 'drive' | 'boat' | 'fly' | 'web';
  vehicleType?: string;
  vehicleColor?: string;
  wantedStars: number;
  hp: number;
  shirtColor: string;
  webTarget?: { x: number; y: number; z: number } | null;
}

interface Room {
  code: string;
  players: Map<string, { ws: WebSocket; state: PlayerState }>;
  createdAt: number;
}

const rooms = new Map<string, Room>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generatePlayerId(): string {
  return 'p_' + Math.random().toString(36).slice(2, 10);
}

const SHIRT_COLORS = ['#ff3b9a', '#00e5ff', '#ffd166', '#06d6a0', '#ff6b35', '#a855f7'];

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  // WebSocket server on the same HTTP server
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let currentRoomCode: string | null = null;
    const playerId = generatePlayerId();

    const send = (payload: unknown) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(payload));
      }
    };

    const broadcastToRoom = (roomCode: string, payload: unknown, excludeId?: string) => {
      const room = rooms.get(roomCode);
      if (!room) return;
      const msg = JSON.stringify(payload);
      for (const [id, client] of room.players.entries()) {
        if (id !== excludeId && client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(msg);
        }
      }
    };

    const leaveCurrentRoom = () => {
      if (!currentRoomCode) return;
      const room = rooms.get(currentRoomCode);
      if (room) {
        room.players.delete(playerId);
        broadcastToRoom(currentRoomCode, {
          type: 'player_left',
          playerId,
        });
        if (room.players.size === 0) {
          rooms.delete(currentRoomCode);
        }
      }
      currentRoomCode = null;
    };

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === 'create_room') {
          leaveCurrentRoom();
          const code = generateRoomCode();
          const name = String(msg.name || 'O\'yinchi').slice(0, 18);
          const shirtColor = SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)];
          const initialState: PlayerState = {
            id: playerId,
            name,
            x: -35,
            y: 0,
            z: 25,
            ry: 0,
            vx: 0,
            vz: 0,
            mode: 'walk',
            wantedStars: 0,
            hp: 100,
            shirtColor,
          };
          const room: Room = {
            code,
            players: new Map([[playerId, { ws, state: initialState }]]),
            createdAt: Date.now(),
          };
          rooms.set(code, room);
          currentRoomCode = code;

          send({
            type: 'room_joined',
            roomCode: code,
            playerId,
            players: [initialState],
          });
        } else if (msg.type === 'join_room') {
          const code = String(msg.roomCode || '').trim().toUpperCase();
          const room = rooms.get(code);
          if (!room) {
            send({ type: 'room_error', error: 'Bunday kodli xona topilmadi!' });
            return;
          }
          leaveCurrentRoom();
          const name = String(msg.name || 'Do\'st').slice(0, 18);
          const shirtColor = SHIRT_COLORS[room.players.size % SHIRT_COLORS.length];
          const spawnOffset = (room.players.size % 5) * 3;
          const initialState: PlayerState = {
            id: playerId,
            name,
            x: -35 + spawnOffset,
            y: 0,
            z: 25 + spawnOffset,
            ry: 0,
            vx: 0,
            vz: 0,
            mode: 'walk',
            wantedStars: 0,
            hp: 100,
            shirtColor,
          };
          room.players.set(playerId, { ws, state: initialState });
          currentRoomCode = code;

          const allPlayers = Array.from(room.players.values()).map((p) => p.state);
          send({
            type: 'room_joined',
            roomCode: code,
            playerId,
            players: allPlayers,
          });

          broadcastToRoom(
            code,
            {
              type: 'player_joined',
              player: initialState,
            },
            playerId
          );
        } else if (msg.type === 'player_update') {
          if (!currentRoomCode) return;
          const room = rooms.get(currentRoomCode);
          if (!room) return;
          const entry = room.players.get(playerId);
          if (!entry) return;

          const s = msg.state || {};
          entry.state = {
            ...entry.state,
            x: Number(s.x) || 0,
            y: Number(s.y) || 0,
            z: Number(s.z) || 0,
            ry: Number(s.ry) || 0,
            vx: Number(s.vx) || 0,
            vz: Number(s.vz) || 0,
            mode: s.mode || 'walk',
            vehicleType: s.vehicleType,
            vehicleColor: s.vehicleColor,
            wantedStars: Number(s.wantedStars) || 0,
            hp: Number(s.hp) ?? 100,
            webTarget: s.webTarget || null,
          };

          broadcastToRoom(
            currentRoomCode,
            {
              type: 'player_moved',
              player: entry.state,
            },
            playerId
          );
        } else if (msg.type === 'player_shoot') {
          if (!currentRoomCode) return;
          broadcastToRoom(
            currentRoomCode,
            {
              type: 'player_shot',
              playerId,
              origin: msg.origin,
              target: msg.target,
              weapon: msg.weapon,
            },
            playerId
          );
        } else if (msg.type === 'chat') {
          if (!currentRoomCode) return;
          const room = rooms.get(currentRoomCode);
          const entry = room?.players.get(playerId);
          if (!entry) return;
          broadcastToRoom(currentRoomCode, {
            type: 'chat_message',
            playerId,
            name: entry.state.name,
            text: String(msg.text || '').slice(0, 120),
          });
        }
      } catch {
        // ignore malformed packets
      }
    });

    ws.on('close', () => {
      leaveCurrentRoom();
    });
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve('dist'));
  if (isProd) {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Vice World 3D server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
