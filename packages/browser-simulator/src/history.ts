// ============================================================================
// NAVIGATION HISTORY - Tracks browser back/forward navigation
// ============================================================================

import type { NavigationEntry } from './types.js';

export class History {
  private entries: NavigationEntry[] = [];
  private index: number = -1;
  private maxSize: number;

  constructor(maxSize?: number) {
    this.maxSize = maxSize ?? 50;
  }

  push(entry: NavigationEntry): void {
    // Remove any forward entries if we're not at the end
    if (this.index < this.entries.length - 1) {
      this.entries = this.entries.slice(0, this.index + 1);
    }
    this.entries.push(entry);
    if (this.entries.length > this.maxSize) {
      this.entries.shift();
    } else {
      this.index = this.entries.length - 1;
    }
  }

  back(): NavigationEntry | null {
    if (this.index <= 0) return null;
    this.index--;
    return this.entries[this.index];
  }

  forward(): NavigationEntry | null {
    if (this.index >= this.entries.length - 1) return null;
    this.index++;
    return this.entries[this.index];
  }

  current(): NavigationEntry | null {
    if (this.index < 0 || this.index >= this.entries.length) return null;
    return this.entries[this.index];
  }

  canGoBack(): boolean {
    return this.index > 0;
  }

  canGoForward(): boolean {
    return this.index < this.entries.length - 1;
  }

  getAll(): NavigationEntry[] {
    return [...this.entries];
  }

  get length(): number {
    return this.entries.length;
  }

  getIndex(): number {
    return this.index;
  }

  clear(): void {
    this.entries = [];
    this.index = -1;
  }
}
