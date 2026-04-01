/**
 * Next.js Full Stack Recipe
 * 
 * A full-stack Next.js application with Prisma, Better Auth,
 * Tailwind CSS, and comprehensive tooling.
 */

import type { Recipe } from "../types.js"

export const nextFullStack: Recipe = {
  name: "next-full-stack",
  description: "Next.js + Prisma + Better Auth + Tailwind + shadcn/ui",
  category: "fullstack",
  
  tools: [
    "next",
    "tailwind",
    "shadcn",
    "prisma",
    "better-auth",
    "eslint",
    "prettier",
  ],
  
  integrations: [
    "prettier-tailwind",
  ],
  
  toConfig(appName: string) {
    return {
      workspace: {
        name: appName,
        layout: "single" as const,
      },
      apps: {
        [appName]: {
          type: "frontend" as const,
          framework: "next",
          styling: "tailwind",
          ui: "shadcn",
          orm: "prisma",
          auth: "better-auth",
          linting: "eslint",
          formatting: "prettier",
        },
      },
    }
  },
}
