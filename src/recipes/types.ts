/**
 * Recipe Types
 * 
 * Recipes are pre-tested, named combinations of tools that work together.
 * They provide a quick way to scaffold a project without writing stack.config.ts.
 */

import type { WorkspaceConfigInput } from "../core/types.js"

/**
 * Recipe category
 */
export type RecipeCategory = "frontend" | "backend" | "fullstack"

/**
 * Recipe definition
 * 
 * A recipe defines a pre-tested combination of tools and the integrations
 * needed to make them work together.
 */
export type Recipe = {
  /** Unique identifier for the recipe (e.g., "react-vite-tailwind") */
  name: string
  
  /** Human-readable description */
  description: string
  
  /** Category of the recipe */
  category: RecipeCategory
  
  /** List of plugin IDs included in this recipe */
  tools: string[]
  
  /** List of integration IDs to apply after scaffolding */
  integrations: string[]
  
  /** 
   * Generates the equivalent workspace config.
   * The {{appName}} placeholder will be replaced with the actual app name.
   */
  toConfig(appName: string): WorkspaceConfigInput
}

/**
 * Recipe metadata for listing
 */
export type RecipeMeta = {
  name: string
  description: string
  category: RecipeCategory
  tools: string[]
}
