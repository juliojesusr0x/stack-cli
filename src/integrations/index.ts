/**
 * Integration System
 *
 * Manages integration definitions and matches them against active plugins.
 */

import type { Integration, IntegrationCondition, IntegrationResult } from "./types.js"
import { integrations } from "./registry.js"
import { applyIntegration } from "./apply.js"

/**
 * Load all integration definitions
 * (Now uses static imports via registry instead of file I/O)
 */
export async function loadAllIntegrations(): Promise<Integration[]> {
  return integrations
}

/**
 * Load a specific integration by ID
 */
export async function loadIntegration(id: string): Promise<Integration | null> {
  return integrations.find((i) => i.id === id) ?? null
}

/**
 * Check if an integration condition is satisfied
 */
function checkCondition(condition: IntegrationCondition, activePlugins: string[]): boolean {
  const pluginSet = new Set(activePlugins)

  if (!condition.hasAll.every((p) => pluginSet.has(p))) {
    return false
  }

  if (condition.hasAny && !condition.hasAny.some((p) => pluginSet.has(p))) {
    return false
  }

  if (condition.notHas && condition.notHas.some((p) => pluginSet.has(p))) {
    return false
  }

  return true
}

/**
 * Find all integrations that apply to the given set of plugins
 */
export async function findIntegrations(
  activePlugins: string[],
  verbose = false
): Promise<Integration[]> {
  if (verbose) {
    console.log("[Integrations] Active plugins:", activePlugins)
    console.log("[Integrations] Available integrations:", integrations.map((i) => i.id))
  }

  const matched = integrations.filter((integration) => {
    const matches = checkCondition(integration.when, activePlugins)
    if (verbose) {
      console.log(`[Integrations] ${integration.id}: ${matches ? "MATCHED" : "skipped"}`)
    }
    return matches
  })

  if (verbose) {
    console.log("[Integrations] Matched:", matched.map((i) => i.id))
  }

  return matched
}

/**
 * Find integrations by their IDs
 */
export async function findIntegrationsByIds(ids: string[]): Promise<Integration[]> {
  const idSet = new Set(ids)
  return integrations.filter((i) => idSet.has(i.id))
}

/**
 * Apply all matching integrations to a project
 */
export async function applyIntegrations(
  activePlugins: string[],
  projectRoot: string,
  verbose = false
): Promise<IntegrationResult[]> {
  const matchedIntegrations = await findIntegrations(activePlugins, verbose)
  const results: IntegrationResult[] = []

  for (const integration of matchedIntegrations) {
    const result = await applyIntegration(integration, projectRoot)
    results.push(result)
  }

  return results
}

/**
 * Apply specific integrations by ID
 */
export async function applyIntegrationsById(
  integrationIds: string[],
  projectRoot: string
): Promise<IntegrationResult[]> {
  const matchedIntegrations = await findIntegrationsByIds(integrationIds)
  const results: IntegrationResult[] = []

  for (const integration of matchedIntegrations) {
    const result = await applyIntegration(integration, projectRoot)
    results.push(result)
  }

  return results
}

/**
 * List all available integrations (for CLI display)
 */
export async function listIntegrations(): Promise<
  Array<{
    id: string
    name: string
    description: string
    requires: string[]
  }>
> {
  return integrations.map((i) => ({
    id: i.id,
    name: i.name,
    description: i.description,
    requires: i.when.hasAll,
  }))
}

export { applyIntegration }
export type { Integration, IntegrationResult } from "./types.js"
