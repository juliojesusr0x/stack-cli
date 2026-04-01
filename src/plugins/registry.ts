/**
 * Plugin Registry
 * 
 * Manages loading and accessing plugins from:
 * 1. Catalog plugins (auto-discovered from catalog/)
 * 2. Local plugins (.stack/plugins/)
 */

import type { Plugin } from "../core/types.js"
import type { CatalogPlugin } from "./define-plugin.js"
import path from "node:path"
import fs from "node:fs/promises"
import { allPlugins, getPlugin, getPluginsByCategory, getPluginsByScope } from "./catalog/index.js"

function catalogToPlugin(catalog: CatalogPlugin): Plugin {
  const result: Plugin = {
    name: catalog.name,
    version: catalog.version,
    category: catalog.category as Plugin["category"],
    appliesTo: catalog.appliesTo,
    compatibleWith: catalog.compatibleWith,
  }

  if (catalog.incompatibleWith) result.incompatibleWith = catalog.incompatibleWith
  if (catalog.requires) result.requires = catalog.requires
  if (catalog.scaffold) result.scaffold = catalog.scaffold
  if (catalog.install) result.install = catalog.install
  if (catalog.postInstall) result.postInstall = catalog.postInstall
  if (catalog.dependencies) result.dependencies = catalog.dependencies
  if (catalog.devDependencies) result.devDependencies = catalog.devDependencies

  return result
}

const catalogPlugins: Map<string, Plugin> = new Map(
  allPlugins.map(p => [p.name, catalogToPlugin(p)])
)

export class PluginRegistry {
  private plugins: Map<string, Plugin> = new Map()
  private localPluginsPath: string

  constructor(projectRoot: string) {
    this.localPluginsPath = path.join(projectRoot, ".stack", "plugins")
    
    for (const [name, plugin] of catalogPlugins) {
      this.plugins.set(name, plugin)
    }
  }

  async loadLocalPlugins(): Promise<void> {
    try {
      const exists = await fs.access(this.localPluginsPath).then(() => true).catch(() => false)
      if (!exists) return

      const files = await fs.readdir(this.localPluginsPath)
      
      for (const file of files) {
        if (!file.endsWith(".ts") && !file.endsWith(".js")) continue

        const pluginPath = path.join(this.localPluginsPath, file)
        
        try {
          const { default: plugin } = await import(pluginPath)
          
          if (plugin && typeof plugin === "object" && "name" in plugin) {
            this.plugins.set(plugin.name, plugin as Plugin)
          }
        } catch {
          // Skip invalid plugins silently
        }
      }
    } catch {
      // Local plugins directory doesn't exist
    }
  }

  get(name: string): Plugin | undefined {
    return this.plugins.get(name)
  }

  has(name: string): boolean {
    return this.plugins.has(name)
  }

  getAll(): Plugin[] {
    return Array.from(this.plugins.values())
  }

  getNames(): string[] {
    return Array.from(this.plugins.keys())
  }

  getByCategory(category: Plugin["category"]): Plugin[] {
    return this.getAll().filter((p) => p.category === category)
  }

  getByScope(scope: "frontend" | "backend"): Plugin[] {
    return this.getAll().filter((p) => p.appliesTo.includes(scope))
  }

  register(plugin: Plugin): void {
    this.plugins.set(plugin.name, plugin)
  }
}

export function getCatalogPluginNames(): string[] {
  return Array.from(catalogPlugins.keys())
}

export function getCatalogPlugin(name: string): Plugin | undefined {
  return catalogPlugins.get(name)
}

export { getPlugin, getPluginsByCategory, getPluginsByScope }
export { allPlugins }
