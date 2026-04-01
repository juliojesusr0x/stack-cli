/**
 * Authentication Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "better-auth",
    category: "auth",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "fastify", "hono", "express", "elysia", "postgres", "mysql", "sqlite", "drizzle", "prisma"],
    incompatibleWith: ["authjs", "clerk"],
    dependencies: deps("better-auth"),
    configSchema: "better-auth",
  },
  {
    name: "authjs",
    category: "auth",
    appliesTo: ["backend"],
    compatibleWith: ["node", "next", "fastify", "express", "postgres", "mysql", "drizzle", "prisma"],
    incompatibleWith: ["better-auth", "clerk"],
    dependencies: deps("@auth/core"),
    configSchema: "authjs",
  },
  {
    name: "clerk",
    category: "auth",
    appliesTo: ["backend", "frontend"],
    compatibleWith: ["node", "next", "react", "postgres", "mysql"],
    incompatibleWith: ["better-auth", "authjs"],
    dependencies: deps("@clerk/nextjs"),
    configSchema: "clerk",
  },
])
