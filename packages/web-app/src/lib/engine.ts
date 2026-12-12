// Server-side engine manager
// In production this would use Redis/DB for sessions.
// For now, in-memory store for the dev server.

import {
  SimulationEngine,
  NmapTool,
  CurlTool,
  RoomEngine,
  RoomLoader,
  createDemoMachine,
  DEMO_ENV_IDS,
  buildMachineSnapshot,
  type RoomDefinition,
} from "@cyber-arena/simulation-engine";
import { createPingTool, createNetcatTool, createGobusterTool, createSshTool } from "@cyber-arena/tool-sdk";
import { join } from "path";
import { readFileSync } from "fs";

let engine: SimulationEngine | null = null;
let roomEngine: RoomEngine | null = null;
let roomLoader: RoomLoader | null = null;
let initialized = false;

const roomCache = new Map<string, RoomDefinition>();

function getEngine() {
  if (!initialized) {
    engine = new SimulationEngine();
    roomEngine = new RoomEngine(engine);
    roomLoader = new RoomLoader(join(process.cwd(), "../../rooms/web"));

    // Register tool plugins so their commands are available in every room.
    const tools = [
      new NmapTool(),
      new CurlTool(),
      createPingTool(),
      createNetcatTool(),
      createGobusterTool(),
      createSshTool(),
    ];
    for (const tool of tools) {
      (engine as any).pluginRegistry.register(tool, engine as any);
      (engine as any).commandProcessor.registerTool(tool);
    }

    // Register free-play (demo) machines for every desktop environment.
    for (const envId of DEMO_ENV_IDS) {
      engine.registerMachine(createDemoMachine(envId));
    }

    initialized = true;
  }
  return { engine: engine!, roomEngine: roomEngine!, roomLoader: roomLoader! };
}

function loadRoomDefinition(slug: string): RoomDefinition | null {
  if (roomCache.has(slug)) return roomCache.get(slug)!;

  try {
    const { roomLoader } = getEngine();

    // Try SDK format first (metadata.yaml)
    if (roomLoader.isSdkRoom(slug)) {
      const bundle = roomLoader.loadRoom(slug);
      const def = roomLoader.toRoomDefinition(bundle);
      roomCache.set(slug, def);
      return def;
    }

    // Fallback: legacy room.json format
    const json = readFileSync(join(process.cwd(), "../../rooms/web", slug, "room.json"), "utf-8");
    const def: RoomDefinition = JSON.parse(json);
    roomCache.set(slug, def);
    return def;
  } catch {
    return null;
  }
}

/** Start a free-play (demo) session for the given desktop environment id. */
export function startDemo(envId: string, userId: string = "web-user") {
  const { engine } = getEngine();
  const id = DEMO_ENV_IDS.includes(envId) ? envId : "ubuntu";
  const machineId = createDemoMachine(id).id;
  try {
    const session = engine.createFreePlaySession(machineId, userId as any);
    return {
      sessionId: session.getId(),
      demo: true,
      room: {
        name: "Free Play",
        description: "A safe, isolated simulated machine. Explore freely — nothing here can touch your real computer.",
        difficulty: "none",
        category: "demo",
        points: 0,
        machine: {
          hostname: session.getMachine().hostname,
          os: session.getMachine().os,
          envId: id,
        },
        tasks: [],
      },
    };
  } catch (err: any) {
    return { error: err.message };
  }
}

export function startRoom(slug: string, userId: string = "web-user", envId?: string) {
  if (slug === "demo") return startDemo(envId ?? "ubuntu", userId);

  const { roomEngine } = getEngine();
  const def = loadRoomDefinition(slug);
  if (!def) return { error: "Room not found" };

  try {
    roomEngine.loadRoom(def);
    const instance = roomEngine.startRoom(def.id, userId);
    return {
      sessionId: instance.session.getId(),
      room: {
        name: def.name,
        description: def.description,
        difficulty: def.difficulty,
        category: def.category,
        points: def.points,
        machine: { hostname: def.machine.hostname, os: def.machine.os },
        tasks: def.tasks,
      },
    };
  } catch (err: any) {
    return { error: err.message };
  }
}

/**
 * Structured command/result model (Phase 11).
 * The engine remains the single source of truth — the UI only renders the
 * result plus a deterministic machine snapshot (filesystem, processes,
 * services, network) so the OS apps stay in sync with the simulation.
 */
export async function execCommand(slug: string, sessionId: string, command: string) {
  const { engine, roomEngine } = getEngine();
  const session = engine.getSession(sessionId as any);
  if (!session) return { error: "Session expired. Reload the page." };

  return new Promise<any>((resolve) => {
    session
      .executeCommand(command)
      .then((result: any) => {
        const isFsCmd = /^(ls|cd|pwd|cat|touch|mkdir|rm|mv|cp|chmod|chown|echo|find|dir|type|tree|more|less)\b/.test(command.trim());
        const snapshot = buildMachineSnapshot(session.getMachine(), {
          fsDepth: isFsCmd ? 3 : 0,
          fsContents: isFsCmd,
        });

        const response: any = {
          success: result.success,
          output: result.output,
          exitCode: result.exitCode,
          stateChanges: result.stateChanges ?? [],
          snapshot,
          demo: slug === "demo",
        };

        // Only rooms have task completion; demo sessions have none.
        let newlyCompleted: any[] = [];
        let score = 0;
        if (slug !== "demo") {
          try {
            newlyCompleted = roomEngine.checkTaskCompletion(sessionId, command) ?? [];
            const activeRoom = roomEngine.getActiveRoom(sessionId);
            score = activeRoom?.totalScore || 0;
          } catch {
            newlyCompleted = [];
          }
        }
        if (newlyCompleted.length > 0) {
          response.newTasks = newlyCompleted;
          response.score = score;
        }

        resolve(response);
      })
      .catch((err: any) => {
        resolve({ error: err.message });
      });
  });
}

export function getHint(slug: string, sessionId: string, taskId: string, hintIndex: number) {
  const { roomEngine } = getEngine();
  const hint = roomEngine.getHint(sessionId, taskId, hintIndex);
  return hint;
}

export function getRoomInfo(slug: string) {
  if (slug === "demo") {
    return {
      slug,
      name: "Free Play",
      description: "Explore a fully simulated machine with no objectives.",
      difficulty: "none",
      category: "demo",
      points: 0,
      estimatedMinutes: 0,
      tags: ["demo", "free-play"],
      author: "F Society",
      hasLesson: false,
      warnings: 0,
    };
  }
  try {
    const { roomLoader } = getEngine();

    if (roomLoader.isSdkRoom(slug)) {
      const bundle = roomLoader.loadRoom(slug);
      const validation = roomLoader.validate(bundle);
      return {
        slug,
        name: bundle.metadata.name,
        description: bundle.metadata.description,
        difficulty: bundle.metadata.difficulty,
        category: bundle.metadata.category,
        points: bundle.metadata.points,
        estimatedMinutes: bundle.metadata.estimatedMinutes,
        tags: bundle.metadata.tags,
        author: bundle.metadata.author,
        hasLesson: !!bundle.lesson,
        warnings: validation.warnings.length,
      };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Return the target machine's filesystem tree for the file explorer.
 * When a live session id is given, the tree reflects the current simulated
 * state (including commands the student already ran).
 */
export function getRoomFilesystem(slug: string, sessionId?: string) {
  const { engine } = getEngine();

  // Live session filesystem (rooms + demo)
  if (sessionId) {
    const session = engine.getSession(sessionId as any);
    if (session) {
      const machine = session.getMachine();
      return {
        slug,
        demo: slug === "demo",
        machine: {
          hostname: machine.hostname,
          os: machine.os,
          installedApps: machine.getInstalledApps(),
        },
        filesystem: machine.fs.getRoot(),
      };
    }
  }

  if (slug === "demo") {
    const def = createDemoMachine("ubuntu");
    return {
      slug,
      demo: true,
      machine: { hostname: def.hostname, os: def.os, installedApps: def.installedApps },
      filesystem: def.filesystem,
    };
  }

  const def = loadRoomDefinition(slug);
  if (!def) return { error: "Room not found" };
  return {
    slug,
    machine: { hostname: def.machine.hostname, installedApps: def.machine.installedApps ?? [] },
    filesystem: def.machine.filesystem ?? null,
  };
}
