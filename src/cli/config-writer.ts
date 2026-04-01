/**
 * Config Writer
 *
 * Serializes normalized workspace config to stack.config.ts content (object form).
 * Used by stack add / stack remove to write back the config file.
 */

import type {
  NormalizedWorkspaceConfig,
  NormalizedAppConfig,
  NormalizedToolOption,
  WorkspaceConfigInput,
  AppConfigInput,
  FrontendConfigInput,
  ApiConfigInput,
} from "../core/types.js"

function toolOptionToSerializable(opt: NormalizedToolOption): string | { tool: string; options?: Record<string, unknown> } {
  if (!opt.options || Object.keys(opt.options).length === 0) {
    return opt.tool
  }
  return { tool: opt.tool, options: opt.options }
}

function normalizedAppToInput(app: NormalizedAppConfig): AppConfigInput {
  const base: Record<string, unknown> = { type: app.type }
  if (app.type === "frontend") {
    const a = app as import("../core/types.js").NormalizedFrontendConfig
    if (a.framework) base.framework = toolOptionToSerializable(a.framework)
    if (a.bundler) base.bundler = toolOptionToSerializable(a.bundler)
    if (a.styling) base.styling = toolOptionToSerializable(a.styling)
    if (a.state) base.state = toolOptionToSerializable(a.state)
    if (a.routing) base.routing = toolOptionToSerializable(a.routing)
    if (a.forms) base.forms = toolOptionToSerializable(a.forms)
    if (a.ui) base.ui = toolOptionToSerializable(a.ui)
    if (a.testing) base.testing = toolOptionToSerializable(a.testing)
    if (a.e2eTesting) base.e2eTesting = toolOptionToSerializable(a.e2eTesting)
    if (a.linting) base.linting = toolOptionToSerializable(a.linting)
    if (a.formatting) base.formatting = toolOptionToSerializable(a.formatting)
    return base as FrontendConfigInput
  } else {
    const a = app as import("../core/types.js").NormalizedApiConfig
    if (a.runtime) base.runtime = toolOptionToSerializable(a.runtime)
    if (a.framework) base.framework = toolOptionToSerializable(a.framework)
    if (a.db) base.db = toolOptionToSerializable(a.db)
    if (a.orm) base.orm = toolOptionToSerializable(a.orm)
    if (a.cache) base.cache = toolOptionToSerializable(a.cache)
    if (a.auth) base.auth = toolOptionToSerializable(a.auth)
    if (a.queue) base.queue = toolOptionToSerializable(a.queue)
    if (a.email) base.email = toolOptionToSerializable(a.email)
    if (a.logging) base.logging = toolOptionToSerializable(a.logging)
    if (a.testing) base.testing = toolOptionToSerializable(a.testing)
    if (a.linting) base.linting = toolOptionToSerializable(a.linting)
    if (a.formatting) base.formatting = toolOptionToSerializable(a.formatting)
    return base as ApiConfigInput
  }
}

/**
 * Convert normalized config to WorkspaceConfigInput (for serialization).
 * Omits customizationActions (they are re-derived when config is loaded).
 */
export function normalizedToWorkspaceInput(
  normalized: NormalizedWorkspaceConfig
): WorkspaceConfigInput {
  const apps: Record<string, AppConfigInput> = {}
  for (const [name, app] of Object.entries(normalized.apps)) {
    apps[name] = normalizedAppToInput(app)
  }
  return {
    layout: normalized.layout,
    apps,
  }
}

/**
 * Generate stack.config.ts file content (object form) from normalized config.
 */
export function generateConfigContent(normalized: NormalizedWorkspaceConfig): string {
  const config = normalizedToWorkspaceInput(normalized)
  const json = JSON.stringify(config, null, 2)
  return `/**
 * Stack configuration (updated by stack add/remove)
 */
import { defineConfig } from "stack-cli"

export default defineConfig(${json})
`
}
