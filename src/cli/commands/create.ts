/**
 * Create Command
 *
 * Creates a new project from stack.config.ts, a recipe, or a preset.
 * This is a one-shot scaffolding tool - once the project is created,
 * the CLI's job is complete.
 */

import "../presets/built-in.js"
import { Command } from "commander"
import pc from "picocolors"
import fs from "node:fs/promises"
import path from "node:path"
import { loadConfigFromCwd, getConfigFilename } from "../config-loader.js"
import { getPreset, generateConfigFromPreset, listPresets } from "../preset-loader.js"
import { validateWorkspaceConfig, formatValidationErrors } from "../../core/validation.js"
import { checkAppCompatibility, formatCompatibilityErrors } from "../../plugins/compatibility.js"
import { createGenerationPlan } from "../../core/planner.js"
import { executeGenerationPlan } from "../../core/executor.js"
import { computeFileHash, shouldRegenerate } from "../../core/manifest.js"
import { PluginRegistry } from "../../plugins/registry.js"
import { getRecipe, listRecipes } from "../../recipes/index.js"
import { applyIntegrationsById, findIntegrations, applyIntegration } from "../../integrations/index.js"
import { extractToolsFromApp } from "../../core/normalization.js"
import { executeCustomizationActions } from "../../customization/executor.js"

export const createCommand = new Command("create")
  .description("Create a new project from stack.config.ts, a recipe, or a preset")
  .option("-r, --recipe <name>", "Use a pre-tested recipe (e.g., react-vite-tailwind)")
  .option("--list-recipes", "List available recipes")
  .option("-p, --preset <name>", "Use a preset instead of config file")
  .option("--list-presets", "List available presets")
  .option("-f, --force", "Force regeneration even if config hasn't changed")
  .option("--dry-run", "Show what would be generated without creating files")
  .option("--verbose", "Show detailed output")
  .action(async (options) => {
    try {
      const cwd = process.cwd()
      let recipeIntegrations: string[] = []

      if (options.listRecipes) {
        const recipes = listRecipes()
        console.log(pc.bold("\nAvailable recipes:\n"))
        
        const categories = ["frontend", "backend", "fullstack"] as const
        for (const category of categories) {
          const categoryRecipes = recipes.filter(r => r.category === category)
          if (categoryRecipes.length === 0) continue
          
          console.log(pc.cyan(`  ${category.charAt(0).toUpperCase() + category.slice(1)}:`))
          for (const recipe of categoryRecipes) {
            console.log(`    ${pc.bold(recipe.name)} ${pc.dim(`- ${recipe.description}`)}`)
            console.log(pc.dim(`      Tools: ${recipe.tools.join(", ")}`))
          }
          console.log()
        }
        return
      }

      if (options.recipe) {
        const recipe = getRecipe(options.recipe)
        
        if (!recipe) {
          console.error(pc.red(`Recipe "${options.recipe}" not found.`))
          console.log("\nAvailable recipes:")
          for (const r of listRecipes()) {
            console.log(`  - ${r.name}`)
          }
          process.exit(1)
        }

        console.log(pc.cyan(`\nUsing recipe: ${recipe.name}\n`))
        console.log(pc.dim(`  ${recipe.description}\n`))

        const projectName = path.basename(cwd)
        const recipeConfig = recipe.toConfig(projectName)
        
        const configContent = `/**
 * Stack configuration generated from recipe: ${recipe.name}
 * ${recipe.description}
 */

export default ${JSON.stringify(recipeConfig, null, 2)}
`
        const configPath = path.join(cwd, getConfigFilename())

        try {
          await fs.access(configPath)
          if (!options.force) {
            console.error(pc.yellow(`${getConfigFilename()} already exists. Use --force to overwrite.`))
            process.exit(1)
          }
        } catch {
          // File doesn't exist
        }

        await fs.writeFile(configPath, configContent, "utf-8")
        console.log(pc.green(`Created ${getConfigFilename()}`))
        
        recipeIntegrations = recipe.integrations
      }

      if (options.listPresets) {
        const presets = await listPresets(cwd)
        console.log(pc.bold("\nAvailable presets:\n"))
        
        for (const preset of presets) {
          const source = preset.source === "built-in" 
            ? pc.dim("(built-in)") 
            : pc.dim("(local)")
          const desc = preset.description ? pc.dim(` - ${preset.description}`) : ""
          console.log(`  ${pc.cyan(preset.name)} ${source}${desc}`)
        }
        console.log()
        return
      }

      if (options.preset) {
        const preset = await getPreset(options.preset, cwd)
        
        if (!preset) {
          console.error(pc.red(`Preset "${options.preset}" not found.`))
          console.log("\nAvailable presets:")
          const presets = await listPresets(cwd)
          for (const p of presets) {
            console.log(`  - ${p.name}`)
          }
          process.exit(1)
        }

        console.log(pc.cyan(`\nUsing preset: ${preset.name}\n`))

        const configContent = generateConfigFromPreset(preset)
        const configPath = path.join(cwd, getConfigFilename())

        try {
          await fs.access(configPath)
          if (!options.force) {
            console.error(pc.yellow(`${getConfigFilename()} already exists. Use --force to overwrite.`))
            process.exit(1)
          }
        } catch {
          // File doesn't exist
        }

        await fs.writeFile(configPath, configContent, "utf-8")
        console.log(pc.green(`Created ${getConfigFilename()}`))
      }

      let config
      let configPath: string
      
      try {
        const result = await loadConfigFromCwd()
        config = result.config
        configPath = result.configPath
      } catch (error) {
        console.error(pc.red(error instanceof Error ? error.message : String(error)))
        process.exit(1)
      }

      if (!options.force && !options.preset) {
        const needsRegen = await shouldRegenerate(cwd, configPath)
        if (!needsRegen) {
          console.log(pc.dim("Config unchanged, nothing to do. Use --force to regenerate."))
          return
        }
      }

      console.log(pc.dim("Validating configuration..."))
      const validationResult = validateWorkspaceConfig(config)

      if (!validationResult.success) {
        console.error(pc.red(formatValidationErrors(validationResult.errors)))
        process.exit(1)
      }

      const normalizedConfig = validationResult.config

      const registry = new PluginRegistry(cwd)
      await registry.loadLocalPlugins()

      console.log(pc.dim("Checking plugin compatibility..."))
      
      for (const [appName, appConfig] of Object.entries(normalizedConfig.apps)) {
        const compatResult = checkAppCompatibility(appName, appConfig, registry)
        
        if (!compatResult.compatible) {
          console.error(pc.red(formatCompatibilityErrors(appName, compatResult.errors)))
          process.exit(1)
        }
      }

      console.log(pc.dim("Creating generation plan..."))
      const plan = createGenerationPlan(normalizedConfig, registry)

      if (options.dryRun) {
        console.log(pc.cyan("\nDry run - would execute:\n"))
        for (const step of plan.steps) {
          const cmd = `${step.command.cmd} ${step.command.args?.join(" ") ?? ""}`
          console.log(`  ${pc.dim(">")} [${step.type}] ${step.plugin}: ${cmd}`)
          if (step.workingDir && step.workingDir !== ".") {
            console.log(pc.dim(`      in: ${step.workingDir}/`))
          }
        }
        return
      }

      console.log(pc.dim("Executing generation plan..."))
      
      const configHash = await computeFileHash(configPath)
      const projectName = path.basename(cwd)
      
      // Separate steps by type for correct execution order:
      // 1. scaffold - create project structure
      // 2. npm-install - install dependencies
      // 3. integrations - configure tools (Tailwind, etc.)
      // 4. install - run tool init commands (shadcn, etc.)
      const scaffoldSteps = plan.steps.filter(s => s.type === "scaffold")
      const npmInstallSteps = plan.steps.filter(s => s.type === "npm-install")
      const installSteps = plan.steps.filter(s => s.type === "install" || s.type === "post-install")
      
      // Phase 1: Scaffold
      const scaffoldPlan = { ...plan, steps: scaffoldSteps }
      const scaffoldResult = await executeGenerationPlan(scaffoldPlan, normalizedConfig, {
        projectRoot: cwd,
        projectName,
        configHash,
        dryRun: false,
        verbose: options.verbose,
      })

      if (!scaffoldResult.success) {
        console.error(pc.red("\nScaffolding failed:"))
        for (const error of scaffoldResult.errors) {
          console.error(pc.red(`  - ${error}`))
        }
        process.exit(1)
      }

      // Phase 2: npm install
      const npmPlan = { ...plan, steps: npmInstallSteps }
      const npmResult = await executeGenerationPlan(npmPlan, normalizedConfig, {
        projectRoot: cwd,
        projectName,
        configHash,
        dryRun: false,
        verbose: options.verbose,
      })

      if (!npmResult.success) {
        console.error(pc.red("\nDependency installation failed:"))
        for (const error of npmResult.errors) {
          console.error(pc.red(`  - ${error}`))
        }
        process.exit(1)
      }

      // Phase 3: Apply integrations (configure Tailwind, etc.)
      console.log(pc.dim("\nApplying integrations..."))
      
      const allIntegrationResults: { integrationId: string; success: boolean; filesModified: string[]; errors: string[] }[] = []

      for (const [appName, app] of Object.entries(normalizedConfig.apps)) {
        const appPlugins = extractToolsFromApp(app)
        
        const appDir = normalizedConfig.layout === "monorepo"
          ? path.join(cwd, "apps", appName)
          : path.join(cwd, appName)
        
        if (options.verbose) {
          console.log(pc.dim(`\n[${appName}] Applying integrations to ${appDir}`))
        }

        let integrationResults
        if (recipeIntegrations.length > 0) {
          integrationResults = await applyIntegrationsById(recipeIntegrations, appDir)
        } else {
          const matchingIntegrations = await findIntegrations(appPlugins, options.verbose)
          integrationResults = []
          for (const integration of matchingIntegrations) {
            const intResult = await applyIntegration(integration, appDir)
            integrationResults.push(intResult)
          }
        }
        
        allIntegrationResults.push(...integrationResults)
      }

      const successfulIntegrations = allIntegrationResults.filter((r) => r.success)
      const failedIntegrations = allIntegrationResults.filter((r) => !r.success)

      if (successfulIntegrations.length > 0 && options.verbose) {
        console.log(pc.bold("\nIntegrations applied:"))
        for (const r of successfulIntegrations) {
          console.log(`  ${pc.green("✓")} ${r.integrationId}`)
          for (const file of r.filesModified) {
            console.log(pc.dim(`      → ${file}`))
          }
        }
      }

      if (failedIntegrations.length > 0) {
        console.log(pc.yellow("\nIntegration warnings:"))
        for (const r of failedIntegrations) {
          console.log(`  ${pc.yellow("!")} ${r.integrationId}`)
          for (const error of r.errors) {
            console.log(pc.dim(`      ${error}`))
          }
        }
      }

      // Phase 4: Run install commands (shadcn init, etc.) - AFTER integrations
      if (installSteps.length > 0) {
        console.log(pc.dim("\nRunning tool initializers..."))
        const installPlan = { ...plan, steps: installSteps }
        const installResult = await executeGenerationPlan(installPlan, normalizedConfig, {
          projectRoot: cwd,
          projectName,
          configHash,
          dryRun: false,
          verbose: options.verbose,
        })

        if (!installResult.success) {
          console.error(pc.yellow("\nSome tool initializers failed (non-fatal):"))
          for (const error of installResult.errors) {
            console.error(pc.yellow(`  - ${error}`))
          }
        }
      }

      // Phase 5: Apply module customizations (from customize() callbacks)
      const customizationResults: { appName: string; success: boolean; filesModified: string[]; errors: string[] }[] = []
      for (const [appName, app] of Object.entries(normalizedConfig.apps)) {
        const actions = app.customizationActions
        if (actions && actions.length > 0) {
          const appDir = normalizedConfig.layout === "monorepo"
            ? path.join(cwd, "apps", appName)
            : path.join(cwd, appName)
          if (options.verbose) {
            console.log(pc.dim(`\n[${appName}] Applying ${actions.length} customization action(s)...`))
          }
          const result = await executeCustomizationActions(appDir, actions)
          customizationResults.push({
            appName,
            success: result.success,
            filesModified: result.filesModified,
            errors: result.errors,
          })
          if (!result.success && result.errors.length > 0) {
            console.log(pc.yellow(`\nCustomization warnings for ${appName}:`))
            for (const err of result.errors) {
              console.log(pc.dim(`  - ${err}`))
            }
          }
        }
      }

      // Combine all results for display
      const customizationStepCount = customizationResults.filter((r) => r.filesModified.length > 0).length
      const allStepsExecuted = [
        ...scaffoldResult.stepsExecuted,
        ...npmResult.stepsExecuted,
        ...successfulIntegrations.map((i) => `integration: ${i.integrationId}`),
        ...(customizationStepCount > 0 ? [`customization: ${customizationStepCount} app(s)`] : []),
      ]

      console.log(pc.green("\n✓ Generation completed!\n"))
      
      console.log(pc.bold("Steps executed:"))
      for (const step of allStepsExecuted.slice(0, 10)) {
        console.log(`  ${pc.green("✓")} ${step}`)
      }
      if (allStepsExecuted.length > 10) {
        console.log(pc.dim(`  ... and ${allStepsExecuted.length - 10} more steps`))
      }

      console.log(pc.green("\n✓ Project generated successfully!\n"))

      console.log(pc.cyan("Next steps:"))
      console.log("  1. Configure your environment variables")
      console.log("  2. Start developing!")
      
      const isMonorepo = normalizedConfig.layout === "monorepo"
      const webApp = Object.keys(normalizedConfig.apps).find(
        name => normalizedConfig.apps[name]?.type === "frontend"
      )
      
      if (webApp) {
        const cmd = isMonorepo ? `cd ${webApp} && npm run dev` : "npm run dev"
        console.log(pc.dim(`\n     Run: ${cmd}`))
      }

    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)))
      process.exit(1)
    }
  })
