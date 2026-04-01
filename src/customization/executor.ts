/**
 * Customization Action Executor
 *
 * Runs collected CustomizationActions against an app directory.
 */

import fs from "node:fs/promises"
import path from "node:path"
import type { CustomizationAction, PatchStrategy } from "../core/types.js"

export type ExecutorResult = {
  success: boolean
  filesModified: string[]
  errors: string[]
}

function stripJsonComments(content: string): string {
  content = content.replace(/\/\/.*$/gm, "")
  content = content.replace(/\/\*[\s\S]*?\*\//g, "")
  return content
}

function deepMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>
): Record<string, unknown> {
  const result = { ...target }
  for (const [key, value] of Object.entries(source)) {
    if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      result[key] !== null &&
      typeof result[key] === "object" &&
      !Array.isArray(result[key])
    ) {
      result[key] = deepMerge(
        result[key] as Record<string, unknown>,
        value as Record<string, unknown>
      )
    } else {
      result[key] = value
    }
  }
  return result
}

async function applyPatchStrategy(
  content: string,
  patch: PatchStrategy
): Promise<string> {
  if (patch.strategy === "append") {
    return content + (content.endsWith("\n") ? "" : "\n") + patch.content
  }
  if (patch.strategy === "prepend") {
    return patch.content + (patch.content.endsWith("\n") ? "" : "\n") + content
  }
  const find = typeof patch.find === "string" ? patch.find : patch.find
  return content.replace(find, patch.replace)
}

export async function executeCustomizationActions(
  appRoot: string,
  actions: CustomizationAction[]
): Promise<ExecutorResult> {
  const result: ExecutorResult = {
    success: true,
    filesModified: [],
    errors: [],
  }

  for (const action of actions) {
    const relPath = "path" in action ? action.path : "target" in action ? action.target : "package.json"
    const filePath = path.join(appRoot, relPath)

    try {
      switch (action.kind) {
        case "create-file": {
          await fs.mkdir(path.dirname(filePath), { recursive: true })
          await fs.writeFile(filePath, action.content, "utf-8")
          result.filesModified.push(relPath)
          break
        }

        case "ensure-file": {
          try {
            const existing = await fs.readFile(filePath, "utf-8")
            if (existing.trim().length === 0) {
              await fs.writeFile(filePath, action.content, "utf-8")
              result.filesModified.push(relPath)
            }
          } catch {
            await fs.mkdir(path.dirname(filePath), { recursive: true })
            await fs.writeFile(filePath, action.content, "utf-8")
            result.filesModified.push(relPath)
          }
          break
        }

        case "remove-file": {
          await fs.unlink(filePath)
          result.filesModified.push(relPath)
          break
        }

        case "patch-file": {
          let content = await fs.readFile(filePath, "utf-8")
          content = await applyPatchStrategy(content, action.patch)
          await fs.writeFile(filePath, content, "utf-8")
          result.filesModified.push(relPath)
          break
        }

        case "patch-json": {
          let existing: Record<string, unknown> = {}
          try {
            const content = await fs.readFile(filePath, "utf-8")
            const clean = stripJsonComments(content)
            existing = JSON.parse(clean) as Record<string, unknown>
          } catch {
            // File missing or invalid
          }
          const value =
            typeof action.value === "object" && action.value !== null && !Array.isArray(action.value)
              ? (action.value as Record<string, unknown>)
              : {}
          const merged = deepMerge(existing, value)
          await fs.writeFile(filePath, JSON.stringify(merged, null, 2), "utf-8")
          result.filesModified.push(relPath)
          break
        }

        case "add-import": {
          let content = await fs.readFile(filePath, "utf-8")
          const line = action.value.endsWith("\n") ? action.value : action.value + "\n"
          if (!content.includes(action.value.trim())) {
            content = line + content
            await fs.writeFile(filePath, content, "utf-8")
            result.filesModified.push(relPath)
          }
          break
        }

        case "add-export": {
          let content = await fs.readFile(filePath, "utf-8")
          const line = action.value.endsWith("\n") ? action.value : action.value + "\n"
          if (!content.includes(action.value.trim())) {
            content = content + (content.endsWith("\n") ? "" : "\n") + line
            await fs.writeFile(filePath, content, "utf-8")
            result.filesModified.push(relPath)
          }
          break
        }

        case "add-dependency":
        case "add-dev-dependency": {
          const pkgPath = path.join(appRoot, "package.json")
          let pkg: Record<string, unknown> = {}
          try {
            const content = await fs.readFile(pkgPath, "utf-8")
            pkg = JSON.parse(stripJsonComments(content)) as Record<string, unknown>
          } catch {
            result.errors.push(`package.json not found or invalid in ${appRoot}`)
            result.success = false
            break
          }
          const key = action.kind === "add-dependency" ? "dependencies" : "devDependencies"
          const deps = (pkg[key] as Record<string, string>) ?? {}
          const version = action.version ?? "latest"
          deps[action.name] = version.startsWith("^") || version.startsWith("~") ? version : `^${version}`
          pkg[key] = deps
          await fs.writeFile(pkgPath, JSON.stringify(pkg, null, 2), "utf-8")
          result.filesModified.push("package.json")
          break
        }

        case "add-script": {
          const pkgPath = path.join(appRoot, "package.json")
          let pkg: Record<string, unknown> = {}
          try {
            const content = await fs.readFile(pkgPath, "utf-8")
            pkg = JSON.parse(stripJsonComments(content)) as Record<string, unknown>
          } catch {
            result.errors.push(`package.json not found or invalid in ${appRoot}`)
            result.success = false
            break
          }
          const scripts = (pkg.scripts as Record<string, string>) ?? {}
          scripts[action.name] = action.command
          pkg.scripts = scripts
          await fs.writeFile(pkgPath, JSON.stringify(pkg, null, 2), "utf-8")
          result.filesModified.push("package.json")
          break
        }

        case "extend-config": {
          const targetPath = path.join(appRoot, action.target)
          const ext = path.extname(action.target)
          if (ext === ".json" || action.target === "tsconfig.json" || action.target === "package.json") {
            let existing: Record<string, unknown> = {}
            try {
              const content = await fs.readFile(targetPath, "utf-8")
              existing = JSON.parse(stripJsonComments(content)) as Record<string, unknown>
            } catch {
              existing = {}
            }
            const fragment =
              typeof action.fragment === "object" && action.fragment !== null && !Array.isArray(action.fragment)
                ? (action.fragment as Record<string, unknown>)
                : {}
            const merged = deepMerge(existing, fragment)
            await fs.writeFile(targetPath, JSON.stringify(merged, null, 2), "utf-8")
            result.filesModified.push(action.target)
          } else {
            result.errors.push(`extend-config for non-JSON target ${action.target} not implemented`)
            result.success = false
          }
          break
        }
      }
    } catch (error) {
      result.success = false
      result.errors.push(
        `${action.kind} ${relPath}: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  return result
}
