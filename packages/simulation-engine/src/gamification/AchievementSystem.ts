export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: AchievementCriterion[];
  xpReward: number;
}

export interface AchievementCriterion {
  type: 'room-complete' | 'flag-capture' | 'total-xp' | 'level' | 'streak' | 'tools-used' | 'vulnerabilities-found';
  target: number | string;
  description: string;
}

export interface AchievementUnlock {
  achievementId: string;
  achievementName: string;
  xpEarned: number;
  unlockedAt: number;
  userId: string;
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-flag',
    name: 'First Blood',
    description: 'Capture your first flag',
    icon: '🔥',
    criteria: [{ type: 'flag-capture', target: 1, description: 'Capture 1 flag' }],
    xpReward: 50,
  },
  {
    id: 'ach-ten-flags',
    name: 'Flag Hunter',
    description: 'Capture 10 flags',
    icon: '🏴',
    criteria: [{ type: 'flag-capture', target: 10, description: 'Capture 10 flags' }],
    xpReward: 200,
  },
  {
    id: 'ach-room-complete',
    name: 'Room Explorer',
    description: 'Complete your first room',
    icon: '🏠',
    criteria: [{ type: 'room-complete', target: 1, description: 'Complete 1 room' }],
    xpReward: 30,
  },
  {
    id: 'ach-level-5',
    name: 'Getting Started',
    description: 'Reach level 5',
    icon: '⭐',
    criteria: [{ type: 'level', target: 5, description: 'Reach level 5' }],
    xpReward: 100,
  },
  {
    id: 'ach-level-10',
    name: 'Expert',
    description: 'Reach level 10',
    icon: '💎',
    criteria: [{ type: 'level', target: 10, description: 'Reach level 10' }],
    xpReward: 500,
  },
  {
    id: 'ach-total-xp-1k',
    name: 'Dedicated Learner',
    description: 'Earn 1000 total XP',
    icon: '📚',
    criteria: [{ type: 'total-xp', target: 1000, description: 'Earn 1000 total XP' }],
    xpReward: 75,
  },
  {
    id: 'ach-tools-5',
    name: 'Tool Master',
    description: 'Use 5 different tools',
    icon: '🔧',
    criteria: [{ type: 'tools-used', target: 5, description: 'Use 5 different tools' }],
    xpReward: 80,
  },
  {
    id: 'ach-vuln-3',
    name: 'Vulnerability Finder',
    description: 'Discover 3 vulnerabilities',
    icon: '🔍',
    criteria: [{ type: 'vulnerabilities-found', target: 3, description: 'Discover 3 vulnerabilities' }],
    xpReward: 120,
  },
];

export class AchievementSystem {
  private achievements: Map<string, Achievement> = new Map();
  private unlocked: Map<string, Set<string>> = new Map();

  constructor(achievements?: Achievement[]) {
    for (const ach of achievements ?? DEFAULT_ACHIEVEMENTS) {
      this.achievements.set(ach.id, ach);
    }
  }

  checkUnlocks(userId: string, progress: { totalXp: number; level: number; flagsCaptured: number; completedRooms: string[]; toolsUsed: string[]; vulnerabilitiesFound: number }): AchievementUnlock[] {
    const unlocked: AchievementUnlock[] = [];
    const userUnlocks = this.unlocked.get(userId) ?? new Set();

    for (const [id, achievement] of this.achievements) {
      if (userUnlocks.has(id)) continue;

      let criteriaMet = true;
      for (const criterion of achievement.criteria) {
        switch (criterion.type) {
          case 'flag-capture':
            if (progress.flagsCaptured < Number(criterion.target)) criteriaMet = false;
            break;
          case 'room-complete':
            if (progress.completedRooms.length < Number(criterion.target)) criteriaMet = false;
            break;
          case 'total-xp':
            if (progress.totalXp < Number(criterion.target)) criteriaMet = false;
            break;
          case 'level':
            if (progress.level < Number(criterion.target)) criteriaMet = false;
            break;
          case 'tools-used':
            if (progress.toolsUsed.length < Number(criterion.target)) criteriaMet = false;
            break;
          case 'vulnerabilities-found':
            if (progress.vulnerabilitiesFound < Number(criterion.target)) criteriaMet = false;
            break;
        }
        if (!criteriaMet) break;
      }

      if (criteriaMet) {
        userUnlocks.add(id);
        this.unlocked.set(userId, userUnlocks);
        unlocked.push({
          achievementId: id,
          achievementName: achievement.name,
          xpEarned: achievement.xpReward,
          unlockedAt: Date.now(),
          userId,
        });
      }
    }

    return unlocked;
  }

  getUnlockedAchievements(userId: string): string[] {
    return [...(this.unlocked.get(userId) ?? [])];
  }

  getAllAchievements(): Achievement[] {
    return [...this.achievements.values()];
  }

  getAchievement(id: string): Achievement | undefined {
    return this.achievements.get(id);
  }
}