export interface DownloadRecord {
  url: string;
  method: string;
  status: number;
  size: number;
  timestamp: number;
  mimeType: string;
}

export class DownloadSimulator {
  private downloads: DownloadRecord[] = [];

  recordDownload(url: string, method: string, status: number, body: string, mimeType: string): void {
    this.downloads.push({
      url,
      method,
      status,
      size: body.length,
      timestamp: Date.now(),
      mimeType,
    });
  }

  getAll(): DownloadRecord[] {
    return [...this.downloads];
  }

  clear(): void {
    this.downloads = [];
  }

  getLast(): DownloadRecord | null {
    return this.downloads.length > 0 ? this.downloads[this.downloads.length - 1] : null;
  }

  getTotalSize(): number {
    return this.downloads.reduce((sum, d) => sum + d.size, 0);
  }

  getCount(): number {
    return this.downloads.length;
  }

  getByMimeType(mimeType: string): DownloadRecord[] {
    return this.downloads.filter(d => d.mimeType === mimeType);
  }

  getSummary(): { totalDownloads: number; totalSize: number; mimeTypes: Record<string, number> } {
    const mimeTypes: Record<string, number> = {};
    for (const d of this.downloads) {
      mimeTypes[d.mimeType] = (mimeTypes[d.mimeType] || 0) + 1;
    }
    return {
      totalDownloads: this.downloads.length,
      totalSize: this.getTotalSize(),
      mimeTypes,
    };
  }
}
