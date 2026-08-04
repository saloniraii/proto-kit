/**
 * Unique Page Indicator (UPI) generator
 * Format: {routePattern}:{sessionId}
 * Example: /plans/:id:abc-123
 *
 * Uses the same sessionId as the x-tab-id header for consistency across all instrumentation.
 */

import { sessionId } from "utilities/session"

/**
 * Gets the current route path, safely handling Web Worker contexts where window is undefined
 */
export function getCurrentRoute(): string {
  if (typeof window !== "undefined" && window.location) {
    return window.location.pathname
  }
  // Fallback for Web Workers or other contexts without window
  return "/worker"
}

export function getCurrentUPI(routePattern?: string): string {
  const route = routePattern || getCurrentRoute()
  return `${route}:${sessionId}`
}
