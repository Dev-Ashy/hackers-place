// ============================================================================
// COOKIE JAR - Manages cookies across requests
// ============================================================================

export class CookieJar {
  private cookies: Map<string, Map<string, { value: string; expires?: number }>> = new Map();

  set(host: string, name: string, value: string, expires?: number): void {
    if (!this.cookies.has(host)) {
      this.cookies.set(host, new Map());
    }
    this.cookies.get(host)!.set(name, { value, expires });
  }

  get(host: string, name?: string): string | Record<string, string> | null {
    const hostCookies = this.cookies.get(host);
    if (!hostCookies) return null;
    if (name !== undefined) {
      const entry = hostCookies.get(name);
      if (!entry) return null;
      if (entry.expires && Date.now() > entry.expires) {
        hostCookies.delete(name);
        return null;
      }
      return entry.value;
    }
    const result: Record<string, string> = {};
    for (const [key, entry] of hostCookies) {
      if (!entry.expires || Date.now() <= entry.expires) {
        result[key] = entry.value;
      }
    }
    return result;
  }

  getAllForHost(host: string): Record<string, string> {
    const hostCookies = this.cookies.get(host);
    if (!hostCookies) return {};
    const result: Record<string, string> = {};
    for (const [key, entry] of hostCookies) {
      if (!entry.expires || Date.now() <= entry.expires) {
        result[key] = entry.value;
      }
    }
    return result;
  }

  remove(host: string, name?: string): void {
    if (name) {
      this.cookies.get(host)?.delete(name);
    } else {
      this.cookies.delete(host);
    }
  }

  clear(): void {
    this.cookies.clear();
  }

  get size(): number {
    let count = 0;
    for (const hostCookies of this.cookies.values()) {
      count += hostCookies.size;
    }
    return count;
  }
}
