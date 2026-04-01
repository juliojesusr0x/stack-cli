/**
 * Plugin Definition Helpers
 * 
 * Provides type-safe helpers for defining plugins in the catalog.
 */

import type { Plugin, PluginCategory, AppScope, ScaffoldCommand, InstallCommand } from "../core/types.js"

// ============================================================================
// Extended Plugin Categories
// ============================================================================

export type ExtendedPluginCategory =
  | PluginCategory
  | "meta-framework"
  | "routing"
  | "forms"
  | "validation"
  | "ui"
  | "animation"
  | "i18n"
  | "cache"
  | "auth"
  | "queue"
  | "email"
  | "logging"
  | "storage"
  | "docs"
  | "testing"
  | "e2eTesting"
  | "linting"
  | "formatting"

// ============================================================================
// Plugin Definition Input (simplified for catalog files)
// ============================================================================

export type PluginDefinition = {
  name: string
  version?: string
  category: ExtendedPluginCategory
  appliesTo: AppScope[]
  
  compatibleWith?: string[]
  incompatibleWith?: string[]
  requires?: string[]
  
  scaffold?: ScaffoldCommand
  install?: InstallCommand
  postInstall?: InstallCommand[]
  
  dependencies?: string[]
  devDependencies?: string[]
  
  configSchema?: string
}

// ============================================================================
// Full Plugin Type (internal)
// ============================================================================

export type CatalogPlugin = Omit<Plugin, 'category'> & {
  category: ExtendedPluginCategory
  configSchema?: string
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Define a single plugin with type safety
 */
export function definePlugin(definition: PluginDefinition): CatalogPlugin {
  const result: CatalogPlugin = {
    name: definition.name,
    version: definition.version ?? "1.0.0",
    category: definition.category,
    appliesTo: definition.appliesTo,
    compatibleWith: definition.compatibleWith ?? [],
  }

  if (definition.incompatibleWith) result.incompatibleWith = definition.incompatibleWith
  if (definition.requires) result.requires = definition.requires
  if (definition.scaffold) result.scaffold = definition.scaffold
  if (definition.install) result.install = definition.install
  if (definition.postInstall) result.postInstall = definition.postInstall
  if (definition.dependencies) result.dependencies = definition.dependencies
  if (definition.devDependencies) result.devDependencies = definition.devDependencies
  if (definition.configSchema) result.configSchema = definition.configSchema

  return result
}

/**
 * Define multiple plugins at once (for category files)
 */
export function definePlugins(definitions: PluginDefinition[]): CatalogPlugin[] {
  return definitions.map(definePlugin)
}

/**
 * Helper to create scaffold command
 */
export function scaffold(cmd: string, args?: string[]): ScaffoldCommand {
  const result: ScaffoldCommand = { cmd }
  if (args) result.args = args
  return result
}

/**
 * Helper to create install command
 */
export function install(cmd: string, args?: string[], interactive = false): InstallCommand {
  const result: InstallCommand = { cmd }
  if (args) result.args = args
  if (interactive) result.interactive = interactive
  return result
}
