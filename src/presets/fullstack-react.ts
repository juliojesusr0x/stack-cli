/**
 * Built-in Preset: fullstack-react
 * 
 * A complete full-stack application with:
 * - Frontend: React + Vite + Tailwind + Zustand
 * - Backend: Node + Fastify + Postgres + Drizzle
 */

import type { PresetDefinition } from "../core/types.js"

export const fullstackReactPreset: PresetDefinition = {
  name: "fullstack-react",
  description: "Full-stack React application with Fastify API",
  layout: "monorepo",
  apps: {
    web: {
      type: "frontend",
      framework: "react",
      bundler: "vite",
      styling: "tailwind",
      state: "zustand",
    },
    api: {
      type: "backend",
      runtime: "node",
      framework: "fastify",
      db: "postgres",
      orm: "drizzle",
    },
  },
}
