// ============================================================================
// BROWSER SIMULATOR TYPES
// ============================================================================

import type { SimulationSession } from '@cyber-arena/simulation-engine/engine/SimulationSession';

export interface BrowserResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  renderedBody: string;
  url: string;
  title: string;
  duration: number;
}

export interface NavigationEntry {
  url: string;
  title: string;
  timestamp: number;
  method: string;
}

export interface BrowserState {
  currentUrl: string | null;
  currentTitle: string;
  currentStatusCode: number;
  cookies: Record<string, string>;
  history: NavigationEntry[];
  historyIndex: number;
  currentHeaders: Record<string, string>;
  currentRequest: HttpRequest | null;
}

export interface BrowserConfig {
  userAgent: string;
  followRedirects: boolean;
  maxRedirects: number;
  timeout: number;
  javaScriptEnabled: boolean;
}

export interface HttpRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | null;
}
