// ============================================================================
// VIRTUAL WEB APPLICATION - Simulated web server running on a machine
// ============================================================================
// Serves pages, handles form submissions, manages sessions/cookies,
// and connects to the VirtualDatabase for dynamic content (SQLi targets).
// ============================================================================

import type { SimulatedDatabase, DatabaseTable } from '../types/machine.js';
import { VirtualDatabase } from './VirtualDatabase.js';

// ---------------------------------------------------------------------------
// Web App Configuration
// ---------------------------------------------------------------------------

export interface WebAppConfig {
  hostname: string;
  port: number;
  pages: WebPage[];
  sessionSecret: string;
}

export interface WebPage {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS' | 'ANY';
  contentType?: string;
  handler: PageHandler;
}

export type PageHandler = (
  request: HttpRequest,
  context: PageContext
) => HttpResponse;

export interface PageContext {
  database: VirtualDatabase | null;
  sessions: Map<string, Record<string, any>>;
  setSession: (id: string, data: Record<string, any>) => void;
  getSession: (id: string) => Record<string, any> | undefined;
}

// ---------------------------------------------------------------------------
// HTTP Request/Response
// ---------------------------------------------------------------------------

export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS';
  path: string;
  query: Record<string, string>;
  body: Record<string, string>;
  headers: Record<string, string>;
  cookies: Record<string, string>;
  ip: string;
}

export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  setCookies?: Array<{ name: string; value: string; options?: Record<string, any> }>;
}

// ---------------------------------------------------------------------------
// VirtualWebApp
// ---------------------------------------------------------------------------

export class VirtualWebApp {
  private config: WebAppConfig;
  private database: VirtualDatabase | null;
  private sessions: Map<string, Record<string, any>> = new Map();

  constructor(config: WebAppConfig, database?: VirtualDatabase) {
    this.config = config;
    this.database = database ?? null;
  }

  /**
   * Process an HTTP request and return a response.
   */
  handleRequest(request: HttpRequest): HttpResponse {
    // Find matching page handler
    const page = this.config.pages.find((p) => {
      let pathMatch = p.path === request.path;
      if (!pathMatch && p.path.endsWith(':file')) {
        const prefix = p.path.slice(0, -5);
        pathMatch = request.path.startsWith(prefix);
      }
      const methodMatch = !p.method || p.method === 'ANY' || p.method === request.method;
      return pathMatch && methodMatch;
    });

    if (!page) {
      return {
        status: 404,
        headers: { 'Content-Type': 'text/html' },
        body: this.notFoundPage(request.path),
      };
    }

    // Build context
    const context: PageContext = {
      database: this.database,
      sessions: this.sessions,
      setSession: (id, data) => this.sessions.set(id, data),
      getSession: (id) => this.sessions.get(id),
    };

    // Execute handler
    try {
      return page.handler(request, context);
    } catch (err: any) {
      return {
        status: 500,
        headers: { 'Content-Type': 'text/html' },
        body: `<h1>500 Internal Server Error</h1><pre>${err.message}</pre>`,
      };
    }
  }

  /**
   * Get all registered page paths.
   */
  getPaths(): string[] {
    return this.config.pages.map(p => p.path);
  }

  /**
   * Get the web app configuration (for clone support).
   */
  getConfig(): WebAppConfig {
    return { ...this.config, pages: [...this.config.pages] };
  }

  // ---------------------------------------------------------------------------
  // Page Templates
  // ---------------------------------------------------------------------------

  private notFoundPage(path: string): string {
    return `<!DOCTYPE html>
<html>
<head><title>404 Not Found</title></head>
<body>
<h1>404 Not Found</h1>
<p>The requested URL <code>${path}</code> was not found on this server.</p>
<hr>
<address>Apache/2.4.41 (Ubuntu) Server at ${this.config.hostname} Port ${this.config.port}</address>
</body>
</html>`;
  }
}

// ---------------------------------------------------------------------------
// Pre-built Page Handlers
// ---------------------------------------------------------------------------

/**
 * Create a simple static HTML page handler.
 */
export function staticPage(path: string, html: string, method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'OPTIONS' | 'ANY', contentType = 'text/html'): WebPage {
  return {
    path,
    method,
    handler: () => ({
      status: 200,
      headers: { 'Content-Type': contentType },
      body: html,
    }),
  };
}

/**
 * Create a form page that processes POST submissions.
 * The handler function receives form data and returns an HttpResponse.
 */
export function formPage(
  path: string,
  getHtml: (request: HttpRequest, context: PageContext) => string,
  postHandler?: (data: Record<string, string>, context: PageContext) => HttpResponse
): WebPage[] {
  const pages: WebPage[] = [];

  // GET - show form
  pages.push({
    path,
    method: 'GET',
    handler: (request, context) => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: getHtml(request, context),
    }),
  });

  // POST - process form
  if (postHandler) {
    pages.push({
      path,
      method: 'POST',
      handler: (request, context) => {
        return postHandler(request.body, context);
      },
    });
  }

  return pages;
}

/**
 * Create a login page with SQL injection support.
 * This is the core handler for the SQLi room.
 */
export function sqliLoginPage(
  path: string,
  options: {
    loginQuery: string;       // e.g. "SELECT * FROM users WHERE username='{username}' AND password='{password}'"
    database: string;         // Database name
    table: string;            // Table to query
    successRedirect?: string; // Where to redirect on success
    successPage?: string;     // HTML to show on success
    failHtml: string;         // HTML to show on failure
    loginFormHtml: string;    // HTML for the login form
    dashboardHtml?: string;   // HTML for the dashboard after login
  }
): WebPage[] {
  const pages: WebPage[] = [];

  // GET - show login form
  pages.push({
    path,
    method: 'GET',
    handler: (request, context) => {
      // Check if already logged in via cookie
      const sessionId = request.cookies['session'];
      if (sessionId) {
        const sessionData = context.getSession(sessionId);
        if (sessionData?.authenticated) {
          return {
            status: 200,
            headers: { 'Content-Type': 'text/html' },
            body: options.dashboardHtml ?? '<h1>Dashboard</h1><p>Welcome!</p>',
          };
        }
      }
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: options.loginFormHtml,
      };
    },
  });

  // POST - process login
  pages.push({
    path,
    method: 'POST',
    handler: (request, context) => {
      const username = request.body['username'] ?? '';
      const password = request.body['password'] ?? '';

      if (!context.database) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: '<h1>Error</h1><p>Database not configured.</p>',
        };
      }

      // Execute the vulnerable query
      // This is intentionally vulnerable - the input is interpolated directly
      const query = options.loginQuery
        .replace('{username}', username)
        .replace('{password}', password);

      const result = context.database.executeQuery(options.database, query);

      if (result.success && result.rows.length > 0) {
        // Login successful
        const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        context.setSession(sessionId, {
          authenticated: true,
          username: result.rows[0][1] ?? username, // Get actual username from DB
          role: result.rows[0][4] ?? 'user',
        });

        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: options.dashboardHtml ?? `<h1>Dashboard</h1><p>Welcome, ${result.rows[0][1] ?? username}!</p>`,
          setCookies: [{ name: 'session', value: sessionId }],
        };
      } else {
        // Login failed
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: options.failHtml,
        };
      }
    },
  });

  // Dashboard (accessible after login)
  if (options.dashboardHtml) {
    pages.push({
      path: options.successRedirect ?? '/dashboard',
      method: 'GET',
      handler: (request, context): HttpResponse => {
        const sessionId = request.cookies['session'];
        if (!sessionId) {
          return { status: 302, headers: { Location: path } as Record<string, string>, body: '' };
        }
        const sessionData = context.getSession(sessionId);
        if (!sessionData?.authenticated) {
          return { status: 302, headers: { Location: path } as Record<string, string>, body: '' };
        }
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: options.dashboardHtml!,
        };
      },
    });
  }

  return pages;
}
