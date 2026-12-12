export interface LevelThreshold {
  level: number;
  xpRequired: number;
}

export const DEFAULT_LEVEL_THRESHOLDS: LevelThreshold[] = [
  { level: 1, xpRequired: 0 },
  { level: 2, xpRequired: 100 },
  { level: 3, xpRequired: 300 },
  { level: 4, xpRequired: 600 },
  { level: 5, xpRequired: 1000 },
  { level: 6, xpRequired: 1500 },
  { level: 7, xpRequired: 2200 },
  { level: 8, xpRequired: 3000 },
  { level: 9, xpRequired: 4000 },
  { level: 10, xpRequired: 5500 },
];

export interface XpRecord {
  userId: string;
  totalXp: number;
  level: number;
  xpInCurrentLevel: number;
  completedRooms: string[];
  flagsCaptured: string[];
  objectivesCompleted: Record<string, number>;
}

export interface XpEvent {
  type: 'room-complete' | 'flag-capture' | 'objective-complete' | 'hint-used' | 'tool-used' | 'vulnerability-discovered';
  xpEarned: number;
  description: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export class XpSystem {
  private records: Map<string, XpRecord> = new Map();
  private thresholds: LevelThreshold[];
  private eventHistory: Map<string, XpEvent[]> = new Map();

  constructor(thresholds?: LevelThreshold[]) {
    this.thresholds = thresholds ?? DEFAULT_LEVEL_THRESHOLDS;
  }

  getUserRecord(userId: string): XpRecord {
    if (!this.records.has(userId)) {
      this.records.set(userId, {
        userId,
        totalXp: 0,
        level: 1,
        xpInCurrentLevel: 0,
        completedRooms: [],
        flagsCaptured: [],
        objectivesCompleted: {},
      });
    }
    return this.records.get(userId)!;
  }

  addXp(userId: string, xp: number, event: XpEvent): XpRecord {
    const record = this.getUserRecord(userId);
    record.totalXp += xp;
    record.xpInCurrentLevel += xp;

    const nextLevel = this.thresholds.find(t => t.level === record.level + 1);
    if (nextLevel && record.xpInCurrentLevel >= nextLevel.xpRequired) {
      record.level++;
      record.xpInCurrentLevel = record.xpInCurrentLevel - nextLevel.xpRequired;
    }

    if (event) {
      if (!this.eventHistory.has(userId)) {
        this.eventHistory.set(userId, []);
      }
      this.eventHistory.get(userId)!.push(event);
    }
    return record;
  }

  completeRoom(userId: string, roomId: string, score: number): XpRecord {
    const xp = Math.floor(score * 0.1) + 50;
    return this.addXp(userId, xp, {
      type: 'room-complete',
      xpEarned: xp,
      description: `Completed room: ${roomId} (${score} pts)`,
      timestamp: Date.now(),
      metadata: { roomId, score },
    });
  }

  captureFlag(userId: string, flagId: string): XpRecord {
    return this.addXp(userId, 25, {
      type: 'flag-capture',
      xpEarned: 25,
      description: `Captured flag: ${flagId}`,
      timestamp: Date.now(),
      metadata: { flagId },
    });
  }

  getRankings(): XpRecord[] {
    return [...this.records.values()].sort((a, b) => b.totalXp - a.totalXp);
  }

  getEventHistory(userId: string): XpEvent[] {
    return this.eventHistory.get(userId) ?? [];
  }

  get levelThresholds(): readonly LevelThreshold[] {
    return this.thresholds;
  }
}