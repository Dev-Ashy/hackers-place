// ============================================================================
// BROWSER SIMULATOR - Barrel Export
// ============================================================================

export { Browser } from './Browser.js';
export { HttpClient } from './httpClient.js';
export { CookieJar } from './cookieJar.js';
export { History } from './history.js';
export { SessionStorage, LocalStorage } from './storage.js';
export { DownloadSimulator } from './download.js';
export { NetworkLog } from './networkLog.js';
export { renderHtmlToText, extractLinks, extractForms, extractTitle } from './renderer.js';

export type {
  BrowserResponse,
  BrowserState,
  BrowserConfig,
  NavigationEntry,
  HttpRequest,
} from './types.js';

export type { DownloadRecord } from './download.js';
export type { NetworkRequest } from './networkLog.js';