// ============================================================================
// EVENT BUS - Central event system for the simulation engine
// ============================================================================
// Event-driven architecture core. All state changes flow through here.
// Supports typed event handlers, filtering, and async handlers.
// ============================================================================

import type { SimulationEvent, EventHandler, EventFilter, SimulationEventType } from '../types/events.js';

export class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private history: SimulationEvent[] = [];
  private maxHistory: number;

  constructor(options: { maxHistory?: number } = {}) {
    this.maxHistory = options.maxHistory ?? 1000;
  }

  /**
   * Subscribe to a specific event type.
   * Returns an unsubscribe function.
   */
  on<T extends SimulationEvent>(
    type: T['type'],
    handler: EventHandler<T>
  ): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)!.add(handler as EventHandler);

    return () => {
      this.handlers.get(type)?.delete(handler as EventHandler);
    };
  }

  /**
   * Subscribe to all events matching a filter.
   */
  onFiltered(filter: EventFilter, handler: EventHandler): () => void {
    const wrapper: EventHandler = (event: SimulationEvent) => {
      if (filter.types && !filter.types.includes(event.type)) {
        return;
      }
      if (filter.sessionIds && 'sessionId' in event) {
        if (!filter.sessionIds.includes((event as any).sessionId)) {
          return;
        }
      }
      handler(event);
    };

    // Register for all relevant event types
    const types = filter.types ?? this.getAllEventTypes();
    const unsubscribes: (() => void)[] = [];

    for (const type of types) {
      unsubscribes.push(this.on(type, wrapper));
    }

    return () => {
      for (const unsub of unsubscribes) {
        unsub();
      }
    };
  }

  /**
   * Subscribe to an event type, but only fire once.
   */
  once<T extends SimulationEvent>(type: T['type'], handler: EventHandler<T>): () => void {
    const wrapper: EventHandler = (event: SimulationEvent) => {
      unsub();
      handler(event as T);
    };
    const unsub = this.on(type, wrapper);
    return unsub;
  }

  /**
   * Emit an event. Calls all matching handlers.
   */
  async emit(event: SimulationEvent): Promise<void> {
    // Add to history
    this.history.push(event);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    // Notify handlers
    const handlers = this.handlers.get(event.type);
    if (handlers) {
      for (const handler of handlers) {
        try {
          await handler(event);
        } catch (_err) {
          // Handler errors should not crash the engine
        }
      }
    }
  }

  /**
   * Get event history, optionally filtered.
   */
  getHistory(filter?: EventFilter): SimulationEvent[] {
    if (!filter) return [...this.history];

    return this.history.filter((event) => {
      if (filter.types && !filter.types.includes(event.type)) return false;
      if (filter.sessionIds && 'sessionId' in event) {
        if (!filter.sessionIds.includes((event as any).sessionId)) return false;
      }
      return true;
    });
  }

  /**
   * Clear all handlers and history.
   */
  clear(): void {
    this.handlers.clear();
    this.history = [];
  }

  /**
   * Get all registered event types.
   */
  private getAllEventTypes(): SimulationEventType[] {
    return Array.from(this.handlers.keys()) as SimulationEventType[];
  }

  /**
   * Get handler count for a specific event type.
   */
  getHandlerCount(type: string): number {
    return this.handlers.get(type)?.size ?? 0;
  }
}
