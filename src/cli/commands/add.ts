/**
 * Add Command
 *
 * Adds a tool to an app in stack.config.ts and runs the apply step (no re-scaffold).
 */

import "../presets/built-in.js"
import { Command } from "commander"
import pc from "picocolors"
import path from "node:path"
import fs from "node:fs/promises"
import { loadConfigFromCwd, getConfigFilename } from "../config-loader.js"
import { validateWorkspaceConfig, formatValidationErrors } from "../../core/validation.js"
import { checkAppCompatibility, formatCompatibilityErrors } from "../../plugins/compatibility.js"
import { createGenerationPlan } from "../../core/planner.js"
import { executeGenerationPlan } from "../../core/executor.js"
import { PluginRegistry } from "../../plugins/registry.js"
import { findIntegrations, applyIntegration } from "../../integrations/index.js"
import { extractToolsFromApp } from "../../core/normalization.js"
import { executeCustomizationActions } from "../../customization/executor.js"
import { generateConfigContent } from "../config-writer.js"
import { computeFileHash } from "../../core/manifest.js"
import { writeManifest, configToManifest } from "../../core/manifest.js"
import type { NormalizedWorkspaceConfig, NormalizedAppConfig } from "../../core/types.js"

const CATEGORY_TO_KEY: Record<string, string> = {
  framework: "framework",
  bundler: "bundler",
  styling: "styling",
  state: "state",
  routing: "routing",
  forms: "forms",
  ui: "ui",
  testing: "testing",
  e2eTesting: "e2eTesting",
  linting: "linting",
  formatting: "formatting",
  runtime: "runtime",
  "api-framework": "framework",
  database: "db",
  orm: "orm",
  cache: "cache",
  auth: "auth",
  queue: "queue",
  email: "email",
  logging: "logging",
}

export const addCommand = new Command("add")
  .description("Add a tool to an app and update stack.config.ts, then run apply (no re-scaffold)")
  .argument("<tool>", "Tool name (e.g. tailwind, vitest)")
  .option("-a, --app <name>", "App name to add the tool to", "web")
  .option("--dry-run", "Only show what would be done")
  .action(async (tool: string, options: { app: string; dryRun?: boolean }) => {
    try {
      const cwd = process.cwd()
      const configPath = path.join(cwd, getConfigFilename())

      let config
      try {
        const result = await loadConfigFromCwd()
        config = result.config
      } catch (error) {
        console.error(
          pc.red(
            `No stack.config.ts found or invalid. Create one first with stack create or add a config file.`
          )
        )
        console.error(pc.dim((error as Error).message))
        process.exit(1)
      }

      const validationResult = validateWorkspaceConfig(config)
      if (!validationResult.success) {
        console.error(pc.red(formatValidationErrors(validationResult.errors)))
        process.exit(1)
      }
      const normalizedConfig = validationResult.config

      if (!normalizedConfig.apps[options.app]) {
        console.error(pc.red(`App "${options.app}" not found. Apps: ${Object.keys(normalizedConfig.apps).join(", ")}`))
        process.exit(1)
      }

      const registry = new PluginRegistry(cwd)
      await registry.loadLocalPlugins()
      const plugin = registry.get(tool)
      if (!plugin) {
        console.error(pc.red(`Unknown tool "${tool}". Use stack list to see available tools.`))
        process.exit(1)
      }

      const app = normalizedConfig.apps[options.app]!
      const key = CATEGORY_TO_KEY[plugin.category]
      if (!key || !(key in app)) {
        console.error(pc.red(`Tool "${tool}" (category: ${plugin.category}) is not valid for this app type.`))
        process.exit(1)
      }
      const existing = (app as Record<string, unknown>)[key]
      if (existing && typeof existing === "object" && "tool" in existing && (existing as { tool: string }).tool === tool) {
        console.log(pc.yellow(`Tool "${tool}" is already in app "${options.app}".`))
        return
      }
      if (existing && typeof existing === "object" && "tool" in existing) {
        console.error(pc.red(`App "${options.app}" already has a ${plugin.category} tool. Remove it first with: stack remove ${(existing as { tool: string }).tool} --app ${options.app}`))
        process.exit(1)
      }

      const mutated: NormalizedWorkspaceConfig = {
        ...normalizedConfig,
        apps: {
          ...normalizedConfig.apps,
          [options.app]: {
            ...app,
            [key]: { tool },
          } as NormalizedAppConfig,
        },
      }

      if (options.dryRun) {
        console.log(pc.cyan(`\nDry run: would add "${tool}" to app "${options.app}" and write stack.config.ts`))
        return
      }

      await fs.writeFile(configPath, generateConfigContent(mutated), "utf-8")
      console.log(pc.green(`Added "${tool}" to app "${options.app}" and updated ${getConfigFilename()}`))

      const compatResult = checkAppCompatibility(options.app, mutated.apps[options.app]!, registry)
      if (!compatResult.compatible) {
        console.error(pc.red(formatCompatibilityErrors(options.app, compatResult.errors)))
        process.exit(1)
      }

      console.log(pc.dim("\nRunning apply step (deps, integrations, customizations)..."))
      const appDir = normalizedConfig.layout === "monorepo"
        ? path.join(cwd, "apps", options.app)
        : path.join(cwd, options.app)
      const plan = createGenerationPlan(mutated, registry)
      const npmSteps = plan.steps.filter((s) => s.type === "npm-install")
      const npmPlan = { ...plan, steps: npmSteps }
      const configHash = await computeFileHash(configPath)
      const projectName = path.basename(cwd)
      await executeGenerationPlan(npmPlan, mutated, {
        projectRoot: cwd,
        projectName,
        configHash,
        dryRun: false,
        verbose: false,
      })
      const appPlugins = extractToolsFromApp(mutated.apps[options.app]!)
      const integrations = await findIntegrations(appPlugins, false)
      for (const integration of integrations) {
        await applyIntegration(integration, appDir)
      }
      const updatedApp = mutated.apps[options.app]!
      if (updatedApp.customizationActions && updatedApp.customizationActions.length > 0) {
        await executeCustomizationActions(appDir, updatedApp.customizationActions)
      }
      await fs.mkdir(path.join(cwd, ".stack"), { recursive: true })
      await writeManifest(cwd, configToManifest(mutated, configHash))
      console.log(pc.green("\nApply step completed."))
    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)))
      process.exit(1)
    }
  })
