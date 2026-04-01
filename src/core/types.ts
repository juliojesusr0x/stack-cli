/**
 * Core types for Stack CLI
 */

// ============================================================================
// AI Prompt Configuration
// ============================================================================

export type PromptConfig = {
  model?: "auto" | "codex"
  promptMessage: string
}

// ============================================================================
// Customization Context & Actions (used by tool customize callbacks)
// ============================================================================

export type PatchStrategy =
  | { strategy: "append"; content: string }
  | { strategy: "prepend"; content: string }
  | { strategy: "replace"; find: string | RegExp; replace: string }

export type CreateFileAction = { kind: "create-file"; path: string; content: string }
export type EnsureFileAction = { kind: "ensure-file"; path: string; content: string }
export type RemoveFileAction = { kind: "remove-file"; path: string }
export type PatchFileAction = { kind: "patch-file"; path: string; patch: PatchStrategy }
export type PatchJsonAction = { kind: "patch-json"; path: string; value: unknown }
export type AddImportAction = { kind: "add-import"; path: string; value: string }
export type AddExportAction = { kind: "add-export"; path: string; value: string }
export type AddDependencyAction = { kind: "add-dependency"; name: string; version?: string }
export type AddDevDependencyAction = { kind: "add-dev-dependency"; name: string; version?: string }
export type AddScriptAction = { kind: "add-script"; name: string; command: string }
export type ExtendConfigAction = { kind: "extend-config"; target: string; fragment: unknown }

export type CustomizationAction =
  | CreateFileAction
  | EnsureFileAction
  | RemoveFileAction
  | PatchFileAction
  | PatchJsonAction
  | AddImportAction
  | AddExportAction
  | AddDependencyAction
  | AddDevDependencyAction
  | AddScriptAction
  | ExtendConfigAction

export interface ModuleCustomizationContext {
  createFile(path: string, content: string): void
  ensureFile(path: string, content: string): void
  removeFile(path: string): void
  patchFile(
    path: string,
    patch: PatchStrategy
  ): void
  patchJson(path: string, value: unknown): void
  addImport(path: string, value: string): void
  addExport(path: string, value: string): void
  addDependency(name: string, version?: string): void
  addDevDependency(name: string, version?: string): void
  addScript(name: string, command: string): void
  extendConfig(target: string, fragment: unknown): void
}

// ============================================================================
// Tool Options (extensible - accepts any tool name)
// ============================================================================

export type ToolOptionObject<TOptions = Record<string, unknown>> = {
  tool: string
  options?: TOptions
  prompt?: PromptConfig
  customize?: (ctx: ModuleCustomizationContext) => void
}

export type ToolOption<TOptions = Record<string, unknown>> =
  | string
  | ToolOptionObject<TOptions>

export type NormalizedToolOption = {
  tool: string
  options?: Record<string, unknown> | undefined
  prompt?: PromptConfig | undefined
}

// ============================================================================
// Framework-specific Options
// ============================================================================

export type ReactOptions = {
  language?: "typescript" | "javascript"
  strictMode?: boolean
  compiler?: boolean
}

export type VueOptions = {
  language?: "typescript" | "javascript"
  composition?: boolean
}

export type SvelteOptions = {
  language?: "typescript" | "javascript"
  runes?: boolean
}

export type SolidOptions = {
  language?: "typescript" | "javascript"
  ssr?: boolean
}

// ============================================================================
// Backend-specific Options
// ============================================================================

export type NodeOptions = {
  version?: string
}

export type BunOptions = {
  version?: string
}

export type FastifyOptions = {
  logger?: boolean
  trustProxy?: boolean
}

export type HonoOptions = {
  runtime?: "node" | "bun" | "deno" | "cloudflare"
}

export type DatabaseOptions = {
  host?: string
  port?: number
  ssl?: boolean
}

export type DrizzleOptions = {
  schema?: string
  out?: string
}

export type PrismaOptions = {
  schema?: string
  output?: string
}

// ============================================================================
// Plugin Categories
// ============================================================================

export type PluginCategory =
  | "framework"
  | "bundler"
  | "styling"
  | "state"
  | "runtime"
  | "api-framework"
  | "database"
  | "orm"

export type AppScope = "frontend" | "backend"

// ============================================================================
// App Configurations (Input - what users provide)
// ============================================================================

export type FrontendConfigInput = {
  type: "frontend"
  framework?: ToolOption<ReactOptions | VueOptions | SvelteOptions | SolidOptions>
  bundler?: ToolOption
  styling?: ToolOption
  state?: ToolOption
  routing?: ToolOption
  forms?: ToolOption
  ui?: ToolOption
  testing?: ToolOption
  e2eTesting?: ToolOption
  linting?: ToolOption
  formatting?: ToolOption
}

export type ApiConfigInput = {
  type: "backend"
  runtime?: ToolOption<NodeOptions | BunOptions>
  framework?: ToolOption<FastifyOptions | HonoOptions>
  db?: ToolOption<DatabaseOptions>
  orm?: ToolOption<DrizzleOptions | PrismaOptions>
  cache?: ToolOption
  auth?: ToolOption
  queue?: ToolOption
  email?: ToolOption
  logging?: ToolOption
  testing?: ToolOption
  linting?: ToolOption
  formatting?: ToolOption
}

export type AppConfigInput = FrontendConfigInput | ApiConfigInput

// ============================================================================
// Normalized App Configurations (internal canonical form)
// ============================================================================

export type NormalizedFrontendConfig = {
  type: "frontend"
  framework?: NormalizedToolOption | undefined
  bundler?: NormalizedToolOption | undefined
  styling?: NormalizedToolOption | undefined
  state?: NormalizedToolOption | undefined
  routing?: NormalizedToolOption | undefined
  forms?: NormalizedToolOption | undefined
  ui?: NormalizedToolOption | undefined
  testing?: NormalizedToolOption | undefined
  e2eTesting?: NormalizedToolOption | undefined
  linting?: NormalizedToolOption | undefined
  formatting?: NormalizedToolOption | undefined
  customizationActions?: CustomizationAction[]
}

export type NormalizedApiConfig = {
  type: "backend"
  runtime?: NormalizedToolOption | undefined
  framework?: NormalizedToolOption | undefined
  db?: NormalizedToolOption | undefined
  orm?: NormalizedToolOption | undefined
  cache?: NormalizedToolOption | undefined
  auth?: NormalizedToolOption | undefined
  queue?: NormalizedToolOption | undefined
  email?: NormalizedToolOption | undefined
  logging?: NormalizedToolOption | undefined
  testing?: NormalizedToolOption | undefined
  linting?: NormalizedToolOption | undefined
  formatting?: NormalizedToolOption | undefined
  customizationActions?: CustomizationAction[]
}

export type NormalizedAppConfig = NormalizedFrontendConfig | NormalizedApiConfig

// ============================================================================
// Workspace Configuration
// ============================================================================

export type WorkspaceLayout = "single" | "monorepo"

export type WorkspaceConfigInput = {
  layout?: WorkspaceLayout | undefined
  apps: Record<string, AppConfigInput>
}

export type NormalizedWorkspaceConfig = {
  layout: WorkspaceLayout
  apps: Record<string, NormalizedAppConfig>
}

// ============================================================================
// Manifest (stored in .stack/manifest.json)
// ============================================================================

export type ManifestApp = {
  type: AppScope
  tools: Record<string, NormalizedToolOption>
}

export type Manifest = {
  schemaVersion: number
  configHash: string
  workspace: {
    layout: WorkspaceLayout
  }
  apps: Record<string, ManifestApp>
}

// ============================================================================
// Plugin System
// ============================================================================

export type ScaffoldCommand = {
  cmd: string
  args?: string[]
  env?: Record<string, string>
}

export type InstallCommand = {
  cmd: string
  args?: string[]
  interactive?: boolean
  env?: Record<string, string>
}

export type Plugin = {
  name: string
  version: string
  category: PluginCategory
  appliesTo: AppScope[]

  compatibleWith: string[]
  incompatibleWith?: string[]
  requires?: string[]

  scaffold?: ScaffoldCommand
  install?: InstallCommand
  postInstall?: InstallCommand[]
  
  dependencies?: string[]
  devDependencies?: string[]
}

// ============================================================================
// Preset System
// ============================================================================

export type PresetDefinition = {
  name: string
  description?: string
  layout?: WorkspaceLayout
  apps: Record<string, AppConfigInput>
}

// ============================================================================
// Generation Plan (internal)
// ============================================================================

export type GenerationStep = {
  type: "scaffold" | "install" | "post-install" | "npm-install"
  plugin: string
  command: ScaffoldCommand | InstallCommand
  workingDir?: string
}

export type GenerationPlan = {
  steps: GenerationStep[]
  dependencies: Record<string, string[]>
  devDependencies: Record<string, string[]>
}

// ============================================================================
// Validation Errors
// ============================================================================

export type ValidationError = {
  path: string
  message: string
  suggestion?: string
}

export type ValidationResult =
  | { success: true; config: NormalizedWorkspaceConfig }
  | { success: false; errors: ValidationError[] }

// ============================================================================
// Compatibility Check Results
// ============================================================================

export type CompatibilityError = {
  type: "category_conflict" | "incompatible" | "missing_compatibility" | "missing_requirement"
  plugins: string[]
  message: string
  suggestion?: string
}

export type CompatibilityResult =
  | { compatible: true }
  | { compatible: false; errors: CompatibilityError[] }
