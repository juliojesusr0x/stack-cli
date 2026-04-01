/**
 * Normalization layer - converts user input to canonical internal format
 *
 * When a tool option has customize(ctx), we run it and collect actions
 * into the normalized app's customizationActions.
 */

import type {
  ToolOption,
  ToolOptionObject,
  NormalizedToolOption,
  FrontendConfigInput,
  ApiConfigInput,
  AppConfigInput,
  NormalizedFrontendConfig,
  NormalizedApiConfig,
  NormalizedAppConfig,
  WorkspaceConfigInput,
  NormalizedWorkspaceConfig,
  CustomizationAction,
} from "./types.js"
import { createCustomizationContext } from "../customization/context.js"

/**
 * Normalize a tool option from string or object to canonical object form.
 * If the option has customize(ctx), runs it and returns collected actions.
 */
export function normalizeToolOption(
  input: ToolOption | undefined
): NormalizedToolOption | undefined {
  if (input === undefined) {
    return undefined
  }

  if (typeof input === "string") {
    return { tool: input }
  }

  return {
    tool: input.tool,
    options: input.options as Record<string, unknown> | undefined,
    prompt: input.prompt,
  }
}

/**
 * Run customize callback if present and return collected actions
 */
function collectCustomizationActions(input: ToolOption | undefined): CustomizationAction[] {
  if (input === undefined || typeof input === "string") {
    return []
  }
  const obj = input as ToolOptionObject
  if (typeof obj.customize !== "function") {
    return []
  }
  const { context, getActions } = createCustomizationContext()
  obj.customize(context)
  return getActions()
}

/**
 * Normalize frontend configuration and collect customization actions from all tools
 */
export function normalizeFrontendConfig(input: FrontendConfigInput): NormalizedFrontendConfig {
  const allActions: CustomizationAction[] = []
  const fields: (keyof FrontendConfigInput)[] = [
    "framework", "bundler", "styling", "state", "routing", "forms", "ui",
    "testing", "e2eTesting", "linting", "formatting",
  ]
  for (const key of fields) {
    if (key === "type") continue
    const value = input[key]
    if (value !== undefined) {
      allActions.push(...collectCustomizationActions(value as ToolOption))
    }
  }

  return {
    type: "frontend",
    framework: normalizeToolOption(input.framework),
    bundler: normalizeToolOption(input.bundler),
    styling: normalizeToolOption(input.styling),
    state: normalizeToolOption(input.state),
    routing: normalizeToolOption(input.routing),
    forms: normalizeToolOption(input.forms),
    ui: normalizeToolOption(input.ui),
    testing: normalizeToolOption(input.testing),
    e2eTesting: normalizeToolOption(input.e2eTesting),
    linting: normalizeToolOption(input.linting),
    formatting: normalizeToolOption(input.formatting),
    ...(allActions.length > 0 ? { customizationActions: allActions } : {}),
  }
}

/**
 * Normalize API/backend configuration and collect customization actions from all tools
 */
export function normalizeApiConfig(input: ApiConfigInput): NormalizedApiConfig {
  const allActions: CustomizationAction[] = []
  const fields: (keyof ApiConfigInput)[] = [
    "runtime", "framework", "db", "orm", "cache", "auth", "queue",
    "email", "logging", "testing", "linting", "formatting",
  ]
  for (const key of fields) {
    if (key === "type") continue
    const value = input[key]
    if (value !== undefined) {
      allActions.push(...collectCustomizationActions(value as ToolOption))
    }
  }

  return {
    type: "backend",
    runtime: normalizeToolOption(input.runtime),
    framework: normalizeToolOption(input.framework),
    db: normalizeToolOption(input.db),
    orm: normalizeToolOption(input.orm),
    cache: normalizeToolOption(input.cache),
    auth: normalizeToolOption(input.auth),
    queue: normalizeToolOption(input.queue),
    email: normalizeToolOption(input.email),
    logging: normalizeToolOption(input.logging),
    testing: normalizeToolOption(input.testing),
    linting: normalizeToolOption(input.linting),
    formatting: normalizeToolOption(input.formatting),
    ...(allActions.length > 0 ? { customizationActions: allActions } : {}),
  }
}

/**
 * Normalize any app configuration based on type
 */
export function normalizeAppConfig(input: AppConfigInput): NormalizedAppConfig {
  if (input.type === "frontend") {
    return normalizeFrontendConfig(input)
  }
  return normalizeApiConfig(input)
}

/**
 * Normalize complete workspace configuration
 */
export function normalizeWorkspaceConfig(input: WorkspaceConfigInput): NormalizedWorkspaceConfig {
  const normalizedApps: Record<string, NormalizedAppConfig> = {}

  for (const [name, appConfig] of Object.entries(input.apps)) {
    normalizedApps[name] = normalizeAppConfig(appConfig)
  }

  return {
    layout: input.layout ?? "single",
    apps: normalizedApps,
  }
}

/**
 * Extract all tool names from a normalized app config
 */
export function extractToolsFromApp(app: NormalizedAppConfig): string[] {
  const tools: string[] = []

  if (app.type === "frontend") {
    if (app.framework) tools.push(app.framework.tool)
    if (app.bundler) tools.push(app.bundler.tool)
    if (app.styling) tools.push(app.styling.tool)
    if (app.state) tools.push(app.state.tool)
    if (app.routing) tools.push(app.routing.tool)
    if (app.forms) tools.push(app.forms.tool)
    if (app.ui) tools.push(app.ui.tool)
    if (app.testing) tools.push(app.testing.tool)
    if (app.e2eTesting) tools.push(app.e2eTesting.tool)
    if (app.linting) tools.push(app.linting.tool)
    if (app.formatting) tools.push(app.formatting.tool)
  } else {
    if (app.runtime) tools.push(app.runtime.tool)
    if (app.framework) tools.push(app.framework.tool)
    if (app.db) tools.push(app.db.tool)
    if (app.orm) tools.push(app.orm.tool)
    if (app.cache) tools.push(app.cache.tool)
    if (app.auth) tools.push(app.auth.tool)
    if (app.queue) tools.push(app.queue.tool)
    if (app.email) tools.push(app.email.tool)
    if (app.logging) tools.push(app.logging.tool)
    if (app.testing) tools.push(app.testing.tool)
    if (app.linting) tools.push(app.linting.tool)
    if (app.formatting) tools.push(app.formatting.tool)
  }

  return tools
}

/**
 * Get tool options map from normalized app config
 */
export function getToolOptionsMap(app: NormalizedAppConfig): Record<string, NormalizedToolOption> {
  const map: Record<string, NormalizedToolOption> = {}

  if (app.type === "frontend") {
    if (app.framework) map[app.framework.tool] = app.framework
    if (app.bundler) map[app.bundler.tool] = app.bundler
    if (app.styling) map[app.styling.tool] = app.styling
    if (app.state) map[app.state.tool] = app.state
    if (app.routing) map[app.routing.tool] = app.routing
    if (app.forms) map[app.forms.tool] = app.forms
    if (app.ui) map[app.ui.tool] = app.ui
    if (app.testing) map[app.testing.tool] = app.testing
    if (app.e2eTesting) map[app.e2eTesting.tool] = app.e2eTesting
    if (app.linting) map[app.linting.tool] = app.linting
    if (app.formatting) map[app.formatting.tool] = app.formatting
  } else {
    if (app.runtime) map[app.runtime.tool] = app.runtime
    if (app.framework) map[app.framework.tool] = app.framework
    if (app.db) map[app.db.tool] = app.db
    if (app.orm) map[app.orm.tool] = app.orm
    if (app.auth) map[app.auth.tool] = app.auth
    if (app.queue) map[app.queue.tool] = app.queue
    if (app.email) map[app.email.tool] = app.email
    if (app.logging) map[app.logging.tool] = app.logging
    if (app.testing) map[app.testing.tool] = app.testing
    if (app.linting) map[app.linting.tool] = app.linting
    if (app.formatting) map[app.formatting.tool] = app.formatting
  }

  return map
}
