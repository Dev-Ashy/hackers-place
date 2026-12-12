// ============================================================================
// EVENT BUS - Unit Tests
// ============================================================================

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/engine/EventBus.js';
import type { SimulationEvent } from '../src/types/events.js';

function createTestEvent(type: SimulationEvent['type'] = 'session-created'): SimulationEvent {
  return {
    type,
    sessionId: 'test-session' as any,
    machineId: 'test-machine' as any,
    userId: 'test-user' as any,
    timestamp: Date.now(),
  } as SimulationEvent;
}

describe('EventBus', () => {
  it('should emit and receive events', async () => {
    const bus = new EventBus();
    let received = false;

    bus.on('session-created', () => {
      received = true;
    });

    await bus.emit(createTestEvent('session-created'));
    assert.equal(received, true);
  });

  it('should support multiple handlers', async () => {
    const bus = new EventBus();
    let count = 0;

    bus.on('session-created', () => count++);
    bus.on('session-created', () => count++);
    bus.on('session-created', () => count++);

    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 3);
  });

  it('should unsubscribe handlers', async () => {
    const bus = new EventBus();
    let count = 0;

    const unsub = bus.on('session-created', () => count++);
    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 1);

    unsub();
    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 1); // Should not increase
  });

  it('should only fire once with once()', async () => {
    const bus = new EventBus();
    let count = 0;

    bus.once('session-created', () => count++);

    await bus.emit(createTestEvent('session-created'));
    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 1);
  });

  it('should filter events by type', async () => {
    const bus = new EventBus();
    let sessionEvents = 0;
    let commandEvents = 0;

    bus.onFiltered({ types: ['session-created'] }, () => sessionEvents++);
    bus.onFiltered({ types: ['command-executed'] }, () => commandEvents++);

    await bus.emit(createTestEvent('session-created'));
    await bus.emit({
      type: 'command-executed',
      sessionId: 'test' as any,
      command: 'ls',
      success: true,
      exitCode: 0,
      stateChanges: [],
      timestamp: Date.now(),
      duration: 100,
    });

    assert.equal(sessionEvents, 1);
    assert.equal(commandEvents, 1);
  });

  it('should maintain event history', async () => {
    const bus = new EventBus();

    await bus.emit(createTestEvent('session-created'));
    await bus.emit(createTestEvent('session-destroyed'));

    const history = bus.getHistory();
    assert.equal(history.length, 2);
    assert.equal(history[0].type, 'session-created');
    assert.equal(history[1].type, 'session-destroyed');
  });

  it('should limit history', async () => {
    const bus = new EventBus({ maxHistory: 5 });

    for (let i = 0; i < 10; i++) {
      await bus.emit(createTestEvent('session-created'));
    }

    assert.equal(bus.getHistory().length, 5);
  });

  it('should clear all handlers and history', async () => {
    const bus = new EventBus();
    let count = 0;

    bus.on('session-created', () => count++);
    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 1);
    assert.equal(bus.getHistory().length, 1);

    bus.clear();
    assert.equal(bus.getHistory().length, 0);

    await bus.emit(createTestEvent('session-created'));
    assert.equal(count, 1); // Should not increase after clear
  });
});
