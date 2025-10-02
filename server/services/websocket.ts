import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import { storage } from "../storage";

interface WSMessage {
  type: string;
  data: any;
}

interface ConnectedClient {
  ws: WebSocket;
  userId?: string;
  sessionId?: string;
}

export class WebSocketService {
  private wss: WebSocketServer;
  private clients: Map<string, ConnectedClient> = new Map();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.setupWebSocketServer();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket) => {
      const clientId = this.generateClientId();
      this.clients.set(clientId, { ws });

      ws.on('message', async (message: Buffer) => {
        try {
          const parsedMessage: WSMessage = JSON.parse(message.toString());
          await this.handleMessage(clientId, parsedMessage);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        const client = this.clients.get(clientId);
        if (client && client.sessionId) {
          this.handleClientDisconnect(clientId);
        }
        this.clients.delete(clientId);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
  }

  private async handleMessage(clientId: string, message: WSMessage) {
    const client = this.clients.get(clientId);
    if (!client || client.ws.readyState !== WebSocket.OPEN) return;

    switch (message.type) {
      case 'JOIN_SESSION':
        await this.handleJoinSession(clientId, message.data);
        break;
      case 'LEAVE_SESSION':
        await this.handleLeaveSession(clientId);
        break;
      case 'PUNCH':
        await this.handlePunch(clientId, message.data);
        break;
      case 'CHANGE_WEAPON':
        await this.handleWeaponChange(clientId, message.data);
        break;
      case 'HEARTBEAT':
        this.sendToClient(clientId, { type: 'HEARTBEAT_ACK', data: {} });
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  }

  private async handleJoinSession(clientId: string, data: { sessionId: string; userId: string }) {
    const { sessionId, userId } = data;
    
    try {
      const session = await storage.getMultiplayerSession(sessionId);
      if (!session || !session.isActive) {
        this.sendError(this.clients.get(clientId)!.ws, 'Session not found or inactive');
        return;
      }

      const participants = await storage.getParticipantsBySession(sessionId);
      if (participants.length >= session.maxPlayers && !participants.find(p => p.userId === userId)) {
        this.sendError(this.clients.get(clientId)!.ws, 'Session is full');
        return;
      }

      // Add or update participant
      let participant = participants.find(p => p.userId === userId);
      if (!participant) {
        participant = await storage.addParticipant({
          sessionId,
          userId,
          punches: 0,
          isHost: session.hostUserId === userId,
          isOnline: true,
        });
      } else {
        await storage.updateParticipant(participant.id, { isOnline: true });
      }

      // Update client info
      const client = this.clients.get(clientId)!;
      client.userId = userId;
      client.sessionId = sessionId;

      // Send session state to client
      await this.broadcastSessionUpdate(sessionId);

      this.sendToClient(clientId, {
        type: 'SESSION_JOINED',
        data: { sessionId, participant }
      });

    } catch (error) {
      console.error('Failed to join session:', error);
      this.sendError(this.clients.get(clientId)!.ws, 'Failed to join session');
    }
  }

  private async handleLeaveSession(clientId: string) {
    const client = this.clients.get(clientId);
    if (!client || !client.sessionId || !client.userId) return;

    try {
      const participants = await storage.getParticipantsBySession(client.sessionId);
      const participant = participants.find(p => p.userId === client.userId);
      
      if (participant) {
        await storage.updateParticipant(participant.id, { isOnline: false });
      }

      await this.broadcastSessionUpdate(client.sessionId);

      client.sessionId = undefined;
      client.userId = undefined;

    } catch (error) {
      console.error('Failed to leave session:', error);
    }
  }

  private async handlePunch(clientId: string, data: { weapon: string; force: number }) {
    const client = this.clients.get(clientId);
    if (!client || !client.sessionId || !client.userId) return;

    try {
      const participants = await storage.getParticipantsBySession(client.sessionId);
      const participant = participants.find(p => p.userId === client.userId);
      
      if (participant) {
        const newPunches = participant.punches + 1;
        await storage.updateParticipant(participant.id, { punches: newPunches });

        // Update user's total punches and level
        const user = await storage.getUser(client.userId);
        if (user) {
          const totalPunches = user.totalPunches + 1;
          let level = user.level;

          // Level progression logic
          if (totalPunches >= 1000 && level < 4) level = 4;
          else if (totalPunches >= 500 && level < 3) level = 3;
          else if (totalPunches >= 100 && level < 2) level = 2;

          await storage.updateUser(client.userId, { totalPunches, level });
        }

        // Calculate combined satisfaction
        const session = await storage.getMultiplayerSession(client.sessionId);
        if (session) {
          const allParticipants = await storage.getParticipantsBySession(client.sessionId);
          const combinedPunches = allParticipants.reduce((sum, p) => sum + p.punches, 0);
          const combinedSatisfaction = Math.min(100, Math.floor(combinedPunches / 5));

          await storage.updateMultiplayerSession(client.sessionId, { combinedSatisfaction });
        }

        // Broadcast punch to all session participants
        await this.broadcastToSession(client.sessionId, {
          type: 'PUNCH_RECEIVED',
          data: {
            userId: client.userId,
            weapon: data.weapon,
            force: data.force,
            newPunchCount: newPunches,
          }
        });

        await this.broadcastSessionUpdate(client.sessionId);
      }

    } catch (error) {
      console.error('Failed to handle punch:', error);
    }
  }

  private async handleWeaponChange(clientId: string, data: { weapon: string }) {
    const client = this.clients.get(clientId);
    if (!client || !client.sessionId || !client.userId) return;

    await this.broadcastToSession(client.sessionId, {
      type: 'WEAPON_CHANGED',
      data: {
        userId: client.userId,
        weapon: data.weapon,
      }
    }, clientId);
  }

  private async handleClientDisconnect(clientId: string) {
    const client = this.clients.get(clientId);
    if (!client || !client.sessionId || !client.userId) return;

    try {
      const participants = await storage.getParticipantsBySession(client.sessionId);
      const participant = participants.find(p => p.userId === client.userId);
      
      if (participant) {
        await storage.updateParticipant(participant.id, { isOnline: false });
      }

      await this.broadcastSessionUpdate(client.sessionId);

    } catch (error) {
      console.error('Failed to handle disconnect:', error);
    }
  }

  private async broadcastSessionUpdate(sessionId: string) {
    try {
      const session = await storage.getMultiplayerSession(sessionId);
      const participants = await storage.getParticipantsBySession(sessionId);
      
      if (!session) return;

      const sessionData = {
        type: 'SESSION_UPDATE',
        data: {
          session,
          participants,
        }
      };

      await this.broadcastToSession(sessionId, sessionData);

    } catch (error) {
      console.error('Failed to broadcast session update:', error);
    }
  }

  private async broadcastToSession(sessionId: string, message: WSMessage, excludeClientId?: string) {
    const sessionClients = Array.from(this.clients.entries())
      .filter(([id, client]) => client.sessionId === sessionId && id !== excludeClientId);

    for (const [clientId, client] of sessionClients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        this.sendToClient(clientId, message);
      }
    }
  }

  private sendToClient(clientId: string, message: WSMessage) {
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message));
    }
  }

  private sendError(ws: WebSocket, error: string) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'ERROR',
        data: { message: error }
      }));
    }
  }

  private generateClientId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
