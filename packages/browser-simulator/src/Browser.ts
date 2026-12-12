import type { BrowserState, BrowserConfig, NavigationEntry, HttpRequest, BrowserResponse } from './types.js';
import { HttpClient } from './httpClient.js';
import { CookieJar } from './cookieJar.js';
import { History } from './history.js';
import { SessionStorage, LocalStorage } from './storage.js';
import { DownloadSimulator } from './download.js';
import { NetworkLog } from './networkLog.js';
import type { SimulationSession } from '@cyber-arena/simulation-engine/engine/SimulationSession';

export class Browser {
  private httpClient: HttpClient;
  private cookieJar: CookieJar;
  private history: History;
  private state: BrowserState;
  private session: SimulationSession | null = null;
  private sessionStorage: SessionStorage;
  private localStorage: LocalStorage;
  private downloadSimulator: DownloadSimulator;
  private networkLog: NetworkLog;

  constructor(config?: Partial<BrowserConfig>) {
    this.httpClient = new HttpClient(config);
    this.cookieJar = new CookieJar();
    this.history = new History();
    this.sessionStorage = new SessionStorage();
    this.localStorage = new LocalStorage();
    this.downloadSimulator = new DownloadSimulator();
    this.networkLog = new NetworkLog();
    this.state = {
      currentUrl: null,
      currentTitle: '',
      currentStatusCode: 0,
      cookies: {},
      history: [],
      historyIndex: -1,
      currentHeaders: {},
      currentRequest: null,
    };
  }

  setSession(session: SimulationSession): void {
    this.session = session;
  }

  getSession(): SimulationSession | null {
    return this.session;
  }

  async goto(url: string): Promise<BrowserResponse> {
    if (!this.session) {
      return this.errorResponse(url, 500, 'No active session. Call setSession() first.');
    }
    const startTime = Date.now();
    const response = await this.httpClient.get(this.session, url);
    this.logNetworkRequest('GET', url, {}, null, response, startTime);
    this.downloadSimulator.recordDownload(url, 'GET', response.status, response.body, response.headers['content-type'] ?? 'text/html');
    this.updateState(url, response, 'GET');
    return response;
  }

  async navigate(url: string, method: string = 'GET', body?: string): Promise<BrowserResponse> {
    if (!this.session) {
      return this.errorResponse(url, 500, 'No active session. Call setSession() first.');
    }
    const startTime = Date.now();
    let response: BrowserResponse;
    if (method.toUpperCase() === 'POST') {
      response = await this.httpClient.post(this.session, url, body ?? '');
    } else {
      response = await this.httpClient.request(this.session, { method, url, headers: {}, body: body ?? null });
    }
    this.logNetworkRequest(method.toUpperCase(), url, {}, body ?? null, response, startTime);
    this.downloadSimulator.recordDownload(url, method.toUpperCase(), response.status, response.body, response.headers['content-type'] ?? 'application/octet-stream');
    this.updateState(url, response, method.toUpperCase());
    return response;
  }

  async submitForm(formIndex: number, data: Record<string, string>): Promise<BrowserResponse> {
    if (!this.session) {
      return this.errorResponse('', 500, 'No active session.');
    }
    const currentUrl = this.state.currentUrl;
    if (!currentUrl) {
      return this.errorResponse('', 500, 'No current page. Navigate to a page first.');
    }
    const body = this.encodeFormData(data);
    const startTime = Date.now();
    const response = await this.httpClient.post(this.session, currentUrl, body);
    this.logNetworkRequest('POST', currentUrl, { 'Content-Type': 'application/x-www-form-urlencoded' }, body, response, startTime);
    this.downloadSimulator.recordDownload(currentUrl, 'POST', response.status, response.body, response.headers['content-type'] ?? 'text/html');
    this.updateState(currentUrl, response, 'POST');
    return response;
  }

  back(): BrowserResponse | null {
    const entry = this.history.back();
    if (!entry) return null;
    return { status: 0, headers: {}, body: '', renderedBody: '', url: entry.url, title: entry.title, duration: 0 };
  }

  forward(): BrowserResponse | null {
    const entry = this.history.forward();
    if (!entry) return null;
    return { status: 0, headers: {}, body: '', renderedBody: '', url: entry.url, title: entry.title, duration: 0 };
  }

  async refresh(): Promise<BrowserResponse> {
    const current = this.history.current();
    if (!current) return this.errorResponse('', 400, 'No page to refresh.');
    return this.goto(current.url);
  }

  getUrl(): string | null {
    return this.state.currentUrl;
  }

  getTitle(): string {
    return this.state.currentTitle;
  }

  getCookies(): Record<string, string> {
    return { ...this.state.cookies };
  }

  getHistory(): NavigationEntry[] {
    return this.history.getAll();
  }

  getStatusCode(): number {
    return this.state.currentStatusCode;
  }

  getBody(): string {
    return this._lastBody;
  }

  getRenderedBody(): string {
    return this._lastRenderedBody;
  }

  getResponseHeaders(): Record<string, string> {
    return { ...this.state.currentHeaders };
  }

  getCurrentRequest(): HttpRequest | null {
    return this.state.currentRequest;
  }

  getSessionStorage(): SessionStorage {
    return this.sessionStorage;
  }

  getLocalStorage(): LocalStorage {
    return this.localStorage;
  }

  getDownloadSimulator(): DownloadSimulator {
    return this.downloadSimulator;
  }

  getNetworkLog(): NetworkLog {
    return this.networkLog;
  }

  getCookieJar(): CookieJar {
    return this.cookieJar;
  }

  canGoBack(): boolean {
    return this.history.canGoBack();
  }

  canGoForward(): boolean {
    return this.history.canGoForward();
  }

  getHistoryIndex(): number {
    return this.history.getIndex();
  }

  getHistoryLength(): number {
    return this.history.length;
  }

  private _lastBody: string = '';
  private _lastRenderedBody: string = '';
  private _lastHeaders: Record<string, string> = {};

  private updateState(url: string, response: BrowserResponse, method: string): void {
    const entry: NavigationEntry = {
      url,
      title: response.title,
      timestamp: Date.now(),
      method,
    };
    this.history.push(entry);
    this.state.currentUrl = url;
    this.state.currentTitle = response.title;
    this.state.currentStatusCode = response.status;
    this.state.currentHeaders = { ...response.headers };
    this.state.cookies = this.cookieJar.getAllForHost(new URL(url).hostname);
    this._lastBody = response.body;
    this._lastRenderedBody = response.renderedBody;
    this._lastHeaders = response.headers;
  }

  private logNetworkRequest(method: string, url: string, headers: Record<string, string>, body: string | null, response: BrowserResponse, startTime: number): void {
    this.networkLog.addRequest({
      method,
      url,
      requestHeaders: headers,
      requestBody: body,
      status: response.status,
      responseHeaders: response.headers,
      responseSize: response.body.length,
      duration: Date.now() - startTime,
      timestamp: startTime,
    });
    this.state.currentRequest = { method, url, headers, body };
  }

  private encodeFormData(data: Record<string, string>): string {
    return Object.entries(data)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
  }

  private errorResponse(url: string, status: number, message: string): BrowserResponse {
    return {
      status,
      headers: {},
      body: `<html><body><h1>${status}</h1><p>${message}</p></body></html>`,
      renderedBody: `${status}: ${message}`,
      url,
      title: 'Error',
      duration: 0,
    };
  }
}
