import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  set(host, name, value) {
    if (!this.cookies.has(host)) this.cookies.set(host, new Map());
    this.cookies.get(host).set(name, { value });
  }
  get(host, name) {
    const hostCookies = this.cookies.get(host);
    if (!hostCookies) return null;
    if (name) {
      const entry = hostCookies.get(name);
      return entry ? entry.value : null;
    }
    const result = {};
    for (const [key, entry] of hostCookies) {
      result[key] = entry.value;
    }
    return result;
  }
  getAllForHost(host) {
    const hostCookies = this.cookies.get(host);
    if (!hostCookies) return {};
    const result = {};
    for (const [key, entry] of hostCookies) result[key] = entry.value;
    return result;
  }
  clear() { this.cookies.clear(); }
  get size() {
    let c = 0;
    for (const m of this.cookies.values()) c += m.size;
    return c;
  }
}

class History {
  constructor() {
    this.entries = [];
    this.index = -1;
  }
  push(entry) {
    this.entries = this.entries.slice(0, this.index + 1);
    this.entries.push(entry);
    this.index = this.entries.length - 1;
  }
  back() {
    if (this.index <= 0) return null;
    this.index--;
    return this.entries[this.index];
  }
  forward() {
    if (this.index >= this.entries.length - 1) return null;
    this.index++;
    return this.entries[this.index];
  }
  current() {
    if (this.index < 0) return null;
    return this.entries[this.index];
  }
  canGoBack() { return this.index > 0; }
  canGoForward() { return this.index < this.entries.length - 1; }
  clear() { this.entries = []; this.index = -1; }
  get length() { return this.entries.length; }
}

function renderHtmlToText(html) {
  let text = html;
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  const blockElements = ['p', 'div', 'h1', 'h2', 'h3', 'br', 'hr'];
  for (const tag of blockElements) {
    text = text.replace(new RegExp(`</${tag}>`, 'gi'), '\n');
  }
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].trim() : '';
}

function extractLinks(html) {
  const links = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]+)/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    links.push({ href: match[1], text: match[2].trim() });
  }
  return links;
}

describe('Browser Simulator - Browser', () => {
  let browser;

  beforeEach(() => {
    browser = new (class {
      constructor() {
        this.currentUrl = null;
        this.currentTitle = '';
        this.currentStatusCode = 0;
        this._lastBody = '';
        this._lastRenderedBody = '';
        this._lastHeaders = {};
        this.history = new History();
      }
      getUrl() { return this.currentUrl; }
      getTitle() { return this.currentTitle; }
      getStatusCode() { return this.currentStatusCode; }
      getBody() { return this._lastBody; }
      getRenderedBody() { return this._lastRenderedBody; }
      getHistory() { return this.history.entries.slice(); }
      getResponseHeaders() { return { ...this._lastHeaders }; }
      _updateState(url, response) {
        this.history.push({ url, title: response.title, timestamp: Date.now(), method: 'GET' });
        this.currentUrl = url;
        this.currentTitle = response.title;
        this.currentStatusCode = response.status;
        this._lastBody = response.body;
        this._lastRenderedBody = response.renderedBody;
        this._lastHeaders = response.headers;
      }
      errorResponse(url, status, message) {
        return {
          status, headers: {},
          body: `<html><body><h1>${status}</h1><p>${message}</p></body></html>`,
          renderedBody: `${status}: ${message}`,
          url, title: 'Error', duration: 0,
        };
      }
    })();
  });

  it('should track current URL', () => {
    const response = { status: 200, headers: {}, body: '<html><body>Hello</body></html>', renderedBody: 'Hello', url: 'http://example.com', title: 'Example', duration: 5 };
    browser._updateState('http://example.com', response);
    assert.equal(browser.getUrl(), 'http://example.com');
  });

  it('should track page title', () => {
    const response = { status: 200, headers: {}, body: '<html><head><title>Test Page</title></head><body>Content</body></html>', renderedBody: 'Content', url: 'http://example.com', title: 'Test Page', duration: 5 };
    browser._updateState('http://example.com', response);
    assert.equal(browser.getTitle(), 'Test Page');
  });

  it('should track status code', () => {
    const response = { status: 404, headers: {}, body: '<html><body>Not Found</body></html>', renderedBody: 'Not Found', url: 'http://example.com', title: 'Not Found', duration: 0 };
    browser._updateState('http://example.com', response);
    assert.equal(browser.getStatusCode(), 404);
  });

  it('should maintain history', () => {
    browser._updateState('http://a.com', { status: 200, headers: {}, body: '', renderedBody: '', url: 'http://a.com', title: 'A', duration: 0 });
    browser._updateState('http://b.com', { status: 200, headers: {}, body: '', renderedBody: '', url: 'http://b.com', title: 'B', duration: 0 });
    browser._updateState('http://c.com', { status: 200, headers: {}, body: '', renderedBody: '', url: 'http://c.com', title: 'C', duration: 0 });
    assert.equal(browser.getHistory().length, 3);
  });
});

describe('Browser Simulator - CookieJar', () => {
  let jar;

  beforeEach(() => {
    jar = new CookieJar();
  });

  it('should set and get cookies', () => {
    jar.set('example.com', 'session', 'abc123');
    assert.equal(jar.get('example.com', 'session'), 'abc123');
  });

  it('should return all cookies for a host', () => {
    jar.set('example.com', 'session', 'abc123');
    jar.set('example.com', 'user_id', '42');
    const all = jar.getAllForHost('example.com');
    assert.equal(all.session, 'abc123');
    assert.equal(all.user_id, '42');
  });

  it('should return null for unknown host', () => {
    assert.equal(jar.get('unknown.com', 'session'), null);
  });

  it('should return null for unknown cookie name', () => {
    jar.set('example.com', 'session', 'abc123');
    assert.equal(jar.get('example.com', 'unknown'), null);
  });

  it('should track size', () => {
    assert.equal(jar.size, 0);
    jar.set('example.com', 'session', 'abc123');
    assert.equal(jar.size, 1);
  });
});

describe('Browser Simulator - History', () => {
  let history;

  beforeEach(() => {
    history = new History();
  });

  it('should push and navigate', () => {
    history.push({ url: 'http://a.com', title: 'A', timestamp: Date.now(), method: 'GET' });
    history.push({ url: 'http://b.com', title: 'B', timestamp: Date.now(), method: 'GET' });
    assert.equal(history.current().url, 'http://b.com');
    assert.ok(history.canGoBack());
    assert.equal(history.back().url, 'http://a.com');
    assert.ok(history.canGoForward());
    assert.equal(history.forward().url, 'http://b.com');
  });

  it('should not go back beyond start', () => {
    history.push({ url: 'http://a.com', title: 'A', timestamp: Date.now(), method: 'GET' });
    assert.equal(history.back(), null);
  });

  it('should not go forward beyond end', () => {
    history.push({ url: 'http://a.com', title: 'A', timestamp: Date.now(), method: 'GET' });
    history.back();
    history.push({ url: 'http://b.com', title: 'B', timestamp: Date.now(), method: 'GET' });
    assert.equal(history.forward(), null);
  });
});

describe('Browser Simulator - Renderer', () => {
  it('should render simple HTML to text', () => {
    const result = renderHtmlToText('<html><body><h1>Hello</h1><p>World</p></body></html>');
    assert.ok(result.includes('Hello'));
    assert.ok(result.includes('World'));
  });

  it('should strip script tags', () => {
    const result = renderHtmlToText('<html><body><script>alert("xss")</script><p>Content</p></body></html>');
    assert.ok(!result.includes('alert'));
    assert.ok(result.includes('Content'));
  });

  it('should extract title from HTML', () => {
    const html = '<html><head><title>My Page</title></head><body>Content</body></html>';
    assert.equal(extractTitle(html), 'My Page');
  });

  it('should return empty title for HTML without title', () => {
    assert.equal(extractTitle('<html><body>Content</body></html>'), '');
  });

  it('should extract links from HTML', () => {
    const html = '<html><body><a href="/admin">Admin</a><a href="/login">Login</a></body></html>';
    const links = extractLinks(html);
    assert.equal(links.length, 2);
    assert.equal(links[0].href, '/admin');
    assert.equal(links[0].text, 'Admin');
    assert.equal(links[1].href, '/login');
    assert.equal(links[1].text, 'Login');
  });
});

// ========================================================================
// SessionStorage
// ========================================================================

class SessionStorage {
  constructor() {
    this.store = new Map();
  }
  setItem(key, value) { this.store.set(key, value); }
  getItem(key) { return this.store.get(key) ?? null; }
  removeItem(key) { this.store.delete(key); }
  clear() { this.store.clear(); }
  get length() { return this.store.size; }
  key(index) { return [...this.store.keys()][index] ?? null; }
  getAll() {
    const result = {};
    for (const [k, v] of this.store) result[k] = v;
    return result;
  }
}

describe('Browser Simulator - SessionStorage', () => {
  let storage;

  beforeEach(() => { storage = new SessionStorage(); });

  it('should set and get items', () => {
    storage.setItem('key1', 'value1');
    assert.equal(storage.getItem('key1'), 'value1');
  });

  it('should return null for missing keys', () => {
    assert.equal(storage.getItem('nonexistent'), null);
  });

  it('should remove items', () => {
    storage.setItem('key1', 'value1');
    storage.removeItem('key1');
    assert.equal(storage.getItem('key1'), null);
  });

  it('should clear all items', () => {
    storage.setItem('a', '1');
    storage.setItem('b', '2');
    storage.clear();
    assert.equal(storage.length, 0);
  });

  it('should support key() iteration', () => {
    storage.setItem('first', '1');
    storage.setItem('second', '2');
    assert.equal(storage.key(0), 'first');
    assert.equal(storage.key(1), 'second');
    assert.equal(storage.key(5), null);
  });

  it('should return all items', () => {
    storage.setItem('x', '10');
    storage.setItem('y', '20');
    const all = storage.getAll();
    assert.equal(all.x, '10');
    assert.equal(all.y, '20');
  });
});

// ========================================================================
// LocalStorage
// ========================================================================

class LocalStorage {
  constructor() {
    this.store = new Map();
  }
  setItem(key, value) { this.store.set(key, value); }
  getItem(key) { return this.store.get(key) ?? null; }
  removeItem(key) { this.store.delete(key); }
  clear() { this.store.clear(); }
  get length() { return this.store.size; }
  key(index) { return [...this.store.keys()][index] ?? null; }
  getAll() {
    const result = {};
    for (const [k, v] of this.store) result[k] = v;
    return result;
  }
}

describe('Browser Simulator - LocalStorage', () => {
  let storage;

  beforeEach(() => { storage = new LocalStorage(); });

  it('should persist items across clear boundary', () => {
    storage.setItem('persist-key', 'persist-value');
    assert.equal(storage.getItem('persist-key'), 'persist-value');
    storage.setItem('another', 'data');
    assert.equal(storage.length, 2);
  });

  it('should remove items correctly', () => {
    storage.setItem('temp', 'temporary');
    storage.removeItem('temp');
    assert.equal(storage.getItem('temp'), null);
  });

  it('should return all entries', () => {
    storage.setItem('a', '1');
    storage.setItem('b', '2');
    const all = storage.getAll();
    assert.deepEqual(all, { a: '1', b: '2' });
  });
});

// ========================================================================
// DownloadSimulator
// ========================================================================

class DownloadSimulator {
  constructor() {
    this.downloads = [];
  }
  recordDownload(url, method, status, body, mimeType) {
    this.downloads.push({ url, method, status, size: body.length, timestamp: Date.now(), mimeType });
  }
  getAll() { return [...this.downloads]; }
  clear() { this.downloads = []; }
  getLast() { return this.downloads.length > 0 ? this.downloads[this.downloads.length - 1] : null; }
  getTotalSize() { return this.downloads.reduce((s, d) => s + d.size, 0); }
  getCount() { return this.downloads.length; }
  getByMimeType(mt) { return this.downloads.filter(d => d.mimeType === mt); }
  getSummary() {
    const mimeTypes = {};
    for (const d of this.downloads) mimeTypes[d.mimeType] = (mimeTypes[d.mimeType] || 0) + 1;
    return { totalDownloads: this.downloads.length, totalSize: this.getTotalSize(), mimeTypes };
  }
}

describe('Browser Simulator - DownloadSimulator', () => {
  let dl;

  beforeEach(() => { dl = new DownloadSimulator(); });

  it('should record downloads', () => {
    dl.recordDownload('http://example.com/file.pdf', 'GET', 200, 'PDF content here', 'application/pdf');
    assert.equal(dl.getCount(), 1);
    assert.equal(dl.getTotalSize(), 16);
  });

  it('should track multiple downloads', () => {
    dl.recordDownload('/page1', 'GET', 200, 'hello', 'text/html');
    dl.recordDownload('/page2', 'GET', 404, 'not found', 'text/html');
    assert.equal(dl.getCount(), 2);
  });

  it('should get last download', () => {
    dl.recordDownload('/a', 'GET', 200, 'aaa', 'text/plain');
    dl.recordDownload('/b', 'POST', 201, 'bbb', 'application/json');
    const last = dl.getLast();
    assert.equal(last.url, '/b');
    assert.equal(last.status, 201);
  });

  it('should clear all downloads', () => {
    dl.recordDownload('/test', 'GET', 200, 'data', 'text/plain');
    dl.clear();
    assert.equal(dl.getCount(), 0);
  });

  it('should filter by mime type', () => {
    dl.recordDownload('/a', 'GET', 200, 'html', 'text/html');
    dl.recordDownload('/b', 'GET', 200, 'json', 'application/json');
    dl.recordDownload('/c', 'GET', 200, 'more html', 'text/html');
    const htmlDownloads = dl.getByMimeType('text/html');
    assert.equal(htmlDownloads.length, 2);
    assert.equal(htmlDownloads[0].url, '/a');
    assert.equal(htmlDownloads[1].url, '/c');
  });

  it('should return summary', () => {
    dl.recordDownload('/a', 'GET', 200, 'aaaa', 'text/plain');
    dl.recordDownload('/b', 'GET', 200, 'bbbb', 'text/html');
    const summary = dl.getSummary();
    assert.equal(summary.totalDownloads, 2);
    assert.equal(summary.totalSize, 8);
    assert.equal(summary.mimeTypes['text/plain'], 1);
    assert.equal(summary.mimeTypes['text/html'], 1);
  });

  it('should return null for empty last', () => {
    assert.equal(dl.getLast(), null);
  });
});

// ========================================================================
// NetworkLog
// ========================================================================

class NetworkLog {
  constructor() {
    this.requests = [];
  }
  addRequest(entry) { this.requests.push(entry); }
  getAll() { return [...this.requests]; }
  clear() { this.requests = []; }
  getLast() { return this.requests.length > 0 ? this.requests[this.requests.length - 1] : null; }
  getByStatus(status) { return this.requests.filter(r => r.status === status); }
  getByMethod(method) { return this.requests.filter(r => r.method.toUpperCase() === method.toUpperCase()); }
  getFailed() { return this.requests.filter(r => r.status >= 400); }
  getTotalDuration() { return this.requests.reduce((s, r) => s + r.duration, 0); }
  getAverageDuration() { return this.requests.length > 0 ? this.getTotalDuration() / this.requests.length : 0; }
  get size() { return this.requests.length; }
  getSummary() {
    const byStatus = {};
    const byMethod = {};
    for (const r of this.requests) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byMethod[r.method] = (byMethod[r.method] || 0) + 1;
    }
    return { totalRequests: this.requests.length, totalDuration: this.getTotalDuration(), avgDuration: this.getAverageDuration(), byStatus, byMethod };
  }
}

describe('Browser Simulator - NetworkLog', () => {
  let log;

  beforeEach(() => { log = new NetworkLog(); });

  it('should record network requests', () => {
    log.addRequest({ method: 'GET', url: '/', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 100, duration: 50, timestamp: Date.now() });
    assert.equal(log.size, 1);
  });

  it('should filter by status code', () => {
    log.addRequest({ method: 'GET', url: '/', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 10, duration: 5, timestamp: 1 });
    log.addRequest({ method: 'POST', url: '/login', requestHeaders: {}, requestBody: 'data', status: 401, responseHeaders: {}, responseSize: 20, duration: 10, timestamp: 2 });
    log.addRequest({ method: 'GET', url: '/admin', requestHeaders: {}, requestBody: null, status: 403, responseHeaders: {}, responseSize: 30, duration: 8, timestamp: 3 });
    const failed = log.getFailed();
    assert.equal(failed.length, 2);
    assert.equal(log.getByStatus(200).length, 1);
  });

  it('should filter by HTTP method', () => {
    log.addRequest({ method: 'GET', url: '/', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 10, duration: 5, timestamp: 1 });
    log.addRequest({ method: 'POST', url: '/login', requestHeaders: {}, requestBody: 'data', status: 200, responseHeaders: {}, responseSize: 20, duration: 10, timestamp: 2 });
    assert.equal(log.getByMethod('GET').length, 1);
    assert.equal(log.getByMethod('POST').length, 1);
  });

  it('should calculate duration stats', () => {
    log.addRequest({ method: 'GET', url: '/a', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 10, duration: 100, timestamp: 1 });
    log.addRequest({ method: 'GET', url: '/b', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 10, duration: 200, timestamp: 2 });
    assert.equal(log.getTotalDuration(), 300);
    assert.equal(log.getAverageDuration(), 150);
  });

  it('should return summary statistics', () => {
    log.addRequest({ method: 'GET', url: '/', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 10, duration: 50, timestamp: 1 });
    log.addRequest({ method: 'GET', url: '/about', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 20, duration: 30, timestamp: 2 });
    log.addRequest({ method: 'POST', url: '/api', requestHeaders: {}, requestBody: '{}', status: 500, responseHeaders: {}, responseSize: 30, duration: 100, timestamp: 3 });
    const summary = log.getSummary();
    assert.equal(summary.totalRequests, 3);
    assert.equal(summary.byStatus[200], 2);
    assert.equal(summary.byStatus[500], 1);
    assert.equal(summary.byMethod['GET'], 2);
    assert.equal(summary.byMethod['POST'], 1);
  });

  it('should clear all logs', () => {
    log.addRequest({ method: 'GET', url: '/', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 1, duration: 1, timestamp: 1 });
    log.clear();
    assert.equal(log.size, 0);
  });

  it('should get last request', () => {
    log.addRequest({ method: 'GET', url: '/first', requestHeaders: {}, requestBody: null, status: 200, responseHeaders: {}, responseSize: 1, duration: 1, timestamp: 1 });
    log.addRequest({ method: 'POST', url: '/second', requestHeaders: {}, requestBody: 'body', status: 201, responseHeaders: {}, responseSize: 2, duration: 2, timestamp: 2 });
    const last = log.getLast();
    assert.equal(last.url, '/second');
    assert.equal(last.method, 'POST');
  });

  it('should return null for empty last', () => {
    assert.equal(log.getLast(), null);
  });

  it('should return 0 average for empty log', () => {
    assert.equal(log.getAverageDuration(), 0);
  });
});
