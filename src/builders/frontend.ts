/**
 * Frontend Builder - Type-Safe Fluent API
 * 
 * Features:
 * - Methods disappear from autocomplete after being called
 * - Default framework (React) if skipped
 * - Flexible input: string or detailed config object
 * 
 * Usage:
 *   createFrontend()
 *     .react({ language: "typescript" })
 *     .bundler("vite")
 *     .styling("tailwind")
 *     .state("zustand")
 *     .toConfig()
 */

import type {
  ToolOption,
  FrontendConfigInput,
  PromptConfig,
  ReactOptions,
  VueOptions,
  SvelteOptions,
  SolidOptions,
} from "../core/types.js"
import { getFrontendPresetConfig } from "../preset-registry.js"

// ============================================================================
// State Tracking Types
// ============================================================================

type FrontendBuilderState = {
  framework: boolean
  bundler: boolean
  styling: boolean
  state: boolean
  routing: boolean
  forms: boolean
  ui: boolean
  testing: boolean
  e2eTesting: boolean
  linting: boolean
  formatting: boolean
}

type InitialState = {
  framework: false
  bundler: false
  styling: false
  state: false
  routing: false
  forms: false
  ui: false
  testing: false
  e2eTesting: false
  linting: false
  formatting: false
}

// Helper to set a category as selected
type SetCategory<S extends FrontendBuilderState, K extends keyof S> = 
  Omit<S, K | 'framework'> & { [P in K]: true } & { framework: true }

// ============================================================================
// Tool Input Types
// ============================================================================

type ToolInput<TOptions = Record<string, unknown>> = 
  | string 
  | { tool: string; options?: TOptions; prompt?: PromptConfig }

// ============================================================================
// Builder Interface (conditional methods based on state)
// ============================================================================

type FrontendBuilderMethods<S extends FrontendBuilderState> = {
  // Framework methods - only available if framework not yet set
  react: S['framework'] extends false
    ? (options?: ReactOptions) => FrontendBuilderMethods<SetCategory<S, 'framework'>>
    : never
  vue: S['framework'] extends false
    ? (options?: VueOptions) => FrontendBuilderMethods<SetCategory<S, 'framework'>>
    : never
  svelte: S['framework'] extends false
    ? (options?: SvelteOptions) => FrontendBuilderMethods<SetCategory<S, 'framework'>>
    : never
  solid: S['framework'] extends false
    ? (options?: SolidOptions) => FrontendBuilderMethods<SetCategory<S, 'framework'>>
    : never

  // TypeScript - sets language to typescript on framework
  typescript: () => FrontendBuilderMethods<S>

  // Category methods - disappear after being called, auto-set React as default
  bundler: S['bundler'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'bundler'>>
    : never
  styling: S['styling'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'styling'>>
    : never
  state: S['state'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'state'>>
    : never
  routing: S['routing'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'routing'>>
    : never
  forms: S['forms'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'forms'>>
    : never
  ui: S['ui'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'ui'>>
    : never
  testing: S['testing'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'testing'>>
    : never
  unitTest: S['testing'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'testing'>>
    : never
  e2eTest: S['e2eTesting'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'e2eTesting'>>
    : never
  linting: S['linting'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'linting'>>
    : never
  linter: S['linting'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'linting'>>
    : never
  formatting: S['formatting'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'formatting'>>
    : never
  formatter: S['formatting'] extends false
    ? (input: ToolInput) => FrontendBuilderMethods<SetCategory<S, 'formatting'>>
    : never

  // Preset - replaces config with preset's frontend app config
  preset: (name: string) => FrontendBuilderMethods<S>

  // Always available
  toConfig: () => FrontendConfigInput
}

// ============================================================================
// Builder Implementation
// ============================================================================

class FrontendBuilderImpl<S extends FrontendBuilderState> {
  private config: FrontendConfigInput = { type: "frontend" }

  private ensureFramework(): void {
    if (!this.config.framework) {
      this.config.framework = { tool: "react", options: { language: "typescript" } }
    }
  }

  private normalizeInput<T>(input: ToolInput<T>): ToolOption<T> {
    return typeof input === "string" ? input : input
  }

  // Framework methods
  react(options?: ReactOptions): FrontendBuilderMethods<SetCategory<S, 'framework'>> {
    this.config.framework = options 
      ? { tool: "react", options } 
      : "react"
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'framework'>>
  }

  vue(options?: VueOptions): FrontendBuilderMethods<SetCategory<S, 'framework'>> {
    this.config.framework = options 
      ? { tool: "vue", options } 
      : "vue"
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'framework'>>
  }

  svelte(options?: SvelteOptions): FrontendBuilderMethods<SetCategory<S, 'framework'>> {
    this.config.framework = options 
      ? { tool: "svelte", options } 
      : "svelte"
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'framework'>>
  }

  solid(options?: SolidOptions): FrontendBuilderMethods<SetCategory<S, 'framework'>> {
    this.config.framework = options 
      ? { tool: "solid", options } 
      : "solid"
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'framework'>>
  }

  // Category methods
  bundler(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'bundler'>> {
    this.ensureFramework()
    this.config.bundler = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'bundler'>>
  }

  typescript(): FrontendBuilderMethods<S> {
    this.ensureFramework()
    const f = this.config.framework
    if (typeof f === "string") {
      this.config.framework = { tool: f, options: { language: "typescript" } }
    } else if (f && typeof f === "object") {
      const opts = (f.options as Record<string, unknown>) ?? {}
      this.config.framework = { ...f, options: { ...opts, language: "typescript" } }
    }
    return this as unknown as FrontendBuilderMethods<S>
  }

  styling(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'styling'>> {
    this.ensureFramework()
    this.config.styling = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'styling'>>
  }

  state(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'state'>> {
    this.ensureFramework()
    this.config.state = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'state'>>
  }

  routing(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'routing'>> {
    this.ensureFramework()
    this.config.routing = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'routing'>>
  }

  forms(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'forms'>> {
    this.ensureFramework()
    this.config.forms = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'forms'>>
  }

  ui(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'ui'>> {
    this.ensureFramework()
    this.config.ui = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'ui'>>
  }

  testing(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'testing'>> {
    this.ensureFramework()
    this.config.testing = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'testing'>>
  }

  unitTest(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'testing'>> {
    this.ensureFramework()
    this.config.testing = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'testing'>>
  }

  e2eTest(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'e2eTesting'>> {
    this.ensureFramework()
    this.config.e2eTesting = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'e2eTesting'>>
  }

  linting(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'linting'>> {
    this.ensureFramework()
    this.config.linting = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'linting'>>
  }

  linter(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'linting'>> {
    this.ensureFramework()
    this.config.linting = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'linting'>>
  }

  formatting(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'formatting'>> {
    this.ensureFramework()
    this.config.formatting = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'formatting'>>
  }

  formatter(input: ToolInput): FrontendBuilderMethods<SetCategory<S, 'formatting'>> {
    this.ensureFramework()
    this.config.formatting = this.normalizeInput(input)
    return this as unknown as FrontendBuilderMethods<SetCategory<S, 'formatting'>>
  }

  preset(name: string): FrontendBuilderMethods<S> {
    const presetConfig = getFrontendPresetConfig(name)
    if (presetConfig) {
      this.config = { ...presetConfig }
    }
    return this as unknown as FrontendBuilderMethods<S>
  }

  toConfig(): FrontendConfigInput {
    return { ...this.config }
  }
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Create a new frontend builder instance
 * 
 * @example
 * // Simple usage
 * createFrontend()
 *   .react()
 *   .bundler("vite")
 *   .styling("tailwind")
 *   .toConfig()
 * 
 * @example
 * // With options
 * createFrontend()
 *   .react({ language: "typescript", compiler: true })
 *   .bundler({ tool: "vite", options: { port: 3000 } })
 *   .styling({ tool: "tailwind", prompt: { model: "codex", promptMessage: "..." } })
 *   .toConfig()
 * 
 * @example
 * // Skip framework (defaults to React)
 * createFrontend()
 *   .bundler("vite")
 *   .styling("tailwind")
 *   .toConfig()
 */
export function createFrontend(): FrontendBuilderMethods<InitialState> {
  return new FrontendBuilderImpl<InitialState>() as unknown as FrontendBuilderMethods<InitialState>
}

export { FrontendBuilderImpl as FrontendBuilder }
