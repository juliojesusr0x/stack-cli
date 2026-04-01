/**
 * Backend Plugin Configuration Schemas
 */

import { z } from "zod"

export const nodeConfig = z.object({
  version: z.string().default("22"),
  type: z.enum(["module", "commonjs"]).default("module"),
}).describe("Node.js configuration options")

export const bunConfig = z.object({
  version: z.string().default("1.1"),
}).describe("Bun configuration options")

export const fastifyConfig = z.object({
  logger: z.boolean().default(true),
  trustProxy: z.boolean().default(false),
  disableRequestLogging: z.boolean().default(false),
  ajv: z.object({
    removeAdditional: z.boolean().default(true),
    useDefaults: z.boolean().default(true),
    coerceTypes: z.boolean().default(true),
  }).default({}),
}).describe("Fastify configuration options")

export const honoConfig = z.object({
  runtime: z.enum(["node", "bun", "deno", "cloudflare", "vercel"]).default("node"),
  strict: z.boolean().default(true),
}).describe("Hono configuration options")

export const expressConfig = z.object({
  trustProxy: z.boolean().default(false),
  etag: z.boolean().default(true),
  xPoweredBy: z.boolean().default(false),
}).describe("Express configuration options")

export const trpcConfig = z.object({
  transformer: z.enum(["superjson", "none"]).default("superjson"),
  batching: z.boolean().default(true),
}).describe("tRPC configuration options")

export const elysiaConfig = z.object({
  prefix: z.string().optional(),
  strictPath: z.boolean().default(false),
}).describe("Elysia configuration options")

export const postgresConfig = z.object({
  host: z.string().default("localhost"),
  port: z.number().default(5432),
  database: z.string().default("postgres"),
  ssl: z.boolean().default(false),
  max: z.number().default(10),
}).describe("PostgreSQL configuration options")

export const mysqlConfig = z.object({
  host: z.string().default("localhost"),
  port: z.number().default(3306),
  database: z.string().default("mysql"),
  ssl: z.boolean().default(false),
  connectionLimit: z.number().default(10),
}).describe("MySQL configuration options")

export const sqliteConfig = z.object({
  filename: z.string().default("data.db"),
  readonly: z.boolean().default(false),
}).describe("SQLite configuration options")

export const tursoConfig = z.object({
  url: z.string().optional(),
  syncUrl: z.string().optional(),
  syncInterval: z.number().default(60),
}).describe("Turso configuration options")

export const redisConfig = z.object({
  host: z.string().default("localhost"),
  port: z.number().default(6379),
  db: z.number().default(0),
  password: z.string().optional(),
}).describe("Redis configuration options")

export const drizzleConfig = z.object({
  schema: z.string().default("./src/db/schema.ts"),
  out: z.string().default("./drizzle"),
  driver: z.enum(["pg", "mysql2", "better-sqlite3", "libsql", "turso"]).optional(),
  verbose: z.boolean().default(true),
  strict: z.boolean().default(true),
}).describe("Drizzle ORM configuration options")

export const prismaConfig = z.object({
  schema: z.string().default("./prisma/schema.prisma"),
  output: z.string().optional(),
  previewFeatures: z.array(z.string()).default([]),
}).describe("Prisma configuration options")

export const betterAuthConfig = z.object({
  baseURL: z.string().optional(),
  basePath: z.string().default("/api/auth"),
  emailAndPassword: z.object({
    enabled: z.boolean().default(true),
    requireEmailVerification: z.boolean().default(false),
  }).default({}),
  session: z.object({
    expiresIn: z.number().default(604800),
    updateAge: z.number().default(86400),
  }).default({}),
  socialProviders: z.array(z.enum(["github", "google", "discord", "twitter"])).default([]),
}).describe("Better Auth configuration options")

export const bullmqConfig = z.object({
  defaultJobOptions: z.object({
    attempts: z.number().default(3),
    backoff: z.object({
      type: z.enum(["fixed", "exponential"]).default("exponential"),
      delay: z.number().default(1000),
    }).default({}),
  }).default({}),
  limiter: z.object({
    max: z.number().optional(),
    duration: z.number().optional(),
  }).optional(),
}).describe("BullMQ configuration options")

export const resendConfig = z.object({
  apiKey: z.string().optional(),
  from: z.string().optional(),
}).describe("Resend email configuration options")

export const pinoConfig = z.object({
  level: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  transport: z.object({
    target: z.string().default("pino-pretty"),
    options: z.object({
      colorize: z.boolean().default(true),
    }).default({}),
  }).optional(),
}).describe("Pino logger configuration options")

export type NodeConfig = z.infer<typeof nodeConfig>
export type BunConfig = z.infer<typeof bunConfig>
export type FastifyConfig = z.infer<typeof fastifyConfig>
export type HonoConfig = z.infer<typeof honoConfig>
export type ExpressConfig = z.infer<typeof expressConfig>
export type TrpcConfig = z.infer<typeof trpcConfig>
export type ElysiaConfig = z.infer<typeof elysiaConfig>
export type PostgresConfig = z.infer<typeof postgresConfig>
export type MysqlConfig = z.infer<typeof mysqlConfig>
export type SqliteConfig = z.infer<typeof sqliteConfig>
export type TursoConfig = z.infer<typeof tursoConfig>
export type RedisConfig = z.infer<typeof redisConfig>
export type DrizzleConfig = z.infer<typeof drizzleConfig>
export type PrismaConfig = z.infer<typeof prismaConfig>
export type BetterAuthConfig = z.infer<typeof betterAuthConfig>
export type BullmqConfig = z.infer<typeof bullmqConfig>
export type ResendConfig = z.infer<typeof resendConfig>
export type PinoConfig = z.infer<typeof pinoConfig>
