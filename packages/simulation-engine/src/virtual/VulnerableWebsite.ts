// ============================================================================
// VULNERABLE WEBSITE - SQL Injection Basics Room
// ============================================================================
// Generates all pages for the vulnerable web application used in the
// SQL Injection training room. Every page handler intentionally contains
// SQL injection vulnerabilities for educational purposes.
// ============================================================================

import type { WebPage, PageHandler, HttpRequest, PageContext, HttpResponse } from './VirtualWebApp.js';

// ---------------------------------------------------------------------------
// Shared CSS
// ---------------------------------------------------------------------------

export const VULN_WEBSITE_STYLES = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Courier New', Courier, monospace;
    background-color: #0a0e27;
    color: #c8d6e5;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  a { color: #00e676; text-decoration: none; }
  a:hover { text-decoration: underline; }
  nav {
    background-color: #0f1440;
    border-bottom: 2px solid #00e676;
    padding: 12px 24px;
    display: flex;
    gap: 20px;
    align-items: center;
  }
  nav .brand {
    font-weight: bold;
    font-size: 1.1em;
    color: #00e676;
    margin-right: 16px;
  }
  .container { max-width: 900px; margin: 32px auto; padding: 0 24px; flex: 1; }
  .card {
    background-color: #111740;
    border: 1px solid #1e2a6e;
    border-radius: 6px;
    padding: 24px;
    margin-bottom: 24px;
  }
  h1, h2, h3 { color: #00e676; margin-bottom: 12px; }
  h1 { font-size: 1.6em; }
  h2 { font-size: 1.3em; }
  h3 { font-size: 1.1em; }
  p { margin-bottom: 12px; line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th, td {
    padding: 10px 14px;
    text-align: left;
    border: 1px solid #1e2a6e;
  }
  th { background-color: #0f1440; color: #00e676; }
  td { background-color: #0a0e27; }
  input[type="text"], input[type="password"] {
    background-color: #0a0e27;
    border: 1px solid #1e2a6e;
    color: #c8d6e5;
    padding: 8px 12px;
    font-family: 'Courier New', Courier, monospace;
    border-radius: 3px;
    width: 100%;
    margin-bottom: 10px;
  }
  input[type="text"]:focus, input[type="password"]:focus {
    outline: none;
    border-color: #00e676;
  }
  button, input[type="submit"] {
    background-color: #00e676;
    color: #0a0e27;
    border: none;
    padding: 8px 20px;
    font-family: 'Courier New', Courier, monospace;
    font-weight: bold;
    cursor: pointer;
    border-radius: 3px;
  }
  button:hover, input[type="submit"]:hover { background-color: #00c853; }
  label { display: block; margin-bottom: 4px; color: #8892b0; }
  .error { color: #ff5252; font-weight: bold; }
  .success { color: #00e676; font-weight: bold; }
  .flag { color: #ffd740; font-weight: bold; font-size: 1.1em; }
  .admin-badge {
    display: inline-block;
    background-color: #ff5252;
    color: white;
    padding: 2px 8px;
    border-radius: 3px;
    font-size: 0.85em;
    font-weight: bold;
    margin-left: 8px;
  }
  footer {
    text-align: center;
    padding: 16px;
    border-top: 1px solid #1e2a6e;
    color: #555;
    font-size: 0.85em;
    margin-top: auto;
  }
  .debug-info {
    background-color: #1a1030;
    border: 1px dashed #ff5252;
    padding: 12px;
    margin-top: 16px;
    font-size: 0.9em;
    color: #ff8a80;
  }
`;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function wrapPage(title: string, navHtml: string, contentHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - CyberCorp</title>
  <style>${VULN_WEBSITE_STYLES}</style>
</head>
<body>
  <nav>
    <span class="brand">CyberCorp</span>
    ${navHtml}
  </nav>
  <div class="container">
    ${contentHtml}
  </div>
  <footer>
    Apache/2.4.41 (Ubuntu) Server at localhost Port 80
  </footer>
</body>
</html>`;
}

function publicNav(): string {
  return `
    <a href="/">Home</a>
    <a href="/login">Login</a>
    <a href="/products">Products</a>
    <a href="/search">Search</a>
    <a href="/profile">Profile</a>
  `;
}

function authNav(): string {
  return `
    <a href="/">Home</a>
    <a href="/dashboard">Dashboard</a>
    <a href="/products">Products</a>
    <a href="/search">Search</a>
    <a href="/profile">Profile</a>
    <a href="/admin">Admin</a>
    <a href="/logout">Logout</a>
  `;
}

function redirect(path: string): HttpResponse {
  return {
    status: 302,
    headers: { Location: path, 'Content-Type': 'text/html' },
    body: '',
  };
}

function forbidden(): HttpResponse {
  return {
    status: 403,
    headers: { 'Content-Type': 'text/html' },
    body: wrapPage('Access Denied', publicNav(), `
      <div class="card">
        <h1 class="error">403 - Access Denied</h1>
        <p>You must be logged in to access this page.</p>
        <p><a href="/login">Go to Login</a></p>
      </div>
    `),
  };
}

function getSessionUser(context: PageContext, cookies: Record<string, string>): Record<string, any> | null {
  const sessionId = cookies['session'];
  if (!sessionId) return null;
  const session = context.getSession(sessionId);
  if (!session?.authenticated) return null;
  return session;
}

// ---------------------------------------------------------------------------
// Page Definitions
// ---------------------------------------------------------------------------

export function createVulnWebsite(dbName: string, flagValue?: string): WebPage[] {
  const pages: WebPage[] = [];
  const flag = flagValue ?? 'CYBER{sql1_inj3ct10n_byp4ss_4uth}';

  // =========================================================================
  // 1. GET / - Home Page
  // =========================================================================
  pages.push({
    path: '/',
    method: 'GET',
    handler: () => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Home', publicNav(), `
        <div class="card">
          <h1>Welcome to CyberCorp Web Portal</h1>
          <p>This is the internal web application for CyberCorp Industries.
             Browse our products, manage your account, or visit the admin panel.</p>
          <p>Choose a section from the navigation above to get started.</p>
        </div>
        <div class="card">
          <h2>Quick Links</h2>
          <p><a href="/login">Login</a> - Access your account</p>
          <p><a href="/products">Products</a> - Browse our product catalog</p>
          <p><a href="/search">Search</a> - Search for products</p>
          <p><a href="/profile">Profile</a> - View your profile</p>
        </div>
      `),
    }),
  });

  // =========================================================================
  // 2. GET /login - Login Form
  // =========================================================================
  pages.push({
    path: '/login',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const user = getSessionUser(context, request.cookies);
      if (user) {
        return redirect('/dashboard');
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login', publicNav(), `
          <div class="card">
            <h1>Login</h1>
            <p>Enter your credentials to access the system.</p>
            <form method="POST" action="/login">
              <label for="username">Username:</label>
              <input type="text" id="username" name="username" placeholder="Enter username">
              <label for="password">Password:</label>
              <input type="password" id="password" name="password" placeholder="Enter password">
              <br>
              <button type="submit">Login</button>
            </form>
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 3. POST /login - Process Login (INTENTIONALLY VULNERABLE)
  // =========================================================================
  pages.push({
    path: '/login',
    method: 'POST',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const username = request.body['username'] ?? '';
      const password = request.body['password'] ?? '';

      if (!context.database) {
        return {
          status: 500,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Error', publicNav(), `
            <div class="card">
              <h1 class="error">Server Error</h1>
              <p>Database connection not available.</p>
            </div>
          `),
        };
      }

      // INTENTIONALLY VULNERABLE - string interpolation, not parameterized query
      const query = `SELECT * FROM users WHERE username='${username}' AND password='${password}'`;

      const result = context.database.executeQuery(dbName, query);

      if (result.success && result.rows.length > 0) {
        const row = result.rows[0];
        const cols = result.columns;
        const colIdx = (name: string, fallback: number) => {
          const i = cols.indexOf(name);
          return i >= 0 ? i : fallback;
        };
        const actualUsername = row[colIdx('username', 1)] ?? username;
        const actualRole = row[colIdx('role', 3)] ?? 'user';

        const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        context.setSession(sessionId, {
          authenticated: true,
          username: actualUsername,
          role: actualRole,
        });

        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Login Successful', authNav(), `
            <div class="card">
              <h1 class="success">Login Successful</h1>
              <p>Welcome back, <strong>${actualUsername}</strong>!</p>
              ${actualRole === 'admin' ? `<p class="flag">${flag}</p>` : ''}
              <p>Redirecting to dashboard...</p>
              <p><a href="/dashboard">Go to Dashboard</a></p>
            </div>
          `),
          setCookies: [{ name: 'session', value: sessionId, options: { httpOnly: true } }],
        };
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login Failed', publicNav(), `
          <div class="card">
            <h1 class="error">Access Denied</h1>
            <p>Invalid credentials. Please check your username and password.</p>
            <div class="debug-info">
              <strong>Debug:</strong> Query returned ${result.rows.length} rows.
            </div>
            <form method="POST" action="/login" style="margin-top: 16px;">
              <label for="username">Username:</label>
              <input type="text" id="username" name="username" placeholder="Enter username">
              <label for="password">Password:</label>
              <input type="password" id="password" name="password" placeholder="Enter password">
              <br>
              <button type="submit">Try Again</button>
            </form>
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 4. GET /dashboard - User Dashboard (auth required)
  // =========================================================================
  pages.push({
    path: '/dashboard',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const user = getSessionUser(context, request.cookies);
      if (!user) return forbidden();

      const adminSection = user.role === 'admin'
        ? `<p><a href="/admin">Admin Panel</a> <span class="admin-badge">ADMIN</span></p>`
        : '';

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Dashboard', authNav(), `
          <div class="card">
            <h1>Welcome, ${user.username}!</h1>
            <p>You are logged in as <strong>${user.role}</strong>.</p>
            ${adminSection}
          </div>
          <div class="card">
            <h2>Account Info</h2>
            <table>
              <tr><th>Field</th><th>Value</th></tr>
              <tr><td>Username</td><td>${user.username}</td></tr>
              <tr><td>Role</td><td>${user.role}</td></tr>
            </table>
          </div>
          <div class="card">
            <h2>Actions</h2>
            <p><a href="/profile">View Profile</a></p>
            <p><a href="/products">Browse Products</a></p>
            <p><a href="/logout">Logout</a></p>
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 5. GET /products - Product Catalog (public)
  // =========================================================================
  pages.push({
    path: '/products',
    method: 'GET',
    handler: () => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Products', publicNav(), `
        <div class="card">
          <h1>Product Catalog</h1>
          <p>Browse our selection of cybersecurity training equipment.</p>
          <form method="GET" action="/search" style="margin-bottom: 16px;">
            <input type="text" name="q" placeholder="Search products...">
            <button type="submit">Search</button>
          </form>
          <table>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Pro Scanner X</td>
              <td>Advanced network vulnerability scanner</td>
              <td>$299.99</td>
            </tr>
            <tr>
              <td>2</td>
              <td>FireWall Pro 5000</td>
              <td>Enterprise-grade firewall appliance</td>
              <td>$1,499.99</td>
            </tr>
            <tr>
              <td>3</td>
              <td>CryptoShield USB</td>
              <td>Hardware encrypted USB drive</td>
              <td>$79.99</td>
            </tr>
            <tr>
              <td>4</td>
              <td>PacketInspector</td>
              <td>Deep packet inspection tool</td>
              <td>$449.99</td>
            </tr>
            <tr>
              <td>5</td>
              <td>NetMon 360</td>
              <td>Real-time network monitoring dashboard</td>
              <td>$899.99</td>
            </tr>
          </table>
        </div>
      `),
    }),
  });

  // =========================================================================
  // 6. GET /search - Search Products (INTENTIONALLY VULNERABLE)
  // =========================================================================
  pages.push({
    path: '/search',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const searchTerm = request.query['q'] ?? '';

      if (!searchTerm) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Search', publicNav(), `
            <div class="card">
              <h1>Search Products</h1>
              <form method="GET" action="/search">
                <label for="q">Search Query:</label>
                <input type="text" id="q" name="q" placeholder="Enter search term...">
                <button type="submit">Search</button>
              </form>
            </div>
          `),
        };
      }

      if (!context.database) {
        return {
          status: 500,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Search Error', publicNav(), `
            <div class="card">
              <h1 class="error">Database Error</h1>
              <p>Could not connect to the database.</p>
            </div>
          `),
        };
      }

      // INTENTIONALLY VULNERABLE - search term interpolated directly into LIKE clause
      const query = `SELECT * FROM products WHERE name LIKE '%${searchTerm}%'`;

      const result = context.database.executeQuery(dbName, query);

      let resultsHtml = '';
      if (result.success && result.rows.length > 0) {
        resultsHtml = `
          <p class="success">Found ${result.rows.length} result(s)</p>
          <table>
            <tr>${result.columns.map(c => `<th>${c}</th>`).join('')}</tr>
            ${result.rows.map(row =>
              `<tr>${row.map(cell => `<td>${cell ?? ''}</td>`).join('')}</tr>`
            ).join('')}
          </table>
        `;
      } else {
        resultsHtml = `
          <p class="error">No results found for "${searchTerm}"</p>
        `;
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Search Results', publicNav(), `
          <div class="card">
            <h1>Search Results</h1>
            <form method="GET" action="/search" style="margin-bottom: 16px;">
              <label for="q">Search Query:</label>
              <input type="text" id="q" name="q" value="${searchTerm}" placeholder="Enter search term...">
              <button type="submit">Search</button>
            </form>
            <div class="debug-info">
              <strong>Query:</strong> SELECT * FROM products WHERE name LIKE '%${searchTerm}%'
            </div>
            ${resultsHtml}
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 7. GET /profile - User Profile (auth required)
  // =========================================================================
  pages.push({
    path: '/profile',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const user = getSessionUser(context, request.cookies);
      if (!user) return forbidden();

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Profile', authNav(), `
          <div class="card">
            <h1>User Profile</h1>
            <table>
              <tr><th>Field</th><th>Value</th></tr>
              <tr><td>Username</td><td>${user.username}</td></tr>
              <tr><td>Role</td><td>${user.role}</td></tr>
              <tr><td>Status</td><td><span class="success">Active</span></td></tr>
            </table>
          </div>
          <div class="card">
            <h2>Actions</h2>
            <p><a href="/dashboard">Back to Dashboard</a></p>
            <p><a href="/logout">Logout</a></p>
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 8. GET /admin - Admin Panel (auth + admin role required)
  // =========================================================================
  pages.push({
    path: '/admin',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const user = getSessionUser(context, request.cookies);
      if (!user) return forbidden();

      if (user.role !== 'admin') {
        return {
          status: 403,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Forbidden', authNav(), `
            <div class="card">
              <h1 class="error">403 - Forbidden</h1>
              <p>You do not have administrator privileges.</p>
              <p>Current role: <strong>${user.role}</strong></p>
              <p><a href="/dashboard">Back to Dashboard</a></p>
            </div>
          `),
        };
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Admin Panel', authNav(), `
          <div class="card">
            <h1>Admin Panel <span class="admin-badge">ADMIN</span></h1>
            <p>Welcome, administrator <strong>${user.username}</strong>.</p>
          </div>
          <div class="card">
            <h2>Secret Flag</h2>
            <div class="flag">${flag}</div>
          </div>
          <div class="card">
            <h2>System Overview</h2>
            <table>
              <tr><th>Metric</th><th>Value</th></tr>
              <tr><td>Users Online</td><td>1</td></tr>
              <tr><td>Database Status</td><td><span class="success">Connected</span></td></tr>
              <tr><td>Uptime</td><td>42 days, 7 hours</td></tr>
              <tr><td>Last Backup</td><td>2024-01-15 03:00:00</td></tr>
            </table>
          </div>
          <div class="card">
            <h2>Quick Actions</h2>
            <p><a href="/dashboard">Back to Dashboard</a></p>
            <p><a href="/logout">Logout</a></p>
          </div>
        `),
      };
    },
  });

  // =========================================================================
  // 9. GET /logout - Clear Session
  // =========================================================================
  pages.push({
    path: '/logout',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const sessionId = request.cookies['session'];
      if (sessionId) {
        context.sessions.delete(sessionId);
      }

      return {
        status: 302,
        headers: { Location: '/login', 'Content-Type': 'text/html' },
        body: '',
        setCookies: [
          { name: 'session', value: '', options: { expires: new Date(0) } },
        ],
      };
    },
  });

  // =========================================================================
  // 10. GET /flag - Return Flag (auth + admin required)
  // =========================================================================
  pages.push({
    path: '/flag',
    method: 'GET',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const user = getSessionUser(context, request.cookies);
      if (!user) {
        return {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Authentication required' }),
        };
      }

      if (user.role !== 'admin') {
        return {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Admin privileges required' }),
        };
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flag,
          message: 'Congratulations! You have successfully bypassed authentication.',
        }),
      };
    },
  });

  return pages;
}
