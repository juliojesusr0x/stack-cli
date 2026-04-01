/**
 * Databases Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "postgres",
    category: "database",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "deno", "fastify", "hono", "express", "elysia", "drizzle", "prisma", "kysely"],
    incompatibleWith: ["mysql", "sqlite", "mongodb", "turso"],
    dependencies: deps("postgres"),
    configSchema: "postgres",
  },
  {
    name: "mysql",
    category: "database",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "fastify", "hono", "express", "drizzle", "prisma", "kysely"],
    incompatibleWith: ["postgres", "sqlite", "mongodb", "turso"],
    dependencies: deps("mysql2"),
    configSchema: "mysql",
  },
  {
    name: "sqlite",
    category: "database",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "deno", "fastify", "hono", "express", "elysia", "drizzle", "prisma", "kysely"],
    incompatibleWith: ["postgres", "mysql", "mongodb"],
    dependencies: deps("better-sqlite3"),
    devDependencies: deps("@types/better-sqlite3"),
    configSchema: "sqlite",
  },
  {
    name: "turso",
    category: "database",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "deno", "fastify", "hono", "express", "drizzle"],
    incompatibleWith: ["postgres", "mysql", "mongodb", "sqlite"],
    dependencies: deps("@libsql/client"),
    configSchema: "turso",
  },
  {
    name: "mongodb",
    category: "database",
    appliesTo: ["backend"],
    compatibleWith: ["node", "fastify", "express"],
    incompatibleWith: ["postgres", "mysql", "sqlite", "turso", "drizzle", "prisma", "kysely"],
    dependencies: deps("mongodb"),
    configSchema: "mongodb",
  },
  {
    name: "redis",
    category: "cache",
    appliesTo: ["backend"],
    dependencies: deps("ioredis"),
    configSchema: "redis",
  },
])
