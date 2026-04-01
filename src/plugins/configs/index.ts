/**
 * Plugin Configuration Schemas - Central Export
 * 
 * Provides Zod schemas for validating and typing plugin configuration options.
 */

import { z } from "zod"

// Re-export all schemas
export * from "./frontend.js"
export * from "./backend.js"
export * from "./shared.js"

// Import all schemas for the registry
import * as frontend from "./frontend.js"
import * as backend from "./backend.js"
import * as shared from "./shared.js"

type ConfigSchema = z.ZodType<unknown>

const configSchemas: Record<string, ConfigSchema> = {
  // Frontend
  react: frontend.reactConfig,
  vue: frontend.vueConfig,
  svelte: frontend.svelteConfig,
  solid: frontend.solidConfig,
  vite: frontend.viteConfig,
  next: frontend.nextConfig,
  nuxt: frontend.nuxtConfig,
  tailwind: frontend.tailwindConfig,
  zustand: frontend.zustandConfig,
  jotai: frontend.jotaiConfig,
  "tanstack-query": frontend.tanstackQueryConfig,
  "react-router": frontend.reactRouterConfig,
  "react-hook-form": frontend.reactHookFormConfig,
  shadcn: frontend.shadcnConfig,
  vitest: frontend.vitestConfig,
  playwright: frontend.playwrightConfig,

  // Backend
  node: backend.nodeConfig,
  bun: backend.bunConfig,
  fastify: backend.fastifyConfig,
  hono: backend.honoConfig,
  express: backend.expressConfig,
  trpc: backend.trpcConfig,
  elysia: backend.elysiaConfig,
  postgres: backend.postgresConfig,
  mysql: backend.mysqlConfig,
  sqlite: backend.sqliteConfig,
  turso: backend.tursoConfig,
  redis: backend.redisConfig,
  drizzle: backend.drizzleConfig,
  prisma: backend.prismaConfig,
  "better-auth": backend.betterAuthConfig,
  bullmq: backend.bullmqConfig,
  resend: backend.resendConfig,
  pino: backend.pinoConfig,

  // Shared
  eslint: shared.eslintConfig,
  oxlint: shared.oxlintConfig,
  biome: shared.biomeConfig,
  prettier: shared.prettierConfig,
  typescript: shared.typescriptConfig,
  zod: shared.zodConfig,
}

export function getConfigSchema(pluginName: string): ConfigSchema | undefined {
  return configSchemas[pluginName]
}

export function validatePluginConfig<T>(
  pluginName: string,
  config: unknown
): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const schema = configSchemas[pluginName]
  if (!schema) {
    return { success: true, data: config as T }
  }

  const result = schema.safeParse(config)
  if (result.success) {
    return { success: true, data: result.data as T }
  }
  return { success: false, errors: result.error }
}

export function getDefaultConfig(pluginName: string): unknown {
  const schema = configSchemas[pluginName]
  if (!schema) return {}
  
  try {
    return schema.parse({})
  } catch {
    return {}
  }
}

export { configSchemas }
