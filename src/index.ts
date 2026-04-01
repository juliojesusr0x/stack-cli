/**
 * Stack CLI - Public API
 * 
 * This file exports the public API for use in stack.config.ts files
 * and programmatic usage.
 */

// Builders
export { createFrontend, FrontendBuilder } from "./builders/frontend.js"
export { createApi, ApiBuilder } from "./builders/api.js"
export {
  createWorkspace,
  defineConfig,
  definePreset,
  presetToWorkspaceConfig,
} from "./builders/workspace.js"

// Plugin API
export { definePlugin } from "./plugins/define-plugin.js"

// Types
export type {
  // Config types
  ToolOption,
  ToolOptionObject,
  NormalizedToolOption,
  PromptConfig,
  // Customization types
  ModuleCustomizationContext,
  CustomizationAction,
  PatchStrategy,
  
  // App types
  FrontendConfigInput,
  ApiConfigInput,
  AppConfigInput,
  NormalizedFrontendConfig,
  NormalizedApiConfig,
  NormalizedAppConfig,
  
  // Workspace types
  WorkspaceLayout,
  WorkspaceConfigInput,
  NormalizedWorkspaceConfig,
  
  // Plugin types
  Plugin,
  PluginCategory,
  AppScope,
  ScaffoldCommand,
  InstallCommand,
  
  // Preset types
  PresetDefinition,
  
  // Manifest types
  Manifest,
  ManifestApp,
  
  // Validation types
  ValidationError,
  ValidationResult,
  
  // Compatibility types
  CompatibilityError,
  CompatibilityResult,
} from "./core/types.js"
