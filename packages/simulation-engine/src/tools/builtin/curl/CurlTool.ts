// ============================================================================
// CURL TOOL PLUGIN - Simulated HTTP client
// ============================================================================
// Supports GET, POST, cookies, headers, and form data.
// Routes requests to the machine's VirtualWebApp.
// ============================================================================

import type { ToolPlugin } from '../../../types/plugins.js';
import type { CommandDefinition, CommandResult, CommandContext } from '../../../types/command.js';
import type { SimulationEngine } from '../../../engine/SimulationEngine.js';
import type { HttpRequest } from '../../../virtual/VirtualWebApp.js';

export class CurlTool implements ToolPlugin {
  manifest = {
    id: 'tool-curl',
    name: 'curl',
    version: '7.68.0',
    type: 'tool' as const,
    author: 'cyber-arena',
    description: 'HTTP client for transferring data with URLs',
    dependencies: [],
    conflicts: [],
  };

  async initialize(): Promise<void> {}
  async destroy(): Promise<void> {}

  getCommands(): CommandDefinition[] {
    return [{
      name: 'curl',
      description: 'Transfer a URL',
      usage: 'curl [options] <url>',
      category: 'web',
      options: [
        { name: 'X', short: '-X', type: 'string', description: 'HTTP method (GET, POST, etc.)' },
        { name: 'd', short: '-d', type: 'string', description: 'HTTP POST data' },
        { name: 'H', short: '-H', type: 'string', description: 'HTTP header' },
        { name: 'b', short: '-b', type: 'string', description: 'Send cookies from string/file' },
        { name: 'c', short: '-c', type: 'string', description: 'Write cookies to file' },
        { name: 'v', short: '-v', type: 'boolean', description: 'Verbose output' },
        { name: 'L', short: '-L', type: 'boolean', description: 'Follow redirects' },
        { name: 's', short: '-s', type: 'boolean', description: 'Silent mode' },
        { name: 'o', short: '-o', type: 'string', description: 'Write output to file' },
        { name: 'i', short: '-i', type: 'boolean', description: 'Include response headers' },
        { name: 'I', short: '-I', type: 'boolean', description: 'Fetch headers only (HEAD request)' },
      ],
      examples: [
        'curl http://10.10.20.15/',
        'curl -v http://10.10.20.15/login',
        'curl -X POST -d "username=admin&password=test" http://10.10.20.15/login',
        'curl -H "Content-Type: application/json" http://10.10.20.15/api',
      ],
    }];
  }

  async executeCommand(
    commandName: string,
    rawInput: string,
    context: CommandContext,
    engine: SimulationEngine
  ): Promise<CommandResult> {
    const startTime = Date.now();
    const session = engine.getSession(context.sessionId);
    if (!session) {
      return { success: false, output: 'curl: no active session', exitCode: 1, stateChanges: [], duration: 0 };
    }

    const machine = session.getMachine();
    const parsed = this.parse(rawInput);

    if (!parsed.url) {
      return {
        success: true,
        output: 'curl: try \'curl --help\' for more information',
        exitCode: 2,
        stateChanges: [],
        duration: 0,
      };
    }

    // Build HTTP request
    const request = this.buildRequest(parsed, context);

    // Route to machine's web app
    const webApp = machine.getWebApp();
    if (!webApp) {
      return {
        success: false,
        output: `curl: (7) Failed to connect to ${request.ip} port ${request.path}: Connection refused`,
        exitCode: 7,
        stateChanges: [],
        duration: Date.now() - startTime,
      };
    }

    // Check if port is open
    const port = parseInt(parsed.port ?? '80');
    const portInfo = machine.network.getPort(port);
    if (!portInfo || portInfo.state !== 'open') {
      return {
        success: false,
        output: `curl: (7) Failed to connect to ${request.ip} port ${port}: Connection refused`,
        exitCode: 7,
        stateChanges: [],
        duration: Date.now() - startTime,
      };
    }

    // Execute request (following redirects with -L)
    let response = webApp.handleRequest(request);
    let currentRequest = request;
    if (parsed.followRedirects) {
      for (let hop = 0; hop < 5; hop++) {
        const location = response.headers['Location'] ?? response.headers['location'];
        if (response.status >= 300 && response.status < 400 && location) {
          currentRequest = this.followRedirect(currentRequest, location);
          response = webApp.handleRequest(currentRequest);
        } else {
          break;
        }
      }
    }

    // Format output
    let output = this.formatResponse(response, parsed);

    // Write output to file with -o
    if (parsed.outputFile) {
      try {
        session.getMachine().fs.writeFile(parsed.outputFile, output);
      } catch (err: any) {
        output += `\ncurl: failed to write to '${parsed.outputFile}': ${err.message}`;
      }
    }

    // Build state changes
    const stateChanges: any[] = [{
      type: 'network-connection' as const,
      description: `HTTP ${request.method} to ${request.ip}${request.path}`,
      data: { method: request.method, url: request.path, status: response.status },
      timestamp: Date.now(),
    }];

    return {
      success: true,
      output,
      exitCode: 0,
      stateChanges,
      duration: Date.now() - startTime,
    };
  }

  help(): string {
    return `curl 7.68.0 (x86_64-pc-linux-gnu)
Usage: curl [options] <url>

Options:
  -X, --request <method>   HTTP method (GET, POST, etc.)
  -d, --data <data>        HTTP POST data
  -H, --header <header>    HTTP header
  -b, --cookie <data>      Send cookies
  -v, --verbose            Verbose output
  -L, --location           Follow redirects
  -s, --silent             Silent mode
  -i, --include            Include response headers

Examples:
  curl http://10.10.20.15/
  curl -v http://10.10.20.15/login
  curl -X POST -d "username=admin&password=test" http://10.10.20.15/login`;
  }

  // ---------------------------------------------------------------------------
  // Parsing
  // ---------------------------------------------------------------------------

  private parse(raw: string): ParsedCurl {
    const tokens = this.tokenize(raw.slice(4).trim()); // Remove "curl "
    const result: ParsedCurl = {
      url: undefined,
      method: 'GET',
      data: undefined,
      headers: {},
      cookies: '',
      verbose: false,
      includeHeaders: false,
      followRedirects: false,
      outputFile: undefined,
      cookieJar: undefined,
      port: '80',
    };

    let i = 0;
    while (i < tokens.length) {
      const token = tokens[i];

      if (token === '-X' || token === '--request') {
        result.method = tokens[++i]?.toUpperCase() ?? 'GET';
      } else if (token === '-d' || token === '--data') {
        result.data = tokens[++i] ?? '';
        if (result.method === 'GET') result.method = 'POST';
      } else if (token === '-H' || token === '--header') {
        const header = tokens[++i] ?? '';
        const colonIdx = header.indexOf(':');
        if (colonIdx > 0) {
          result.headers[header.slice(0, colonIdx).trim()] = header.slice(colonIdx + 1).trim();
        }
      } else if (token === '-b' || token === '--cookie') {
        result.cookies = tokens[++i] ?? '';
      } else if (token === '-c' || token === '--cookie-jar') {
        result.cookieJar = tokens[++i] ?? '';
      } else if (token === '-o' || token === '--output') {
        result.outputFile = tokens[++i] ?? '';
      } else if (token === '-v' || token === '--verbose') {
        result.verbose = true;
      } else if (token === '-i' || token === '--include') {
        result.includeHeaders = true;
      } else if (token === '-I' || token === '--head') {
        result.method = 'HEAD';
      } else if (token === '-s' || token === '--silent') {
        // Silent mode - still show output
      } else if (token === '-L' || token === '--location') {
        result.followRedirects = true;
      } else if (!token.startsWith('-')) {
        result.url = token;
        // Parse port from URL
        try {
          const url = new URL(token.replace(/^curl\s+/, ''));
          result.port = url.port || '80';
        } catch {
          // Simple IP/path format
          const portMatch = token.match(/:(\d+)/);
          if (portMatch) result.port = portMatch[1];
        }
      }
      i++;
    }

    return result;
  }

  private tokenize(input: string): string[] {
    const tokens: string[] = [];
    let current = '';
    let inQuote = false;
    let quoteChar = '';

    for (const char of input) {
      if (inQuote) {
        if (char === quoteChar) {
          inQuote = false;
        } else {
          current += char;
        }
      } else if (char === '"' || char === "'") {
        inQuote = true;
        quoteChar = char;
      } else if (char === ' ') {
        if (current) {
          tokens.push(current);
          current = '';
        }
      } else {
        current += char;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  }

  private buildRequest(parsed: ParsedCurl, context: CommandContext): HttpRequest {
    // Parse URL
    let path = '/';
    let ip = '127.0.0.1';
    const query: Record<string, string> = {};

    const decode = (s: string): string => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    };

    if (parsed.url) {
      try {
        const url = new URL(parsed.url);
        ip = url.hostname;
        path = url.pathname || '/';
        for (const [k, v] of url.searchParams.entries()) {
          query[k] = v;
        }
      } catch {
        // Simple format: http://10.10.20.15/path?q=value
        const match = parsed.url.match(/https?:\/\/([^/]+)(\/.*)?/);
        if (match) {
          ip = match[1].split(':')[0];
          const fullPath = match[2] ?? '/';
          const qIdx = fullPath.indexOf('?');
          if (qIdx >= 0) {
            path = fullPath.slice(0, qIdx);
            const qs = fullPath.slice(qIdx + 1);
            for (const pair of qs.split('&')) {
              if (!pair) continue;
              const eq = pair.indexOf('=');
              if (eq >= 0) query[decode(pair.slice(0, eq))] = decode(pair.slice(eq + 1));
              else query[decode(pair)] = '';
            }
          } else {
            path = fullPath;
          }
        } else {
          path = parsed.url;
        }
      }
    }

    // Parse POST data — split only on first '=' to preserve values containing '='
    const body: Record<string, string> = {};
    if (parsed.data) {
      for (const pair of parsed.data.split('&')) {
        const eqIdx = pair.indexOf('=');
        if (eqIdx >= 0) {
          const key = decode(pair.slice(0, eqIdx));
          const value = decode(pair.slice(eqIdx + 1));
          body[key] = value;
        } else {
          body[decode(pair)] = '';
        }
      }
    }

    // Parse cookies
    const cookies: Record<string, string> = {};
    if (parsed.cookies) {
      for (const pair of parsed.cookies.split(';')) {
        const [key, value] = pair.trim().split('=');
        if (key) cookies[key.trim()] = value?.trim() ?? '';
      }
    }

    // Add Content-Type for POST
    const headers = { ...parsed.headers };
    if (parsed.method === 'POST' && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }

    return {
      method: parsed.method as 'GET' | 'POST',
      path,
      query,
      body,
      headers,
      cookies,
      ip,
    };
  }

  // ---------------------------------------------------------------------------
  // Output Formatting
  // ---------------------------------------------------------------------------

  private formatResponse(response: any, parsed: ParsedCurl): string {
    const lines: string[] = [];
    const showHeaders = parsed.includeHeaders || parsed.method === 'HEAD';

    if (parsed.verbose) {
      // Verbose output (real curl -v style)
      lines.push(`* Trying ${response.ip ?? '10.10.20.15'}:80...`);
      lines.push(`* Connected to ${response.ip ?? '10.10.20.15'} port 80 (#0)`);
      lines.push(`> ${parsed.method} ${parsed.url ?? '/'} HTTP/1.1`);
      lines.push(`> Host: ${response.ip ?? '10.10.20.15'}`);
      lines.push(`> User-Agent: curl/7.68.0`);
      lines.push(`> Accept: */*`);
      lines.push('>');
      lines.push(`* Mark bundle as not supporting multiuse`);
      lines.push(`< HTTP/1.1 ${response.status} ${this.getStatusText(response.status)}`);

      for (const [key, value] of Object.entries(response.headers ?? {})) {
        lines.push(`< ${key}: ${value}`);
      }

      if (response.setCookies) {
        for (const cookie of response.setCookies) {
          lines.push(`< Set-Cookie: ${cookie.name}=${cookie.value}`);
        }
      }

      lines.push('<');
      lines.push('');
    }

    if (showHeaders) {
      lines.push(`HTTP/1.1 ${response.status} ${this.getStatusText(response.status)}`);
      for (const [key, value] of Object.entries(response.headers ?? {})) {
        lines.push(`${key}: ${value}`);
      }
      if (response.setCookies) {
        for (const cookie of response.setCookies) {
          lines.push(`Set-Cookie: ${cookie.name}=${cookie.value}`);
        }
      }
      lines.push('');
    }

    if (parsed.method === 'HEAD') {
      return lines.join('\n');
    }

    lines.push(response.body);

    // Set cookies info
    if (response.setCookies && parsed.verbose) {
      lines.push('');
      lines.push('# Cookies set by server:');
      for (const cookie of response.setCookies) {
        lines.push(`#   ${cookie.name}=${cookie.value}`);
      }
    }

    if (parsed.cookieJar) {
      lines.push('');
      lines.push(`# Saved cookies to '${parsed.cookieJar}'`);
    }

    return lines.join('\n');
  }

  private getStatusText(status: number): string {
    const statuses: Record<number, string> = {
      200: 'OK',
      201: 'Created',
      204: 'No Content',
      301: 'Moved Permanently',
      302: 'Found',
      307: 'Temporary Redirect',
      400: 'Bad Request',
      401: 'Unauthorized',
      403: 'Forbidden',
      404: 'Not Found',
      500: 'Internal Server Error',
    };
    return statuses[status] ?? 'Unknown';
  }

  /**
   * Build the next request when following a Location header (-L).
   * Cookie headers are preserved so sessions survive redirects.
   */
  private followRedirect(previous: HttpRequest, location: string): HttpRequest {
    let path = location;
    let query: Record<string, string> = {};
    const qIdx = location.indexOf('?');
    if (qIdx >= 0) {
      path = location.slice(0, qIdx);
      const qs = location.slice(qIdx + 1);
      for (const pair of qs.split('&')) {
        if (!pair) continue;
        const eq = pair.indexOf('=');
        if (eq >= 0) query[decodeURIComponent(pair.slice(0, eq))] = decodeURIComponent(pair.slice(eq + 1));
        else query[decodeURIComponent(pair)] = '';
      }
    }
    return {
      ...previous,
      path: path || '/',
      query,
      body: {},
      headers: { ...previous.headers },
    };
  }
}

// ---------------------------------------------------------------------------
// Internal Types
// ---------------------------------------------------------------------------

interface ParsedCurl {
  url: string | undefined;
  method: string;
  data: string | undefined;
  headers: Record<string, string>;
  cookies: string;
  verbose: boolean;
  includeHeaders: boolean;
  followRedirects: boolean;
  outputFile: string | undefined;
  cookieJar: string | undefined;
  port: string;
}
