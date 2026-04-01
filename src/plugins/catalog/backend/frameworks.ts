/**
 * Backend Frameworks Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "fastify",
    category: "api-framework",
    appliesTo: ["backend"],
    compatibleWith: ["node", "postgres", "mysql", "sqlite", "mongodb", "redis", "drizzle", "prisma", "better-auth", "bullmq", "pino", "zod", "swagger", "scalar"],
    incompatibleWith: ["bun", "deno", "hono", "express", "elysia"],
    requires: ["node"],
    scaffold: {
      cmd: "npm",
      args: ["create", "fastify", "{{appName}}"],
    },
    dependencies: deps("fastify", "@fastify/cors", "@fastify/sensible"),
    configSchema: "fastify",
  },
  {
    name: "hono",
    category: "api-framework",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "deno", "postgres", "mysql", "sqlite", "drizzle", "prisma", "better-auth", "zod"],
    incompatibleWith: ["fastify", "express", "elysia"],
    scaffold: {
      cmd: "npm",
      args: ["create", "hono@latest", "{{appName}}"],
    },
    dependencies: deps("hono"),
    configSchema: "hono",
  },
  {
    name: "express",
    category: "api-framework",
    appliesTo: ["backend"],
    compatibleWith: ["node", "postgres", "mysql", "sqlite", "mongodb", "redis", "drizzle", "prisma", "better-auth", "bullmq", "winston", "zod"],
    incompatibleWith: ["bun", "deno", "fastify", "hono", "elysia"],
    requires: ["node"],
    dependencies: deps("express"),
    devDependencies: deps("@types/express"),
    configSchema: "express",
  },
  {
    name: "trpc",
    category: "api-framework",
    appliesTo: ["backend"],
    compatibleWith: ["node", "next", "fastify", "express", "postgres", "drizzle", "prisma", "zod"],
    dependencies: deps("@trpc/server"),
    configSchema: "trpc",
  },
  {
    name: "elysia",
    category: "api-framework",
    appliesTo: ["backend"],
    compatibleWith: ["bun", "postgres", "sqlite", "drizzle", "better-auth"],
    incompatibleWith: ["node", "deno", "fastify", "hono", "express"],
    requires: ["bun"],
    scaffold: {
      cmd: "bun",
      args: ["create", "elysia", "{{appName}}"],
    },
    dependencies: deps("elysia"),
    configSchema: "elysia",
  },
])
