import type { XpRecord } from './XpSystem.js';

export interface LeaderboardEntry {
  userId: string;
  username: string;
  totalXp: number;
  level: number;
  flagsCaptured: number;
  roomsCompleted: number;
  rank: number;
}

export class Leaderboard {
  constructor() {}

  buildLeaderboard(records: XpRecord[], users: Map<string, { username: string }>): LeaderboardEntry[] {
    const entries: LeaderboardEntry[] = records
      .sort((a, b) => b.totalXp - a.totalXp)
      .map((record, index) => {
        const user = users.get(record.userId);
        return {
          userId: record.userId,
          username: user?.username ?? 'Unknown',
          totalXp: record.totalXp,
          level: record.level,
          flagsCaptured: record.flagsCaptured.length,
          roomsCompleted: record.completedRooms.length,
          rank: index + 1,
        };
      });

    return entries;
  }

  getTopN(records: XpRecord[], users: Map<string, { username: string }>, n: number): LeaderboardEntry[] {
    return this.buildLeaderboard(records, users).slice(0, n);
  }

  getUserRank(records: XpRecord[], users: Map<string, { username: string }>, userId: string): number | null {
    const leaderboard = this.buildLeaderboard(records, users);
    const entry = leaderboard.find(e => e.userId === userId);
    return entry ? entry.rank : null;
  }
}