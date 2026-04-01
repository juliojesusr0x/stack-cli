/**
 * Node.js + Fastify + Drizzle Recipe
 * 
 * A backend API with Node.js, Fastify, Drizzle ORM,
 * and PostgreSQL support.
 */

import type { Recipe } from "../types.js"

export const nodeFastifyDrizzle: Recipe = {
  name: "node-fastify-drizzle",
  description: "Node.js + Fastify + Drizzle ORM + PostgreSQL",
  category: "backend",
  
  tools: [
    "node",
    "fastify",
    "drizzle",
    "postgres",
    "eslint",
    "prettier",
  ],
  
  integrations: [],
  
  toConfig(appName: string) {
    return {
      workspace: {
        name: appName,
        layout: "single" as const,
      },
      apps: {
        [appName]: {
          type: "backend" as const,
          runtime: "node",
          framework: "fastify",
          orm: "drizzle",
          db: "postgres",
          linting: "eslint",
          formatting: "prettier",
        },
      },
    }
  },
}
