/**
 * Generation Executor
 * 
 * Executes the generation plan by running scaffold commands,
 * installing dependencies, and running post-install scripts.
 * 
 * This is a one-shot executor - once the project is created,
 * the CLI's job is complete.
 */

import fs from "node:fs/promises"
import path from "node:path"
import { spawn } from "node:child_process"
import type {
  GenerationPlan,
  NormalizedWorkspaceConfig,
  InstallCommand,
} from "./types.js"
import { writeManifest, configToManifest } from "./manifest.js"

export type ExecutorOptions = {
  projectRoot: string
  projectName: string
  configHash: string
  dryRun?: boolean
  verbose?: boolean
}

export type ExecutorResult = {
  success: boolean
  stepsExecuted: string[]
  errors: string[]
}

/**
 * Run a shell command and return the result
 */
async function runCommand(
  cmd: string,
  args: string[],
  cwd: string,
  verbose = false
): Promise<{ success: boolean; output: string; error: string }> {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, {
      cwd,
      shell: true,
      stdio: verbose ? "inherit" : "pipe",
    })

    let output = ""
    let error = ""

    if (!verbose) {
      proc.stdout?.on("data", (data) => {
        output += data.toString()
      })
      proc.stderr?.on("data", (data) => {
        error += data.toString()
      })
    }

    proc.on("close", (code) => {
      resolve({
        success: code === 0,
        output,
        error,
      })
    })

    proc.on("error", (err) => {
      resolve({
        success: false,
        output,
        error: err.message,
      })
    })
  })
}

/**
 * Execute the generation plan
 */
export async function executeGenerationPlan(
  plan: GenerationPlan,
  config: NormalizedWorkspaceConfig,
  options: ExecutorOptions
): Promise<ExecutorResult> {
  const result: ExecutorResult = {
    success: true,
    stepsExecuted: [],
    errors: [],
  }

  const { projectRoot, configHash, dryRun = false, verbose = false } = options

  try {
    await fs.mkdir(projectRoot, { recursive: true })

    for (const step of plan.steps) {
      const stepDesc = `${step.type}: ${step.plugin} (${step.command.cmd} ${step.command.args?.join(" ") ?? ""})`
      
      if (dryRun) {
        result.stepsExecuted.push(`[DRY RUN] ${stepDesc}`)
        continue
      }

      const workingDir = step.workingDir 
        ? path.join(projectRoot, step.workingDir)
        : projectRoot

      await fs.mkdir(workingDir, { recursive: true })

      if (verbose) {
        console.log(`\n> ${stepDesc}`)
      }

      const cmdResult = await runCommand(
        step.command.cmd,
        step.command.args ?? [],
        workingDir,
        verbose
      )

      if (!cmdResult.success) {
        const cmd = step.command as InstallCommand
        if (step.type === "install" && cmd.interactive) {
          result.stepsExecuted.push(`[SKIPPED - Interactive] ${stepDesc}`)
          continue
        }
        
        result.errors.push(`Failed: ${stepDesc}\n${cmdResult.error}`)
        result.success = false
        break
      }

      result.stepsExecuted.push(stepDesc)
    }

    if (result.success && !dryRun) {
      await fs.mkdir(path.join(projectRoot, ".stack"), { recursive: true })

      const manifest = configToManifest(config, configHash)
      await writeManifest(projectRoot, manifest)
    }
  } catch (error) {
    result.success = false
    result.errors.push(`Execution error: ${error instanceof Error ? error.message : String(error)}`)
  }

  return result
}

/**
 * Install additional dependencies for an app
 */
export async function installDependencies(
  appPath: string,
  dependencies: string[],
  devDependencies: string[],
  dryRun = false
): Promise<{ success: boolean; error?: string }> {
  if (dryRun) {
    return { success: true }
  }

  if (dependencies.length > 0) {
    const result = await runCommand("npm", ["install", ...dependencies], appPath)
    if (!result.success) {
      return { success: false, error: result.error }
    }
  }

  if (devDependencies.length > 0) {
    const result = await runCommand("npm", ["install", "-D", ...devDependencies], appPath)
    if (!result.success) {
      return { success: false, error: result.error }
    }
  }

  return { success: true }
}

