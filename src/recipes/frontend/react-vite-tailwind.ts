/**
 * React + Vite + Tailwind Recipe
 * 
 * A modern React frontend with Vite, Tailwind CSS, shadcn/ui, and Vitest.
 */

import type { Recipe } from "../types.js"

export const reactViteTailwind: Recipe = {
  name: "react-vite-tailwind",
  description: "React + Vite + Tailwind CSS + shadcn/ui + Vitest",
  category: "frontend",
  
  tools: [
    "react",
    "vite",
    "tailwind",
    "shadcn",
    "vitest",
    "eslint",
    "prettier",
  ],
  
  integrations: [
    "tailwind-vite",
    "shadcn-vite",
    "vitest-vite",
    "eslint-react",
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
          framework: "react",
          bundler: "vite",
          styling: "tailwind",
          ui: "shadcn",
          testing: "vitest",
          linting: "eslint",
          formatting: "prettier",
        },
      },
    }
  },
}
