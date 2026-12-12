export interface PersistenceAdapter {
  save(key: string, value: any): Promise<void>;
  load(key: string): Promise<any | null>;
  delete(key: string): Promise<void>;
  listKeys(pattern?: string): Promise<string[]>;
  clear(): Promise<void>;
}

export interface StorageBackend {
  name: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  save(key: string, value: any): Promise<void>;
  load(key: string): Promise<any | null>;
  delete(key: string): Promise<void>;
  listKeys(pattern?: string): Promise<string[]>;
  clear(): Promise<void>;
}

export class MemoryAdapter implements PersistenceAdapter {
  private store: Map<string, { value: any; expiresAt?: number }> = new Map();

  async save(key: string, value: any): Promise<void> {
    this.store.set(key, { value, expiresAt: undefined });
  }

  async load(key: string): Promise<any | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async listKeys(pattern?: string): Promise<string[]> {
    const keys = [...this.store.keys()];
    if (!pattern) return keys;
    return keys.filter(k => k.includes(pattern));
  }

  async clear(): Promise<void> {
    this.store.clear();
  }
}