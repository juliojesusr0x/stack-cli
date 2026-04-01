/**
 * Plugin Catalog - Central Export
 * 
 * Aggregates all plugins from frontend, backend, and shared categories.
 */

import { frontendPlugins } from "./frontend/index.js"
import { backendPlugins } from "./backend/index.js"
import { sharedPlugins } from "./shared/index.js"
import type { CatalogPlugin } from "../define-plugin.js"

export const allPlugins: CatalogPlugin[] = [
  ...frontendPlugins,
  ...backendPlugins,
  ...sharedPlugins,
]

export function getPlugin(name: string): CatalogPlugin | undefined {
  return allPlugins.find(p => p.name === name)
}

export function getPluginsByCategory(category: string): CatalogPlugin[] {
  return allPlugins.filter(p => p.category === category)
}

export function getPluginsByScope(scope: "frontend" | "backend"): CatalogPlugin[] {
  return allPlugins.filter(p => p.appliesTo.includes(scope))
}

export function listPluginNames(): string[] {
  return allPlugins.map(p => p.name)
}

export { frontendPlugins, backendPlugins, sharedPlugins }
export default allPlugins
