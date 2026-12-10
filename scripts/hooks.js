/**
 * TECHNOVATION Extension Hooks
 * Central registry for future platform integrations without modifying core UI files.
 *
 * Supported hook slots:
 * - "accounts"    -> Header slot (#hook-accounts-slot) for sign-in / user profile UI
 * - "ads"         -> Home catalog banner slot (#hook-ads-slot)
 * - "leaderboard" -> Game player panel slot (#hook-leaderboard-slot)
 * - "analytics"   -> Footer / event tracking hook (#hook-analytics-slot)
 *
 * Events emitted via emitHook(eventName, payload):
 * - "platform:ready"   -> { page: "home" | "game" }
 * - "catalog:loaded"   -> { count: number }
 * - "game:launch"      -> { slug: string, title: string }
 * - "game:error"       -> { slug: string, reason: string }
 */

const listeners = new Map();

export function onHook(eventName, handler) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }
  listeners.get(eventName).add(handler);
  return () => listeners.get(eventName)?.delete(handler);
}

export function emitHook(eventName, payload = {}) {
  const handlers = listeners.get(eventName);
  if (!handlers) return;
  for (const fn of handlers) {
    try {
      fn(payload);
    } catch (err) {
      console.warn(`[TECHNOVATION Hook:${eventName}]`, err);
    }
  }
}

export function getHookSlot(slotName) {
  return document.querySelector(`[data-hook="${slotName}"]`);
}

window.TechnovationHooks = { onHook, emitHook, getHookSlot };
