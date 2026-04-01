/**
 * ORMs Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "drizzle",
    category: "orm",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "deno", "fastify", "hono", "express", "elysia", "postgres", "mysql", "sqlite", "turso"],
    incompatibleWith: ["prisma", "kysely", "mongodb"],
    dependencies: deps("drizzle-orm"),
    devDependencies: deps("drizzle-kit"),
    configSchema: "drizzle",
  },
  {
    name: "prisma",
    category: "orm",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "fastify", "hono", "express", "postgres", "mysql", "sqlite"],
    incompatibleWith: ["drizzle", "kysely", "mongodb", "turso"],
    install: {
      cmd: "npx",
      args: ["prisma", "init"],
    },
    dependencies: deps("@prisma/client"),
    devDependencies: deps("prisma"),
    configSchema: "prisma",
  },
  {
    name: "kysely",
    category: "orm",
    appliesTo: ["backend"],
    compatibleWith: ["node", "fastify", "hono", "express", "postgres", "mysql", "sqlite"],
    incompatibleWith: ["drizzle", "prisma", "mongodb"],
    dependencies: deps("kysely"),
    configSchema: "kysely",
  },
])
