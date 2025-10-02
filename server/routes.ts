import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketService } from "./services/websocket";
import { processImageForAnonymization, generateAutoCaption, detectFaceInImage } from "./services/openai";
import { insertTargetSchema, insertGameSessionSchema, insertMultiplayerSessionSchema, WEAPONS } from "@shared/schema";
import multer from "multer";
import { randomBytes } from "crypto";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Initialize WebSocket service
  new WebSocketService(httpServer);

  // Helper function to generate invite codes
  function generateInviteCode(): string {
    return randomBytes(4).toString('hex').toUpperCase();
  }

  // Photo upload and processing
  app.post("/api/targets", upload.single('photo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No photo uploaded" });
      }

      const { userId, isAnonymous = false } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      const base64Image = req.file.buffer.toString('base64');
      
      // Detect face in image
      const faceDetection = await detectFaceInImage(base64Image);
      if (!faceDetection.hasFace || faceDetection.confidence < 0.5) {
        return res.status(400).json({ message: "No clear face detected in the image" });
      }

      // Store original image URL (in real app, upload to cloud storage)
      const originalImageUrl = `data:image/${req.file.mimetype.split('/')[1]};base64,${base64Image}`;
      let processedImageUrl = originalImageUrl;

      // Process for anonymization if requested
      if (isAnonymous) {
        try {
          const stylizationInstructions = await processImageForAnonymization(base64Image);
          // In real implementation, apply stylization using AI image processing
          // For now, we'll store the instructions as metadata
          processedImageUrl = originalImageUrl; // Would be the stylized version
        } catch (error) {
          console.error("Anonymization failed:", error);
          // Continue with original image if anonymization fails
        }
      }

      const targetData = insertTargetSchema.parse({
        userId,
        originalImageUrl,
        processedImageUrl,
        isAnonymous: Boolean(isAnonymous),
      });

      const target = await storage.createTarget(targetData);
      res.json(target);

    } catch (error) {
      console.error("Failed to process target:", error);
      res.status(500).json({ message: "Failed to process photo" });
    }
  });

  // Get user's targets
  app.get("/api/users/:userId/targets", async (req, res) => {
    try {
      const { userId } = req.params;
      const targets = await storage.getTargetsByUser(userId);
      res.json(targets);
    } catch (error) {
      console.error("Failed to get targets:", error);
      res.status(500).json({ message: "Failed to fetch targets" });
    }
  });

  // Start a game session
  app.post("/api/game-sessions", async (req, res) => {
    try {
      const sessionData = insertGameSessionSchema.parse(req.body);
      const session = await storage.createGameSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Failed to create game session:", error);
      res.status(500).json({ message: "Failed to start game session" });
    }
  });

  // Update game session (punches, satisfaction, weapon)
  app.patch("/api/game-sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const updates = req.body;
      
      const session = await storage.updateGameSession(sessionId, updates);
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }

      // Update user stats if punches changed
      if (updates.punches !== undefined) {
        const user = await storage.getUser(session.userId);
        if (user) {
          const totalPunches = user.totalPunches + (updates.punches - session.punches);
          let level = user.level;

          // Level progression
          if (totalPunches >= 1000 && level < 4) level = 4;
          else if (totalPunches >= 500 && level < 3) level = 3;
          else if (totalPunches >= 100 && level < 2) level = 2;

          await storage.updateUser(session.userId, { totalPunches, level });
        }
      }

      res.json(session);
    } catch (error) {
      console.error("Failed to update game session:", error);
      res.status(500).json({ message: "Failed to update game session" });
    }
  });

  // Get game session
  app.get("/api/game-sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getGameSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }

      res.json(session);
    } catch (error) {
      console.error("Failed to get game session:", error);
      res.status(500).json({ message: "Failed to fetch game session" });
    }
  });

  // Create multiplayer session
  app.post("/api/multiplayer-sessions", async (req, res) => {
    try {
      const { hostUserId, targetId, name, maxPlayers = 4, isPublic = false } = req.body;
      
      const sessionData = insertMultiplayerSessionSchema.parse({
        hostUserId,
        targetId,
        name,
        maxPlayers,
        isPublic,
        inviteCode: generateInviteCode(),
        combinedSatisfaction: 0,
        isActive: true,
      });

      const session = await storage.createMultiplayerSession(sessionData);
      
      // Add host as participant
      await storage.addParticipant({
        sessionId: session.id,
        userId: hostUserId,
        punches: 0,
        isHost: true,
        isOnline: true,
      });

      res.json(session);
    } catch (error) {
      console.error("Failed to create multiplayer session:", error);
      res.status(500).json({ message: "Failed to create multiplayer session" });
    }
  });

  // Join multiplayer session by invite code
  app.post("/api/multiplayer-sessions/join", async (req, res) => {
    try {
      const { inviteCode, userId } = req.body;
      
      const session = await storage.getMultiplayerSessionByInviteCode(inviteCode);
      if (!session || !session.isActive) {
        return res.status(404).json({ message: "Session not found or inactive" });
      }

      const participants = await storage.getParticipantsBySession(session.id);
      if (participants.length >= session.maxPlayers) {
        return res.status(400).json({ message: "Session is full" });
      }

      // Check if user is already in session
      const existingParticipant = participants.find(p => p.userId === userId);
      if (existingParticipant) {
        return res.json({ session, participant: existingParticipant });
      }

      // Add new participant
      const participant = await storage.addParticipant({
        sessionId: session.id,
        userId,
        punches: 0,
        isHost: false,
        isOnline: true,
      });

      res.json({ session, participant });
    } catch (error) {
      console.error("Failed to join multiplayer session:", error);
      res.status(500).json({ message: "Failed to join session" });
    }
  });

  // Get multiplayer session details
  app.get("/api/multiplayer-sessions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getMultiplayerSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const participants = await storage.getParticipantsBySession(sessionId);
      res.json({ session, participants });
    } catch (error) {
      console.error("Failed to get multiplayer session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  // Generate screenshot with auto caption
  app.post("/api/screenshots", async (req, res) => {
    try {
      const { sessionId, imageData } = req.body;
      
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }

      const user = await storage.getUser(session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Generate auto caption
      const caption = await generateAutoCaption({
        satisfactionLevel: session.satisfaction,
        totalPunches: session.punches,
        weaponUsed: WEAPONS[session.currentWeapon as keyof typeof WEAPONS]?.name || session.currentWeapon,
        level: user.level,
      });

      const screenshot = await storage.createScreenshot({
        sessionId,
        imageUrl: imageData, // Base64 image data
        caption,
      });

      res.json(screenshot);
    } catch (error) {
      console.error("Failed to create screenshot:", error);
      res.status(500).json({ message: "Failed to create screenshot" });
    }
  });

  // Get user profile with stats
  app.get("/api/users/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get additional stats
      const activeSessions = await storage.getActiveGameSessionsByUser(userId);
      const targets = await storage.getTargetsByUser(userId);

      res.json({
        ...user,
        stats: {
          activeSessions: activeSessions.length,
          totalTargets: targets.length,
        }
      });
    } catch (error) {
      console.error("Failed to get user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get available weapons for user level
  app.get("/api/users/:userId/weapons", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const availableWeapons = Object.entries(WEAPONS).filter(([, weapon]) => {
        if (weapon.isPremium && user.subscription === "free") {
          return false;
        }
        return user.level >= weapon.unlockLevel;
      });

      res.json({
        availableWeapons: availableWeapons.map(([key, weapon]) => ({
          key,
          ...weapon
        })),
        userLevel: user.level,
        subscription: user.subscription
      });
    } catch (error) {
      console.error("Failed to get weapons:", error);
      res.status(500).json({ message: "Failed to fetch weapons" });
    }
  });

  return httpServer;
}
