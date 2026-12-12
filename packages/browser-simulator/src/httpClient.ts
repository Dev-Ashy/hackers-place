// ============================================================================
// HTTP CLIENT - Routes HTTP requests to VirtualWebApp
// ============================================================================

import type { HttpRequest, BrowserResponse, BrowserConfig } from './types.js';
import type { SimulationSession } from '@cyber-arena/simulation-engine/engine/SimulationSession';
import { renderHtmlToText, extractTitle } from './renderer.js';

export class HttpClient {
  private config: BrowserConfig;

  constructor(config?: Partial<BrowserConfig>) {
    this.config = {
      userAgent: config?.userAgent ?? 'CyberArena-Browser/1.0',
      followRedirects: config?.followRedirects ?? true,
      maxRedirects: config?.maxRedirects ?? 5,
      timeout: config?.timeout ?? 30000,
      javaScriptEnabled: config?.javaScriptEnabled ?? false,
    };
  }

  async request(session: SimulationSession, request: HttpRequest): Promise<BrowserResponse> {
    const startTime = Date.now();
    const machine = session.getMachine();
    const webApp = machine.getWebApp();

    if (!webApp) {
      return {
        status: 404,
        headers: {},
        body: '<html><body><h1>404 Not Found</h1><p>No web application on this target.</p></body></html>',
        renderedBody: '404 Not Found - No web application on this target.',
        url: request.url,
        title: 'Not Found',
        duration: Date.now() - startTime,
      };
    }

    const config = webApp.getConfig();

    const url = new URL(request.url, `http://${request.headers.host ?? 'localhost'}`);
    const path = url.pathname + url.search;

    const method = (request.method || 'GET') as 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS';
    const headers: Record<string, string> = {
      'User-Agent': this.config.userAgent,
      'Host': url.hostname,
      ...request.headers,
    };

    const bodyRecord: Record<string, string> = {};
    if (request.body) {
      for (const pair of request.body.split('&')) {
        if (!pair) continue;
        const eqIdx = pair.indexOf('=');
        if (eqIdx >= 0) bodyRecord[decodeURIComponent(pair.slice(0, eqIdx))] = decodeURIComponent(pair.slice(eqIdx + 1));
        else bodyRecord[decodeURIComponent(pair)] = '';
      }
    }

    const req = {
      method,
      path,
      headers,
      body: bodyRecord,
      query: Object.fromEntries(url.searchParams),
      cookies: {},
      ip: '127.0.0.1',
    };

    const response = webApp.handleRequest(req);

    const bodyText = typeof response.body === 'string' ? response.body : JSON.stringify(response.body);
    const renderedBody = renderHtmlToText(bodyText);
    const title = extractTitle(bodyText);

    return {
      status: response.status ?? 200,
      headers: response.headers ?? {},
      body: bodyText,
      renderedBody,
      url: request.url,
      title,
      duration: Date.now() - startTime,
    };
  }

  async get(session: SimulationSession, url: string, headers?: Record<string, string>): Promise<BrowserResponse> {
    return this.request(session, { method: 'GET', url, headers: headers ?? {}, body: null });
  }

  async post(session: SimulationSession, url: string, body: string, headers?: Record<string, string>): Promise<BrowserResponse> {
    return this.request(session, {
      method: 'POST',
      url,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
      body,
    });
  }
}
