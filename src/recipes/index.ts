/**
 * Recipe System
 * 
 * Pre-tested combinations of tools that work together.
 * Recipes generate a stack.config.ts and apply all necessary integrations.
 */

import type { Recipe, RecipeMeta } from "./types.js"
import { reactViteTailwind } from "./frontend/react-vite-tailwind.js"
import { nextFullStack } from "./fullstack/next-full-stack.js"
import { nodeFastifyDrizzle } from "./backend/node-fastify-drizzle.js"

/**
 * All available recipes
 */
const recipes: Recipe[] = [
  reactViteTailwind,
  nextFullStack,
  nodeFastifyDrizzle,
]

/**
 * Recipe registry as a Map for fast lookup
 */
const recipeMap = new Map<string, Recipe>(
  recipes.map((r) => [r.name, r])
)

/**
 * Get a recipe by name
 */
export function getRecipe(name: string): Recipe | undefined {
  return recipeMap.get(name)
}

/**
 * List all available recipes
 */
export function listRecipes(): RecipeMeta[] {
  return recipes.map((r) => ({
    name: r.name,
    description: r.description,
    category: r.category,
    tools: r.tools,
  }))
}

/**
 * Get recipes by category
 */
export function getRecipesByCategory(
  category: "frontend" | "backend" | "fullstack"
): RecipeMeta[] {
  return recipes
    .filter((r) => r.category === category)
    .map((r) => ({
      name: r.name,
      description: r.description,
      category: r.category,
      tools: r.tools,
    }))
}

/**
 * Check if a recipe exists
 */
export function hasRecipe(name: string): boolean {
  return recipeMap.has(name)
}

/**
 * Get all recipe names
 */
export function getRecipeNames(): string[] {
  return recipes.map((r) => r.name)
}

export type { Recipe, RecipeMeta } from "./types.js"
