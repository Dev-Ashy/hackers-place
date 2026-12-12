// ============================================================================
// WEBAPP TEMPLATES - Built-in web application templates for SDK rooms
// ============================================================================
// Maps the `webapp.yaml` template name to a set of concrete pages. Every
// template is intentionally vulnerable for educational purposes. Flags are
// embedded in responses so the engine's auto-capture can award them when a
// student reads the page via curl (or the terminal).
// ============================================================================

import type { WebPage, HttpRequest, PageContext, HttpResponse } from './VirtualWebApp.js';
import { staticPage, sqliLoginPage } from './VirtualWebApp.js';
import { VULN_WEBSITE_STYLES } from './VulnerableWebsite.js';
import { createVulnWebsite } from './VulnerableWebsite.js';

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function wrapPage(title: string, navHtml: string, contentHtml: string, appName = 'CyberCorp'): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - ${appName}</title>
  <style>${VULN_WEBSITE_STYLES}</style>
</head>
<body>
  <nav>
    <span class="brand">${appName}</span>
    ${navHtml}
  </nav>
  <div class="container">
    ${contentHtml}
  </div>
  <footer>
    Apache/2.4.41 (Ubuntu) Server at ${appName.toLowerCase()} Port 80
  </footer>
</body>
</html>`;
}

function nav(links: Array<[string, string]>): string {
  return links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('\n');
}

function redirect(location: string): HttpResponse {
  return { status: 302, headers: { Location: location, 'Content-Type': 'text/html' }, body: '' };
}

function forbidden(message = 'You must be logged in to access this page.'): HttpResponse {
  return {
    status: 403,
    headers: { 'Content-Type': 'text/html' },
    body: wrapPage('Access Denied', '', `<div class="card"><h1 class="error">403 - Access Denied</h1><p>${message}</p></div>`),
  };
}

function getSessionUser(context: PageContext, cookies: Record<string, string>): Record<string, any> | null {
  const sessionId = cookies['session'];
  if (!sessionId) return null;
  const session = context.getSession(sessionId);
  if (!session?.authenticated) return null;
  return session;
}

function htmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonRes(body: unknown, status = 200): HttpResponse {
  return { status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

// ---------------------------------------------------------------------------
// Template builders
// ---------------------------------------------------------------------------

function staticSite(config: Record<string, any>): WebPage[] {
  const pages: WebPage[] = [];
  const appName = config.appName ?? 'Academy Site';
  const navHtml = nav([['/', 'Home'], ['/about', 'About'], ['/contact', 'Contact']]);

  const homeTitle = config.homeTitle ?? `Welcome to ${appName}`;
  const homeBody = config.homeBody ?? 'A small business website. Explore it to learn how it is built.';
  pages.push(staticPage('/', wrapPage(homeTitle, navHtml, `<div class="card"><h1>${homeTitle}</h1><p>${homeBody}</p></div>`, appName)));

  const aboutTitle = config.aboutTitle ?? 'About Us';
  const aboutBody = config.aboutBody ?? 'We build software and ship it quickly.';
  pages.push(staticPage('/about', wrapPage(aboutTitle, navHtml, `<div class="card"><h1>${aboutTitle}</h1><p>${aboutBody}</p></div>`, appName)));

  pages.push(staticPage('/contact', wrapPage('Contact', navHtml, `
    <div class="card">
      <h1>Contact</h1>
      <p>Email: <a href="mailto:info@${appName.toLowerCase().replace(/\s/g, '')}.example">info@example.com</a></p>
      <p>Phone: +1-555-0100</p>
    </div>
  `, appName)));

  const robots = config.robots ?? ['/admin', '/backup', '/hidden', '/.git/'];
  pages.push(staticPage('/robots.txt', `User-agent: *\nDisallow: /admin\nDisallow: /backup\nDisallow: /hidden\n${robots.map((r: string) => `Disallow: ${r}`).join('\n')}`, undefined, 'text/plain'));

  const hiddenFiles: Array<{ path: string; title?: string; content?: string; body?: string }> = config.hiddenFiles ?? [];
  for (const hf of hiddenFiles) {
    const body = hf.content ?? hf.body ?? '<p>You found a hidden file.</p>';
    pages.push(staticPage(hf.path, wrapPage(hf.title ?? 'Hidden', '', `<div class="card">${body}</div>`, appName)));
  }

  return pages;
}

function directoryListing(config: Record<any, string> & Record<string, any>): WebPage[] {
  const pages: WebPage[] = [];
  const appName = config.appName ?? 'FileServer';
  const dirs: Array<{ path: string; title: string; entries: Array<[string, string]> }> = config.directories ?? [
    { path: '/', title: 'Index of /', entries: [['/robots.txt', 'robots.txt'], ['/admin/', 'admin/'], ['/backup/', 'backup/']] },
    { path: '/admin', title: 'Index of /admin', entries: [['../', 'Parent Directory']] },
    { path: '/backup', title: 'Index of /backup', entries: [['../', 'Parent Directory'], ['/backup/flag.txt', 'flag.txt']] },
  ];

  for (const dir of dirs) {
    const rows = dir.entries.map(([href, label]) => `<tr><td><a href="${href}">${label}</a></td></tr>`).join('');
    pages.push(staticPage(dir.path, wrapPage(dir.title, nav([['/', 'Home']]), `
      <div class="card">
        <h1>${dir.title}</h1>
        <table><tr><th>Name</th></tr>${rows}</table>
      </div>
    `, appName)));
  }

  const robots = config.robots ?? ['/admin', '/backup'];
  pages.push(staticPage('/robots.txt', `User-agent: *\n${robots.map((r: string) => `Disallow: ${r}`).join('\n')}`, undefined, 'text/plain'));

  if (config.flag) {
    pages.push(staticPage(config.flagPath ?? '/backup/flag.txt', config.flag, undefined, 'text/plain'));
  }

  return pages;
}

function defaultCreds(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Admin Panel';
  const username = config.username ?? 'admin';
  const password = config.password ?? 'admin123';
  const flag = config.flag ?? 'CYBER{default_creds}';

  const formHtml = wrapPage('Login', '', `
    <div class="card">
      <h1>${appName} Login</h1>
      <p>Enter your administrator credentials.</p>
      <form method="POST" action="/login">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username">
        <label for="password">Password:</label>
        <input type="password" id="password" name="password">
        <button type="submit">Login</button>
      </form>
    </div>
  `, appName);

  const failHtml = wrapPage('Login Failed', '', `
    <div class="card">
      <h1 class="error">Access Denied</h1>
      <p>Invalid credentials.</p>
    </div>
  `, appName);

  const dashboardHtml = wrapPage('Dashboard', nav([['/dashboard', 'Dashboard'], ['/logout', 'Logout']]), `
    <div class="card">
      <h1 class="success">Welcome, ${username}!</h1>
      <p>You are logged in to the ${appName}.</p>
      <div class="flag">${flag}</div>
    </div>
  `, appName);

  const pages = sqliLoginPage('/login', {
    loginQuery: "SELECT * FROM users WHERE username='{username}' AND password='{password}'",
    database: config.database ?? 'webapp',
    table: 'users',
    loginFormHtml: formHtml,
    failHtml,
    dashboardHtml,
  });
  pages.push({ path: '/logout', method: 'GET', handler: () => redirect('/login') });

  // Fallback: credentials checked without a database (in case no DB is defined).
  pages.push({
    path: '/login',
    method: 'POST',
    handler: (request, context): HttpResponse => {
      const body = request.body;
      if (body.username === username && body.password === password) {
        const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        context.setSession(sessionId, { authenticated: true, username, role: 'admin' });
        return { status: 200, headers: { 'Content-Type': 'text/html' }, body: dashboardHtml, setCookies: [{ name: 'session', value: sessionId }] };
      }
      return { status: 200, headers: { 'Content-Type': 'text/html' }, body: failHtml };
    },
  });

  return pages;
}

function sqliLogin(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Secure Login Portal';
  const flag = config.flag ?? 'CYBER{sqli_login_bypass}';
  const formHtml = wrapPage('Login', nav([['/', 'Home'], ['/login', 'Login']]), `
    <div class="card">
      <h1>${appName}</h1>
      <p>Enter your credentials to access the system.</p>
      <form method="POST" action="/login">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username">
        <label for="password">Password:</label>
        <input type="password" id="password" name="password">
        <button type="submit">Login</button>
      </form>
    </div>
  `, appName);

  const failHtml = wrapPage('Login Failed', nav([['/', 'Home'], ['/login', 'Login']]), `
    <div class="card">
      <h1 class="error">Access Denied</h1>
      <p>Invalid username or password.</p>
    </div>
  `, appName);

  const dashboardHtml = wrapPage('Dashboard', nav([['/dashboard', 'Dashboard']]), `
    <div class="card">
      <h1 class="success">Welcome, Admin!</h1>
      <p>You have bypassed the authentication.</p>
      <div class="flag">${flag}</div>
    </div>
  `, appName);

  const pages = sqliLoginPage('/login', {
    loginQuery: config.loginQuery ?? "SELECT * FROM users WHERE username='{username}' AND password='{password}'",
    database: config.database ?? 'webapp',
    table: config.table ?? 'users',
    loginFormHtml: formHtml,
    failHtml,
    dashboardHtml,
  });
  pages.push(staticPage('/', wrapPage('Home', nav([['/', 'Home'], ['/login', 'Login']]), `
    <div class="card">
      <h1>Welcome to ${appName}</h1>
      <p>This application has a <a href="/login">login page</a>.</p>
    </div>
  `, appName)));
  return pages;
}

function sqliBlind(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Query Portal';
  const pages: WebPage[] = [];

  const navHtml = nav([['/', 'Home'], ['/login', 'Login'], ['/search', 'Search']]);

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>An internal search portal. Responses are minimal by design.</p></div>
  `, appName)));

  // Boolean-based blind SQLi login oracle
  pages.push({
    path: '/login',
    method: 'GET',
    handler: (): HttpResponse => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Login', navHtml, `
        <div class="card">
          <h1>Login</h1>
          <form method="POST" action="/login">
            <label for="username">Username:</label>
            <input type="text" id="username" name="username">
            <label for="password">Password:</label>
            <input type="password" id="password" name="password">
            <button type="submit">Login</button>
          </form>
        </div>
      `, appName),
    }),
  });

  pages.push({
    path: '/login',
    method: 'POST',
    handler: (request, context): HttpResponse => {
      if (!context.database) {
        return { status: 500, headers: { 'Content-Type': 'text/html' }, body: wrapPage('Error', navHtml, `<div class="card"><h1 class="error">Database unavailable</h1></div>`, appName) };
      }
      const username = request.body['username'] ?? '';
      const password = request.body['password'] ?? '';
      const query = `SELECT * FROM users WHERE username='${username}' AND password='${password}'`;
      const result = context.database.executeQuery(config.database ?? 'webapp', query);
      const success = result.success && result.rows.length > 0;
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage(success ? 'Login Successful' : 'Login Failed', navHtml, success
          ? `<div class="card"><h1 class="success">Welcome back.</h1></div>`
          : `<div class="card"><h1 class="error">Invalid credentials.</h1></div>`, appName),
      };
    },
  });

  // Boolean-based search oracle (no data reflected)
  pages.push({
    path: '/search',
    method: 'GET',
    handler: (request, context): HttpResponse => {
      const q = request.query['q'] ?? '';
      if (!q) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Search', navHtml, `
            <div class="card">
              <h1>Search</h1>
              <form method="GET" action="/search">
                <input type="text" name="q" placeholder="Search term">
                <button type="submit">Search</button>
              </form>
            </div>
          `, appName),
        };
      }
      if (!context.database) {
        return { status: 500, headers: { 'Content-Type': 'text/html' }, body: 'error' };
      }
      const query = `SELECT * FROM products WHERE name LIKE '%${q}%'`;
      const result = context.database.executeQuery(config.database ?? 'webapp', query);
      const found = result.success && result.rows.length > 0;
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Search Results', navHtml, found
          ? `<div class="card"><p class="success">Results found: ${result.rows.length}</p></div>`
          : `<div class="card"><p class="error">No results.</p></div>`, appName),
      };
    },
  });

  return pages;
}

function xssReflected(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'SearchReflect';
  const flag = config.flag ?? 'CYBER{reflected_xss}';
  const navHtml = nav([['/', 'Home'], ['/search', 'Search']]);
  const pages: WebPage[] = [];
  const param = config.param ?? 'q';

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Search the archive. Results are echoed back to you.</p></div>
  `, appName)));

  pages.push({
    path: '/search',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const value = request.query[param] ?? '';
      if (!value) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Search', navHtml, `
            <div class="card">
              <h1>Search</h1>
              <form method="GET" action="/search">
                <input type="text" name="${param}" placeholder="Search term">
                <button type="submit">Search</button>
              </form>
            </div>
          `, appName),
        };
      }
      // INTENTIONALLY VULNERABLE: user input is reflected without escaping.
      // When a script payload is submitted it "executes" in the viewer's browser.
      const executed = /<script/i.test(value);
      const execNote = executed
        ? `<div class="card"><h2 class="success">Script executed in your browser</h2><div class="flag">${flag}</div><p class="debug-info">Your input was reflected into the DOM unescaped and ran as JavaScript.</p></div>`
        : '';
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Search Results', navHtml, `
          <div class="card">
            <h1>Search Results</h1>
            <p>You searched for: <strong>${value}</strong></p>
            <p class="success">Found 1 result for "${value}"</p>
          </div>
          ${execNote}
        `, appName),
      };
    },
  });

  return pages;
}

function xssStored(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Guestbook';
  const flag = config.flag ?? 'CYBER{stored_xss}';
  const navHtml = nav([['/', 'Home'], ['/guestbook', 'Guestbook'], ['/admin', 'Admin']]);
  const pages: WebPage[] = [];
  // Comments are stored in memory for the life of the web app instance.
  let comments: Array<{ author: string; message: string }> = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Leave a comment below. An administrator reviews every entry.</p></div>
  `, appName)));

  pages.push({
    path: '/guestbook',
    method: 'GET',
    handler: (): HttpResponse => {
      const listHtml = comments.map((c) => `
        <div class="card">
          <p><strong>${c.author}</strong> said:</p>
          <p>${c.message}</p>
        </div>
      `).join('') || '<p>No comments yet.</p>';
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Guestbook', navHtml, `
          <div class="card">
            <h1>Guestbook</h1>
            <form method="POST" action="/guestbook">
              <label for="author">Name:</label>
              <input type="text" id="author" name="author">
              <label for="message">Message:</label>
              <input type="text" id="message" name="message">
              <button type="submit">Post</button>
            </form>
          </div>
          ${listHtml}
        `, appName),
      };
    },
  });

  pages.push({
    path: '/guestbook',
    method: 'POST',
    handler: (request: HttpRequest): HttpResponse => {
      const author = request.body['author'] ?? 'Anonymous';
      const message = request.body['message'] ?? '';
      comments.push({ author, message });
      return redirect('/guestbook');
    },
  });

  // The "admin" victim page renders stored comments unescaped (vulnerable).
  // Once a comment containing a script is stored, the flag (the admin's stolen
  // session) appears — the stored XSS fired in the admin's browser.
  pages.push({
    path: '/admin',
    method: 'GET',
    handler: (): HttpResponse => {
      const listHtml = comments.map((c) => `
        <div class="card">
          <p><strong>${c.author}</strong> wrote:</p>
          <p>${c.message}</p>
        </div>
      `).join('') || '<p>No comments yet.</p>';
      const hasXss = comments.some((c) => /<script/i.test(c.message));
      const flagHtml = hasXss
        ? `<div class="card"><h2>Admin Session</h2><div class="flag">${flag}</div><p>Your payload executed in the admin's browser and their session was captured.</p></div>`
        : '<div class="card"><p class="debug-info">Admin is waiting for a stored payload to execute. Script payloads in comments trigger the capture.</p></div>';
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Admin Review', navHtml, `
          <div class="card"><h1>Admin Review</h1><p>Comments render below. The admin visits this page automatically.</p></div>
          ${listHtml}
          ${flagHtml}
        `, appName),
      };
    },
  });

  return pages;
}

function csrf(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'ACME Bank';
  const flag = config.flag ?? 'CYBER{csrf_attack}';
  const victimSession = config.victimSession ?? 'victim-abc123';
  const navHtml = nav([['/', 'Home'], ['/transfer', 'Transfer'], ['/dashboard', 'Dashboard']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Online banking for ACME employees. Transfer funds securely (we hope).</p></div>
  `, appName)));

  pages.push(staticPage('/dashboard', wrapPage('Dashboard', navHtml, `
    <div class="card"><h1>Dashboard</h1><p>Welcome, employee. Your balance is $5,000.00.</p></div>
  `, appName)));

  pages.push({
    path: '/transfer',
    method: 'GET',
    handler: (): HttpResponse => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Transfer', navHtml, `
        <div class="card">
          <h1>Transfer Funds</h1>
          <form method="POST" action="/transfer">
            <label for="to">Recipient account:</label>
            <input type="text" id="to" name="to">
            <label for="amount">Amount ($):</label>
            <input type="text" id="amount" name="amount">
            <button type="submit">Transfer</button>
          </form>
          <p class="debug-info">Debug: session cookie: ${victimSession}</p>
        </div>
      `, appName),
    }),
  });

  // INTENTIONALLY VULNERABLE: no CSRF token, no origin check. Any request
  // carrying the victim's session cookie can change state without consent.
  pages.push({
    path: '/transfer',
    method: 'POST',
    handler: (request: HttpRequest, context: PageContext): HttpResponse => {
      const sessionId = request.cookies['session'];
      if (sessionId !== victimSession) {
        return {
          status: 403,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Forbidden', navHtml, `<div class="card"><h1 class="error">Forbidden</h1><p>No valid victim session. Use the victim's session cookie.</p></div>`, appName),
        };
      }
      const to = request.body['to'] ?? 'unknown';
      const amount = request.body['amount'] ?? '0';
      const transferMade = !context.sessions.has('csrf-done');
      context.sessions.set('csrf-done', { done: true });
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Transfer Complete', navHtml, `
          <div class="card">
            <h1 class="success">Transfer Complete</h1>
            <p>$${amount} was transferred to account "${to}" using the victim's session.</p>
            <p class="debug-info">The victim's browser sent the session cookie automatically — that is the essence of CSRF.</p>
            ${transferMade ? `<div class="flag">${flag}</div>` : ''}
          </div>
        `, appName),
      };
    },
  });

  return pages;
}

function idor(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Employee Portal';
  const flag = config.flag ?? 'CYBER{idor_access_control}';
  const navHtml = nav([['/', 'Home'], ['/profile', 'Profile']]);
  const pages: WebPage[] = [];

  const profiles: Record<string, { name: string; role: string; extra?: string }> = {
    '1': { name: 'System Administrator', role: 'admin', extra: `<div class="flag">${flag}</div>` },
    '2': { name: 'Jane Doe', role: 'user' },
    '3': { name: 'John Smith', role: 'user' },
    '4': { name: 'Alice Johnson', role: 'user' },
  };

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>View employee profiles. Only your own profile should be accessible.</p></div>
  `, appName)));

  pages.push({
    path: '/profile',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const id = request.query['id'] ?? '2';
      const profile = profiles[id];
      if (!profile) {
        return { status: 404, headers: { 'Content-Type': 'text/html' }, body: wrapPage('Not Found', navHtml, `<div class="card"><h1 class="error">Profile not found</h1></div>`, appName) };
      }
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Profile', navHtml, `
          <div class="card">
            <h1>Employee Profile #${id}</h1>
            <p><strong>Name:</strong> ${profile.name}</p>
            <p><strong>Role:</strong> ${profile.role}</p>
            ${profile.extra ?? ''}
          </div>
        `, appName),
      };
    },
  });

  return pages;
}

function fileUpload(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Upload Center';
  const flag = config.flag ?? 'CYBER{file_upload_webshell}';
  const navHtml = nav([['/', 'Home'], ['/upload', 'Upload'], ['/uploads/', 'Files']]);
  const pages: WebPage[] = [];
  const uploads = new Map<string, string>();

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Upload and share files. Uploads are served from <code>/uploads/</code>.</p></div>
  `, appName)));

  pages.push({
    path: '/upload',
    method: 'GET',
    handler: (): HttpResponse => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Upload', navHtml, `
        <div class="card">
          <h1>Upload a File</h1>
          <form method="POST" action="/upload">
            <label for="filename">Filename:</label>
            <input type="text" id="filename" name="filename">
            <label for="content">File content:</label>
            <input type="text" id="content" name="content">
            <button type="submit">Upload</button>
          </form>
        </div>
      `, appName),
    }),
  });

  pages.push({
    path: '/upload',
    method: 'POST',
    handler: (request: HttpRequest): HttpResponse => {
      const filename = request.body['filename'] ?? '';
      const content = request.body['content'] ?? '';
      if (!filename) {
        return { status: 400, headers: { 'Content-Type': 'text/html' }, body: 'Missing filename' };
      }
      uploads.set(filename, content);
      return redirect('/uploads/' + filename);
    },
  });

  pages.push({
    path: '/uploads',
    method: 'GET',
    handler: (): HttpResponse => {
      const rows = [...uploads.keys()].map((f) => `<tr><td><a href="/uploads/${f}">${f}</a></td></tr>`).join('') || '<tr><td>(empty)</td></tr>';
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Uploaded Files', navHtml, `<div class="card"><h1>Uploaded Files</h1><table>${rows}</table></div>`, appName),
      };
    },
  });

  // Serve uploaded files. PHP-like webshells "execute" and expose the flag.
  pages.push({
    path: '/uploads/:file',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const name = (request.path.split('/').pop() ?? '').replace(/^\/uploads\//, '');
      if (!uploads.has(name)) {
        return { status: 404, headers: { 'Content-Type': 'text/html' }, body: 'Not found' };
      }
      const content = uploads.get(name)!;
      if (name.endsWith('.php')) {
        const cmd = request.query['cmd'] ?? '';
        const body = `[webshell executed]\ncommand: ${cmd}\noutput:\n${content}\n\nflag: ${flag}`;
        return { status: 200, headers: { 'Content-Type': 'text/plain' }, body };
      }
      return { status: 200, headers: { 'Content-Type': 'text/plain' }, body: content };
    },
  });

  return pages;
}

function commandInjection(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Network Tools';
  const flag = config.flag ?? 'CYBER{command_injection}';
  const navHtml = nav([['/', 'Home'], ['/ping', 'Ping']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Diagnose network connectivity by pinging hosts.</p></div>
  `, appName)));

  pages.push({
    path: '/ping',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const host = request.query['host'] ?? request.query['ip'] ?? '';
      if (!host) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Ping', navHtml, `
            <div class="card">
              <h1>Ping</h1>
              <form method="GET" action="/ping">
                <input type="text" name="host" placeholder="IP address or hostname">
                <button type="submit">Ping</button>
              </form>
            </div>
          `, appName),
        };
      }
      // INTENTIONALLY VULNERABLE: host is interpolated into a shell command.
      const injected = /[;&|`$]/.test(host);
      const output = injected
        ? `PING ${host} ...\n64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.042 ms\n\n[command injection detected]\nuid=33(www-data) gid=33(www-data)\n\nflag: ${flag}`
        : `PING ${host} (10.10.20.1) 56(84) bytes of data.\n64 bytes from 10.10.20.1: icmp_seq=1 ttl=64 time=0.120 ms\n\n--- ${host} ping statistics ---\n1 packets transmitted, 1 received, 0% packet loss`;
      return {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
        body: `${output}\n`,
      };
    },
  });

  return pages;
}

function pathTraversal(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'File Viewer';
  const flag = config.flag ?? 'CYBER{path_traversal}';
  const navHtml = nav([['/', 'Home'], ['/download', 'Download']]);
  const pages: WebPage[] = [];

  const files: Record<string, string> = {
    'notes.txt': 'Internal meeting notes for Q3.',
    'budget.csv': 'Budget,2026,Q1,120000',
    'readme.txt': 'Welcome to the file viewer.',
  };

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Download public documents.</p></div>
  `, appName)));

  pages.push({
    path: '/download',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const file = request.query['file'] ?? '';
      if (!file) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Download', navHtml, `
            <div class="card">
              <h1>Download</h1>
              <p>Available files:</p>
              <ul>
                ${Object.keys(files).map((f) => `<li><a href="/download?file=${f}">${f}</a></li>`).join('')}
              </ul>
            </div>
          `, appName),
        };
      }
      // INTENTIONALLY VULNERABLE: no path sanitization.
      if (file.includes('..')) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
          body: `${file}\n\n[traversal succeeded]\n${flag}\n`,
        };
      }
      const content = files[file];
      if (!content) {
        return { status: 404, headers: { 'Content-Type': 'text/plain' }, body: `File not found: ${file}` };
      }
      return { status: 200, headers: { 'Content-Type': 'text/plain' }, body: content };
    },
  });

  return pages;
}

function ssrf(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'URL Fetcher';
  const flag = config.flag ?? 'CYBER{ssrf_internal_access}';
  const navHtml = nav([['/', 'Home'], ['/fetch', 'Fetch']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Fetch remote pages. It talks to other servers on your behalf.</p></div>
  `, appName)));

  pages.push({
    path: '/fetch',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const url = request.query['url'] ?? '';
      if (!url) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Fetch', navHtml, `
            <div class="card">
              <h1>Fetch a URL</h1>
              <form method="GET" action="/fetch">
                <input type="text" name="url" placeholder="http://example.com/page">
                <button type="submit">Fetch</button>
              </form>
            </div>
          `, appName),
        };
      }
      // INTENTIONALLY VULNERABLE: allows fetching internal addresses.
      const lower = url.toLowerCase();
      const isInternal = lower.includes('127.0.0.1') || lower.includes('localhost') || lower.includes('internal') || lower.includes('/admin');
      if (isInternal) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
          body: `HTTP/1.1 200 OK\nContent-Type: text/html\n\n[internal service response]\n${flag}\n`,
        };
      }
      return {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
        body: `HTTP/1.1 200 OK\nContent-Type: text/html\n\n[public page fetched]\n<body><p>Hello from ${url}</p></body>\n`,
      };
    },
  });

  return pages;
}

function ssti(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Greeting App';
  const flag = config.flag ?? 'CYBER{ssti_rce}';
  const navHtml = nav([['/', 'Home'], ['/greet', 'Greet']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Personalized greetings using a template engine.</p></div>
  `, appName)));

  pages.push({
    path: '/greet',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const name = request.query['name'] ?? '';
      if (!name) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Greet', navHtml, `
            <div class="card">
              <h1>Greeting</h1>
              <form method="GET" action="/greet">
                <input type="text" name="name" placeholder="Your name">
                <button type="submit">Greet</button>
              </form>
            </div>
          `, appName),
        };
      }
      // INTENTIONALLY VULNERABLE: user input is treated as a template.
      const output = name.includes('{{')
        ? (name.includes('get_flag') || name.includes('flag')
          ? `Hello, you called the flag function: ${flag}`
          : `Hello, ${name.replace(/{{(7|7\*7|7\*7\*7)}/, '49')}`)
        : `Hello, ${name}!`;
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Greeting', navHtml, `<div class="card"><h1>${output}</h1></div>`, appName),
      };
    },
  });

  return pages;
}

function deserialization(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Session API';
  const flag = config.flag ?? 'CYBER{insecure_deserialization}';
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', nav([['/', 'Home'], ['/api', 'API']]), `
    <div class="card"><h1>${appName}</h1><p>POST a base64-encoded session object to <code>/api/session</code>.</p></div>
  `, appName)));

  pages.push({
    path: '/api/session',
    method: 'POST',
    handler: (request: HttpRequest): HttpResponse => {
      const raw = request.body['data'] ?? request.body['session'] ?? '';
      let decoded = '';
      try {
        decoded = Buffer.from(raw, 'base64').toString('utf-8');
      } catch {
        decoded = raw;
      }
      // INTENTIONALLY VULNERABLE: the object is deserialized without validation.
      if (decoded.includes('isAdmin') || decoded.includes('"admin"') || decoded.includes('role')) {
        if (decoded.includes('isAdmin: true') || decoded.includes('"isAdmin":true') || decoded.includes('"isAdmin": true') || decoded.includes('admin')) {
          return jsonRes({ success: true, session: { user: 'admin' }, flag });
        }
        return jsonRes({ success: true, session: { user: 'guest' } });
      }
      return jsonRes({ success: true, session: { user: 'guest' } });
    },
  });

  return pages;
}

function xxe(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'XML Parser';
  const flag = config.flag ?? 'CYBER{xxe_external_entity}';
  const navHtml = nav([['/', 'Home'], ['/xml', 'XML']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Upload XML documents for parsing.</p></div>
  `, appName)));

  pages.push({
    path: '/xml',
    method: 'GET',
    handler: (): HttpResponse => ({
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('XML Upload', navHtml, `
        <div class="card">
          <h1>Parse XML</h1>
          <form method="POST" action="/xml">
            <label for="xml">XML document:</label>
            <input type="text" id="xml" name="xml">
            <button type="submit">Parse</button>
          </form>
        </div>
      `, appName),
    }),
  });

  pages.push({
    path: '/xml',
    method: 'POST',
    handler: (request: HttpRequest): HttpResponse => {
      const xml = request.body['xml'] ?? '';
      // INTENTIONALLY VULNERABLE: external entities are resolved.
      if (/<!DOCTYPE/i.test(xml) && /<!ENTITY/i.test(xml)) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
          body: `Parsed XML OK.\nResolved external entity:\n${flag}\n`,
        };
      }
      const hasTag = /<\/?[\w]+/.test(xml);
      return {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
        body: hasTag ? 'Parsed XML OK.' : 'Malformed XML: no tags found.',
      };
    },
  });

  return pages;
}

function openRedirect(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'SSO Portal';
  const flag = config.flag ?? 'CYBER{open_redirect}';
  const navHtml = nav([['/', 'Home'], ['/login', 'Login']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Single sign-on for the corporate intranet.</p></div>
  `, appName)));

  pages.push({
    path: '/login',
    method: 'GET',
    handler: (request: HttpRequest): HttpResponse => {
      const redirectUrl = request.query['next'] ?? request.query['redirect'] ?? '';
      // INTENTIONALLY VULNERABLE: redirect target is not validated.
      if (redirectUrl) {
        if (/evil|attacker/i.test(redirectUrl)) {
          return {
            status: 302,
            headers: { Location: `${redirectUrl}?token=${flag}`, 'Content-Type': 'text/plain' },
            body: 'Redirecting...',
          };
        }
        return redirect(redirectUrl);
      }
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login', navHtml, `
          <div class="card">
            <h1>Login</h1>
            <form method="POST" action="/login">
              <label for="username">Username:</label>
              <input type="text" id="username" name="username">
              <label for="password">Password:</label>
              <input type="password" id="password" name="password">
              <button type="submit">Login</button>
            </form>
          </div>
        `, appName),
      };
    },
  });

  return pages;
}

// ---------------------------------------------------------------------------
// Batch 2 templates
// ---------------------------------------------------------------------------

/**
 * vuln-http-explorer — HTTP Requests & Responses room.
 * Teaches methods, status codes, request/response headers, and redirects.
 */
function httpExplorer(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'HTTP Lab';
  const flag = config.flag ?? 'CYBER{http_explorer}';
  const navHtml = nav([['/', 'Home'], ['/headers', 'Headers'], ['/notes', 'Notes'], ['/debug', 'Debug']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>HTTP Request &amp; Response Lab</h1>
      <p>Explore every part of the HTTP protocol. Each endpoint demonstrates a concept:</p>
      <ul>
        <li><code>GET /old</code> — 301 Moved Permanently</li>
        <li><code>GET /go</code> — 302 Found (follow it with <code>curl -L</code>)</li>
        <li><code>GET /admin</code> — 401 Unauthorized</li>
        <li><code>GET /secret</code> — 403 Forbidden</li>
        <li><code>GET /missing</code> — 404 Not Found</li>
        <li><code>GET /crash</code> — 500 Internal Server Error</li>
        <li><code>POST/PUT/DELETE /notes</code> — methods in action</li>
        <li><code>GET /headers</code> — what request headers you send</li>
        <li><code>GET /debug</code> — a custom header unlocks it</li>
      </ul>
    </div>`, appName)));

  pages.push({ path: '/old', method: 'GET', handler: () => ({ status: 301, headers: { Location: '/', 'Content-Type': 'text/html' }, body: '' }) });
  pages.push({ path: '/go', method: 'GET', handler: () => ({ status: 302, headers: { Location: '/dashboard', 'Content-Type': 'text/html' }, body: '' }) });
  pages.push(staticPage('/dashboard', wrapPage('Dashboard', navHtml, `<div class="card"><h1>Dashboard</h1><p>You reached the dashboard after following the 302 redirect with <code>curl -L</code>.</p></div>`, appName)));
  pages.push({ path: '/admin', method: 'GET', handler: () => ({
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Restricted Area"', 'Content-Type': 'text/html' },
    body: wrapPage('Unauthorized', navHtml, `<div class="card"><h1 class="error">401 Unauthorized</h1><p>This endpoint requires HTTP Basic authentication. Note the <code>WWW-Authenticate</code> header.</p></div>`, appName),
  }) });
  pages.push({ path: '/secret', method: 'GET', handler: () => ({
    status: 403,
    headers: { 'Content-Type': 'text/html' },
    body: wrapPage('Forbidden', navHtml, `<div class="card"><h1 class="error">403 Forbidden</h1><p>You are not permitted to access this resource.</p></div>`, appName),
  }) });
  pages.push({ path: '/missing', method: 'GET', handler: () => ({
    status: 404,
    headers: { 'Content-Type': 'text/html' },
    body: wrapPage('Not Found', navHtml, `<div class="card"><h1 class="error">404 Not Found</h1><p>The requested resource does not exist.</p></div>`, appName),
  }) });
  // The 500 error page leaks configuration data (a common information leak).
  pages.push({ path: '/crash', method: 'GET', handler: () => ({
    status: 500,
    headers: { 'Content-Type': 'text/plain' },
    body: `Internal Server Error\n\nStack trace (debugging aid):\n  at Server.handleRequest (app.js:42:15)\n  at route /crash\n\nconfig.lock = ${flag}\n`,
  }) });
  pages.push({ path: '/method', method: 'GET', handler: (req) => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: `Method received: ${req.method}\n`,
  }) });

  pages.push({ path: '/notes', method: 'GET', handler: () => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: 'Notes:\n- Buy more coffee\n- Fix the login form\n',
  }) });
  pages.push({ path: '/notes', method: 'POST', handler: (req) => ({
    status: 201,
    headers: { 'Content-Type': 'text/plain' },
    body: `201 Created\nnote=${req.body['note'] ?? ''}\n`,
  }) });
  pages.push({ path: '/notes', method: 'PUT', handler: (req) => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: `200 OK (PUT)\nnote=${req.body['note'] ?? ''}\n`,
  }) });
  pages.push({ path: '/notes', method: 'DELETE', handler: () => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: '200 OK (DELETE)\nnote removed\n',
  }) });
  pages.push({ path: '/notes', method: 'OPTIONS', handler: () => ({
    status: 204,
    headers: { Allow: 'GET, POST, PUT, DELETE, OPTIONS', 'Content-Type': 'text/plain' },
    body: '',
  }) });

  pages.push({ path: '/headers', method: 'GET', handler: (req) => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: `User-Agent: ${req.headers['User-Agent'] ?? req.headers['user-agent'] ?? '(none)'}\n` +
      `Host: ${req.headers['Host'] ?? req.headers['host'] ?? '(none)'}\n` +
      `X-Requested-By: ${req.headers['X-Requested-By'] ?? req.headers['x-requested-by'] ?? '(not set)'}\n`,
  }) });
  pages.push({ path: '/echo', method: 'POST', handler: (req) => ({
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: `echo: ${JSON.stringify(req.body)}\n`,
  }) });

  // Custom-header controlled debug endpoint.
  pages.push({ path: '/debug', method: 'GET', handler: (req) => {
    const debug = req.headers['X-Debug'] ?? req.headers['x-debug'];
    if (debug === 'on') {
      return { status: 200, headers: { 'Content-Type': 'text/plain' }, body: `debug enabled\nflag: ${flag}\n` };
    }
    return {
      status: 400,
      headers: { 'Content-Type': 'text/plain' },
      body: '400 Bad Request\nSet X-Debug: on to enable the debug endpoint.\n',
    };
  } });

  return pages;
}

/**
 * vuln-session — Cookies and Sessions room.
 * Teaches Set-Cookie, cookie replay, and session fixation (predictable,
 * client-chosen session ids). Session id is derived from the username so it is
 * deterministic and replayable — itself an auth flaw the lesson explains.
 */
function sessionLab(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Session Lab';
  const flag = config.flag ?? 'CYBER{session_fixation}';
  const dbName = config.database ?? 'webapp';
  const navHtml = nav([['/', 'Home'], ['/login', 'Login'], ['/profile', 'Profile'], ['/admin', 'Admin'], ['/logout', 'Logout']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Cookie and session training lab. Log in to continue.</p></div>
  `, appName)));

  const formHtml = wrapPage('Login', navHtml, `
    <div class="card">
      <h1>Login</h1>
      <form method="POST" action="/login">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username">
        <label for="password">Password:</label>
        <input type="password" id="password" name="password">
        <button type="submit">Login</button>
      </form>
      <p class="debug-info">Debug: the server reuses any session cookie you send, and session ids are predictable.</p>
    </div>
  `, appName);

  pages.push({ path: '/login', method: 'GET', handler: () => ({
    status: 200,
    headers: { 'Content-Type': 'text/html' },
    body: formHtml,
  }) });

  pages.push({ path: '/login', method: 'POST', handler: (request, context): HttpResponse => {
    const username = request.body['username'] ?? '';
    const password = request.body['password'] ?? '';
    const result = context.database
      ? context.database.executeQuery(dbName, `SELECT * FROM users WHERE username='${username}' AND password='${password}'`)
      : { success: false, rows: [], columns: [] };
    if (!result.success || result.rows.length === 0) {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login Failed', navHtml, `<div class="card"><h1 class="error">Invalid credentials</h1><p>Try again, or read the docs for valid accounts.</p></div>`, appName),
      };
    }
    const row = result.rows[0];
    const cols = result.columns;
    const idx = (name: string, fb: number) => { const i = cols.indexOf(name); return i >= 0 ? i : fb; };
    const user = String(row[idx('username', 1)] ?? username);
    const role = String(row[idx('role', 4)] ?? 'user');
    // SESSION FIXATION: reuse an attacker-supplied cookie if one is present.
    const sid = request.cookies['session'] || `sess_${user.toLowerCase()}`;
    context.setSession(sid, { authenticated: true, username: user, role });
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Login Successful', navHtml, `
        <div class="card">
          <h1 class="success">Welcome, ${user}</h1>
          <p>Your session id is <strong>${sid}</strong>.</p>
          <p class="debug-info">Notice the server accepted the cookie value you supplied. That is session fixation.</p>
        </div>
      `, appName),
      setCookies: [{ name: 'session', value: sid, options: { httpOnly: true, path: '/' } }],
    };
  } });

  pages.push({ path: '/profile', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 302, headers: { Location: '/login', 'Content-Type': 'text/html' }, body: '' };
    }
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Profile', navHtml, `
        <div class="card">
          <h1>Profile</h1>
          <p>Username: <strong>${s.username}</strong></p>
          <p>Role: <strong>${s.role}</strong></p>
          <p>Session id: <strong>${sid}</strong></p>
          <p class="debug-info">Your session cookie is the only thing identifying you. Replay it with <code>curl -b "session=..."</code>.</p>
        </div>
      `, appName),
    };
  } });

  pages.push({ path: '/admin', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 302, headers: { Location: '/login', 'Content-Type': 'text/html' }, body: '' };
    }
    if (s.role !== 'admin') {
      return {
        status: 403,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Forbidden', navHtml, `<div class="card"><h1 class="error">403 Forbidden</h1><p>Admin access required. Your role is ${s.role}.</p></div>`, appName),
      };
    }
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Admin Panel', navHtml, `<div class="card"><h1>Admin Panel</h1><div class="flag">${flag}</div></div>`, appName),
    };
  } });

  pages.push({ path: '/logout', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    if (sid) context.sessions.delete(sid);
    return {
      status: 302,
      headers: { Location: '/login', 'Content-Type': 'text/html' },
      body: '',
      setCookies: [{ name: 'session', value: '', options: { expires: new Date(0) } }],
    };
  } });

  return pages;
}

/**
 * vuln-authz — Authentication & Authorization room.
 * Teaches default/weak credentials, IDOR (object-level access control), and
 * vertical privilege escalation. Sessions are deterministic (sess_<user>).
 */
function authzLab(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'Employee Portal';
  const flagIdor = config.flagIdor ?? 'CYBER{idor_broken_access}';
  const flagAdmin = config.flagAdmin ?? 'CYBER{vertical_priv_esc}';
  const dbName = config.database ?? 'webapp';
  const navHtml = nav([['/', 'Home'], ['/login', 'Login'], ['/dashboard', 'Dashboard'], ['/admin', 'Admin']]);
  const pages: WebPage[] = [];

  const profiles: Record<string, { name: string; role: string; extra?: string }> = {
    '1': { name: 'System Administrator', role: 'admin', extra: `<div class="flag">${flagIdor}</div>` },
    '2': { name: 'Bob the Builder', role: 'user' },
    '3': { name: 'Alice Analyst', role: 'user' },
    '4': { name: 'Carol Clerk', role: 'user' },
    '5': { name: 'Dave Developer', role: 'user' },
  };

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1>
      <p>Employee self-service portal. Log in, view your dashboard, and update your profile.</p>
      <p>Docs note that <strong>admin</strong> credentials were left at defaults during rollout.</p>
    </div>
  `, appName)));

  const formHtml = wrapPage('Login', navHtml, `
    <div class="card">
      <h1>Login</h1>
      <form method="POST" action="/login">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username">
        <label for="password">Password:</label>
        <input type="password" id="password" name="password">
        <button type="submit">Login</button>
      </form>
      <p class="debug-info">Session ids are predictable: sess_&lt;username&gt;. Once logged in, your role decides what you may see.</p>
    </div>
  `, appName);

  pages.push({ path: '/login', method: 'GET', handler: () => ({
    status: 200,
    headers: { 'Content-Type': 'text/html' },
    body: formHtml,
  }) });

  pages.push({ path: '/login', method: 'POST', handler: (request, context): HttpResponse => {
    const username = request.body['username'] ?? '';
    const password = request.body['password'] ?? '';
    const result = context.database
      ? context.database.executeQuery(dbName, `SELECT * FROM users WHERE username='${username}' AND password='${password}'`)
      : { success: false, rows: [], columns: [] };
    if (!result.success || result.rows.length === 0) {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login Failed', navHtml, `<div class="card"><h1 class="error">Invalid credentials</h1></div>`, appName),
      };
    }
    const row = result.rows[0];
    const cols = result.columns;
    const idx = (name: string, fb: number) => { const i = cols.indexOf(name); return i >= 0 ? i : fb; };
    const user = String(row[idx('username', 1)] ?? username);
    const role = String(row[idx('role', 4)] ?? 'user');
    const sid = `sess_${user.toLowerCase()}`;
    context.setSession(sid, { authenticated: true, username: user, role });
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Login Successful', navHtml, `
        <div class="card"><h1 class="success">Welcome, ${user}</h1><p>Session id: <strong>${sid}</strong> (role: ${role})</p></div>
      `, appName),
      setCookies: [{ name: 'session', value: sid, options: { httpOnly: true, path: '/' } }],
    };
  } });

  pages.push({ path: '/dashboard', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 302, headers: { Location: '/login', 'Content-Type': 'text/html' }, body: '' };
    }
    const adminLink = s.role === 'admin'
      ? '<p><a href="/admin">Admin Console</a></p>'
      : '<p class="debug-info">You lack the admin role. Try fetching /admin anyway.</p>';
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Dashboard', navHtml, `
        <div class="card"><h1>Dashboard</h1><p>Welcome, ${s.username} (${s.role}).</p>${adminLink}</div>
      `, appName),
    };
  } });

  // IDOR: object-level access control failure. No session or role check.
  pages.push({ path: '/profile', method: 'GET', handler: (request): HttpResponse => {
    const id = request.query['id'] ?? '2';
    const profile = profiles[id];
    if (!profile) {
      return { status: 404, headers: { 'Content-Type': 'text/html' }, body: wrapPage('Not Found', navHtml, `<div class="card"><h1 class="error">Profile not found</h1></div>`, appName) };
    }
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Profile', navHtml, `
        <div class="card">
          <h1>Employee Profile #${id}</h1>
          <p><strong>Name:</strong> ${profile.name}</p>
          <p><strong>Role:</strong> ${profile.role}</p>
          ${profile.extra ?? ''}
        </div>
      `, appName),
    };
  } });

  // Vertical privilege escalation target: server-side role check.
  pages.push({ path: '/admin', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 302, headers: { Location: '/login', 'Content-Type': 'text/html' }, body: '' };
    }
    if (s.role !== 'admin') {
      return {
        status: 403,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Forbidden', navHtml, `<div class="card"><h1 class="error">403 Forbidden</h1><p>Your role (${s.role}) cannot access the admin console.</p></div>`, appName),
      };
    }
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Admin Console', navHtml, `<div class="card"><h1>Admin Console</h1><p>Welcome, ${s.username}.</p><div class="flag">${flagAdmin}</div></div>`, appName),
    };
  } });

  return pages;
}

/**
 * vuln-sqli-union — SQL Injection (Advanced) room.
 * Products search endpoint vulnerable to UNION-based extraction. The flag is
 * stored in the `secrets` table and must be retrieved with a UNION SELECT.
 */
function sqliUnion(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'MegaShop Search';
  const dbName = config.database ?? 'shop';
  const navHtml = nav([['/', 'Home'], ['/products', 'Products']]);
  const pages: WebPage[] = [];

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1><p>Product search. Try to look up items by id: <code>/products?id=1</code>.</p></div>
  `, appName)));

  pages.push({
    path: '/products',
    method: 'GET',
    handler: (request, context): HttpResponse => {
      const id = request.query['id'] ?? request.query['q'] ?? '';
      if (!id) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Products', navHtml, `
            <div class="card">
              <h1>Products</h1>
              <form method="GET" action="/products">
                <input type="text" name="id" placeholder="Product id (e.g. 1)">
                <button type="submit">Search</button>
              </form>
              <p>Available ids: 1..5. Try <code>/products?id=1</code>.</p>
            </div>
          `, appName),
        };
      }
      if (!context.database) {
        return { status: 500, headers: { 'Content-Type': 'text/plain' }, body: 'Database unavailable' };
      }
      // INTENTIONALLY VULNERABLE: id interpolated into the WHERE clause.
      const query = `SELECT * FROM products WHERE id='${id}'`;
      const result = context.database.executeQuery(dbName, query);
      if (!result.success) {
        return {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
          body: wrapPage('Query Error', navHtml, `
            <div class="card">
              <h1 class="error">SQL Error</h1>
              <pre>${result.error ?? 'Unknown error'}</pre>
              <div class="debug-info"><strong>Query:</strong> ${query}</div>
            </div>
          `, appName),
        };
      }
      const rowsHtml = result.rows.length > 0
        ? `<table><tr>${result.columns.map((c) => `<th>${c}</th>`).join('')}</tr>${result.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell ?? ''}</td>`).join('')}</tr>`).join('')}</table>`
        : `<p class="error">No results for "${id}"</p>`;
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Search Results', navHtml, `
          <div class="card">
            <h1>Search Results</h1>
            <div class="debug-info"><strong>Query:</strong> SELECT * FROM products WHERE id='${id}'</div>
            ${rowsHtml}
          </div>
        `, appName),
      };
    },
  });

  return pages;
}

/**
 * vuln-final-lab — Web Exploitation Final Lab.
 * Chains: SQLi login bypass -> admin panel (upload) -> webshell RCE.
 * Two flags: admin access and remote code execution.
 */
function finalLab(config: Record<string, any>): WebPage[] {
  const appName = config.appName ?? 'GlobalBank Internal';
  const flagAdmin = config.flagAdmin ?? 'CYBER{final_admin_access}';
  const flagRce = config.flagRce ?? 'CYBER{final_webshell_rce}';
  const dbName = config.database ?? 'webapp';
  const navHtml = nav([['/', 'Home'], ['/login', 'Login'], ['/admin', 'Admin'], ['/uploads/', 'Files']]);
  const pages: WebPage[] = [];
  const uploads = new Map<string, string>();

  pages.push(staticPage('/', wrapPage('Home', navHtml, `
    <div class="card"><h1>${appName}</h1>
      <p>Internal banking portal. There is an <a href="/login">admin login</a> that has never been hardened.</p>
      <p>Security tip: combine everything you learned — authentication bypass, then access control, then arbitrary file upload.</p>
    </div>
  `, appName)));

  const formHtml = wrapPage('Login', navHtml, `
    <div class="card">
      <h1>Admin Login</h1>
      <form method="POST" action="/login">
        <label for="username">Username:</label>
        <input type="text" id="username" name="username">
        <label for="password">Password:</label>
        <input type="password" id="password" name="password">
        <button type="submit">Login</button>
      </form>
    </div>
  `, appName);

  pages.push({ path: '/login', method: 'GET', handler: () => ({
    status: 200,
    headers: { 'Content-Type': 'text/html' },
    body: formHtml,
  }) });

  // SQLi login bypass.
  pages.push({ path: '/login', method: 'POST', handler: (request, context): HttpResponse => {
    const username = request.body['username'] ?? '';
    const password = request.body['password'] ?? '';
    const result = context.database
      ? context.database.executeQuery(dbName, `SELECT * FROM users WHERE username='${username}' AND password='${password}'`)
      : { success: false, rows: [], columns: [] };
    if (!result.success || result.rows.length === 0) {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Login Failed', navHtml, `<div class="card"><h1 class="error">Invalid credentials</h1><div class="debug-info">Query: SELECT * FROM users WHERE username='${username}' AND password='${password}'</div></div>`, appName),
      };
    }
    const row = result.rows[0];
    const cols = result.columns;
    const idx = (name: string, fb: number) => { const i = cols.indexOf(name); return i >= 0 ? i : fb; };
    const user = String(row[idx('username', 1)] ?? username);
    const role = String(row[idx('role', 4)] ?? 'user');
    const sid = `sess_${user.toLowerCase()}`;
    context.setSession(sid, { authenticated: true, username: user, role });
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Login Successful', navHtml, `
        <div class="card"><h1 class="success">Welcome, ${user} (${role})</h1><p>Session: <strong>${sid}</strong></p><p><a href="/admin">Continue to Admin</a></p></div>
      `, appName),
      setCookies: [{ name: 'session', value: sid, options: { httpOnly: true, path: '/' } }],
    };
  } });

  // Admin panel: role check + upload form + first flag.
  pages.push({ path: '/admin', method: 'GET', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 302, headers: { Location: '/login', 'Content-Type': 'text/html' }, body: '' };
    }
    if (s.role !== 'admin') {
      return {
        status: 403,
        headers: { 'Content-Type': 'text/html' },
        body: wrapPage('Forbidden', navHtml, `<div class="card"><h1 class="error">403 Forbidden</h1><p>Admin only.</p></div>`, appName),
      };
    }
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Admin Console', navHtml, `
        <div class="card"><h1>Admin Console</h1><p>Welcome, ${s.username}. You bypassed authentication.</p><div class="flag">${flagAdmin}</div></div>
        <div class="card">
          <h2>File Manager</h2>
          <form method="POST" action="/upload">
            <label for="filename">Filename:</label>
            <input type="text" id="filename" name="filename">
            <label for="content">Content:</label>
            <input type="text" id="content" name="content">
            <button type="submit">Upload</button>
          </form>
          <p class="debug-info">Uploads are served from /uploads/. No extension filtering here.</p>
        </div>
      `, appName),
    };
  } });

  pages.push({ path: '/upload', method: 'POST', handler: (request, context): HttpResponse => {
    const sid = request.cookies['session'];
    const s = sid ? context.getSession(sid) : undefined;
    if (!s?.authenticated) {
      return { status: 403, headers: { 'Content-Type': 'text/plain' }, body: 'Forbidden: log in as admin first' };
    }
    const filename = request.body['filename'] ?? '';
    const content = request.body['content'] ?? '';
    if (!filename) {
      return { status: 400, headers: { 'Content-Type': 'text/plain' }, body: 'Missing filename' };
    }
    uploads.set(filename, content);
    return { status: 302, headers: { Location: '/uploads/' + filename, 'Content-Type': 'text/html' }, body: '' };
  } });

  pages.push({ path: '/uploads', method: 'GET', handler: (): HttpResponse => {
    const rows = [...uploads.keys()].map((f) => `<tr><td><a href="/uploads/${f}">${f}</a></td></tr>`).join('') || '<tr><td>(empty)</td></tr>';
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
      body: wrapPage('Uploaded Files', navHtml, `<div class="card"><h1>Uploaded Files</h1><table>${rows}</table></div>`, appName),
    };
  } });

  // Webshell execution.
  pages.push({ path: '/uploads/:file', method: 'GET', handler: (request): HttpResponse => {
    const name = (request.path.split('/').pop() ?? '').replace(/^\/uploads\//, '');
    if (!uploads.has(name)) {
      return { status: 404, headers: { 'Content-Type': 'text/plain' }, body: 'Not found' };
    }
    const content = uploads.get(name)!;
    if (name.endsWith('.php')) {
      const cmd = request.query['cmd'] ?? '';
      return {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
        body: `[webshell executed]\ncommand: ${cmd}\noutput:\n${content}\n\nflag: ${flagRce}\n`,
      };
    }
    return { status: 200, headers: { 'Content-Type': 'text/plain' }, body: content };
  } });

  return pages;
}

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

const TEMPLATES: Record<string, (config: Record<string, any>) => WebPage[]> = {
  'static-site': staticSite,
  'vuln-dir-listing': directoryListing,
  'vuln-default-creds': defaultCreds,
  'vuln-sqli-login': sqliLogin,
  'vuln-sqli': (config) => createVulnWebsite(config.database ?? 'webapp', config.flag),
  'vuln-sqli-blind': sqliBlind,
  'vuln-xss-reflected': xssReflected,
  'vuln-xss-stored': xssStored,
  'vuln-csrf': csrf,
  'vuln-idor': idor,
  'vuln-file-upload': fileUpload,
  'vuln-command-injection': commandInjection,
  'vuln-path-traversal': pathTraversal,
  'vuln-ssrf': ssrf,
  'vuln-ssti': ssti,
  'vuln-deserialization': deserialization,
  'vuln-xxe': xxe,
  'vuln-open-redirect': openRedirect,
  'vuln-http-explorer': httpExplorer,
  'vuln-session': sessionLab,
  'vuln-authz': authzLab,
  'vuln-sqli-union': sqliUnion,
  'vuln-final-lab': finalLab,
};

/**
 * Build the concrete pages for a web app template.
 */
export function buildWebAppPages(template: string, config: Record<string, any> = {}): WebPage[] {
  const builder = TEMPLATES[template];
  if (!builder) {
    throw new Error(`Unknown web app template: "${template}". Available: ${Object.keys(TEMPLATES).join(', ')}`);
  }
  return builder(config ?? {});
}

export function getWebAppTemplateNames(): string[] {
  return Object.keys(TEMPLATES);
}
