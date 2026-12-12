export interface NetworkRequest {
  method: string;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody: string | null;
  status: number;
  responseHeaders: Record<string, string>;
  responseSize: number;
  duration: number;
  timestamp: number;
}

export class NetworkLog {
  private requests: NetworkRequest[] = [];

  addRequest(entry: NetworkRequest): void {
    this.requests.push(entry);
  }

  getAll(): NetworkRequest[] {
    return [...this.requests];
  }

  clear(): void {
    this.requests = [];
  }

  getLast(): NetworkRequest | null {
    return this.requests.length > 0 ? this.requests[this.requests.length - 1] : null;
  }

  getByStatus(status: number): NetworkRequest[] {
    return this.requests.filter(r => r.status === status);
  }

  getByMethod(method: string): NetworkRequest[] {
    return this.requests.filter(r => r.method.toUpperCase() === method.toUpperCase());
  }

  getFailed(): NetworkRequest[] {
    return this.requests.filter(r => r.status >= 400);
  }

  getTotalDuration(): number {
    return this.requests.reduce((sum, r) => sum + r.duration, 0);
  }

  getAverageDuration(): number {
    if (this.requests.length === 0) return 0;
    return this.getTotalDuration() / this.requests.length;
  }

  getSummary(): { totalRequests: number; totalDuration: number; avgDuration: number; byStatus: Record<number, number>; byMethod: Record<string, number> } {
    const byStatus: Record<number, number> = {};
    const byMethod: Record<string, number> = {};
    for (const r of this.requests) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byMethod[r.method] = (byMethod[r.method] || 0) + 1;
    }
    return {
      totalRequests: this.requests.length,
      totalDuration: this.getTotalDuration(),
      avgDuration: this.getAverageDuration(),
      byStatus,
      byMethod,
    };
  }

  get size(): number {
    return this.requests.length;
  }
}
