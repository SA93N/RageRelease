# Rage Release: The Ultimate Punchbag

## Overview

Rage Release is a stress-relief gaming platform that allows users to upload photos, create "targets," and virtually punch them using various weapons. The application features single-player gameplay with progression systems, real-time multiplayer sessions, and social sharing capabilities. Built as a full-stack web application, it combines interactive gameplay with viral social features to help users release stress in a fun, shareable way.

The platform includes:
- Photo upload and AI-powered face detection with optional anonymization
- Interactive punch mechanics with multiple unlockable weapons
- Satisfaction meter tracking emotional release
- Real-time multiplayer co-op sessions with invite codes
- Screenshot capture and auto-generated social media captions
- Level progression system with unlockable content
- Subscription tiers (free, rage_pass, corporate)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for lightweight client-side routing with two main routes:
- `/` - Home page with photo upload and level progression
- `/game/:sessionId?` - Main game interface with canvas and controls

**State Management**: 
- React Query (@tanstack/react-query) for server state management and data fetching
- React hooks (useState, useEffect) for local component state
- Custom hooks for complex state logic (useGameState, useWebSocket)

**UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling. Uses a dark theme with custom color scheme emphasizing purple, orange, and cyan accent colors.

**Key Design Patterns**:
- Component composition with reusable UI primitives
- Custom hooks for separating business logic from presentation
- Query client with centralized API request handling
- WebSocket integration for real-time multiplayer features

### Backend Architecture

**Runtime**: Node.js with Express server, using ESM modules.

**API Structure**: RESTful endpoints with the following key routes:
- `POST /api/targets` - Photo upload with face detection and processing
- `POST /api/game-sessions` - Create new game sessions
- `PATCH /api/game-sessions/:id` - Update session state
- `POST /api/multiplayer-sessions` - Create multiplayer rooms
- `POST /api/screenshots` - Capture and process screenshots

**File Upload**: Multer middleware for handling multipart/form-data with 10MB file size limit.

**WebSocket Service**: Real-time communication for multiplayer features using ws library, handling:
- Session join/leave events
- Punch synchronization across players
- Weapon change broadcasts
- Participant updates

**Storage Layer**: Abstract storage interface (IStorage) supporting multiple implementations. Currently uses in-memory storage but designed for database integration.

**Rationale**: Express provides a simple, flexible foundation for the REST API. The abstract storage pattern allows easy migration to PostgreSQL or other databases without changing business logic. WebSocket integration enables real-time multiplayer without polling overhead.

### Data Storage

**ORM**: Drizzle ORM with PostgreSQL dialect configuration.

**Database Schema** (defined in `shared/schema.ts`):

1. **Users Table**: Stores user accounts with progression data
   - Authentication fields (username, password)
   - Progress tracking (level, totalPunches, streak, achievements)
   - Subscription tier (free, rage_pass, corporate)

2. **Targets Table**: Stores uploaded photos and processed versions
   - Original and processed image URLs
   - Anonymization flag
   - User association

3. **Game Sessions Table**: Tracks individual gameplay sessions
   - Target and user references
   - Current state (punches, satisfaction level, weapon)
   - Active/inactive status

4. **Multiplayer Sessions Table**: Manages co-op gameplay rooms
   - Host user and target references
   - Room settings (name, max players, public/private)
   - Unique invite codes for joining
   - Combined satisfaction tracking

5. **Multiplayer Participants Table**: Junction table for session members
   - User and session references
   - Individual punch counts
   - Active status

6. **Screenshots Table**: Stores captured game moments
   - Session reference
   - Image data and auto-generated captions
   - Social sharing metadata

**Schema Design Rationale**: 
- Separate tables for single-player and multiplayer to optimize queries
- Invite code system enables easy friend invitations without authentication complexity
- Satisfaction tracking at both individual and combined levels for multiplayer
- Screenshots are independent entities to support sharing without requiring session context

**Migration Strategy**: Drizzle Kit configured to generate migrations in `./migrations` directory, with push command for schema synchronization.

### External Dependencies

**OpenAI Integration** (server/services/openai.ts):
- **Purpose**: Face detection, image anonymization analysis, and auto-caption generation
- **Model**: GPT-5 (configured as default)
- **Use Cases**:
  - Detecting faces in uploaded photos with confidence scoring
  - Analyzing images to provide stylization instructions for anonymization
  - Generating humorous, shareable social media captions based on game stats
- **Configuration**: API key from environment variable (OPENAI_API_KEY)

**Neon Database** (@neondatabase/serverless):
- **Purpose**: Serverless PostgreSQL database hosting
- **Integration**: Configured via DATABASE_URL environment variable
- **Rationale**: Serverless architecture provides automatic scaling and zero-config deployment

**Image Processing**:
- Multer for file uploads (memory storage)
- Base64 encoding for image transmission to OpenAI API
- Future consideration: Cloud storage (S3, Cloudinary) for production image hosting

**Authentication** (Not Yet Implemented):
- Current implementation uses mock user data
- Schema includes user table with password field for future authentication
- Consider: Passport.js, NextAuth, or custom JWT implementation

**Session Management**:
- Express-session with connect-pg-simple for PostgreSQL session store
- Configured for production with secure cookies

**UI Framework Dependencies**:
- Radix UI: Accessible component primitives
- Tailwind CSS: Utility-first styling
- Class Variance Authority: Component variant management
- React Hook Form + Zod: Form handling and validation (configured but not fully implemented)

**Development Tools**:
- Replit-specific plugins for development banner, cartographer, and error overlay
- TypeScript for type safety across frontend and backend
- TSX for running TypeScript in Node.js during development

**Rationale for Key Dependencies**:
- OpenAI provides sophisticated face detection and creative caption generation that would be difficult to implement in-house
- Neon Database offers serverless PostgreSQL without infrastructure management
- Drizzle ORM provides type-safe database queries with minimal overhead
- Radix UI ensures accessibility compliance while maintaining design flexibility
- React Query eliminates boilerplate for data fetching and caching