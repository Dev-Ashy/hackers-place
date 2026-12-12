# CYBER ARENA - Software Architecture Document

> **Project Codename:** Cyber Arena
> **Version:** 1.0.0
> **Status:** Architecture Design Phase
> **Date:** July 2026

---

## TABLE OF CONTENTS

1. [High-Level Architecture](#1-high-level-architecture)
2. [Folder Structure](#2-folder-structure)
3. [Simulation Engine Design](#3-simulation-engine-design)
4. [Database Schema](#4-database-schema)
5. [API Architecture](#5-api-architecture)
6. [State Management](#6-state-management)
7. [Tool Simulation Architecture](#7-tool-simulation-architecture)
8. [Room Engine](#8-room-engine)
9. [Lesson Engine](#9-lesson-engine)
10. [Assessment Engine](#10-assessment-engine)
11. [Plugin System](#11-plugin-system)
12. [Authentication System](#12-authentication-system)
13. [Permission System](#13-permission-system)
14. [Admin System](#14-admin-system)
15. [Instructor System](#15-instructor-system)
16. [Student System](#16-student-system)
17. [Scalability Strategy](#17-scalability-strategy)
18. [AI Integration](#18-ai-integration)
19. [Security Considerations](#19-security-considerations)
20. [Future Roadmap](#20-future-roadmap)
21. [Weakness Analysis](#21-weakness-analysis)

---

## 1. HIGH-LEVEL ARCHITECTURE

### 1.1 Core Philosophy

Cyber Arena is NOT a website. It is a **Cybersecurity Simulation Engine** delivered through a web interface. Every interaction the student has is processed by a virtual machine running on the backend. The frontend is merely a display layer.

The architecture follows an **event-driven microservice pattern** with a central simulation engine that can be horizontally scaled. The design borrows concepts from game engines (Unity/Unreal) where the simulation loop is decoupled from rendering.

### 1.2 Architecture Pattern

```
Event-Driven Microservices + CQRS + Plugin Architecture
```

- **Command Query Responsibility Segregation (CQRS):** Simulation commands (student actions) are processed separately from queries (reading state). This allows the simulation engine to optimize for write-heavy workloads while the read layer serves dashboards and progress.
- **Event Sourcing:** Every state change in a simulation is an event. This allows replay, rollback, and forensic analysis of student actions.
- **Plugin Architecture:** Tools, vulnerabilities, machines, and lessons are all plugins loaded at runtime.

### 1.3 Technology Stack

| Layer              | Technology            | Rationale                                         |
|--------------------|-----------------------|---------------------------------------------------|
| Frontend           | Next.js 15 (React)    | SSR for pages, WebSocket for terminal              |
| Real-time          | Socket.io             | Terminal I/O, live state sync                      |
| API Gateway        | Express.js (Node.js)  | Lightweight, fast, WebSocket support               |
| Simulation Engine  | Node.js + TypeScript  | Event-driven, non-blocking I/O                     |
| State Cache        | Redis                 | Sub-millisecond state reads/writes                 |
| Database           | PostgreSQL 16         | Relational data, JSONB for flexible schemas        |
| Message Queue      | BullMQ (Redis)        | Async simulation tasks                             |
| Object Storage     | MinIO / S3            | Room assets, screenshots, files                    |
| Search             | Meilisearch           | Fast full-text search for rooms, lessons           |
| Container Runtime  | Docker + Kubernetes   | Simulation engine scaling                          |
| Monitoring         | Prometheus + Grafana  | Metrics, alerting                                  |
| CDN                | Cloudflare            | Static assets, edge caching                        |

### 1.4 High-Level System Diagram

```
+---------------------------------------------------------------------+
|                          STUDENT BROWSER                             |
|                                                                      |
|  +----------+  +----------+  +----------+  +------------------+     |
|  | Terminal |  | Browser  |  |  Notes   |  |  File Explorer   |     |
|  | Emulator |  | Proxy    |  |  Editor  |  |  (Virtual FS)    |     |
|  +----+-----+  +----+-----+  +----+-----+  +--------+---------+     |
|       |              |              |                  |              |
|       +--------------+--------------+------------------+              |
|                              | WebSocket / REST                      |
+------------------------------+---------------------------------------+
                               |
+------------------------------+---------------------------------------+
|                        API GATEWAY                                    |
|                    (Rate Limiting, Auth, Routing)                     |
+----------+-------------------+------------------+--------------------+
           |                   |                   |
+----------v-------+ +--------v--------+ +-------v------------------+
|  Simulation      | |  Content        | |  User                    |
|  Service         | |  Service        | |  Service                 |
|                  | |                 | |                          |
|  - Room Engine   | |  - Lessons      | |  - Auth (JWT)            |
|  - Tool Engine   | |  - Modules      | |  - Profiles              |
|  - State Machine | |  - Paths        | |  - Progress              |
|  - VFS           | |  - Challenges   | |  - Achievements          |
|  - Network Sim   | |  - Assessments  | |  - Certificates          |
+----------+-------+ +--------+--------+ +-------+------------------+
           |                   |                   |
+----------+-------------------+-------------------+------------------+
|                         REDIS LAYER                                  |
|            (Session State, Pub/Sub, Cache, Queue)                    |
+------------------------------+---------------------------------------+
                               |
+------------------------------+---------------------------------------+
|                      POSTGRESQL DATABASE                             |
|         (Users, Rooms, Lessons, Progress, Analytics)                |
+---------------------------------------------------------------------+
```

### 1.5 Design Decisions

| Decision | Reasoning |
|----------|-----------|
| Node.js over Go/Rust | Faster iteration, shared types with frontend, WebSocket ecosystem |
| Redis over Memcached | Data structures, pub/sub, TTL, sorted sets for leaderboards |
| PostgreSQL over MongoDB | Relational data (users -> progress -> rooms), JSONB for flexible configs |
| Socket.io over raw WS | Auto-reconnection, rooms, namespaces, fallback to polling |
| Monorepo over polyrepo | Simulation engine, room engine, and frontend evolve together |
| YAML for rooms | Declarative, educator-friendly, version-controllable |
| Plugin architecture | Third-party extensibility without touching core |

---

## 2. FOLDER STRUCTURE

```
cyber-arena/
├── apps/
│   ├── web/                          # Next.js frontend
│   │   ├── app/                      # Next.js App Router
│   │   │   ├── (auth)/               # Login, register
│   │   │   ├── (dashboard)/          # Student dashboard
│   │   │   │   ├── page.tsx
│   │   │   │   ├── rooms/
│   │   │   │   │   ├── page.tsx      # Room browser
│   │   │   │   │   └── [roomId]/
│   │   │   │   │       └── page.tsx  # Active room workspace
│   │   │   │   ├── learn/
│   │   │   │   │   ├── page.tsx      # Learning paths
│   │   │   │   │   └── [pathId]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── challenges/
│   │   │   │   ├── profile/
│   │   │   │   ├── achievements/
│   │   │   │   └── leaderboard/
│   │   │   ├── (admin)/              # Admin panel
│   │   │   ├── (instructor)/         # Instructor dashboard
│   │   │   └── api/                  # API routes
│   │   ├── components/
│   │   │   ├── terminal/             # Terminal emulator
│   │   │   │   ├── Terminal.tsx
│   │   │   │   ├── TerminalInput.tsx
│   │   │   │   └── TerminalOutput.tsx
│   │   │   ├── browser/              # In-browser web proxy
│   │   │   │   ├── BrowserFrame.tsx
│   │   │   │   └── RequestViewer.tsx
│   │   │   ├── editor/               # Code/notes editor
│   │   │   ├── file-explorer/        # Virtual filesystem browser
│   │   │   ├── workshop/             # Main room workspace
│   │   │   ├── progress/             # Progress bars, badges
│   │   │   └── ui/                   # Shared UI components
│   │   ├── hooks/
│   │   │   ├── useSimulation.ts
│   │   │   ├── useTerminal.ts
│   │   │   ├── useRoom.ts
│   │   │   └── useProgress.ts
│   │   ├── lib/
│   │   │   ├── socket.ts
│   │   │   ├── api.ts
│   │   │   └── store.ts              # Zustand
│   │   └── styles/
│   │
│   └── mobile/                       # Future React Native app
│
├── packages/
│   ├── simulation-engine/            # CORE: Simulation engine
│   │   ├── src/
│   │   │   ├── engine/
│   │   │   │   ├── SimulationEngine.ts
│   │   │   │   ├── SimulationSession.ts
│   │   │   │   ├── StateMachine.ts
│   │   │   │   ├── EventBus.ts
│   │   │   │   ├── CommandProcessor.ts
│   │   │   │   └── CheckpointManager.ts
│   │   │   ├── virtual/
│   │   │   │   ├── VirtualFileSystem.ts
│   │   │   │   ├── VirtualNetwork.ts
│   │   │   │   ├── VirtualMachine.ts
│   │   │   │   ├── VirtualUsers.ts
│   │   │   │   ├── VirtualProcesses.ts
│   │   │   │   ├── VirtualServices.ts
│   │   │   │   └── VirtualDatabase.ts
│   │   │   ├── tools/
│   │   │   │   ├── ToolRegistry.ts
│   │   │   │   ├── ToolExecutor.ts
│   │   │   │   ├── base/
│   │   │   │   │   ├── BaseTool.ts
│   │   │   │   │   ├── NetworkTool.ts
│   │   │   │   │   ├── WebTool.ts
│   │   │   │   │   └── CryptoTool.ts
│   │   │   │   └── builtin/
│   │   │   │       ├── nmap/
│   │   │   │       ├── gobuster/
│   │   │   │       ├── sqlmap/
│   │   │   │       ├── hydra/
│   │   │   │       ├── netcat/
│   │   │   │       ├── curl/
│   │   │   │       ├── ssh/
│   │   │   │       ├── ftp/
│   │   │   │       ├── john/
│   │   │   │       ├── hashcat/
│   │   │   │       └── metasploit/
│   │   │   ├── vulns/
│   │   │   │   ├── VulnRegistry.ts
│   │   │   │   ├── base/
│   │   │   │   │   ├── BaseVulnerability.ts
│   │   │   │   │   ├── WebVuln.ts
│   │   │   │   │   ├── PrivEscVuln.ts
│   │   │   │   │   └── NetworkVuln.ts
│   │   │   │   └── builtin/
│   │   │   │       ├── sqli/
│   │   │   │       ├── xss/
│   │   │   │       ├── ssrf/
│   │   │   │       ├── lfi/
│   │   │   │       ├── command-injection/
│   │   │   │       ├── file-upload/
│   │   │   │       ├── broken-auth/
│   │   │   │       ├── idor/
│   │   │   │       ├── xxe/
│   │   │   │       ├── csrf/
│   │   │   │       └── privesc/
│   │   │   ├── flags/
│   │   │   │   ├── FlagGenerator.ts
│   │   │   │   └── FlagValidator.ts
│   │   │   └── types/
│   │   │       ├── simulation.ts
│   │   │       ├── machine.ts
│   │   │       ├── command.ts
│   │   │       └── events.ts
│   │   └── package.json
│   │
│   ├── room-engine/                  # Room management
│   │   ├── src/
│   │   │   ├── RoomManager.ts
│   │   │   ├── RoomSession.ts
│   │   │   ├── RoomLoader.ts
│   │   │   ├── RoomValidator.ts
│   │   │   ├── RoomCompiler.ts
│   │   │   └── builtin/
│   │   │       ├── beginner/
│   │   │       ├── web-hacking/
│   │   │       ├── infrastructure/
│   │   │       ├── red-team/
│   │   │       └── blue-team/
│   │   └── package.json
│   │
│   ├── lesson-engine/                # Learning content
│   │   ├── src/
│   │   │   ├── LessonManager.ts
│   │   │   ├── LessonRenderer.ts
│   │   │   ├── InteractiveExercise.ts
│   │   │   ├── CodeChallenge.ts
│   │   │   └── QuizEngine.ts
│   │   └── package.json
│   │
│   ├── assessment-engine/            # Tests, certifications
│   │   ├── src/
│   │   │   ├── AssessmentManager.ts
│   │   │   ├── QuestionBank.ts
│   │   │   ├── ExamEngine.ts
│   │   │   ├── CertificationEngine.ts
│   │   │   └── ProctorEngine.ts
│   │   └── package.json
│   │
│   ├── content-service/              # CMS for learning content
│   ├── user-service/                 # Auth, profiles, progress
│   ├── analytics-service/            # Learning analytics
│   ├── ai-service/                   # AI tutoring
│   └── shared/                       # Shared types, utilities
│
├── plugins/                          # Plugin packages
│   ├── tools/
│   │   ├── plugin-nmap/
│   │   ├── plugin-burpsuite/
│   │   ├── plugin-sqlmap/
│   │   └── ...
│   ├── vulnerabilities/
│   │   ├── plugin-sqli/
│   │   ├── plugin-xss/
│   │   └── ...
│   ├── machines/
│   │   ├── plugin-dvwa/
│   │   ├── plugin-metasploitable/
│   │   └── ...
│   └── services/
│       ├── plugin-apache/
│       ├── plugin-wordpress/
│       └── ...
│
├── rooms/                            # Room definitions (YAML)
│   ├── beginner/
│   ├── web/
│   ├── infrastructure/
│   ├── red-team/
│   └── blue-team/
│
├── lessons/                          # Learning content (Markdown)
│   ├── paths/
│   │   ├── beginner-hacker/
│   │   ├── web-pentester/
│   │   ├── ethical-hacker/
│   │   └── blue-team-analyst/
│   └── standalone/
│
├── challenges/                       # CTF challenges
│   ├── web/
│   ├── crypto/
│   ├── rev/
│   ├── forensics/
│   └── pwn/
│
├── server/                           # API Gateway
│   └── src/
│       ├── index.ts
│       ├── gateway/
│       │   ├── ApiRouter.ts
│       │   ├── WebSocketRouter.ts
│       │   └── middleware/
│       └── services/
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schemas/
│
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
│
├── docs/
├── turbo.json
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

### 2.1 Monorepo Strategy

We use **pnpm workspaces + Turborepo** for monorepo management. This allows:
- Shared dependencies across packages
- Parallel builds
- Incremental compilation
- Dependency graph caching

Each package in `packages/` is independently publishable and testable.

### 2.2 Why This Structure

| Decision | Reasoning |
|----------|-----------|
| Monorepo | Engines and frontend evolve together. Breaking changes caught immediately. |
| `packages/` for engines | Pure logic, no UI. Testable independently, reusable in mobile/CLI. |
| `plugins/` separated | Extension point. Third-party devs create plugins without touching core. |
| `rooms/` as YAML | Declarative. Content creators don't need to write code. |
| `lessons/` as Markdown | Editable by educators, not engineers. Markdown + YAML frontmatter. |

---

## 3. SIMULATION ENGINE DESIGN

### 3.1 Architecture Overview

The simulation engine is the heart of Cyber Arena. It is a **virtual machine** that runs inside a Node.js process. It simulates:

- A complete operating system (Linux or Windows)
- A network stack
- Installed software and services
- User accounts and permissions
- Running processes
- File system with realistic structure
- Vulnerable applications

The engine does NOT use Docker containers or real VMs. It is a **pure state machine** that interprets commands and returns results based on its current state.

### 3.2 Core Concepts

```
+------------------------------------------------------------------+
|                    SIMULATION ENGINE                               |
|                                                                    |
|  +------------------+     +------------------------------------+  |
|  |  Command         |---->|  Virtual Machine                   |  |
|  |  Processor       |     |                                     |  |
|  |                  |     |  +----------+  +--------------+    |  |
|  |  Parses input    |     |  | Virtual  |  | Virtual      |    |  |
|  |  Routes to tool  |     |  | FS       |  | Network      |    |  |
|  |  Gets result     |     |  +----------+  +--------------+    |  |
|  |                  |     |  +----------+  +--------------+    |  |
|  +------------------+     |  | Virtual  |  | Virtual      |    |  |
|                           |  | Users    |  | Services     |    |  |
|  +------------------+     |  +----------+  +--------------+    |  |
|  |  Vulnerability   |---->|  +----------+  +--------------+    |  |
|  |  Engine          |     |  | Virtual  |  | Virtual      |    |  |
|  |                  |     |  | Processes|  | Database     |    |  |
|  |  Checks if       |     |  +----------+  +--------------+    |  |
|  |  exploit worked  |     +------------------------------------+  |
|  |  Updates state   |                                             |
|  |  Returns flag    |     +------------------------------------+  |
|  +------------------+     |  State Machine                      |  |
|                           |  current_state + event = new_state   |  |
|                           |  Checkpointing / Rollback / Events   |  |
|                           +------------------------------------+  |
+------------------------------------------------------------------+
```

### 3.3 SimulationSession

Each student gets a **SimulationSession** - an isolated instance of the simulation engine.

```typescript
interface SimulationSession {
  sessionId: string;
  roomId: string;
  userId: string;
  machine: VirtualMachine;
  state: SimulationState;
  history: CommandEvent[];
  startTime: Date;
  checkpoints: Checkpoint[];
}
```

### 3.4 VirtualMachine

```typescript
class VirtualMachine {
  fs: VirtualFileSystem;
  network: VirtualNetwork;
  users: VirtualUsers;
  services: VirtualServices;
  processes: VirtualProcesses;
  database: VirtualDatabase;
  vulnerabilities: Vulnerability[];
  flags: Flag[];

  os: 'linux' | 'windows';
  hostname: string;
  ipAddress: string;
  openPorts: Port[];

  getState(): MachineState;
  applyEvent(event: StateEvent): void;
  checkpoint(): Checkpoint;
  restore(checkpoint: Checkpoint): void;
}
```

### 3.5 VirtualFileSystem

A tree-based in-memory filesystem. Every room defines its filesystem as YAML.

```yaml
# rooms/beginner/linux-fundamentals/machine.yaml
filesystem:
  /:
    type: directory
    children:
      etc:
        type: directory
        permissions: "drwxr-xr-x"
        owner: root
        children:
          passwd:
            type: file
            content: |
              root:x:0:0:root:/root:/bin/bash
              www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
              admin:x:1000:1000:Admin User:/home/admin:/bin/bash
            permissions: "-rw-r--r--"
            owner: root
      home:
        type: directory
        children:
          admin:
            type: directory
            children:
              user.txt:
                type: file
                content: "CYBER{f4k3_us3r_fl4g_12345}"
                permissions: "-rw-r--r--"
                owner: admin
      var:
        type: directory
        children:
          www:
            type: directory
            children:
              html:
                type: directory
                children:
                  index.html:
                    type: file
                    content: "<html>...</html>"
                  config.php:
                    type: file
                    content: "<?php $db_pass = 'admin'; ?>"
```

### 3.6 VirtualNetwork

```typescript
interface VirtualNetwork {
  interfaces: NetworkInterface[];
  routes: Route[];
  dns: DnsTable;
  firewall: FirewallRules;
  connections: NetworkConnection[];

  resolve(hostname: string): string;
  ping(target: string): PingResult;
  connect(source: string, target: string, port: number): Connection;
  interceptConnection(conn: Connection): InterceptedData;
}
```

Students see `10.10.x.x` IPs. The network is isolated.

### 3.7 VirtualServices

```typescript
interface VirtualService {
  name: string;
  port: number;
  protocol: 'tcp' | 'udp';
  version: string;
  banner: string;
  state: 'listening' | 'closed' | 'filtered';

  handleConnection(data: Buffer): ServiceResponse;
  getNmapInfo(): NmapServiceInfo;
}
```

### 3.8 State Machine

The simulation is a state machine. Every action produces an event.

```
State S0 + "nmap -sV 10.10.20.15"  --> State S1 (ports discovered)
State S1 + "curl http://10.10.20.15" --> State S2 (web app found)
State S2 + SQL injection in login   --> State S3 (database compromised)
State S3 + "SELECT * FROM users"    --> State S4 (credentials dumped)
State S4 + SSH with admin:password  --> State S5 (user shell)
State S5 + "cat /home/admin/user.txt" --> FLAG CAPTURED
State S5 + exploit kernel vuln      --> State S6 (root shell)
State S6 + "cat /root/root.txt"     --> ROOT FLAG CAPTURED
```

### 3.9 Event Sourcing

```typescript
interface SimulationEvent {
  eventId: string;
  sessionId: string;
  timestamp: Date;
  type: CommandEvent | StateChangeEvent | FlagCaptureEvent;
  payload: any;
  stateBefore: SimulationState;
  stateAfter: SimulationState;
}
```

Benefits: Replay, Rollback, Analytics, Anti-cheat verification.

### 3.10 Checkpoint System

```typescript
class CheckpointManager {
  save(): Checkpoint;
  restore(checkpointId: string): void;
  autoCheckpoint(interval: number): void;
  reset(): void;
}
```

---

## 4. DATABASE SCHEMA

### 4.1 Key Tables

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'student'
        CHECK (role IN ('student', 'instructor', 'admin', 'superadmin')),
    avatar_url TEXT,
    bio TEXT,
    is_verified BOOLEAN DEFAULT false,
    is_banned BOOLEAN DEFAULT false,
    last_active_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Rooms
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    difficulty VARCHAR(20)
        CHECK (difficulty IN ('easy', 'medium', 'hard', 'insane')),
    category VARCHAR(50) NOT NULL,
    estimated_minutes INTEGER,
    required_skills JSONB DEFAULT '[]',
    points INTEGER DEFAULT 0,
    machine_config JSONB NOT NULL,
    task_config JSONB NOT NULL,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    solve_count INTEGER DEFAULT 0,
    total_attempts INTEGER DEFAULT 0,
    avg_completion_time INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Simulation Sessions
CREATE TABLE simulation_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    room_id UUID REFERENCES rooms(id),
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'completed', 'abandoned', 'timeout')),
    score INTEGER DEFAULT 0,
    hints_used INTEGER DEFAULT 0,
    commands_run INTEGER DEFAULT 0,
    flags_captured JSONB DEFAULT '[]',
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP,
    duration_seconds INTEGER DEFAULT 0,
    session_events JSONB DEFAULT '[]'
);

-- Learning Paths
CREATE TABLE learning_paths (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    difficulty VARCHAR(20),
    icon VARCHAR(50),
    module_ids UUID[] DEFAULT '{}',
    is_published BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    enrolled_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Modules
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_id UUID REFERENCES learning_paths(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    "order" INTEGER NOT NULL,
    lesson_ids UUID[] DEFAULT '{}',
    assessment_id UUID,
    skills JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Lessons
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID REFERENCES modules(id),
    title VARCHAR(255) NOT NULL,
    content_markdown TEXT,
    content_type VARCHAR(20) DEFAULT 'text'
        CHECK (content_type IN ('text', 'video', 'interactive', 'exercise')),
    "order" INTEGER NOT NULL,
    estimated_minutes INTEGER,
    skills JSONB DEFAULT '[]',
    interactive_config JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Challenges
CREATE TABLE challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20),
    points INTEGER DEFAULT 0,
    time_limit_seconds INTEGER,
    description TEXT,
    content JSONB NOT NULL,
    flag_hash VARCHAR(255),
    flag_salt VARCHAR(255),
    solve_count INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- User Progress
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    room_id UUID REFERENCES rooms(id),
    status VARCHAR(20) DEFAULT 'not_started',
    score INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    commands_run INTEGER DEFAULT 0,
    hints_used INTEGER DEFAULT 0,
    completed_at TIMESTAMP,
    attempts INTEGER DEFAULT 0,
    UNIQUE(user_id, room_id)
);

-- Achievements
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    category VARCHAR(50),
    points INTEGER DEFAULT 0,
    criteria JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User Achievements (join table)
CREATE TABLE user_achievements (
    user_id UUID REFERENCES users(id),
    achievement_id UUID REFERENCES achievements(id),
    earned_at TIMESTAMP DEFAULT NOW(),
    metadata JSONB,
    PRIMARY KEY (user_id, achievement_id)
);

-- Certificates
CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    template_id UUID,
    path_id UUID REFERENCES learning_paths(id),
    issued_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    credential_id VARCHAR(100) UNIQUE NOT NULL,
    verification_url TEXT
);

-- Plugins
CREATE TABLE plugins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    version VARCHAR(20) NOT NULL,
    type VARCHAR(30) CHECK (type IN ('tool', 'vulnerability', 'machine', 'service')),
    author VARCHAR(255),
    description TEXT,
    config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 4.2 Indexing Strategy

```sql
CREATE INDEX idx_rooms_category ON rooms(category);
CREATE INDEX idx_rooms_difficulty ON rooms(difficulty);
CREATE INDEX idx_rooms_published ON rooms(is_published) WHERE is_published = true;
CREATE INDEX idx_sessions_user ON simulation_sessions(user_id);
CREATE INDEX idx_sessions_room ON simulation_sessions(room_id);
CREATE INDEX idx_sessions_status ON simulation_sessions(status);
CREATE INDEX idx_progress_user ON user_progress(user_id);
CREATE INDEX idx_progress_room ON user_progress(room_id);
CREATE INDEX idx_events_session ON simulation_sessions(id, created_at);
CREATE INDEX idx_challenges_category ON challenges(category);
```

---

## 5. API ARCHITECTURE

### 5.1 API Design Principles

- REST for CRUD operations
- WebSocket for real-time simulation communication
- API versioning via URL path (`/api/v1/`)
- All responses follow: `{ success, data, error, meta }`
- No GraphQL (adds complexity, REST + WebSocket covers all needs)

### 5.2 REST API Endpoints

```
AUTH
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
GET    /api/v1/auth/me

USERS
GET    /api/v1/users/:id
PATCH  /api/v1/users/:id
GET    /api/v1/users/:id/progress
GET    /api/v1/users/:id/achievements
GET    /api/v1/users/:id/certificates

ROOMS
GET    /api/v1/rooms
GET    /api/v1/rooms/:id
POST   /api/v1/rooms/:id/start
GET    /api/v1/rooms/:id/leaderboard

SIMULATION (WebSocket)
ws     /ws/simulation/:sessionId

  Client Events:
  command          -> { type: "command", payload: "nmap -sV 10.10.20.15" }
  web-request      -> { type: "web-request", url, method, headers, body }
  hint-request     -> { type: "hint", taskId }
  checkpoint-save  -> { type: "checkpoint-save" }
  checkpoint-restore -> { type: "checkpoint-restore", checkpointId }
  reset            -> { type: "reset" }

  Server Events:
  output           -> { type: "output", data }
  web-response     -> { type: "web-response", status, headers, body }
  flag-captured    -> { type: "flag-captured", flag, value }
  task-completed   -> { type: "task-completed", taskId, points }
  room-completed   -> { type: "room-completed", score }
  state-update     -> { type: "state-update", changes }

LEARNING
GET    /api/v1/paths
GET    /api/v1/paths/:id
GET    /api/v1/modules/:id
GET    /api/v1/lessons/:id
POST   /api/v1/lessons/:id/complete
GET    /api/v1/paths/:id/progress

CHALLENGES
GET    /api/v1/challenges
GET    /api/v1/challenges/:id
POST   /api/v1/challenges/:id/submit

ACHIEVEMENTS
GET    /api/v1/achievements
GET    /api/v1/achievements/my

LEADERBOARD
GET    /api/v1/leaderboard/global
GET    /api/v1/leaderboard/weekly
GET    /api/v1/leaderboard/room/:id

AI TUTOR
POST   /api/v1/ai/hint
POST   /api/v1/ai/ask
POST   /api/v1/ai/analyze

ADMIN
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/users
PATCH  /api/v1/admin/users/:id
GET    /api/v1/admin/rooms
POST   /api/v1/admin/rooms
PATCH  /api/v1/admin/rooms/:id
DELETE /api/v1/admin/rooms/:id
GET    /api/v1/admin/analytics
GET    /api/v1/admin/plugins
POST   /api/v1/admin/plugins/install
DELETE /api/v1/admin/plugins/:id
```

### 5.3 WebSocket Protocol

```
Connection: ws://api.cyberarena.com/ws/simulation/:sessionId

Auth:  { type: "auth", token: "jwt" }
OK:    { type: "auth-success", sessionId, machine: { ip, os, hostname } }

Command:
  Client: { type: "command", id: "uuid", payload: "nmap -sV 10.10.20.15" }
  Server: { type: "command-result", id: "uuid", output: "...", duration: 3200 }

Web Request:
  Client: { type: "web-request", id: "uuid", method: "POST", url: "...", body }
  Server: { type: "web-response", id: "uuid", status: 200, headers, body }
```

### 5.4 Rate Limiting

```typescript
const rateLimits = {
  commands:    { window: '1m', max: 60 },
  webRequests: { window: '1m', max: 120 },
  hints:       { window: '5m', max: 3 },
  api:         { window: '1m', max: 200 },
};
```

---

## 6. STATE MANAGEMENT

### 6.1 Two Layers of State

```
+--------------------------------------------------+
|  LAYER 1: Session State (Redis)                  |
|                                                   |
|  - Active simulation state per user              |
|  - Current machine filesystem                    |
|  - Network state                                 |
|  - Command history                               |
|  - Flags captured                                |
|  - TTL: Session timeout (2 hours default)        |
|                                                   |
|  Key: sim:session:{sessionId}                    |
|  Value: Serialized SimulationState (JSON)         |
+--------------------------------------------------+

+--------------------------------------------------+
|  LAYER 2: Persistent State (PostgreSQL)          |
|                                                   |
|  - User progress across sessions                 |
|  - Completed rooms                               |
|  - Achievements earned                           |
|  - Leaderboard scores                            |
|  - Certificates                                  |
|  - Analytics events                              |
|  - Session summaries (post-completion)           |
+--------------------------------------------------+
```

### 6.2 Redis Key Patterns

```typescript
const RedisKeys = {
  session:  (id) => `sim:session:${id}`,
  machine:  (id) => `sim:machine:${id}`,
  lock:     (id) => `sim:lock:${id}`,
  rateLimit:(userId, type) => `ratelimit:${userId}:${type}`,
  activeUsers: () => 'stats:active-users',
  roomActive: (roomId) => `stats:room:${roomId}:active`,
};
```

### 6.3 State Synchronization Flow

```
Student types command
        |
        v
WebSocket receives command
        |
        v
Load state from Redis (O(1) read)
        |
        v
Process command through simulation engine
        |
        +-- State changed? --> Write new state to Redis
        |                      Emit event to event log
        |                      Check flag capture
        |                      Update task completion
        |
        +-- Return result to WebSocket
                |
                v
        Client renders output
```

### 6.4 State Persistence Strategy

1. **Every command:** State updated in Redis only (fast writes)
2. **Every 30 seconds:** Dirty state flushed to PostgreSQL (durability)
3. **On session end:** Final state persisted, session summary created
4. **On disconnect:** State preserved in Redis for reconnection (5 min window)
5. **On room completion:** Full session log saved to PostgreSQL

---

## 7. TOOL SIMULATION ARCHITECTURE

### 7.1 Tool Plugin Interface

```typescript
interface ToolPlugin {
  name: string;
  version: string;
  category: 'network' | 'web' | 'crypto' | 'password' | 'forensics' | 'general';
  commands: CommandDefinition[];

  parse(input: string): ParsedCommand;
  execute(command: ParsedCommand, vm: VirtualMachine): ToolResult;
  help(): string;
}

interface ToolResult {
  output: string;
  structuredData?: any;
  stateChanges: StateChange[];
  duration: number;
  error?: string;
}
```

### 7.2 Nmap Tool Example

```typescript
class NmapTool implements ToolPlugin {
  name = 'nmap';
  category = 'network';

  parse(input: string): ParsedCommand {
    // nmap -sV -p 22,80,445 10.10.20.15
    // -> { flags: { sV: true, p: '22,80,445' }, target: '10.10.20.15' }
  }

  execute(cmd: ParsedCommand, vm: VirtualMachine): ToolResult {
    const target = vm.network.resolve(cmd.target);
    const ports = cmd.options.p
      ? cmd.options.p.split(',').map(Number)
      : vm.getOpenPorts(target);

    const results = ports.map(port => {
      const service = vm.services.getByPort(target, port);
      return {
        port,
        state: service ? 'open' : 'closed',
        service: service?.name,
        version: service?.version,
      };
    });

    return {
      output: this.formatOutput(results),
      stateChanges: [{ type: 'ports-discovered', target, ports }],
      duration: this.simulateDelay(ports.length),
    };
  }
}
```

### 7.3 Built-in Tool List

| Tool        | Category | Description                        |
|-------------|----------|------------------------------------|
| nmap        | Network  | Port scanning, service detection   |
| gobuster    | Web      | Directory brute-force              |
| dirb        | Web      | Directory scanning                 |
| sqlmap      | Web      | SQL injection automation           |
| nikto       | Web      | Web server scanner                 |
| hydra       | Password | Brute-force login                  |
| john        | Password | Hash cracking                      |
| hashcat     | Password | GPU hash cracking                  |
| netcat      | General  | Network utility, reverse shells    |
| curl        | Web      | HTTP requests                      |
| wget        | General  | File download                      |
| ssh         | System   | Remote access                      |
| ftp         | System   | File transfer                      |
| ls,cd,cat.. | System   | Linux commands                     |
| whoami,id.. | System   | User enumeration                   |
| metasploit  | Exploit  | Exploitation framework             |
| burpsuite   | Web      | HTTP proxy/interceptor             |
| wireshark   | Network  | Packet analysis                    |

### 7.4 Command Router

```typescript
class CommandProcessor {
  process(rawInput: string, session: SimulationSession): CommandResult {
    const parts = rawInput.trim().split(/\s+/);
    const commandName = parts[0];

    if (this.isBuiltin(commandName)) {
      return this.executeBuiltin(commandName, parts.slice(1), session);
    }

    const tool = this.toolRegistry.get(commandName);
    if (tool) {
      const parsed = tool.parse(rawInput);
      return tool.execute(parsed, session.machine);
    }

    return { output: `bash: ${commandName}: command not found` };
  }
}
```

### 7.5 Shell Built-in Commands

```
File System:  ls, cd, pwd, cat, head, tail, find, grep, mkdir, rm, cp, mv, touch, chmod, chown
User/System:  whoami, id, uname, hostname, sudo, su, passwd
Process:      ps, top, kill, bg, fg, jobs
Network:      ifconfig/ip, ping, netstat, ss, host, dig
System Info:  df, du, free, uptime, date, env, echo, which, whereis
Package:      apt, apt-get, yum, pip
Other:        clear, history, exit, help
```

---

## 8. ROOM ENGINE

### 8.1 Room Definition Format

```yaml
# rooms/web/sqli-union-based/room.yaml
room:
  name: "SQL Injection: Union Based"
  slug: "sqli-union-based"
  difficulty: easy
  category: web
  estimated_minutes: 30
  points: 200

  description: |
    A beginner-friendly room teaching UNION-based SQL injection.

  required_skills:
    - HTTP basics
    - SQL fundamentals

  learning_outcomes:
    - Understand SQL injection concept
    - Perform UNION-based SQLi
    - Extract database contents
    - Capture user flag

  allowed_tools:
    - nmap
    - curl
    - sqlmap
    - gobuster

  machine:
    os: linux
    hostname: target
    ip: 10.10.20.15

    services:
      - name: ssh
        port: 22
        version: "OpenSSH 8.2p1"
      - name: http
        port: 80
        version: "Apache/2.4.41"

    filesystem:
      /:
        etc:
          passwd: { content: "root:x:0:0:root:/root:/bin/bash" }
        home:
          dev:
            user.txt: { content: "CYBER{un10n_sql1_1nj3ct10n_f0und}" }
        var:
          www:
            html:
              login.php: { content: "..." }
              config.php: { content: "<?php $db_pass='password123'; ?>" }

    databases:
      - type: mysql
        name: webapp
        tables:
          users:
            columns: [id, username, password, email, role]
            rows:
              - [1, "admin", "SuperSecret123!", "admin@target.htb", "admin"]
              - [2, "dev", "devpassword", "dev@target.htb", "user"]

    vulnerabilities:
      - type: sqli
        module: sqli-union
        location: "POST /login"
        parameters: ["username", "password"]
        database: webapp
        table: users

    flags:
      - name: user.txt
        location: /home/dev/user.txt
        value: "CYBER{un10n_sql1_1nj3ct10n_f0und}"
        points: 200

  tasks:
    - id: task-1
      title: "Reconnaissance"
      description: "Scan the target machine to find open services."
      hints:
        - "Try: nmap -sV 10.10.20.15"
      expected_actions:
        - type: command
          pattern: "nmap.*10\\.10\\.20\\.15"
      completion:
        type: discovery
        trigger: ports-discovered
      points: 25

    - id: task-2
      title: "Find the Login Page"
      description: "Discover the web application on the target."
      hints:
        - "Try visiting http://10.10.20.15 in the browser"
      expected_actions:
        - type: web-request
          url: "http://10.10.20.15/"
      completion:
        type: discovery
        trigger: login-page-found
      points: 25

    - id: task-3
      title: "Exploit SQL Injection"
      description: "Use SQL injection to bypass the login form."
      hints:
        - "Try: ' OR 1=1 --"
        - "Username: ' OR '1'='1' --"
      expected_actions:
        - type: vulnerability-exploit
          vuln: sqli
      completion:
        type: flag-capture
        flag: user.txt
      points: 150
```

### 8.2 Room Engine Architecture

```
Room YAML
    |
    v
RoomLoader (parses YAML)
    |
    v
RoomValidator (validates config)
    |
    v
RoomCompiler (compiles to engine config)
    |
    v
SimulationEngine.createSession(machineConfig)
    |
    v
SimulationSession (active, accepting commands)
```

### 8.3 Room Manager

```typescript
class RoomManager {
  private rooms: Map<string, RoomConfig> = new Map();
  private sessions: Map<string, RoomSession> = new Map();

  async loadRoom(roomId: string): Promise<RoomConfig>;
  async startSession(roomId: string, userId: string): Promise<RoomSession>;
  async getSession(sessionId: string): Promise<RoomSession>;
  async completeRoom(sessionId: string): Promise<RoomResult>;
  async abandonRoom(sessionId: string): Promise<void>;
}
```

---

## 9. LESSON ENGINE

### 9.1 Lesson Format

Lessons are Markdown files with YAML frontmatter.

```markdown
---
title: "SQL Injection Fundamentals"
module: "web-pentester"
order: 3
estimated_minutes: 20
skills:
  - sql-injection
  - web-security
---

# SQL Injection Fundamentals

## What is SQL Injection?

SQL Injection is a vulnerability that allows an attacker to interfere
with the queries an application makes to its database.

## How It Works

Consider this login query:

```sql
SELECT * FROM users
WHERE username = '$username'
AND password = '$password'
```

If an attacker enters `' OR 1=1 --` as the username, the query becomes:

```sql
SELECT * FROM users
WHERE username = '' OR 1=1 --'
AND password = ''
```

The `--` comments out the password check. The `OR 1=1` makes the
condition always true.

## Interactive Exercise

Try it yourself. The login form below is vulnerable.

{{exercise:sql-injection-login}}

## Knowledge Check

{{quiz:sql-injection-quiz}}

## What You Learned

- SQL injection occurs when user input is concatenated into queries
- UNION-based injection uses UNION SELECT to extract data
- Always use parameterized queries to prevent SQLi
```

### 9.2 Lesson Engine Architecture

```typescript
class LessonManager {
  async getLesson(lessonId: string): Promise<Lesson>;
  async getModule(moduleId: string): Promise<Module>;
  async getPath(pathId: string): Promise<LearningPath>;
  async completeLesson(userId: string, lessonId: string): Promise<void>;
  async getUserProgress(userId: string, pathId: string): Promise<PathProgress>;
}
```

### 9.3 Interactive Exercise System

Lessons can embed interactive elements:

```yaml
# In lesson markdown
{{exercise:sql-injection-login}}
{{quiz:sql-injection-quiz}}
{{code-challenge:write-sql-query}}
{{simulator:nmap-basic}}
```

These render as:
- **exercise** - Embedded mini-simulation (e.g., vulnerable login form)
- **quiz** - Multiple choice / fill-in-the-blank questions
- **code-challenge** - Write code that gets validated
- **simulator** - Embedded terminal with limited tool access

### 9.4 Learning Path Structure

```
Learning Path: "Beginner Hacker"
|
+-- Module 1: Computer Networking
|   |-- Lesson 1.1: OSI Model
|   |-- Lesson 1.2: TCP/IP
|   |-- Lesson 1.3: DNS & HTTP
|   +-- Assessment 1
|
+-- Module 2: Linux Basics
|   |-- Lesson 2.1: File System
|   |-- Lesson 2.2: Navigation
|   |-- Lesson 2.3: Permissions
|   |-- Lesson 2.4: Processes
|   +-- Assessment 2
|
+-- Module 3: Command Line
|   |-- Lesson 3.1: Bash Basics
|   |-- Lesson 3.2: Text Processing
|   |-- Lesson 3.3: Networking Commands
|   +-- Assessment 3
|
+-- Module 4: Nmap
|   |-- Lesson 4.1: Introduction
|   |-- Lesson 4.2: Scan Types
|   |-- Lesson 4.3: Service Detection
|   +-- Room: nmap-introduction
|
+-- Module 5: Web Basics
|   |-- Lesson 5.1: HTTP Protocol
|   |-- Lesson 5.2: Cookies & Sessions
|   |-- Lesson 5.3: OWASP Top 10
|   +-- Room: web-basics
|
+-- Module 6: First Exploit
    |-- Lesson 6.1: SQL Injection
    |-- Lesson 6.2: Your First Hack
    +-- Room: sqli-fundamentals
```

---

## 10. ASSESSMENT ENGINE

### 10.1 Assessment Types

| Type | Description | Format |
|------|-------------|--------|
| Quiz | Multiple choice, T/F | Auto-graded |
| Fill-in-blank | Complete a command/code | Auto-graded |
| Code Challenge | Write exploit/script | Auto-graded (tests) |
| Practical | Complete a room/sim | Auto-graded (flags) |
| Written | Report/essay | Instructor-graded |
| Proctored Exam | Timed, monitored | Mixed |

### 10.2 Assessment Configuration

```yaml
# lessons/paths/beginner-hacker/modules/01-networking/assessment.yaml
assessment:
  name: "Networking Fundamentals Assessment"
  type: mixed
  time_limit_minutes: 30
  passing_score: 70
  max_attempts: 3
  
  questions:
    - id: q1
      type: multiple-choice
      question: "Which OSI layer is responsible for routing?"
      options:
        - "Layer 2 - Data Link"
        - "Layer 3 - Network"
        - "Layer 4 - Transport"
        - "Layer 7 - Application"
      correct: 1
      points: 10

    - id: q2
      type: fill-in-blank
      question: "What command would you use to scan all ports on 10.10.10.10?"
      answer: "nmap -p- 10.10.10.10"
      alternatives:
        - "nmap -p 1-65535 10.10.10.10"
        - "nmap -A -p- 10.10.10.10"
      points: 15

    - id: q3
      type: practical
      room_id: "nmap-intro-practical"
      description: "Complete the Nmap room within 15 minutes"
      points: 50
```

### 10.3 Certification Engine

```typescript
interface CertificationTemplate {
  id: string;
  name: string;
  description: string;
  requirements: {
    completedPaths: string[];     // Must complete these learning paths
    completedRooms: string[];     // Must complete these rooms
    minScore: number;             // Minimum average score
    minAssessments: number;       // Min assessments passed
    timeRequirement?: number;     // Optional hours of study
  };
  validFor: number;               // Days until expiry
  badgeUrl: string;
}
```

### 10.4 Anti-Cheat / Proctoring

- **Time limits** on exams
- **Tab-switch detection** (focus events)
- **Copy-paste prevention** during assessments
- **Randomized question order** and answer shuffling
- **Session recording** (command history replay)
- **Pattern analysis** (detect automated submissions)
- **IP consistency checks**

---

## 11. PLUGIN SYSTEM

### 11.1 Plugin Architecture Philosophy

Everything in Cyber Arena is a plugin. This is the single most important architectural decision. It means:

- Adding a new hacking tool = create a plugin
- Adding a new vulnerability = create a plugin
- Adding a new machine = create a plugin
- Adding a new service = create a plugin
- Adding a new lesson type = create a plugin

No core code changes needed for any of these.

### 11.2 Plugin Types

```
plugins/
├── tools/              # Hacking tools (nmap, burp, sqlmap...)
├── vulnerabilities/    # Exploitable flaws (sqli, xss, ssrf...)
├── machines/           # Target machine definitions (DVWA, Metasploitable...)
├── services/           # Network services (Apache, MySQL, SSH...)
└── lessons/            # Custom lesson/interactive types
```

### 11.3 Plugin Interface

```typescript
interface Plugin {
  manifest: PluginManifest;
  initialize(context: PluginContext): Promise<void>;
  destroy(): Promise<void>;
}

interface PluginManifest {
  id: string;
  name: string;
  version: string;
  type: 'tool' | 'vulnerability' | 'machine' | 'service' | 'lesson';
  author: string;
  description: string;
  dependencies: string[];        // Other plugin IDs required
  conflicts: string[];           // Plugin IDs that cannot coexist
  config: PluginConfigSchema;    // JSON Schema for configuration
  entryPoint: string;            // Path to main module
}

interface PluginContext {
  engine: SimulationEngine;
  registry: PluginRegistry;
  config: any;
  logger: Logger;
  eventBus: EventBus;
  storage: PluginStorage;        // Per-plugin persistent storage
}
```

### 11.4 Plugin Registry

```typescript
class PluginRegistry {
  private plugins: Map<string, LoadedPlugin> = new Map();

  async loadPlugin(pluginPath: string): Promise<void>;
  async loadAllPlugins(): Promise<void>;
  async enablePlugin(pluginId: string): Promise<void>;
  async disablePlugin(pluginId: string): Promise<void>;

  getTool(name: string): ToolPlugin | undefined;
  getVuln(type: string): VulnerabilityPlugin | undefined;
  getMachine(type: string): MachinePlugin | undefined;
  getService(name: string): ServicePlugin | undefined;

  listByType(type: string): Plugin[];
}
```

### 11.5 Plugin Loading Process

```
1. Scan plugins/ directory
2. Read manifest.yaml from each plugin
3. Validate dependencies
4. Check for conflicts
5. Initialize plugins in dependency order
6. Register tools/vulns/machines/services in respective registries
7. Hot-reload support: watch for file changes, re-initialize
```

### 11.6 Creating a Plugin (Developer Guide)

```yaml
# plugins/tools/plugin-sqli-scanner/manifest.yaml
id: plugin-sqli-scanner
name: "SQL Injection Scanner"
version: "1.0.0"
type: tool
author: "cyber-arena-team"
description: "Automated SQL injection detection tool"
dependencies: []
config:
  default_timeout: 30000
  max_depth: 5
```

```typescript
// plugins/tools/plugin-sqli-scanner/index.ts
import { ToolPlugin, ToolResult } from '@cyber-arena/simulation-engine';

export default class SqliScannerTool implements ToolPlugin {
  name = 'sqliscan';
  category = 'web';

  parse(input: string) { /* ... */ }
  execute(cmd: ParsedCommand, vm: VirtualMachine): ToolResult { /* ... */ }
  help() { /* ... */ }
}
```

### 11.7 Plugin API

Plugins can interact with the engine through a sandboxed API:

```typescript
// Available to plugins
context.engine.fs          // Read/write virtual filesystem
context.engine.network     // Check network state
context.engine.services    // Query running services
context.engine.vulns       // Check vulnerability state
context.engine.emit()      // Emit events
context.engine.getState()  // Read machine state
context.storage.get()      // Plugin-specific persistent storage
context.storage.set()      // Plugin-specific persistent storage
```

### 11.8 Plugin Isolation

- Plugins run in the same process but with restricted API access
- Plugins cannot access Node.js `fs`, `net`, `child_process` directly
- Plugin config is validated against JSON Schema before loading
- Plugin dependencies are resolved at load time
- Plugins are sandboxed from each other (no cross-plugin memory access)

---

## 12. AUTHENTICATION SYSTEM

### 12.1 Auth Flow

```
Register:
  POST /api/v1/auth/register
  Body: { email, username, password }
  ->
    Validate email format
    Check email uniqueness
    Check username uniqueness
    Hash password (bcrypt, 12 rounds)
    Create user in DB
    Send verification email
    Return { success, message: "Verify your email" }

Login:
  POST /api/v1/auth/login
  Body: { email, password }
  ->
    Find user by email
    Compare password hash
    Generate JWT (access + refresh tokens)
    Return { accessToken, refreshToken, user }

Refresh:
  POST /api/v1/auth/refresh
  Body: { refreshToken }
  ->
    Verify refresh token
    Generate new access token
    Return { accessToken }
```

### 12.2 JWT Configuration

```typescript
const jwtConfig = {
  accessToken: {
    secret: process.env.JWT_ACCESS_SECRET,
    expiresIn: '15m',
    issuer: 'cyber-arena',
  },
  refreshToken: {
    secret: process.env.JWT_REFRESH_SECRET,
    expiresIn: '7d',
    issuer: 'cyber-arena',
  },
};
```

### 12.3 Password Security

- **Hashing:** bcrypt with 12 rounds
- **Minimum password:** 8 characters, 1 uppercase, 1 number, 1 special
- **Rate limiting:** 5 failed attempts = 15 minute lockout
- **Account lockout:** 10 failed attempts = 1 hour lockout
- **Breach check:** Have I Been Pwned API integration

### 12.4 OAuth (Future)

```typescript
const oauthProviders = {
  github: { clientId, clientSecret, scope: ['user:email'] },
  google: { clientId, clientSecret, scope: ['email', 'profile'] },
  discord: { clientId, clientSecret, scope: ['identify', 'email'] },
};
```

---

## 13. PERMISSION SYSTEM

### 13.1 Role-Based Access Control (RBAC)

```typescript
enum Role {
  STUDENT = 'student',        // Default. Can use rooms, lessons, challenges
  INSTRUCTOR = 'instructor',  // Can create content, view student progress
  ADMIN = 'admin',            // Can manage rooms, users, plugins
  SUPERADMIN = 'superadmin',  // Full system access
}

const permissions = {
  student: [
    'room:start',
    'room:submit-flag',
    'lesson:view',
    'lesson:complete',
    'challenge:participate',
    'profile:edit',
    'ai:use-hints',
  ],
  instructor: [
    ...studentPermissions,
    'room:create',
    'room:edit-own',
    'room:preview',
    'student:view-progress',
    'student:view-sessions',
    'analytics:view-class',
    'content:create',
    'content:edit-own',
  ],
  admin: [
    ...instructorPermissions,
    'room:edit-any',
    'room:publish',
    'room:delete',
    'user:manage',
    'user:ban',
    'user:change-role',
    'plugin:manage',
    'analytics:view-all',
    'settings:manage',
  ],
  superadmin: [
    ...adminPermissions,
    'system:configure',
    'system:deploy',
    'system:backup',
    'billing:manage',
  ],
};
```

### 13.2 Middleware

```typescript
function authorize(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const userPerms = permissions[user.role] || [];
    const hasAll = requiredPermissions.every(p => userPerms.includes(p));

    if (!hasAll) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

// Usage
router.get('/admin/users', authorize('user:manage'), adminController.getUsers);
router.post('/rooms', authorize('room:create'), roomController.create);
```

---

## 14. ADMIN SYSTEM

### 14.1 Admin Dashboard

```
+------------------------------------------------------------------+
|  ADMIN DASHBOARD                                                   |
|                                                                     |
|  +------------------+  +------------------+  +------------------+  |
|  | Total Users      |  | Active Sessions  |  | Rooms Published  |  |
|  | 12,450           |  | 342              |  | 85               |  |
|  +------------------+  +------------------+  +------------------+  |
|                                                                     |
|  +------------------+  +------------------+  +------------------+  |
|  | Total Hours      |  | Flags Captured   |  | Certificates     |  |
|  | 89,230           |  | 45,120           |  | 1,230            |  |
|  +------------------+  +------------------+  +------------------+  |
|                                                                     |
|  +--------------------------------------------------------------+ |
|  | Recent Activity                                               | |
|  | - user123 completed "SQL Injection" room (score: 850)        | |
|  | - new room "Active Directory" published by instructor_a      | |
|  | - plugin-sqli updated to v1.2.0                              | |
|  | - 5 new users registered today                               | |
|  +--------------------------------------------------------------+ |
|                                                                     |
|  +--------------------------------------------------------------+ |
|  | Room Builder                                                 | |
|  | [Create New Room]  [Import Room]  [Clone Room]               | |
|  |                                                              | |
|  | YAML Editor | Machine Config | Task Builder | Preview        | |
|  +--------------------------------------------------------------+ |
+------------------------------------------------------------------+
```

### 14.2 Room Builder

Admins and instructors can create rooms through a visual builder or YAML editor.

**Visual Builder:**
```
Step 1: Basic Info (name, difficulty, category, points)
Step 2: Machine Config (OS, services, filesystem, databases)
Step 3: Vulnerabilities (select from installed plugins)
Step 4: Tasks & Hints (progression steps, hint text)
Step 5: Flags (flag values, locations, points)
Step 6: Preview & Test (launch in sandbox, test solutions)
Step 7: Publish
```

**YAML Editor:**
- Syntax highlighting
- Schema validation
- Live preview of machine structure
- Import from existing room templates

### 14.3 Plugin Management

```
Installed Plugins:
+--------------------------------------------------------------+
| Name              | Type       | Version | Status | Actions  |
|-------------------|------------|---------|--------|----------|
| plugin-nmap       | tool       | 1.0.0   | Active | [Disable]|
| plugin-sqli       | vuln       | 1.2.0   | Active | [Disable]|
| plugin-dvwa       | machine    | 1.0.0   | Active | [Disable]|
| plugin-wordpress  | service    | 1.1.0   | Active | [Disable]|
+--------------------------------------------------------------+

Available Plugins (Marketplace):
+--------------------------------------------------------------+
| Name              | Type       | Version | Author   | Install |
|-------------------|------------|---------|----------|---------|
| plugin-zerologon  | vuln       | 1.0.0   | community| [Install]|
| plugin-kubernetes | machine    | 0.9.0   | official | [Install]|
+--------------------------------------------------------------+
```

### 14.4 Analytics Dashboard

```
User Analytics:
- Registration trend (daily/weekly/monthly)
- Active users (DAU, WAU, MAU)
- User retention curves
- Geographic distribution

Learning Analytics:
- Most popular rooms
- Average completion times
- Common failure points
- Hint usage patterns
- Skill gap analysis

Content Analytics:
- Room difficulty calibration (actual vs perceived)
- Lesson engagement metrics
- Assessment pass rates
- Learning path completion rates

System Analytics:
- Simulation engine load
- Redis memory usage
- WebSocket connections
- API response times
- Error rates
```

---

## 15. INSTRUCTOR SYSTEM

### 15.1 Instructor Capabilities

| Capability | Description |
|------------|-------------|
| Create Rooms | Build custom rooms for their courses |
| Create Lessons | Write learning content |
| Create Assessments | Design quizzes and exams |
| View Students | See enrolled student progress |
| View Sessions | Replay student simulation sessions |
| Set Assignments | Assign specific rooms/lessons to students |
| Grade | Grade written assessments |
| Analytics | View class-level learning analytics |
| Announcements | Send messages to enrolled students |

### 15.2 Instructor Dashboard

```
+------------------------------------------------------------------+
|  INSTRUCTOR DASHBOARD                                              |
|                                                                     |
|  My Courses:                                                       |
|  +--------------------------------------------------------------+ |
|  | "Web Penetration Testing"                                    | |
|  | 24 students | 18 active | Avg score: 72%                    | |
|  | [View Students] [Edit Course] [Analytics]                    | |
|  +--------------------------------------------------------------+ |
|  | "Ethical Hacking Fundamentals"                               | |
|  | 56 students | 41 active | Avg score: 68%                    | |
|  | [View Students] [Edit Course] [Analytics]                    | |
|  +--------------------------------------------------------------+ |
|                                                                     |
|  Recent Student Activity:                                           |
|  - student1 completed "SQL Injection" (850 pts) - 2h ago          |
|  - student2 failed assessment "Web Basics" - 4h ago               |
|  - student3 submitted flag for "Nmap Room" - 5h ago               |
+------------------------------------------------------------------+
```

### 15.3 Student Monitoring

Instructors can view:
- Student's current active session
- Session replay (step-by-step command history)
- Time spent per room
- Hints used
- Commands tried (including failed attempts)
- Learning path progress
- Assessment scores

### 15.4 Course Builder

```yaml
course:
  name: "Web Penetration Testing"
  description: "Complete web app hacking course"
  instructor: instructor-id
  
  modules:
    - module: http-fundamentals
      lessons: [http-protocol, cookies-sessions, auth-basics]
      
    - module: injection-attacks
      lessons: [sqli-intro, sqli-advanced, xss-stored, xss-reflected]
      rooms: [sqli-union-room, xss-stored-room]
      
    - module: authentication
      lessons: [broken-auth, jwt-attacks, oauth-vulns]
      rooms: [broken-auth-room, jwt-room]
      
    - module: final-assessment
      assessment: web-pentest-final
      
  grading:
    rooms: 60%
    assessments: 30%
    participation: 10%
```

---

## 16. STUDENT SYSTEM

### 16.1 Student Dashboard

```
+------------------------------------------------------------------+
|  STUDENT DASHBOARD                                                 |
|                                                                     |
|  Welcome back, hacker_name!                                        |
|                                                                     |
|  +------------------+  +------------------+  +------------------+  |
|  | Rooms Completed  |  | Total Points     |  | Current Rank     |  |
|  | 12/85            |  | 4,500            |  | #342             |  |
|  +------------------+  +------------------+  +------------------+  |
|                                                                     |
|  +--------------------------------------------------------------+ |
|  | Continue Learning                                            | |
|  | [Web Penetration Testing - Module 3: JWT Attacks]           | |
|  | Progress: 45% | Next: Lesson 3.2 "JWT None Algorithm"      | |
|  | [Continue]                                                   | |
|  +--------------------------------------------------------------+ |
|                                                                     |
|  +--------------------------------------------------------------+ |
|  | Recommended Rooms                                            | |
|  | [SSRF Fundamentals] [IDOR Challenge] [Buffer Overflow]      | |
|  +--------------------------------------------------------------+ |
|                                                                     |
|  +--------------------------------------------------------------+ |
|  | Recent Activity                                              | |
|  | - Completed "SQL Injection" room (850 pts) - 2h ago         | |
|  | - Earned achievement "First Blood" - 3h ago                 | |
|  | - Started "XSS Stored" room - 1d ago                        | |
|  +--------------------------------------------------------------+ |
+------------------------------------------------------------------+
```

### 16.2 Room Workspace

The main workspace when working on a room:

```
+------------------------------------------------------------------+
|  ROOM: SQL Injection - Union Based               [Easy] [200 pts]|
+------------------------------------------------------------------+
|                                                                     |
|  +---------------------------+  +-----------------------------+   |
|  |  TASKS                    |  |  WORKSPACE                  |   |
|  |                           |  |                             |   |
|  |  [x] Reconnaissance       |  |  +--- Terminal ------------+|   |
|  |  [x] Find Login Page      |  |  | $ nmap -sV 10.10.20.15  ||   |
|  |  [ ] SQL Injection        |  |  | Starting Nmap 7.91...    ||   |
|  |  [ ] Capture Flag         |  |  | PORT   STATE SERVICE     ||   |
|  |                           |  |  | 22/tcp open  ssh         ||   |
|  |  Score: 50/200            |  |  | 80/tcp open  http        ||   |
|  |                           |  |  | $ _                      ||   |
|  |  Hints (2 remaining):     |  |  +--------------------------+|   |
|  |  [Use Hint (-25 pts)]     |  |                             |   |
|  |                           |  |  +--- Browser --------------+|   |
|  +---------------------------+  |  | [URL bar] http://10.10... ||   |
|                                 |  | [Login Form]              ||   |
|  +--- Notes ------------------+ |  | Username: [___________]  ||   |
|  | # My Attack Notes          | |  | Password: [___________]  ||   |
|  |                            | |  | [Submit]                  ||   |
|  | Open ports: 22, 80         | |  +--------------------------+|   |
|  | SSH: OpenSSH 8.2           | |                             |   |
|  | HTTP: Apache 2.4.41        | |  +--- File Explorer --------+|   |
|  |                            | |  | /                       ||   |
|  | TODO: SQL injection login  | |  | +-- etc/                 ||   |
|  +----------------------------+ |  | +-- home/                ||   |
|                                 |  | +-- var/                 ||   |
|  +--- AI Tutor --------------+  |  +--------------------------+|   |
|  | [Ask for Hint] [Explain]  |  |                             |   |
|  | > Try looking at the      |  +-----------------------------+   |
|  |   login form parameters   |                                     |
|  +---------------------------+                                     |
+------------------------------------------------------------------+
```

### 16.3 Progress Tracking

```typescript
interface StudentProgress {
  userId: string;

  // Room progress
  roomsAttempted: number;
  roomsCompleted: number;
  totalRoomScore: number;

  // Learning path progress
  pathsEnrolled: string[];
  pathsCompleted: string[];
  currentPath: string;
  currentModule: string;

  // Skills
  skillsUnlocked: Skill[];
  skillLevels: Record<string, number>;

  // Achievements
  achievementsEarned: Achievement[];
  totalPoints: number;

  // Streaks
  currentStreak: number;      // Days active in a row
  longestStreak: number;
  totalHoursLogged: number;

  // Statistics
  totalCommandsRun: number;
  totalFlagsCaptured: number;
  totalHintsUsed: number;
  avgRoomScore: number;
  avgCompletionTime: number;
}
```

### 16.4 Gamification

**Points System:**
- Room completion: Based on difficulty (100-1000 pts)
- Speed bonus: Complete under estimated time = 1.5x
- No hints bonus: Complete without hints = 1.2x
- First blood: First person to solve a room = bonus 500 pts

**Achievements:**
```
First Blood        - Complete your first room
Speed Demon        - Complete a room in under 10 minutes
No Hint Hero       - Complete a room without using hints
Streak Master      - 30-day active streak
Web Wizard         - Complete all web hacking rooms
Linux Legend        - Complete all Linux rooms
AD Assassin        - Complete all Active Directory rooms
Bug Hunter         - Complete 50 challenges
Night Owl           - Complete a room between 12am-5am
Mentor              - Help 10 students in community
```

**Leaderboards:**
- Global (all time)
- Weekly (resets every Monday)
- Per-room
- Per-category
- Per-learning-path

**Ranks:**
```
0-500 pts       Script Kiddie
500-2000 pts    Apprentice Hacker
2000-5000 pts   Junior Pentester
5000-10000 pts  Security Analyst
10000-25000 pts Senior Pentester
25000-50000 pts Red Team Operator
50000+ pts      Elite Hacker
```

---

## 17. SCALABILITY STRATEGY

### 17.1 Scaling Philosophy

The simulation engine is the bottleneck. Unlike a typical web app where the database is the bottleneck, here the CPU-intensive simulation processing is. Each simulation session requires:

- State reads from Redis (fast, O(1))
- Command parsing (fast, CPU-bound)
- State mutation (fast, CPU-bound)
- State write to Redis (fast, O(1))

This means simulation sessions are **CPU-bound, not IO-bound**. Scaling requires more CPU cores, not more database connections.

### 17.2 Horizontal Scaling Architecture

```
                        +------------------+
                        |   Load Balancer  |
                        |   (Cloudflare)   |
                        +--------+---------+
                                 |
                    +------------+------------+
                    |            |            |
              +-----v----+ +----v-----+ +----v-----+
              | Web Pod 1 | | Web Pod 2 | | Web Pod 3 |
              | (Next.js) | | (Next.js) | | (Next.js) |
              +-----+-----+ +----+-----+ +-----+----+
                    |            |            |
              +-----v------------v------------v-----+
              |           API Gateway Pod             |
              |   (Express + Socket.io + Rate Limit)  |
              +-----+------------+------------+-----+
                    |            |            |
         +----------v--+ +------v------+ +---v-----------+
         | Sim Engine 1 | | Sim Engine 2 | | Sim Engine N  |
         | (Pod)        | | (Pod)        | | (Pod)         |
         | 100 sessions | | 100 sessions | | 100 sessions  |
         +------+-------+ +------+-------+ +------+--------+
                |                 |                 |
         +------v-----------------v-----------------v------+
         |                    Redis Cluster                 |
         |          (Session State + Pub/Sub + Cache)       |
         +----------------------+---------------------------+
                                |
         +----------------------v---------------------------+
         |              PostgreSQL (Primary + Replicas)      |
         +-------------------------------------------------+
```

### 17.3 Scaling Numbers

| Metric | Value |
|--------|-------|
| Concurrent sessions per engine pod | ~100-200 |
| Memory per session | ~10-50 MB (depends on room complexity) |
| Redis memory per session | ~5-20 KB |
| WebSocket connections per API pod | ~5,000 |
| API requests per second per pod | ~2,000 |
| PostgreSQL connections per pod | ~20 |

**Target:** Support 100,000 concurrent users with 10,000 active simulation sessions.

**Infrastructure estimate:**
- 50-100 simulation engine pods
- 5-10 API gateway pods
- 10-20 web frontend pods
- 3-node Redis cluster
- PostgreSQL primary + 2 read replicas

### 17.4 Auto-Scaling Rules

```yaml
# Kubernetes HPA (Horizontal Pod Autoscaler)
scaling:
  simulation-engine:
    minReplicas: 10
    maxReplicas: 200
    metrics:
      - type: CPU
        target: 70%
      - type: Memory
        target: 80%
      - type: Pods
        target: 150  # sessions per pod
    scaleUp:
      stabilizationWindow: 60s
      policies:
        - type: Percent
          value: 50
          periodSeconds: 60
    scaleDown:
      stabilizationWindow: 300s
      policies:
        - type: Percent
          value: 25
          periodSeconds: 120

  api-gateway:
    minReplicas: 3
    maxReplicas: 20
    metrics:
      - type: CPU
        target: 60%
      - type: Connections
        target: 3000
```

### 17.5 Session Affinity

WebSocket connections require sticky sessions (affinity). Once a student connects to an engine pod, they stay on that pod for the duration of the session.

```
Load Balancer (L4) --> Session Affinity via IP hash
  --> API Gateway routes to same engine pod via internal routing
```

If an engine pod dies:
1. WebSocket connection drops
2. Client auto-reconnects
3. Load balancer routes to new pod
4. Session state loaded from Redis (no data loss)
5. Student resumes exactly where they left off

### 17.6 Database Scaling

```
Writes (simulation events, progress):
  --> PostgreSQL Primary (single writer)

Reads (dashboards, leaderboards, search):
  --> PostgreSQL Read Replicas (2-3 replicas)
  --> Redis cache for hot data (leaderboards, profiles)

Heavy Analytics:
  --> Background job processing
  --> Materialized views
  --> Periodic aggregation
```

### 17.7 Caching Strategy

```typescript
const cacheStrategy = {
  // Hot data - cached in Redis, refreshed frequently
  leaderboard: { ttl: 60, refresh: 'on-write' },      // 1 minute
  userProfile: { ttl: 300, refresh: 'on-write' },      // 5 minutes
  roomMetadata: { ttl: 3600, refresh: 'on-change' },    // 1 hour

  // Warm data - cached, refreshed on change
  roomConfig: { ttl: 7200, refresh: 'on-change' },      // 2 hours
  lessonContent: { ttl: 3600, refresh: 'on-change' },   // 1 hour
  achievementDefinitions: { ttl: 86400 },                // 24 hours

  // Cold data - no cache, always from DB
  sessionEvents: { cache: false },
  analytics: { cache: false },
};
```

### 17.8 CDN Strategy

```
Static Assets (Next.js build):
  --> Cloudflare CDN
  --> Cache-Control: public, max-age=31536000, immutable
  --> Hashed filenames for cache busting

API Responses:
  --> Cloudflare CDN for read-heavy endpoints
  --> Cache-Control: private, no-cache for user-specific data

WebSocket:
  --> Direct connection (no CDN caching)
  --> Cloudflare WebSocket support enabled
```

---

## 18. AI INTEGRATION

### 18.1 AI Features

| Feature | Description | Implementation |
|---------|-------------|----------------|
| AI Tutor | Answer student questions about concepts | LLM API (GPT-4/Claude) |
| Hint Generator | Context-aware hints based on current state | Custom model + LLM |
| Command Analyzer | Understand student intent from commands | Pattern matching + LLM |
| Progress Advisor | Suggest next rooms/lessons based on gaps | Recommendation engine |
| Room Generator | AI-assisted room creation for instructors | LLM + templates |
| Natural Language | "hack the server" -> proper commands | NLP parser |
| Error Explainer | Explain why a command failed | Context + LLM |
| Learning Analytics | Identify struggling students | ML on usage data |

### 18.2 AI Tutor Architecture

```
Student Question: "How do I find hidden directories on a website?"
        |
        v
+------------------+
| Intent Classifier |
| (pattern matching)|
+--------+---------+
         |
    Type: hint-request
    Context: current room state, completed tasks
         |
         v
+------------------+
| Context Builder  |
| - Room config    |
| - Student state  |
| - Task progress  |
| - Previous cmds  |
+--------+---------+
         |
         v
+------------------+
| LLM Prompt       |
| (system + context |
|  + question)     |
+--------+---------+
         |
         v
+------------------+
| Response Filter  |
| - No flag values  |
| - No full soln   |
| - Encourage      |
+--------+---------+
         |
         v
AI Response: "Try using gobuster or dirb to enumerate directories.
             Command: gobuster dir -u http://10.10.20.15 -w /usr/share/wordlists/dirb/common.txt"
```

### 18.3 Hint System (Tiered)

```
Level 1 (Free): Generic concept hint
  "This room involves web application vulnerabilities. Think about
   how user input interacts with the backend."

Level 2 (-25 pts): Specific technique hint
  "Try using a directory brute-force tool to find hidden pages.
   Common tools: gobuster, dirb, ffuf."

Level 3 (-50 pts): Specific command hint
  "Run: gobuster dir -u http://10.10.20.15 -w /usr/share/wordlists/dirb/common.txt"

Level 4 (-100 pts): Near-solution hint
  "The login page at /admin has a form. Try entering SQL special
   characters like ' or 1=1 -- in the username field."
```

### 18.4 AI Room Generation (Instructor Tool)

Instructors describe a room, AI generates the YAML:

```
Instructor: "Create an easy room about command injection on a
             PHP contact form. The form executes system commands
             for a ping utility. The flag is in /root/flag.txt."

AI generates:
- room.yaml with full machine config
- Vulnerable PHP code
- Task progression
- Hints
- Expected solutions
```

### 18.5 Natural Language Command Processing

Students can type natural language that gets translated to commands:

```
Student: "scan the target for open ports"
  --> Translates to: nmap -sV 10.10.20.15

Student: "brute force the login page"
  --> Translates to: hydra -l admin -P /usr/share/wordlists/rockyou.txt 10.10.20.15 http-post-form "/login:user=^USER^&pass=^PASS^:Invalid"

Student: "try sql injection on the username field"
  --> Translates to: curl -X POST http://10.10.20.15/login -d "username=' OR 1=1 --&password=test"
```

### 18.6 Learning Analytics AI

```typescript
interface LearningInsights {
  userId: string;

  // Skill assessment
  skillGaps: SkillGap[];       // "Weak in: privilege escalation"
  strengths: string[];         // "Strong in: web enumeration"

  // Behavioral patterns
  preferredLearningStyle: 'visual' | 'hands-on' | 'reading';
  averageSessionDuration: number;
  peakActivityHours: number[];
  helpSeekingBehavior: 'early' | 'middle' | 'rarely';

  // Predictions
  estimatedTimeToCert: number; // Days
  riskOfChurn: 'low' | 'medium' | 'high';
  nextRecommendedRoom: string;

  // Comparative
  percentileRank: number;
  comparedToPeerGroup: string;
}
```

---

## 19. SECURITY CONSIDERATIONS

### 19.1 Platform Security

| Threat | Mitigation |
|--------|------------|
| SQL Injection | Parameterized queries only, no raw SQL |
| XSS | CSP headers, React auto-escaping, input sanitization |
| CSRF | CSRF tokens, SameSite cookies |
| Session Hijacking | Short-lived JWT, secure cookies, IP binding |
| Rate Limiting | Per-user and per-IP rate limits on all endpoints |
| DDoS | Cloudflare protection, auto-scaling |
| Brute Force | Account lockout, progressive delays |
| Man-in-the-Middle | HTTPS everywhere, HSTS headers |
| Supply Chain | Dependency scanning, lock files, vendored deps |

### 19.2 Simulation Security

```
IMPORTANT: Students CANNOT escape the simulation.

The simulation engine has NO access to:
- Real network interfaces
- Real file system
- Real operating system
- Internet
- Other students' sessions

ALL network traffic is simulated. The student never connects to
a real IP address. All "10.10.x.x" addresses are resolved
internally by the VirtualNetwork class.
```

### 19.3 Input Validation

```typescript
// All commands are parsed, not executed
const safeParse = (input: string): ParsedCommand => {
  // 1. Sanitize input (remove null bytes, control chars)
  const sanitized = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');

  // 2. Parse into structured command
  const parsed = parse(sanitized);

  // 3. Validate command is in allowed list for this room
  if (!room.allowedTools.includes(parsed.command)) {
    throw new CommandNotAllowed(parsed.command);
  }

  // 4. Validate arguments against command schema
  validateArgs(parsed);

  return parsed;
};
```

### 19.4 Data Security

- **Passwords:** bcrypt hashed, never stored in plaintext
- **Flags:** Stored as salted hashes, compared with constant-time comparison
- **Session data:** Encrypted at rest in Redis (Redis encryption)
- **Database:** Encrypted at rest, TLS for connections
- **Logs:** No sensitive data in logs (passwords, flags, tokens)
- **API keys:** Stored in environment variables, never in code

### 19.5 Anti-Cheating

```
1. Flag values are hashed in the database
2. Flags are only revealed after legitimate exploitation
3. Session recording captures all commands
4. Suspicious patterns flagged for review:
   - Completing a room in < 60 seconds
   - Submitting flag without running exploit commands
   - Identical session patterns (shared solutions)
   - Tab switching during assessments
5. IP consistency: same IP for entire session
6. Browser fingerprinting for session binding
```

### 19.6 Compliance

- **GDPR:** User data export, right to deletion, consent management
- **COPPA:** Age verification, parental consent for under-13
- **SOC 2:** Audit logging, access controls, encryption
- **Data Retention:** Configurable retention policies per data type

---

## 20. FUTURE ROADMAP

### 20.1 Phase 1: Foundation (Months 1-3)

```
[x] Architecture design (this document)
[ ] Core simulation engine
[ ] Virtual filesystem
[ ] Virtual network (basic)
[ ] 5 built-in tools (nmap, curl, ls, cat, whoami)
[ ] 3 built-in vulnerabilities (SQLi, XSS, broken auth)
[ ] 5 starter rooms
[ ] User authentication
[ ] Basic terminal UI
[ ] Room workspace UI
[ ] Admin panel (basic)
```

### 20.2 Phase 2: Content (Months 4-6)

```
[ ] 20 rooms across all difficulty levels
[ ] 4 learning paths (beginner, web, ethical hacker, blue team)
[ ] Lesson engine with Markdown rendering
[ ] Interactive exercises in lessons
[ ] Quiz/assessment engine
[ ] 10+ tool plugins
[ ] 10+ vulnerability plugins
[ ] Achievements system
[ ] Leaderboards
[ ] Progress tracking
```

### 20.3 Phase 3: Intelligence (Months 7-9)

```
[ ] AI tutor integration
[ ] Hint system (tiered)
[ ] Natural language command processing
[ ] Learning analytics dashboard
[ ] Skill gap analysis
[ ] Recommendation engine
[ ] Session replay for instructors
[ ] Course builder for instructors
[ ] Community features (discussions, solutions)
```

### 20.4 Phase 4: Scale (Months 10-12)

```
[ ] Kubernetes deployment
[ ] Auto-scaling simulation engines
[ ] Redis cluster setup
[ ] PostgreSQL read replicas
[ ] CDN integration
[ ] Plugin marketplace
[ ] Mobile app (React Native)
[ ] Certification system
[ ] Enterprise/team plans
[ ] SSO integration (SAML, OIDC)
```

### 20.5 Phase 5: Advanced (Year 2)

```
[ ] Active Directory simulation
[ ] Cloud environment simulation (AWS/Azure/GCP)
[ ] Docker/Kubernetes security labs
[ ] Red team vs Blue team competitive mode
[ ] Live CTF events
[ ] AI-powered room generation
[ ] VR/AR cybersecurity labs
[ ] API security labs
[ ] Mobile security labs
[ ] IoT security labs
```

### 20.6 Long-term Vision

```
Year 1: 100 rooms, 10,000 users
Year 2: 500 rooms, 100,000 users
Year 3: 1000+ rooms, 500,000+ users

Revenue streams:
- Freemium model (free rooms + premium rooms)
- Team/enterprise plans (instructor dashboards, analytics)
- Certification fees
- Plugin marketplace (community-created content)
- Corporate training partnerships
```

---

## 21. WEAKNESS ANALYSIS

### 21.1 Identified Weaknesses

| # | Weakness | Severity | Mitigation |
|---|----------|----------|------------|
| 1 | **Simulation fidelity** - Students may develop habits that don't transfer to real tools | High | Clearly label as simulation, provide "real tool" notes, eventually offer optional real VM mode |
| 2 | **Limited tool coverage** - Cannot simulate every tool behavior perfectly | Medium | Start with core tools, community plugins expand coverage over time |
| 3 | **State complexity** - Complex multi-step exploits are hard to simulate | High | Use plugin architecture to add complex state transitions per vulnerability |
| 4 | **Performance at scale** - CPU-intensive simulation may bottleneck | High | Horizontal scaling, stateless engine design, Redis for fast state |
| 5 | **Content creation bottleneck** - Creating realistic rooms is labor-intensive | Medium | AI-assisted room generation, community contributions, import from existing formats |
| 6 | **No real networking experience** - Students miss real tcpdump, wireshark on real traffic | Medium | Simulated packet captures, PCAP file analysis rooms |
| 7 | **Social/community** - Hard to replicate the community aspect of HTB/THM | Medium | Discord integration, built-in discussion forums, CTF events |
| 8 | **Advanced scenarios** - AD pivoting, multi-host attacks are very complex | High | Phase 5+ roadmap, start with single-host scenarios |

### 21.2 Better Alternatives Considered

**Alternative 1: Real Docker Containers per Session**
- Pro: 100% realistic
- Con: 10x more expensive, slower to start, harder to scale, security risks
- Verdict: Not viable at scale. Keep as optional premium feature only.

**Alternative 2: Browser-Based VM (noVNC + Docker)**
- Pro: Full Linux experience
- Con: Extremely resource-heavy, 500MB+ per session, latency issues
- Verdict: Too expensive for free tier. Consider for enterprise plan.

**Alternative 3: Static HTML Simulations (like existing CTF platforms)**
- Pro: Cheap, fast
- Con: Not interactive, no terminal experience, boring
- Verdict: Too limited. Our simulation engine is the differentiator.

**Alternative 4: Electron Desktop App**
- Pro: Full terminal access, real tools
- Con: No web access, platform-specific, update headaches
- Verdict: Web-first is correct for accessibility.

### 21.3 Recommendations

1. **Start small:** 5 rooms, 3 tools, 1 learning path. Validate the concept before scaling.
2. **Community first:** Let users create rooms. This solves the content bottleneck.
3. **Mobile responsive:** Many students will use phones/tablets. Design terminal UI for mobile.
4. **Offline mode:** Cache room content and simulation state for offline learning.
5. **Open source the engine:** Let the community build plugins. This is the power of the plugin architecture.
6. **Don't over-simulate:** A room about SQL injection doesn't need a fully simulated Linux kernel. Only simulate what the lesson requires.

---

*End of Architecture Document*
*Version 1.0.0 - July 2026*
*Cyber Arena - Next-Generation Cybersecurity Learning Platform*
