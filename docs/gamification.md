# Gamification

Gamification lives in `packages/simulation-engine/src/gamification/`: XP, levels, achievements, learning paths, and leaderboards. All exported from `@cyber-arena/simulation-engine`.

## XP System

```ts
import { XpSystem, DEFAULT_LEVEL_THRESHOLDS } from '@cyber-arena/simulation-engine';
```

- `XpSystem` — award XP, track records, compute levels.
- `DEFAULT_LEVEL_THRESHOLDS` — default level curve. Override per deployment.

```ts
const xp = new XpSystem();
xp.addXp(userId, 50, 'flag-captured');
const level = xp.getLevel(userId);   // derived from thresholds
```

## Achievements

```ts
import { AchievementSystem } from '@cyber-arena/simulation-engine';
```

- `Achievement` — id, name, description, icon, criteria (`AchievementCriterion`), reward.
- `AchievementUnlock` — a record of who unlocked what/when.
- `AchievementSystem` — register achievements, evaluate criteria against events, unlock.

```ts
const ach = new AchievementSystem();
ach.register({ id: 'first-flag', name: 'First Blood', description: 'Capture your first flag', criteria: { type: 'flag-captured', count: 1 }, reward: 100 });
const unlock = ach.evaluate({ type: 'flag-captured', userId: 'u1' });
```

## Learning Paths

```ts
import { LearningPathManager } from '@cyber-arena/simulation-engine';
```

- `RoomStep` — one room in a path: `{ roomSlug, title, description, requiredStep?, xpReward? }`.
- `LearningPath` — id, name, description, category, steps[], estimatedMinutes, difficulty.
- `LearningPathManager` — register/get paths; ships with default paths.

```ts
const lp = new LearningPathManager();
lp.registerDefaultPaths();   // seeds paths (e.g. web-security-fundamentals)
lp.getPath('web-security-fundamentals');   // → LearningPath
```

Default paths are rendered on the web-app `/rooms` page to guide students through ordered room sequences.

### Defining a Custom Path

```ts
lp.registerPath({
  id: 'my-path',
  name: 'My Path',
  description: '…',
  category: 'web',
  difficulty: 'easy',
  estimatedMinutes: 90,
  steps: [
    { roomSlug: 'sqli-basics', title: 'SQLi', description: '…' },
    { roomSlug: 'xss-basics', title: 'XSS', description: '…' },
  ],
});
```

## Leaderboard

```ts
import { Leaderboard } from '@cyber-arena/simulation-engine';
```

- `LeaderboardEntry` — `{ userId, score, rank, xp }`.
- `Leaderboard` — add entries, compute rankings, query top N.

```ts
const lb = new Leaderboard();
lb.addScore('u1', 1200);
const top = lb.getTop(10);
```

## Events Integration

Gamification subscribes to the engine `EventBus` (`flag.captured`, `task.completed`, `xp`). Builders can:

- award XP when flags are captured
- unlock achievements when objectives complete
- push leaderboard updates after room completion

## Web App Integration

`/dashboard` and `/profile` render XP, levels, achievements, and progress. The room browser (`/rooms`) lists learning paths from `LearningPathManager`. See [Web Application](web-app.md).
