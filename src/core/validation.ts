/**
 * Validation layer using Zod
 * 
 * Validates structure of user input before normalization/processing
 */

import { z } from "zod"
import type {
  WorkspaceConfigInput,
  ValidationResult,
  ValidationError,
} from "./types.js"
import { normalizeWorkspaceConfig } from "./normalization.js"

// ============================================================================
// Zod Schemas
// ============================================================================

const promptConfigSchema = z.object({
  model: z.enum(["auto", "codex"]).optional(),
  promptMessage: z.string().min(1, "Prompt message cannot be empty"),
})

const toolOptionSchema = z.union([
  z.string().min(1, "Tool name cannot be empty"),
  z.object({
    tool: z.string().min(1, "Tool name cannot be empty"),
    options: z.record(z.unknown()).optional(),
    prompt: promptConfigSchema.optional(),
    customize: z.function().optional(),
  }),
])

const frontendConfigSchema = z.object({
  type: z.literal("frontend"),
  framework: toolOptionSchema.optional(),
  bundler: toolOptionSchema.optional(),
  styling: toolOptionSchema.optional(),
  state: toolOptionSchema.optional(),
  routing: toolOptionSchema.optional(),
  forms: toolOptionSchema.optional(),
  ui: toolOptionSchema.optional(),
  testing: toolOptionSchema.optional(),
  e2eTesting: toolOptionSchema.optional(),
  linting: toolOptionSchema.optional(),
  formatting: toolOptionSchema.optional(),
})

const apiConfigSchema = z.object({
  type: z.literal("backend"),
  runtime: toolOptionSchema.optional(),
  framework: toolOptionSchema.optional(),
  db: toolOptionSchema.optional(),
  orm: toolOptionSchema.optional(),
  cache: toolOptionSchema.optional(),
  auth: toolOptionSchema.optional(),
  queue: toolOptionSchema.optional(),
  email: toolOptionSchema.optional(),
  logging: toolOptionSchema.optional(),
  testing: toolOptionSchema.optional(),
  linting: toolOptionSchema.optional(),
  formatting: toolOptionSchema.optional(),
})

const appConfigSchema = z.discriminatedUnion("type", [
  frontendConfigSchema,
  apiConfigSchema,
])

const workspaceConfigSchema = z.object({
  layout: z.enum(["single", "monorepo"]).optional(),
  apps: z.record(z.string().min(1), appConfigSchema).refine(
    (apps) => Object.keys(apps).length > 0,
    { message: "At least one app must be defined" }
  ),
})

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Validate workspace configuration structure
 */
export function validateWorkspaceConfig(input: unknown): ValidationResult {
  const result = workspaceConfigSchema.safeParse(input)

  if (!result.success) {
    const errors: ValidationError[] = result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }))

    return { success: false, errors }
  }

  const normalized = normalizeWorkspaceConfig(result.data as WorkspaceConfigInput)
  return { success: true, config: normalized }
}

/**
 * Validate a single app configuration
 */
export function validateAppConfig(input: unknown): z.SafeParseReturnType<unknown, z.infer<typeof appConfigSchema>> {
  return appConfigSchema.safeParse(input)
}

/**
 * Validate a tool option
 */
export function validateToolOption(input: unknown): z.SafeParseReturnType<unknown, z.infer<typeof toolOptionSchema>> {
  return toolOptionSchema.safeParse(input)
}

// ============================================================================
// Error Formatting
// ============================================================================

/**
 * Format validation errors for display
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  const lines = ["Error: Invalid configuration", ""]

  for (const error of errors) {
    lines.push(`  - ${error.path ? `[${error.path}] ` : ""}${error.message}`)
    if (error.suggestion) {
      lines.push(`    ${error.suggestion}`)
    }
  }

  return lines.join("\n")
}

// Export schemas for external use
export {
  promptConfigSchema,
  toolOptionSchema,
  frontendConfigSchema,
  apiConfigSchema,
  appConfigSchema,
  workspaceConfigSchema,
}
