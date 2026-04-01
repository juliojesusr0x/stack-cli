/**
 * Preset Registry
 *
 * Sync registry for preset app configs. Built-in presets register on load.
 * Used by createFrontend().preset(name) and createApi().preset(name).
 */

import type { FrontendConfigInput, ApiConfigInput } from "./core/types.js"

const frontendPresets = new Map<string, FrontendConfigInput>()
const backendPresets = new Map<string, ApiConfigInput>()

export function registerFrontendPreset(name: string, config: FrontendConfigInput): void {
  frontendPresets.set(name, config)
}

export function registerBackendPreset(name: string, config: ApiConfigInput): void {
  backendPresets.set(name, config)
}

export function getFrontendPresetConfig(name: string): FrontendConfigInput | undefined {
  return frontendPresets.get(name)
}

export function getBackendPresetConfig(name: string): ApiConfigInput | undefined {
  return backendPresets.get(name)
}

export function getRegisteredFrontendPresetNames(): string[] {
  return Array.from(frontendPresets.keys())
}

export function getRegisteredBackendPresetNames(): string[] {
  return Array.from(backendPresets.keys())
}
