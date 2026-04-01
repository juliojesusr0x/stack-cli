/**
 * List Command
 * 
 * Shows the current stack configuration.
 */

import { Command } from "commander"
import pc from "picocolors"
import { readManifest } from "../../core/manifest.js"

export const listCommand = new Command("list")
  .description("Show current stack configuration")
  .alias("ls")
  .action(async () => {
    try {
      const cwd = process.cwd()

      // Read manifest
      const manifest = await readManifest(cwd)

      if (!manifest) {
        console.log(pc.yellow("\nNo stack manifest found."))
        console.log("Run 'stack create' to generate your project first.\n")
        return
      }

      console.log(pc.bold("\nStack Configuration\n"))
      
      console.log(`  ${pc.dim("Layout:")} ${manifest.workspace.layout}`)
      console.log(`  ${pc.dim("Schema:")} v${manifest.schemaVersion}`)
      console.log()

      for (const [appName, app] of Object.entries(manifest.apps)) {
        const typeColor = app.type === "frontend" ? pc.cyan : pc.magenta
        console.log(pc.bold(`  ${appName}`) + ` ${typeColor(`(${app.type})`)}`)
        
        const tools = Object.entries(app.tools)
        if (tools.length === 0) {
          console.log(pc.dim("    No tools configured"))
        } else {
          for (const [toolName, toolConfig] of tools) {
            const hasPrompt = toolConfig.prompt ? pc.yellow(" [AI]") : ""
            console.log(`    ${pc.dim("-")} ${toolName}${hasPrompt}`)
          }
        }
        console.log()
      }

    } catch (error) {
      console.error(pc.red(error instanceof Error ? error.message : String(error)))
      process.exit(1)
    }
  })
