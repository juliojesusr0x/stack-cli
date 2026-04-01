/**
 * Remove Command
 *
 * Removes a tool from an app in stack.config.ts and updates the manifest.
 * Does not re-scaffold or revert integrations; only updates config and manifest.
 */

import "../presets/built-in.js"
import { Command } from "commander"
import pc from "picocolors"
import path from "node:path"
import fs from "node:fs/promises"
import { loadConfigFromCwd, getConfigFilename } from "../config-loader.js"
import { validateWorkspaceConfig, formatValidationErrors } from "../../core/validation.js"
import { generateConfigContent } from "../config-writer.js"
import { computeFileHash } from "../../core/manifest.js"
import { writeManifest, configToManifest } from "../../core/manifest.js"
import type { NormalizedWorkspaceConfig, NormalizedAppConfig, NormalizedToolOption } from "../../core/types.js"

function findSlotForTool(app: NormalizedAppConfig, toolName: string): string | null {
  const keys =
    app.type === "frontend"
      ? ["framework", "bundler", "styling", "state", "routing", "forms", "ui", "testing", "e2eTesting", "linting", "formatting"]
      : ["runtime", "framework", "db", "orm", "cache", "auth", "queue", "email", "logging", "testing", "linting", "formatting"]
  for (const key of keys) {
    const value = (app as Record<string, unknown>)[key]
    if (value && typeof value === "object" && "tool" in value && (value as NormalizedToolOption).tool === toolName) {
      return key
    }
  }
  return null
}

export const removeCommand = new Command("remove")
  .description("Remove a tool from an app and update stack.config.ts")
  .argument("<tool>", "Tool name to remove (e.g. tailwind, vitest)")
  .option("-a, --app <name>", "App name to remove the tool from", "web")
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
          pc.red(`No stack.config.ts found or invalid. Create one first with stack create.`)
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

      const app = normalizedConfig.apps[options.app]!
      const slot = findSlotForTool(app, tool)
      if (!slot) {
        console.error(pc.yellow(`Tool "${tool}" not found in app "${options.app}".`))
        return
      }

      const appCopy = { ...app } as Record<string, unknown>
      delete appCopy[slot]

      const mutated: NormalizedWorkspaceConfig = {
        ...normalizedConfig,
        apps: {
          ...normalizedConfig.apps,
          [options.app]: appCopy as NormalizedAppConfig,
        },
      }

      if (options.dryRun) {
        console.log(pc.cyan(`\nDry run: would remove "${tool}" from app "${options.app}" and write stack.config.ts`))
        return
      }

      await fs.writeFile(configPath, generateConfigContent(mutated), "utf-8")
      console.log(pc.green(`Removed "${tool}" from app "${options.app}" and updated ${getConfigFilename()}`))

      const configHash = await computeFileHash(configPath)
      await fs.mkdir(path.join(cwd, ".stack"), { recursive: true })
      await writeManifest(cwd, configToManifest(mutated, configHash))
      console.log(pc.green("Manifest updated."))
    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)))
      process.exit(1)
    }
  })
