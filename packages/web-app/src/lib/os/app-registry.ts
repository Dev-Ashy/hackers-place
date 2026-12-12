// ============================================================================
// OS APPLICATION REGISTRY — environment-aware application catalog
// ============================================================================
// Framework-free facade over the app registry so tests (node:test) and the
// UI share the same source of truth. Every environment resolves its own set of
// applications, grouped for its launcher, with per-OS terminal prompts and
// Win11 Start-menu pin/recommended sets.
// ============================================================================

import type { EnvironmentId } from "./types";
import {
  getApplications,
  searchApplications,
  getApplicationGroups,
  appsForEnv,
  isSimulated,
  resolveAppId,
  type AppDef,
  type AppGroup,
} from "./apps";
import { ENVIRONMENTS } from "./environments";

export { getApplications, searchApplications, getApplicationGroups, appsForEnv, isSimulated, resolveAppId };
export type { AppDef, AppGroup };

/** Environment-appropriate interactive shell prompt. */
export function promptFor(envId: EnvironmentId): string {
  return ENVIRONMENTS[envId]?.prompt ?? "student@cyberlab:~$";
}

/** Windows PowerShell prompt (the second shell on the Windows desktop). */
export function powershellPrompt(envId: EnvironmentId): string {
  return envId === "windows" ? "student@CYBERLAB PS C:\\Users\\student>" : promptFor(envId);
}

/** Aliases a launcher click resolves to its real implementation (for display). */
export function appFor(envId: EnvironmentId, appId: string): AppDef | null {
  const resolved = resolveAppId(appId).id;
  return getApplications(envId).find((a) => a.id === resolved) ?? null;
}

/** Win11-style pinned set (subset shown on first boot). */
export const WINDOWS_PINNED_START: string[] = [
  "browser",
  "files",
  "settings",
  "terminal",
  "notepad",
  "objectives",
];

/** Win11-style "Recommended" content (launcher-only, no engine data). */
export interface RecommendedItem {
  id: string;
  label: string;
  icon: string;
  kind: "document" | "app" | "workspace";
  action: string;
}

export const WINDOWS_RECOMMENDED: RecommendedItem[] = [
  { id: "rec-notes", label: "~/notes.txt", icon: "notepad", kind: "document", action: "open notes" },
  { id: "rec-downloads", label: "Downloads", icon: "downloads", kind: "document", action: "open downloads" },
  { id: "rec-objectives", label: "Room objectives", icon: "star", kind: "app", action: "open objectives" },
  { id: "rec-settings", label: "Settings", icon: "settings", kind: "app", action: "open settings" },
];

/** Human-friendly display name for an environment (used in boot + launchers). */
export function environmentLabel(envId: EnvironmentId): string {
  return ENVIRONMENTS[envId]?.name ?? envId;
}