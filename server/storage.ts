import { 
  type User, 
  type InsertUser, 
  type Target, 
  type InsertTarget,
  type GameSession,
  type InsertGameSession,
  type MultiplayerSession,
  type InsertMultiplayerSession,
  type MultiplayerParticipant,
  type InsertMultiplayerParticipant,
  type Screenshot,
  type InsertScreenshot
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Target management
  createTarget(target: InsertTarget): Promise<Target>;
  getTarget(id: string): Promise<Target | undefined>;
  getTargetsByUser(userId: string): Promise<Target[]>;
  
  // Game sessions
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  getGameSession(id: string): Promise<GameSession | undefined>;
  updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession | undefined>;
  getActiveGameSessionsByUser(userId: string): Promise<GameSession[]>;
  
  // Multiplayer sessions
  createMultiplayerSession(session: InsertMultiplayerSession): Promise<MultiplayerSession>;
  getMultiplayerSession(id: string): Promise<MultiplayerSession | undefined>;
  getMultiplayerSessionByInviteCode(code: string): Promise<MultiplayerSession | undefined>;
  updateMultiplayerSession(id: string, updates: Partial<MultiplayerSession>): Promise<MultiplayerSession | undefined>;
  getActiveMultiplayerSessions(): Promise<MultiplayerSession[]>;
  
  // Multiplayer participants
  addParticipant(participant: InsertMultiplayerParticipant): Promise<MultiplayerParticipant>;
  getParticipantsBySession(sessionId: string): Promise<MultiplayerParticipant[]>;
  updateParticipant(id: string, updates: Partial<MultiplayerParticipant>): Promise<MultiplayerParticipant | undefined>;
  removeParticipant(sessionId: string, userId: string): Promise<void>;
  
  // Screenshots
  createScreenshot(screenshot: InsertScreenshot): Promise<Screenshot>;
  getScreenshot(id: string): Promise<Screenshot | undefined>;
  getScreenshotsBySession(sessionId: string): Promise<Screenshot[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private targets: Map<string, Target> = new Map();
  private gameSessions: Map<string, GameSession> = new Map();
  private multiplayerSessions: Map<string, MultiplayerSession> = new Map();
  private multiplayerParticipants: Map<string, MultiplayerParticipant> = new Map();
  private screenshots: Map<string, Screenshot> = new Map();

  // User management
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      level: 1,
      totalPunches: 0,
      streak: 0,
      achievements: 0,
      subscription: "free",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Target management
  async createTarget(insertTarget: InsertTarget): Promise<Target> {
    const id = randomUUID();
    const target: Target = {
      ...insertTarget,
      id,
      isAnonymous: insertTarget.isAnonymous ?? false,
      createdAt: new Date(),
    };
    this.targets.set(id, target);
    return target;
  }

  async getTarget(id: string): Promise<Target | undefined> {
    return this.targets.get(id);
  }

  async getTargetsByUser(userId: string): Promise<Target[]> {
    return Array.from(this.targets.values()).filter(target => target.userId === userId);
  }

  // Game sessions
  async createGameSession(insertSession: InsertGameSession): Promise<GameSession> {
    const id = randomUUID();
    const session: GameSession = {
      ...insertSession,
      id,
      punches: insertSession.punches ?? 0,
      satisfaction: insertSession.satisfaction ?? 0,
      currentWeapon: insertSession.currentWeapon ?? 'pillow',
      isActive: insertSession.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.gameSessions.set(id, session);
    return session;
  }

  async getGameSession(id: string): Promise<GameSession | undefined> {
    return this.gameSessions.get(id);
  }

  async updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession | undefined> {
    const session = this.gameSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates, updatedAt: new Date() };
    this.gameSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveGameSessionsByUser(userId: string): Promise<GameSession[]> {
    return Array.from(this.gameSessions.values())
      .filter(session => session.userId === userId && session.isActive);
  }

  // Multiplayer sessions
  async createMultiplayerSession(insertSession: InsertMultiplayerSession): Promise<MultiplayerSession> {
    const id = randomUUID();
    const session: MultiplayerSession = {
      ...insertSession,
      id,
      maxPlayers: insertSession.maxPlayers ?? 4,
      isPublic: insertSession.isPublic ?? false,
      combinedSatisfaction: insertSession.combinedSatisfaction ?? 0,
      isActive: insertSession.isActive ?? true,
      createdAt: new Date(),
    };
    this.multiplayerSessions.set(id, session);
    return session;
  }

  async getMultiplayerSession(id: string): Promise<MultiplayerSession | undefined> {
    return this.multiplayerSessions.get(id);
  }

  async getMultiplayerSessionByInviteCode(code: string): Promise<MultiplayerSession | undefined> {
    return Array.from(this.multiplayerSessions.values())
      .find(session => session.inviteCode === code);
  }

  async updateMultiplayerSession(id: string, updates: Partial<MultiplayerSession>): Promise<MultiplayerSession | undefined> {
    const session = this.multiplayerSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.multiplayerSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveMultiplayerSessions(): Promise<MultiplayerSession[]> {
    return Array.from(this.multiplayerSessions.values())
      .filter(session => session.isActive);
  }

  // Multiplayer participants
  async addParticipant(insertParticipant: InsertMultiplayerParticipant): Promise<MultiplayerParticipant> {
    const id = randomUUID();
    const participant: MultiplayerParticipant = {
      ...insertParticipant,
      id,
      punches: insertParticipant.punches ?? 0,
      isHost: insertParticipant.isHost ?? false,
      isOnline: insertParticipant.isOnline ?? true,
      joinedAt: new Date(),
    };
    this.multiplayerParticipants.set(id, participant);
    return participant;
  }

  async getParticipantsBySession(sessionId: string): Promise<MultiplayerParticipant[]> {
    return Array.from(this.multiplayerParticipants.values())
      .filter(participant => participant.sessionId === sessionId);
  }

  async updateParticipant(id: string, updates: Partial<MultiplayerParticipant>): Promise<MultiplayerParticipant | undefined> {
    const participant = this.multiplayerParticipants.get(id);
    if (!participant) return undefined;
    
    const updatedParticipant = { ...participant, ...updates };
    this.multiplayerParticipants.set(id, updatedParticipant);
    return updatedParticipant;
  }

  async removeParticipant(sessionId: string, userId: string): Promise<void> {
    const participants = Array.from(this.multiplayerParticipants.entries());
    for (const [id, participant] of participants) {
      if (participant.sessionId === sessionId && participant.userId === userId) {
        this.multiplayerParticipants.delete(id);
        break;
      }
    }
  }

  // Screenshots
  async createScreenshot(insertScreenshot: InsertScreenshot): Promise<Screenshot> {
    const id = randomUUID();
    const screenshot: Screenshot = {
      ...insertScreenshot,
      id,
      caption: insertScreenshot.caption ?? null,
      createdAt: new Date(),
    };
    this.screenshots.set(id, screenshot);
    return screenshot;
  }

  async getScreenshot(id: string): Promise<Screenshot | undefined> {
    return this.screenshots.get(id);
  }

  async getScreenshotsBySession(sessionId: string): Promise<Screenshot[]> {
    return Array.from(this.screenshots.values())
      .filter(screenshot => screenshot.sessionId === sessionId);
  }
}

export const storage = new MemStorage();
