/**
 * Backend Runtimes Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "node",
    category: "runtime",
    appliesTo: ["backend"],
    compatibleWith: ["fastify", "hono", "express", "trpc", "postgres", "mysql", "sqlite", "mongodb", "redis", "drizzle", "prisma", "better-auth", "bullmq", "resend", "pino", "vitest"],
    incompatibleWith: ["bun", "deno"],
    devDependencies: deps("@types/node", "tsx", "typescript"),
    configSchema: "node",
  },
  {
    name: "bun",
    category: "runtime",
    appliesTo: ["backend"],
    compatibleWith: ["hono", "elysia", "postgres", "mysql", "sqlite", "drizzle", "prisma", "better-auth", "vitest"],
    incompatibleWith: ["node", "deno", "fastify", "express"],
    scaffold: {
      cmd: "bun",
      args: ["init"],
    },
    configSchema: "bun",
  },
  {
    name: "deno",
    category: "runtime",
    appliesTo: ["backend"],
    compatibleWith: ["hono", "postgres", "sqlite", "drizzle"],
    incompatibleWith: ["node", "bun", "fastify", "express", "elysia"],
    scaffold: {
      cmd: "deno",
      args: ["init"],
    },
    configSchema: "deno",
  },
])
