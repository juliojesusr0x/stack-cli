/**
 * Plugin Compatibility Checker
 * 
 * Validates that plugins in a configuration are compatible with each other.
 * 
 * Checks performed:
 * 1. Scope validation - frontend tools in frontend apps, backend in backend
 * 2. Category uniqueness - only one framework, bundler, orm, etc. per app
 * 3. Explicit incompatibilities - e.g., biome vs eslint+prettier
 * 4. Missing requirements - e.g., shadcn requires react and tailwind
 * 
 * Note: We don't require explicit "compatibleWith" declarations because
 * the category system already prevents invalid combinations (can't use
 * two frameworks, two bundlers, etc.)
 */

import type {
  Plugin,
  NormalizedAppConfig,
  CompatibilityResult,
  CompatibilityError,
  AppScope,
} from "../core/types.js"
import { extractToolsFromApp } from "../core/normalization.js"
import type { PluginRegistry } from "./registry.js"

/**
 * Check compatibility of all tools in an app configuration
 */
export function checkAppCompatibility(
  _appName: string,
  app: NormalizedAppConfig,
  registry: PluginRegistry
): CompatibilityResult {
  const errors: CompatibilityError[] = []
  const tools = extractToolsFromApp(app)
  const scope: AppScope = app.type === "frontend" ? "frontend" : "backend"

  // Get all plugins for the tools used
  const pluginMap = new Map<string, Plugin>()
  const missingPlugins: string[] = []

  for (const toolName of tools) {
    const plugin = registry.get(toolName)
    if (plugin) {
      pluginMap.set(toolName, plugin)
    } else {
      missingPlugins.push(toolName)
    }
  }

  // Error if any plugins are not found
  if (missingPlugins.length > 0) {
    errors.push({
      type: "missing_requirement",
      plugins: missingPlugins,
      message: `Unknown plugin(s): ${missingPlugins.join(", ")}`,
      suggestion: `Make sure these plugins are installed or check the spelling`,
    })
  }

  // Check 1: Scope validation (frontend tools in frontend app, etc.)
  for (const [toolName, plugin] of pluginMap) {
    if (!plugin.appliesTo.includes(scope)) {
      errors.push({
        type: "incompatible",
        plugins: [toolName],
        message: `"${toolName}" is not a valid ${scope} tool`,
        suggestion: `${toolName} applies to: ${plugin.appliesTo.join(", ")}`,
      })
    }
  }

  // Check 2: Category uniqueness (only one framework, one bundler, etc.)
  const categoryMap = new Map<string, string[]>()
  for (const [toolName, plugin] of pluginMap) {
    const existing = categoryMap.get(plugin.category) ?? []
    existing.push(toolName)
    categoryMap.set(plugin.category, existing)
  }

  for (const [category, toolNames] of categoryMap) {
    if (toolNames.length > 1) {
      errors.push({
        type: "category_conflict",
        plugins: toolNames,
        message: `Multiple ${category} plugins: ${toolNames.join(", ")}`,
        suggestion: `Only one ${category} is allowed per app. Remove one of them.`,
      })
    }
  }

  // Check 3: Explicit incompatibilities (e.g., biome vs eslint+prettier)
  for (const [toolName, plugin] of pluginMap) {
    if (plugin.incompatibleWith) {
      for (const incompatible of plugin.incompatibleWith) {
        if (tools.includes(incompatible)) {
          errors.push({
            type: "incompatible",
            plugins: [toolName, incompatible],
            message: `"${toolName}" is incompatible with "${incompatible}"`,
            suggestion: `Remove one of these plugins`,
          })
        }
      }
    }
  }

  // Check 4: Missing requirements (e.g., shadcn requires react, tailwind)
  for (const [toolName, plugin] of pluginMap) {
    if (plugin.requires) {
      for (const required of plugin.requires) {
        if (!tools.includes(required)) {
          errors.push({
            type: "missing_requirement",
            plugins: [toolName, required],
            message: `"${toolName}" requires "${required}" but it's not present`,
            suggestion: `Add "${required}" or remove "${toolName}"`,
          })
        }
      }
    }
  }

  if (errors.length > 0) {
    return { compatible: false, errors }
  }

  return { compatible: true }
}

/**
 * Format compatibility errors for display
 */
export function formatCompatibilityErrors(
  appName: string,
  errors: CompatibilityError[]
): string {
  const lines = [`Error: Plugin conflicts in app "${appName}"`, ""]

  for (const error of errors) {
    lines.push(`  - ${error.message}`)
    if (error.suggestion) {
      lines.push(`    ${error.suggestion}`)
    }
    lines.push("")
  }

  return lines.join("\n")
}
