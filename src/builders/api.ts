/**
 * API Builder - Type-Safe Fluent API
 * 
 * Features:
 * - Methods disappear from autocomplete after being called
 * - Default runtime (Node) if skipped
 * - Flexible input: string or detailed config object
 * 
 * Usage:
 *   createApi()
 *     .node()
 *     .fastify()
 *     .db("postgres")
 *     .orm("drizzle")
 *     .toConfig()
 */

import type {
  ToolOption,
  ApiConfigInput,
  PromptConfig,
  NodeOptions,
  BunOptions,
  FastifyOptions,
  HonoOptions,
  DatabaseOptions,
  DrizzleOptions,
  PrismaOptions,
} from "../core/types.js"
import { getBackendPresetConfig } from "../preset-registry.js"

// ============================================================================
// State Tracking Types
// ============================================================================

type ApiBuilderState = {
  runtime: boolean
  framework: boolean
  db: boolean
  orm: boolean
  cache: boolean
  auth: boolean
  queue: boolean
  email: boolean
  logging: boolean
  testing: boolean
  linting: boolean
  formatting: boolean
}

type InitialState = {
  runtime: false
  framework: false
  db: false
  orm: false
  cache: false
  auth: false
  queue: false
  email: false
  logging: false
  testing: false
  linting: false
  formatting: false
}

// Helper to set a category as selected
type SetCategory<S extends ApiBuilderState, K extends keyof S> = 
  Omit<S, K | 'runtime'> & { [P in K]: true } & { runtime: true }

// ============================================================================
// Tool Input Types
// ============================================================================

type ToolInput<TOptions = Record<string, unknown>> = 
  | string 
  | { tool: string; options?: TOptions; prompt?: PromptConfig }

// ============================================================================
// Builder Interface (conditional methods based on state)
// ============================================================================

type ApiBuilderMethods<S extends ApiBuilderState> = {
  // Runtime methods - only available if runtime not yet set
  node: S['runtime'] extends false
    ? (options?: NodeOptions) => ApiBuilderMethods<SetCategory<S, 'runtime'>>
    : never
  bun: S['runtime'] extends false
    ? (options?: BunOptions) => ApiBuilderMethods<SetCategory<S, 'runtime'>>
    : never
  deno: S['runtime'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'runtime'>>
    : never

  // Framework methods - only available if framework not yet set
  fastify: S['framework'] extends false
    ? (options?: FastifyOptions) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never
  hono: S['framework'] extends false
    ? (options?: HonoOptions) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never
  express: S['framework'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never
  trpc: S['framework'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never
  elysia: S['framework'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never

  // Database methods - only available if db not yet set
  postgres: S['db'] extends false
    ? (options?: DatabaseOptions) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never
  mysql: S['db'] extends false
    ? (options?: DatabaseOptions) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never
  sqlite: S['db'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never
  mongodb: S['db'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never
  turso: S['db'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never

  // ORM methods - only available if orm not yet set
  drizzle: S['orm'] extends false
    ? (options?: DrizzleOptions) => ApiBuilderMethods<SetCategory<S, 'orm'>>
    : never
  prisma: S['orm'] extends false
    ? (options?: PrismaOptions) => ApiBuilderMethods<SetCategory<S, 'orm'>>
    : never
  kysely: S['orm'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'orm'>>
    : never

  // Cache methods - only available if cache not yet set
  redis: S['cache'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'cache'>>
    : never

  // Queue methods - only available if queue not yet set  
  bullmq: S['queue'] extends false
    ? (options?: Record<string, unknown>) => ApiBuilderMethods<SetCategory<S, 'queue'>>
    : never

  // Generic runtime/framework (string input)
  runtime: S['runtime'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'runtime'>>
    : never
  framework: S['framework'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'framework'>>
    : never

  // Preset - replaces config with preset's backend app config
  preset: (name: string) => ApiBuilderMethods<S>

  // Generic category methods
  db: S['db'] extends false
    ? (input: ToolInput<DatabaseOptions>) => ApiBuilderMethods<SetCategory<S, 'db'>>
    : never
  orm: S['orm'] extends false
    ? (input: ToolInput<DrizzleOptions | PrismaOptions>) => ApiBuilderMethods<SetCategory<S, 'orm'>>
    : never
  cache: S['cache'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'cache'>>
    : never
  auth: S['auth'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'auth'>>
    : never
  queue: S['queue'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'queue'>>
    : never
  email: S['email'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'email'>>
    : never
  logging: S['logging'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'logging'>>
    : never
  testing: S['testing'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'testing'>>
    : never
  linting: S['linting'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'linting'>>
    : never
  formatting: S['formatting'] extends false
    ? (input: ToolInput) => ApiBuilderMethods<SetCategory<S, 'formatting'>>
    : never

  // Always available
  toConfig: () => ApiConfigInput
}

// ============================================================================
// Builder Implementation
// ============================================================================

class ApiBuilderImpl<S extends ApiBuilderState> {
  private config: ApiConfigInput = { type: "backend" }

  private ensureRuntime(): void {
    if (!this.config.runtime) {
      this.config.runtime = "node"
    }
  }

  private normalizeInput<T>(input: ToolInput<T>): ToolOption<T> {
    return typeof input === "string" ? input : input
  }

  // Runtime methods
  node(options?: NodeOptions): ApiBuilderMethods<SetCategory<S, 'runtime'>> {
    this.config.runtime = options 
      ? { tool: "node", options } 
      : "node"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'runtime'>>
  }

  bun(options?: BunOptions): ApiBuilderMethods<SetCategory<S, 'runtime'>> {
    this.config.runtime = options 
      ? { tool: "bun", options } 
      : "bun"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'runtime'>>
  }

  deno(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'runtime'>> {
    this.config.runtime = options 
      ? { tool: "deno", options } 
      : "deno"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'runtime'>>
  }

  // Framework methods
  fastify(options?: FastifyOptions): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = options 
      ? { tool: "fastify", options } 
      : "fastify"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  hono(options?: HonoOptions): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = options 
      ? { tool: "hono", options } 
      : "hono"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  express(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = options 
      ? { tool: "express", options } 
      : "express"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  trpc(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = options 
      ? { tool: "trpc", options } 
      : "trpc"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  elysia(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = options 
      ? { tool: "elysia", options } 
      : "elysia"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  // Database methods
  postgres(options?: DatabaseOptions): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = options 
      ? { tool: "postgres", options } 
      : "postgres"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  mysql(options?: DatabaseOptions): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = options 
      ? { tool: "mysql", options } 
      : "mysql"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  sqlite(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = options 
      ? { tool: "sqlite", options } 
      : "sqlite"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  mongodb(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = options 
      ? { tool: "mongodb", options } 
      : "mongodb"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  turso(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = options 
      ? { tool: "turso", options } 
      : "turso"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  // ORM methods
  drizzle(options?: DrizzleOptions): ApiBuilderMethods<SetCategory<S, 'orm'>> {
    this.ensureRuntime()
    this.config.orm = options 
      ? { tool: "drizzle", options } 
      : "drizzle"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'orm'>>
  }

  prisma(options?: PrismaOptions): ApiBuilderMethods<SetCategory<S, 'orm'>> {
    this.ensureRuntime()
    this.config.orm = options 
      ? { tool: "prisma", options } 
      : "prisma"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'orm'>>
  }

  kysely(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'orm'>> {
    this.ensureRuntime()
    this.config.orm = options 
      ? { tool: "kysely", options } 
      : "kysely"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'orm'>>
  }

  // Cache methods
  redis(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'cache'>> {
    this.ensureRuntime()
    this.config.cache = options 
      ? { tool: "redis", options } 
      : "redis"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'cache'>>
  }

  // Queue methods
  bullmq(options?: Record<string, unknown>): ApiBuilderMethods<SetCategory<S, 'queue'>> {
    this.ensureRuntime()
    this.config.queue = options 
      ? { tool: "bullmq", options } 
      : "bullmq"
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'queue'>>
  }

  runtime(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'runtime'>> {
    this.config.runtime = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'runtime'>>
  }

  framework(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'framework'>> {
    this.ensureRuntime()
    this.config.framework = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'framework'>>
  }

  preset(name: string): ApiBuilderMethods<S> {
    const presetConfig = getBackendPresetConfig(name)
    if (presetConfig) {
      this.config = { ...presetConfig }
    }
    return this as unknown as ApiBuilderMethods<S>
  }

  // Generic category methods
  db(input: ToolInput<DatabaseOptions>): ApiBuilderMethods<SetCategory<S, 'db'>> {
    this.ensureRuntime()
    this.config.db = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'db'>>
  }

  orm(input: ToolInput<DrizzleOptions | PrismaOptions>): ApiBuilderMethods<SetCategory<S, 'orm'>> {
    this.ensureRuntime()
    this.config.orm = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'orm'>>
  }

  cache(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'cache'>> {
    this.ensureRuntime()
    this.config.cache = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'cache'>>
  }

  auth(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'auth'>> {
    this.ensureRuntime()
    this.config.auth = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'auth'>>
  }

  queue(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'queue'>> {
    this.ensureRuntime()
    this.config.queue = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'queue'>>
  }

  email(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'email'>> {
    this.ensureRuntime()
    this.config.email = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'email'>>
  }

  logging(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'logging'>> {
    this.ensureRuntime()
    this.config.logging = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'logging'>>
  }

  testing(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'testing'>> {
    this.ensureRuntime()
    this.config.testing = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'testing'>>
  }

  linting(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'linting'>> {
    this.ensureRuntime()
    this.config.linting = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'linting'>>
  }

  formatting(input: ToolInput): ApiBuilderMethods<SetCategory<S, 'formatting'>> {
    this.ensureRuntime()
    this.config.formatting = this.normalizeInput(input)
    return this as unknown as ApiBuilderMethods<SetCategory<S, 'formatting'>>
  }

  toConfig(): ApiConfigInput {
    return { ...this.config }
  }
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Create a new API builder instance
 * 
 * @example
 * // Simple usage
 * createApi()
 *   .node()
 *   .fastify()
 *   .postgres()
 *   .drizzle()
 *   .toConfig()
 * 
 * @example
 * // With options
 * createApi()
 *   .node({ version: "22" })
 *   .fastify({ logger: true })
 *   .postgres({ host: "localhost", port: 5432 })
 *   .drizzle({ schema: "./src/db/schema.ts" })
 *   .auth("better-auth")
 *   .toConfig()
 * 
 * @example
 * // Skip runtime (defaults to Node)
 * createApi()
 *   .hono()
 *   .turso()
 *   .drizzle()
 *   .toConfig()
 */
export function createApi(): ApiBuilderMethods<InitialState> {
  return new ApiBuilderImpl<InitialState>() as unknown as ApiBuilderMethods<InitialState>
}

export { ApiBuilderImpl as ApiBuilder }
