/**
 * Config Loader
 * 
 * Loads stack.config.ts from the current directory using jiti.
 */

import path from "node:path"
import fs from "node:fs/promises"
import { createJiti } from "jiti"
import type { WorkspaceConfigInput } from "../core/types.js"

const CONFIG_FILENAME = "stack.config.ts"
const CONFIG_FILENAME_JS = "stack.config.js"

/**
 * Find the config file in a directory
 */
export async function findConfigFile(dir: string): Promise<string | null> {
  const tsPath = path.join(dir, CONFIG_FILENAME)
  const jsPath = path.join(dir, CONFIG_FILENAME_JS)

  try {
    await fs.access(tsPath)
    return tsPath
  } catch {
    try {
      await fs.access(jsPath)
      return jsPath
    } catch {
      return null
    }
  }
}

/**
 * Load and parse the config file
 */
export async function loadConfig(configPath: string): Promise<WorkspaceConfigInput> {
  const jiti = createJiti(import.meta.url, {
    interopDefault: true,
    requireCache: false,
  })

  try {
    const config = await jiti.import(configPath)
    
    // Handle default export
    if (config && typeof config === "object") {
      const exported = "default" in config ? config.default : config
      return exported as WorkspaceConfigInput
    }

    throw new Error("Config file must export a workspace configuration")
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to load config: ${error.message}`)
    }
    throw error
  }
}

/**
 * Load config from current working directory
 */
export async function loadConfigFromCwd(): Promise<{
  config: WorkspaceConfigInput
  configPath: string
}> {
  const cwd = process.cwd()
  const configPath = await findConfigFile(cwd)

  if (!configPath) {
    throw new Error(
      `No ${CONFIG_FILENAME} found in current directory.\n` +
      `Create one or run: stack create --preset fullstack-react\n\n` +
      `Example (no deps needed):\n` +
      `  export default {\n` +
      `    layout: 'single',\n` +
      `    apps: { web: { type: 'frontend', framework: 'react', bundler: 'vite' } }\n` +
      `  }`
    )
  }

  const config = await loadConfig(configPath)
  return { config, configPath }
}

/**
 * Get config filename
 */
export function getConfigFilename(): string {
  return CONFIG_FILENAME
}
