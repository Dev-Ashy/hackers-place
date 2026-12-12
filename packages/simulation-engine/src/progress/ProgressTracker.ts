// ============================================================================
// PROGRESS TRACKER - Tracks student progress through rooms and learning
// ============================================================================
// Lightweight tracker that monitors commands, objectives, flags, and
// room completion. Designed to be used alongside the RoomEngine.
// ============================================================================

import type { CommandResult } from '../types/command.js';
import type { RoomInstance, RoomTask } from '../room-engine/RoomEngine.js';

// ---------------------------------------------------------------------------
// Progress Entry
// ---------------------------------------------------------------------------

export interface ProgressEntry {
  timestamp: number;
  type: 'command' | 'flag' | 'objective' | 'task' | 'room';
  action: string;
  points: number;
  metadata?: Record<string, any>;
}

// ---------------------------------------------------------------------------
// Progress Tracker
// ---------------------------------------------------------------------------

export class ProgressTracker {
  private entries: Map<string, ProgressEntry[]> = new Map(); // sessionId -> entries
  private commandCounts: Map<string, number> = new Map();

  // ---------------------------------------------------------------------------
  // Recording
  // ---------------------------------------------------------------------------

  /**
   * Record a command execution.
   */
  recordCommand(sessionId: string, command: string, result: CommandResult): void {
    const entry: ProgressEntry = {
      timestamp: Date.now(),
      type: 'command',
      action: command,
      points: 0,
      metadata: {
        success: result.success,
        exitCode: result.exitCode,
        duration: result.duration,
      },
    };

    this.addEntry(sessionId, entry);

    // Update command count
    const count = this.commandCounts.get(sessionId) ?? 0;
    this.commandCounts.set(sessionId, count + 1);
  }

  /**
   * Record a flag capture.
   */
  recordFlag(sessionId: string, flagName: string, flagValue: string, points: number): void {
    const entry: ProgressEntry = {
      timestamp: Date.now(),
      type: 'flag',
      action: `Captured ${flagName}`,
      points,
      metadata: { flagName, flagValue },
    };

    this.addEntry(sessionId, entry);
  }

  /**
   * Record an objective completion.
   */
  recordObjective(sessionId: string, description: string, points: number): void {
    const entry: ProgressEntry = {
      timestamp: Date.now(),
      type: 'objective',
      action: description,
      points,
    };

    this.addEntry(sessionId, entry);
  }

  /**
   * Record a task completion.
   */
  recordTask(sessionId: string, task: RoomTask): void {
    const entry: ProgressEntry = {
      timestamp: Date.now(),
      type: 'task',
      action: `Completed: ${task.title}`,
      points: task.points,
      metadata: { taskId: task.id },
    };

    this.addEntry(sessionId, entry);
  }

  /**
   * Record room completion.
   */
  recordRoomCompletion(sessionId: string, roomName: string, totalScore: number): void {
    const entry: ProgressEntry = {
      timestamp: Date.now(),
      type: 'room',
      action: `Completed room: ${roomName}`,
      points: totalScore,
    };

    this.addEntry(sessionId, entry);
  }

  // ---------------------------------------------------------------------------
  // Querying
  // ---------------------------------------------------------------------------

  /**
   * Get all progress entries for a session.
   */
  getEntries(sessionId: string): ProgressEntry[] {
    return this.entries.get(sessionId) ?? [];
  }

  /**
   * Get command count for a session.
   */
  getCommandCount(sessionId: string): number {
    return this.commandCounts.get(sessionId) ?? 0;
  }

  /**
   * Get total points earned in a session.
   */
  getTotalPoints(sessionId: string): number {
    return this.getEntries(sessionId).reduce((sum, e) => sum + e.points, 0);
  }

  /**
   * Get a summary of a session's progress.
   */
  getSummary(sessionId: string): ProgressSummary {
    const entries = this.getEntries(sessionId);
    return {
      sessionId,
      totalCommands: this.getCommandCount(sessionId),
      totalFlags: entries.filter(e => e.type === 'flag').length,
      totalObjectives: entries.filter(e => e.type === 'objective').length,
      totalTasks: entries.filter(e => e.type === 'task').length,
      roomCompleted: entries.some(e => e.type === 'room'),
      totalPoints: this.getTotalPoints(sessionId),
      duration: entries.length > 0
        ? entries[entries.length - 1].timestamp - entries[0].timestamp
        : 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  /**
   * Clear progress for a session.
   */
  clearSession(sessionId: string): void {
    this.entries.delete(sessionId);
    this.commandCounts.delete(sessionId);
  }

  /**
   * Clear all progress.
   */
  clearAll(): void {
    this.entries.clear();
    this.commandCounts.clear();
  }

  // ---------------------------------------------------------------------------
  // Private
  // ---------------------------------------------------------------------------

  private addEntry(sessionId: string, entry: ProgressEntry): void {
    if (!this.entries.has(sessionId)) {
      this.entries.set(sessionId, []);
    }
    this.entries.get(sessionId)!.push(entry);
  }
}

// ---------------------------------------------------------------------------
// Summary Type
// ---------------------------------------------------------------------------

export interface ProgressSummary {
  sessionId: string;
  totalCommands: number;
  totalFlags: number;
  totalObjectives: number;
  totalTasks: number;
  roomCompleted: boolean;
  totalPoints: number;
  duration: number;
}
