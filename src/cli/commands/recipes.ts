/**
 * Recipes Command
 * 
 * Lists available pre-tested recipes.
 */

import { Command } from "commander"
import pc from "picocolors"
import { listRecipes } from "../../recipes/index.js"

export const recipesCommand = new Command("recipes")
  .description("List available pre-tested recipes")
  .action(() => {
    const recipes = listRecipes()
    
    console.log(pc.bold("\nAvailable recipes:\n"))
    console.log(pc.dim("Use with: stack create --recipe <name>\n"))
    
    const categories = ["frontend", "backend", "fullstack"] as const
    
    for (const category of categories) {
      const categoryRecipes = recipes.filter(r => r.category === category)
      if (categoryRecipes.length === 0) continue
      
      console.log(pc.cyan(`  ${category.charAt(0).toUpperCase() + category.slice(1)}:`))
      
      for (const recipe of categoryRecipes) {
        console.log(`    ${pc.bold(recipe.name)}`)
        console.log(pc.dim(`      ${recipe.description}`))
        console.log(pc.dim(`      Tools: ${recipe.tools.join(", ")}`))
        console.log()
      }
    }
  })
