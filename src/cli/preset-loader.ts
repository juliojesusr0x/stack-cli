/**
 * Preset Loader
 * 
 * Discovers and loads presets from:
 * 1. Built-in presets (bundled with CLI)
 * 2. Local presets (.stack/presets/)
 */

import path from "node:path"
import fs from "node:fs/promises"
import { createJiti } from "jiti"
import type { PresetDefinition } from "../core/types.js"

// Built-in presets
import { fullstackReactPreset } from "../presets/fullstack-react.js"

const builtInPresets: Map<string, PresetDefinition> = new Map([
  ["fullstack-react", fullstackReactPreset],
])

/**
 * Get a preset by name
 * 
 * Lookup order: built-in -> local (.stack/presets/)
 */
export async function getPreset(
  name: string,
  projectRoot: string = process.cwd()
): Promise<PresetDefinition | null> {
  // Check built-in presets first
  const builtIn = builtInPresets.get(name)
  if (builtIn) {
    return builtIn
  }

  // Check local presets
  const localPreset = await loadLocalPreset(name, projectRoot)
  if (localPreset) {
    return localPreset
  }

  return null
}

/**
 * Load a local preset from .stack/presets/
 */
async function loadLocalPreset(
  name: string,
  projectRoot: string
): Promise<PresetDefinition | null> {
  const presetsDir = path.join(projectRoot, ".stack", "presets")
  const presetPath = path.join(presetsDir, `${name}.ts`)
  const presetPathJs = path.join(presetsDir, `${name}.js`)

  let targetPath: string | null = null

  try {
    await fs.access(presetPath)
    targetPath = presetPath
  } catch {
    try {
      await fs.access(presetPathJs)
      targetPath = presetPathJs
    } catch {
      return null
    }
  }

  if (!targetPath) return null

  const jiti = createJiti(import.meta.url, {
    interopDefault: true,
    requireCache: false,
  })

  try {
    const loaded = await jiti.import(targetPath) as Record<string, unknown>
    const preset = "default" in loaded ? loaded.default : loaded
    return preset as PresetDefinition
  } catch {
    return null
  }
}

/**
 * List all available presets
 */
type PresetListItem = { 
  name: string
  source: "built-in" | "local"
  description?: string | undefined 
}

export async function listPresets(
  projectRoot: string = process.cwd()
): Promise<PresetListItem[]> {
  const presets: PresetListItem[] = []

  // Add built-in presets
  for (const [name, preset] of builtInPresets) {
    const item: PresetListItem = {
      name,
      source: "built-in",
    }
    if (preset.description) {
      item.description = preset.description
    }
    presets.push(item)
  }

  // Add local presets
  const presetsDir = path.join(projectRoot, ".stack", "presets")
  
  try {
    const files = await fs.readdir(presetsDir)
    
    for (const file of files) {
      if (!file.endsWith(".ts") && !file.endsWith(".js")) continue
      
      const name = file.replace(/\.(ts|js)$/, "")
      
      // Skip if already in built-in
      if (builtInPresets.has(name)) continue

      const preset = await loadLocalPreset(name, projectRoot)
      
      const item: PresetListItem = {
        name,
        source: "local",
      }
      if (preset?.description) {
        item.description = preset.description
      }
      presets.push(item)
    }
  } catch {
    // No local presets directory
  }

  return presets
}

/**
 * Generate stack.config.ts content from a preset
 *
 * Note: We don't import from 'stack-cli' here because the project may not
 * have it installed. The config is a plain object - defineConfig is optional
 * and only needed for TypeScript autocomplete (install stack-cli as devDep).
 */
export function generateConfigFromPreset(preset: PresetDefinition): string {
  const apps = Object.entries(preset.apps)
    .map(([name, config]) => {
      return `    ${name}: ${formatAppConfig(config)}`
    })
    .join(",\n")

  return `export default {
  layout: '${preset.layout ?? "single"}',
  apps: {
${apps}
  }
}
`
}

/**
 * Format app config for code generation
 */
function formatAppConfig(config: Record<string, unknown>): string {
  const type = config.type as string
  const lines: string[] = []

  lines.push("{")
  lines.push(`      type: '${type}',`)

  for (const [key, value] of Object.entries(config)) {
    if (key === "type") continue

    if (typeof value === "string") {
      lines.push(`      ${key}: '${value}',`)
    } else if (typeof value === "object" && value !== null) {
      const obj = value as Record<string, unknown>
      if ("tool" in obj) {
        if ("prompt" in obj) {
          lines.push(`      ${key}: { tool: '${obj.tool}', prompt: ${JSON.stringify(obj.prompt)} },`)
        } else {
          lines.push(`      ${key}: '${obj.tool}',`)
        }
      }
    }
  }

  lines.push("    }")
  return lines.join("\n")
}

/**
 * Get list of built-in preset names
 */
export function getBuiltInPresetNames(): string[] {
  return Array.from(builtInPresets.keys())
}
