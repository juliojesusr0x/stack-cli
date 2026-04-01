/**
 * Workspace configuration helpers
 * 
 * - defineConfig: Wrap workspace config for TypeScript autocomplete
 * - definePreset: Define reusable stack presets
 */

import type {
  WorkspaceConfigInput,
  PresetDefinition,
} from "../core/types.js"

/**
 * Create a workspace configuration (same shape as defineConfig).
 * Use for preset-first or explicit workspace definition.
 *
 * @example
 *   export default createWorkspace({
 *     layout: 'monorepo',
 *     apps: {
 *       web: createFrontend().react().bundler('vite').toConfig(),
 *       api: createApi().runtime('node').framework('fastify').toConfig()
 *     }
 *   })
 */
export function createWorkspace(config: WorkspaceConfigInput): WorkspaceConfigInput {
  return config
}

/**
 * Define workspace configuration with TypeScript autocomplete (alias for createWorkspace).
 * The actual generation happens when CLI reads and processes the config.
 */
export function defineConfig(config: WorkspaceConfigInput): WorkspaceConfigInput {
  return config
}

/**
 * Define a reusable stack preset
 * 
 * Presets are templates that generate stack.config.ts files.
 * 
 * Usage:
 *   export default definePreset({
 *     name: 'fullstack-react',
 *     description: 'Full-stack React application',
 *     layout: 'monorepo',
 *     apps: {
 *       web: { type: 'frontend', framework: 'react', bundler: 'vite' },
 *       api: { type: 'backend', runtime: 'node', framework: 'fastify' }
 *     }
 *   })
 */
export function definePreset(preset: PresetDefinition): PresetDefinition {
  return preset
}

/**
 * Convert a preset definition to workspace config
 */
export function presetToWorkspaceConfig(preset: PresetDefinition): WorkspaceConfigInput {
  const config: WorkspaceConfigInput = {
    apps: preset.apps,
  }
  
  if (preset.layout) {
    config.layout = preset.layout
  }
  
  return config
}
