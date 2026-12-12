# Phase 2 — Development Plan
## Make The Platform Feel Real

---

## Overview

Phase 2 transforms the simulation engine from a working prototype into a modular, extensible platform. The core constraint: **every new feature must be a plugin/package, not a core modification.**

### Current State (Phase 1 Complete)
- SimulationEngine + 6 virtual subsystems (FS, Network, Services, Users, Database, WebApp)
- 18 built-in shell commands
- 2 tool plugins (Nmap, Curl) with working test coverage
- 1 vulnerability plugin (SQLi) with end-to-end room walkthrough
- Room Engine + Room SDK (YAML/MD format)
- 71/71 tests passing

### Phase 2 Deliverables
A student can: start a room → use terminal tools → scan a target → browse a vulnerable website → discover vulnerabilities → exploit them → capture flags → complete objectives.

---

## Architecture Decisions

### 1. Tool SDK — `packages/tool-sdk/`

**Decision: Separate package, NOT inside simulation-engine.**

Rationale: The simulation engine should remain lean. Tool implementations are "content" — they use the engine's APIs but don't define them. A separate package allows:
- Adding tools without touching the engine
- Third-party tool contributions
- Independent versioning

```
packages/tool-sdk/
  package.json
  tsconfig.json
  src/
    index.ts                    # Barrel export
    types.ts                    # Tool SDK-specific types (extends simulation-engine types)
    registry.ts                 # ToolRegistry: loads tools from config/filesystem
    tools/
      nmap/
        index.ts                # NmapTool class
        parser.ts               # Command-line parser
        formatter.ts            # Output formatter
        nmap.test.ts
      curl/
        index.ts
        parser.ts
        formatter.ts
        curl.test.ts
      ping/
        index.ts
        ping.test.ts
      netcat/
        index.ts
        netcat.test.ts
      ssh/
        index.ts
        ssh.test.ts
      gobuster/
        index.ts
        gobuster.test.ts
  tests/
    tool-sdk-integration.test.ts
```

**Tool Implementation Pattern:**
Each tool folder contains:
- `index.ts` — The `ToolPlugin` implementation (implements interface from simulation-engine)
- `parser.ts` — Command-line argument parsing (flags, positional args, validation)
- `formatter.ts` — Output formatting (nmap-style, curl-style, etc.)
- `*.test.ts` — Unit tests

**ToolRegistry:**
```typescript
class ToolRegistry {
  registerTool(tool: ToolPlugin): void;
  registerFromConfig(config: ToolConfig[]): void;  // Bulk load from JSON
  getTool(name: string): ToolPlugin | undefined;
  getAllTools(): ToolPlugin[];
  // Adapter: wraps a tool config into a ToolPlugin
  static fromConfig(config: ToolConfig, adapter: ToolAdapter): ToolPlugin;
}
```

**Dependency:** `@cyber-arena/simulation-engine` (peer dependency)

### 2. Browser Simulator — `packages/browser-simulator/`

**Decision: Server-side HTTP client, NOT a real browser.**

The "browser" is a structured HTTP client that:
- Maintains state (cookies, history, current URL)
- Renders HTML responses as text (for terminal display)
- Exposes headers/status for inspection
- Supports form submission
- Tracks navigation history

```
packages/browser-simulator/
  package.json
  tsconfig.json
  src/
    index.ts
    Browser.ts                   # Main Browser class
    types.ts                     # BrowserState, BrowserConfig, NavigationEntry
    httpClient.ts                # HTTP client that routes to VirtualWebApp
    cookieJar.ts                 # Cookie management
    history.ts                   # Navigation history (back/forward)
    renderer.ts                  # HTML → text renderer (for terminal display)
    formHandler.ts               # Form submission logic
    tests/
      Browser.test.ts
      cookieJar.test.ts
      httpClient.test.ts
      renderer.test.ts
```

**Browser API:**
```typescript
class Browser {
  // Navigation
  async goto(url: string): Promise<BrowserResponse>;
  back(): BrowserResponse | null;
  forward(): BrowserResponse | null;
  refresh(): BrowserResponse;
  
  // State
  getUrl(): string;
  getTitle(): string;
  getCookies(): Record<string, string>;
  getHistory(): NavigationEntry[];
  
  // Form interaction
  async submitForm(formIndex: number, data: Record<string, string>): Promise<BrowserResponse>;
  
  // Inspection
  getResponseHeaders(): Record<string, string>;
  getStatusCode(): number;
  getBody(): string;           // Raw HTML
  getRenderedBody(): string;   // Text-rendered for terminal
  
  // Integration
  setSession(session: SimulationSession): void;
}

interface BrowserResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  renderedBody: string;        // Text-rendered
  url: string;
  title: string;
  duration: number;
}
```

**How it connects:**
```
Browser.goto(url)
  → httpClient.buildRequest(url, method, body, cookies)
  → session.getMachine().getWebApp().handleRequest(request)
  → Browser stores response, updates cookies, adds to history
  → Returns BrowserResponse with rendered body
```

**Dependency:** `@cyber-arena/simulation-engine` (peer dependency)

### 3. Vulnerability SDK — `packages/vulnerability-sdk/`

**Decision: Each vulnerability is a self-contained module with rules, not just a plugin.**

The existing `SqliVulnerability` is a plugin that does detection + exploitation. The new SDK adds a declarative layer: vulnerability definitions describe WHAT is vulnerable and HOW to detect it, separate from the exploitation code.

```
packages/vulnerability-sdk/
  package.json
  tsconfig.json
  src/
    index.ts
    types.ts                     # VulnerabilityRule, DetectionResult, ExploitOutcome
    VulnerabilityRegistry.ts     # Loads and manages vulnerability definitions
    detectors/
      BaseDetector.ts            # Abstract base class
      SqlInjectionDetector.ts
      XssDetector.ts
      CsrfDetector.ts
      SsrfDetector.ts
      CommandInjectionDetector.ts
      FileUploadDetector.ts
    vulnerabilities/
      sql-injection/
        metadata.ts              # Name, description, severity, category
        rules.ts                 # Detection rules (patterns, conditions)
        exploitation.ts          # Exploitation logic
        remediation.ts           # Fix instructions
        test.ts
      xss/
        metadata.ts
        rules.ts
        exploitation.ts
        test.ts
      csrf/
        metadata.ts
        rules.ts
        exploitation.ts
        test.ts
      ssrf/
        metadata.ts
        rules.ts
        exploitation.ts
        test.ts
      command-injection/
        metadata.ts
        rules.ts
        exploitation.ts
        test.ts
      file-upload/
        metadata.ts
        rules.ts
        exploitation.ts
        test.ts
  tests/
    vulnerability-integration.test.ts
```

**Vulnerability Definition (declarative):**
```typescript
interface VulnerabilityRule {
  id: string;
  name: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  category: string;
  
  // Detection
  affectedComponent: 'webapp' | 'network' | 'filesystem' | 'database';
  detectionPatterns: DetectionPattern[];
  
  // Exploitation
  exploitationSteps: ExploitStep[];
  successConditions: Condition[];
  failureConditions: Condition[];
  
  // Learning
  description: string;
  hints: string[];
  remediation: string;
  references: string[];
}

interface DetectionPattern {
  type: 'input-reflection' | 'error-leakage' | 'timing' | 'behavioral';
  target: string;              // e.g. "POST /login", "search param"
  pattern?: RegExp;            // Regex to match in response
  description: string;
}

interface ExploitStep {
  action: string;              // Human-readable step
  request?: HttpRequest;       // Template request to send
  expectedBehavior?: string;   // What should happen
}

interface Condition {
  type: 'response-contains' | 'status-code' | 'flag-captured' | 'database-changed';
  value: any;
}
```

**Detector Pattern:**
```typescript
abstract class BaseDetector {
  abstract detect(context: DetectionContext): DetectionResult[];
}

interface DetectionContext {
  session: SimulationSession;
  machine: Machine;
  webApp: VirtualWebApp | null;
  httpRequest?: HttpRequest;
  httpResponse?: HttpResponse;
}

interface DetectionResult {
  vulnerabilityId: string;
  detected: boolean;
  confidence: number;          // 0-1
  evidence: string[];
  location: string;
}
```

**Dependency:** `@cyber-arena/simulation-engine` (peer dependency)

### 4. Enhanced Terminal

**Decision: Enhance existing Terminal component in web-app, NOT a new package.**

The terminal is a UI concern. Enhancements:
- Command history (up/down arrows)
- Tab completion (command names, file paths)
- Color output (ANSI codes from CommandResult)
- Pipe/redirect support (future)
- Copy/paste support

Changes: `packages/web-app/src/components/Terminal.tsx`

### 5. Authentication + Persistence

**Decision: Add to simulation-engine as optional modules, NOT a separate package.**

```
packages/simulation-engine/src/
  auth/
    AuthManager.ts              # User registration, login, JWT tokens
    types.ts                    # User, Session, AuthToken
    auth.test.ts
  persistence/
    PersistenceAdapter.ts       # Interface for storage backends
    MemoryAdapter.ts            # In-memory (default, for testing)
    PostgresAdapter.ts          # PostgreSQL (future)
    persistence.test.ts
```

This keeps auth as an optional layer — rooms work without it.

### 6. Gamification

**Decision: Add to simulation-engine as optional module.**

```
packages/simulation-engine/src/
  gamification/
    XpSystem.ts                 # XP calculation, level thresholds
    AchievementSystem.ts        # Achievement definitions and tracking
    LearningPath.ts             # Ordered room sequences with progress
    Leaderboard.ts              # Score tracking
    gamification.test.ts
```

---

## File Creation Summary

### New Packages (3)
| Package | Files | Description |
|---------|-------|-------------|
| `packages/tool-sdk/` | ~20 files | Tool plugin implementations |
| `packages/browser-simulator/` | ~10 files | Browser simulation layer |
| `packages/vulnerability-sdk/` | ~25 files | Vulnerability detection + exploitation |

### Modified Packages (2)
| Package | Changes |
|---------|---------|
| `packages/simulation-engine/` | Add auth/, persistence/, gamification/ modules; export new types |
| `packages/web-app/` | Enhanced Terminal component; Browser simulator integration |

### New Test Files (~15)
- Tool SDK: 6 tool unit tests + 1 integration test
- Browser Simulator: 4 unit tests
- Vulnerability SDK: 6 vulnerability tests + 1 integration test
- Auth/Persistence: 2 tests
- Gamification: 1 test

---

## Implementation Order

### Step 1: Tool SDK Foundation
**Create `packages/tool-sdk/`**

1. Set up package.json, tsconfig.json
2. Create `src/types.ts` with ToolConfig, ToolAdapter interfaces
3. Create `src/registry.ts` — ToolRegistry class
4. Create `src/index.ts` barrel export
5. Write `tool-sdk-integration.test.ts` — test registration and loading

**Files created:** 5

### Step 2: Migrate Existing Tools
**Move NmapTool and CurlTool into tool-sdk**

1. Create `tools/nmap/` — copy NmapTool, extract parser + formatter
2. Create `tools/curl/` — copy CurlTool, extract parser + formatter
3. Write unit tests for each
4. Update simulation-engine's built-in tools to re-export from tool-sdk (or keep as-is and have tool-sdk be the canonical location)

**Decision:** Keep simulation-engine's existing tools as-is (they work). Tool-sdk provides NEW tools and a registry for loading tools from config. The existing NmapTool/CurlTool in simulation-engine become the "built-in" defaults. Tool-sdk adds additional tools.

**Files created:** ~8

### Step 3: New Tools (Ping, Netcat, SSH, Gobuster)
**Implement in tool-sdk**

1. `tools/ping/` — Uses `machine.network.ping()`, checks firewall
2. `tools/netcat/` — Uses `machine.services.connect()`, banner grabbing
3. `tools/ssh/` — Uses `machine.users.authenticate()`, user switching
4. `tools/gobuster/` — Uses `machine.getWebApp().getPaths()`, directory brute-force simulation

Each tool: index.ts + test.ts

**Files created:** 8

### Step 4: Browser Simulator
**Create `packages/browser-simulator/`**

1. Set up package
2. `CookieJar` — cookie management
3. `HttpClient` — routes requests to VirtualWebApp
4. `History` — navigation stack
5. `Renderer` — HTML to text
6. `Browser` — main orchestrator
7. Tests for each module

**Files created:** ~10

### Step 5: Vulnerability SDK Foundation
**Create `packages/vulnerability-sdk/`**

1. Set up package
2. `types.ts` — VulnerabilityRule, DetectionPattern, ExploitStep, Condition
3. `VulnerabilityRegistry.ts` — loads vulnerability definitions
4. `BaseDetector.ts` — abstract detector
5. Integration test skeleton

**Files created:** 5

### Step 6: Implement 5 Vulnerabilities
**Create each vulnerability module**

1. `xss/` — Reflected + stored XSS detection/exploitation
2. `csrf/` — Missing token validation
3. `ssrf/` — Internal resource access
4. `command-injection/` — Unsafe input execution
5. `file-upload/` — Dangerous file upload handling

Each: metadata.ts + rules.ts + exploitation.ts + test.ts

**Files created:** ~20

### Step 7: Auth + Persistence (Optional Layer)
**Add to simulation-engine**

1. `auth/AuthManager.ts` — Registration, login, session tokens
2. `persistence/PersistenceAdapter.ts` — Interface
3. `persistence/MemoryAdapter.ts` — Default implementation
4. Tests

**Files created:** 5

### Step 8: Gamification
**Add to simulation-engine**

1. `gamification/XpSystem.ts` — XP + levels
2. `gamification/AchievementSystem.ts` — Achievements
3. `gamification/LearningPath.ts` — Room sequences
4. Tests

**Files created:** 5

### Step 9: Enhanced Terminal
**Modify web-app Terminal component**

1. Add command history (up/down arrows)
2. Add tab completion
3. Add ANSI color rendering
4. Test manually (UI component)

**Files modified:** 1

### Step 10: Integration Test + Validation
**End-to-end room walkthrough with new tools**

1. Update Phase2-Integration.test.ts to include ping, netcat, ssh, gobuster
2. Test browser simulator with vulnerable website
3. Test vulnerability SDK with XSS room (create test room)
4. Verify all 71+ tests still pass

**Files created/modified:** 3

---

## Dependencies Between Steps

```
Step 1 (Tool SDK Foundation)
  → Step 2 (Migrate Existing Tools)
    → Step 3 (New Tools)
  → Step 4 (Browser Simulator) [can run parallel with Step 3]
    → Step 9 (Enhanced Terminal)
  → Step 5 (Vulnerability SDK Foundation)
    → Step 6 (Implement Vulnerabilities)
  → Step 7 (Auth + Persistence) [independent]
  → Step 8 (Gamification) [independent]
Step 10 (Integration Test) [after all others]
```

**Critical path:** Step 1 → Step 3 → Step 6 → Step 10

---

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Tool SDK API doesn't match existing tool pattern | Medium | Design SDK types to wrap existing ToolPlugin interface, not replace it |
| Browser simulator too complex | High | Start minimal (GET/POST only), expand incrementally |
| Vulnerability detection produces false positives | Medium | Use confidence scores, let students verify |
| Auth persistence adds complexity to rooms | Low | Make auth optional — rooms work without it |
| Testing becomes slow with many packages | Low | Use `--test` per package, CI parallelism |
| Breaking existing 71 tests | High | Run full test suite after every step |

---

## Testing Strategy

### Unit Tests
- Each tool: parser correctness, formatter output, edge cases
- Browser: cookie handling, history navigation, form parsing
- Vulnerability: detection accuracy, exploit success/failure conditions
- Auth: registration, login, token validation
- Gamification: XP calculation, level thresholds

### Integration Tests
- Tool SDK: register tools via config, execute through engine
- Browser: navigate to vulnerable website, submit forms, detect vulnerabilities
- Vulnerability SDK: detect + exploit in a test room
- Full walkthrough: nmap → curl → gobuster → browser → SQLi → XSS → flag capture

### Regression Tests
- All 71 existing tests must pass after every step
- Phase2-Integration.test.ts (SQLi room) must continue working
- New integration test covers the complete student journey

### Test Commands
```bash
# Per-package
cd packages/simulation-engine && node --import tsx --test tests/**/*.test.ts
cd packages/tool-sdk && node --import tsx --test tests/**/*.test.ts
cd packages/browser-simulator && node --import tsx --test tests/**/*.test.ts
cd packages/vulnerability-sdk && node --import tsx --test tests/**/*.test.ts

# All packages
bun run test:all
```

---

## Total Estimated Files

| Category | New Files | Modified Files |
|----------|-----------|----------------|
| Tool SDK | ~20 | 0 |
| Browser Simulator | ~10 | 0 |
| Vulnerability SDK | ~25 | 0 |
| Simulation Engine additions | ~10 | 3 |
| Web App enhancements | 0 | 2 |
| Tests | ~15 | 2 |
| Config/docs | 5 | 2 |
| **Total** | **~85** | **~9** |

---

## Success Criteria

At the end of Phase 2:

1. ✅ All existing 71+ tests pass
2. ✅ 6 new tools work: nmap, curl, ping, netcat, ssh, gobuster
3. ✅ Browser simulator navigates vulnerable websites
4. ✅ 5 vulnerability types detectable: SQLi, XSS, CSRF, SSRF, CmdInj, FileUpload
5. ✅ Student journey complete: scan → browse → discover → exploit → capture → complete
6. ✅ Every tool/vulnerability is a plugin — no core engine modifications needed
7. ✅ New rooms can be created by adding YAML files + vulnerability definitions
