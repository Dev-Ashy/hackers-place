// ============================================================================
// FLAG SYSTEM - Manages flag generation, validation, and capture
// ============================================================================

import crypto from 'node:crypto';
import type { Flag, FlagType, FlagId } from '../types/machine.js';
import { createId } from '../types/machine.js';

/**
 * Generate a flag with a unique ID and a random value.
 */
export function generateFlag(options: {
  name: string;
  type: FlagType;
  points: number;
  location: string;
  prefix?: string;
}): Flag {
  const prefix = options.prefix ?? 'CYBER';
  const randomValue = generateRandomString(32);

  return {
    id: createId<FlagId>(`flag-${options.name}-${Date.now()}`),
    name: options.name,
    value: `${prefix}{${randomValue}}`,
    type: options.type,
    points: options.points,
    location: options.location,
    isCaptured: false,
  };
}

/**
 * Validate a flag value against the expected value.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function validateFlag(submitted: string, expected: string): boolean {
  if (submitted.length !== expected.length) return false;

  let result = 0;
  for (let i = 0; i < submitted.length; i++) {
    result |= submitted.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Hash a flag for storage (flags are stored as hashes).
 */
export function hashFlag(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Create a flag from a known value (for room definitions).
 */
export function createFlag(options: {
  id?: string;
  name: string;
  value: string;
  type: FlagType;
  points: number;
  location: string;
}): Flag {
  return {
    id: options.id ? createId<FlagId>(options.id) : createId<FlagId>(`flag-${options.name}-${Date.now()}`),
    name: options.name,
    value: options.value,
    type: options.type,
    points: options.points,
    location: options.location,
    isCaptured: false,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateRandomString(length: number): string {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}
