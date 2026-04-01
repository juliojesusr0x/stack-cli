/**
 * Integration Apply
 * 
 * Applies integration modifications to configuration files using magicast
 * for TypeScript/JavaScript files and native JSON handling for JSON files.
 */

import fs from "node:fs/promises"
import path from "node:path"
import type {
  Integration,
  ModificationAction,
  IntegrationResult,
  TsImportAction,
  TsArrayPushAction,
  TsObjectMergeAction,
  JsonMergeAction,
  JsonArrayPushAction,
  CreateFileAction,
} from "./types.js"

/**
 * Apply an integration to a project
 */
export async function applyIntegration(
  integration: Integration,
  projectRoot: string
): Promise<IntegrationResult> {
  const result: IntegrationResult = {
    integrationId: integration.id,
    success: true,
    filesModified: [],
    errors: [],
  }

  for (const modification of integration.modifications) {
    const filePath = path.join(projectRoot, modification.file)
    
    try {
      await applyModification(filePath, modification.action)
      result.filesModified.push(modification.file)
    } catch (error) {
      result.success = false
      result.errors.push(
        `Failed to modify ${modification.file}: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  return result
}

/**
 * Apply a single modification to a file
 */
async function applyModification(
  filePath: string,
  action: ModificationAction
): Promise<void> {
  switch (action.type) {
    case "ts-import":
      await applyTsImport(filePath, action)
      break
    case "ts-array-push":
      await applyTsArrayPush(filePath, action)
      break
    case "ts-object-merge":
      await applyTsObjectMerge(filePath, action)
      break
    case "json-merge":
      await applyJsonMerge(filePath, action)
      break
    case "json-array-push":
      await applyJsonArrayPush(filePath, action)
      break
    case "create-file":
      await applyCreateFile(filePath, action)
      break
  }
}

/**
 * Add an import to a TypeScript file using string prepending
 * (magicast's import API is complex, so we use simple prepending)
 */
async function applyTsImport(
  filePath: string,
  action: TsImportAction
): Promise<void> {
  let content = await fs.readFile(filePath, "utf-8")
  
  let importStatement: string
  if (action.defaultImport) {
    importStatement = `import ${action.defaultImport} from '${action.module}'\n`
  } else if (action.imports && action.imports.length > 0) {
    importStatement = `import { ${action.imports.join(', ')} } from '${action.module}'\n`
  } else {
    return
  }

  if (!content.includes(importStatement.trim())) {
    const firstImportMatch = content.match(/^import\s/m)
    if (firstImportMatch && firstImportMatch.index !== undefined) {
      content = content.slice(0, firstImportMatch.index) + importStatement + content.slice(firstImportMatch.index)
    } else {
      content = importStatement + content
    }
  }

  await fs.writeFile(filePath, content, "utf-8")
}

/**
 * Push a value to an array in a TypeScript config
 * Uses string manipulation for better compatibility with defineConfig() and similar wrappers
 */
async function applyTsArrayPush(
  filePath: string,
  action: TsArrayPushAction
): Promise<void> {
  let content = await fs.readFile(filePath, "utf-8")
  
  const pathParts = action.path.split(".")
  const lastPart = pathParts[pathParts.length - 1]
  
  if (!lastPart) {
    throw new Error("Invalid path")
  }
  
  const arrayPattern = new RegExp(`(${lastPart}:\\s*\\[)([^\\]]*)`, "s")
  const match = content.match(arrayPattern)
  
  if (!match) {
    throw new Error(`Could not find array '${lastPart}' in file`)
  }
  
  const existingContent = match[2]?.trim() || ""
  const needsComma = existingContent.length > 0 && !existingContent.endsWith(",")
  
  const newValue = needsComma
    ? `${existingContent}, ${action.value}`
    : existingContent.length > 0
      ? `${existingContent} ${action.value}`
      : action.value
  
  content = content.replace(arrayPattern, `$1${newValue}`)
  
  await fs.writeFile(filePath, content, "utf-8")
}

/**
 * Merge an object into a TypeScript config
 * Uses string manipulation for better compatibility with defineConfig() wrappers
 */
async function applyTsObjectMerge(
  filePath: string,
  action: TsObjectMergeAction
): Promise<void> {
  let content = await fs.readFile(filePath, "utf-8")
  
  const pathParts = action.path.split(".")
  const topKey = pathParts[0]
  
  if (!topKey) {
    throw new Error("Invalid path")
  }
  
  // Build the full nested structure from the path
  // e.g., path="resolve.alias", value={"@": "..."} -> { alias: { "@": "..." } }
  let fullValue = action.value
  for (let i = pathParts.length - 1; i > 0; i--) {
    const key = pathParts[i]
    if (key) {
      fullValue = { [key]: fullValue }
    }
  }
  
  const valueStr = formatObjectValue(fullValue as Record<string, unknown>)
  
  const existingKeyPattern = new RegExp(`(${topKey}:\\s*)({[^}]*})`, "s")
  const match = content.match(existingKeyPattern)
  
  if (match) {
    const existingObj = match[2]
    const mergedContent = existingObj?.slice(0, -1).trim()
    const needsComma = mergedContent && mergedContent.length > 0 && !mergedContent.endsWith(",")
    const newObj = needsComma 
      ? `${mergedContent}, ${valueStr.slice(1, -1)} }`
      : `${mergedContent} ${valueStr.slice(1, -1)} }`
    content = content.replace(existingKeyPattern, `$1${newObj}`)
  } else {
    const defineConfigPattern = /defineConfig\(\s*\{/
    const plainExportPattern = /export\s+default\s+\{/
    
    if (defineConfigPattern.test(content)) {
      content = content.replace(defineConfigPattern, `defineConfig({\n  ${topKey}: ${valueStr},`)
    } else if (plainExportPattern.test(content)) {
      content = content.replace(plainExportPattern, `export default {\n  ${topKey}: ${valueStr},`)
    } else {
      throw new Error(`Could not find suitable location to add ${topKey}`)
    }
  }
  
  await fs.writeFile(filePath, content, "utf-8")
}

/**
 * Format an object value for string insertion
 * Handles nested objects and __raw: prefixed values
 */
function formatObjectValue(obj: Record<string, unknown>): string {
  const parts: string[] = []
  
  for (const [key, value] of Object.entries(obj)) {
    // Keys that start with special characters need quotes
    const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`
    
    if (typeof value === "string") {
      if (value.startsWith("__raw:")) {
        parts.push(`${formattedKey}: ${value.slice(6)}`)
      } else {
        parts.push(`${formattedKey}: "${value}"`)
      }
    } else if (typeof value === "boolean" || typeof value === "number") {
      parts.push(`${formattedKey}: ${value}`)
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      // Recursively format nested objects
      parts.push(`${formattedKey}: ${formatObjectValue(value as Record<string, unknown>)}`)
    } else {
      parts.push(`${formattedKey}: ${JSON.stringify(value)}`)
    }
  }
  
  return `{ ${parts.join(", ")} }`
}

/**
 * Strip comments from JSONC content (JSON with comments)
 */
function stripJsonComments(content: string): string {
  // Remove single-line comments
  content = content.replace(/\/\/.*$/gm, "")
  // Remove multi-line comments
  content = content.replace(/\/\*[\s\S]*?\*\//g, "")
  return content
}

/**
 * Merge values into a JSON file
 * Handles JSONC (JSON with comments) by stripping comments before parsing
 */
async function applyJsonMerge(
  filePath: string,
  action: JsonMergeAction
): Promise<void> {
  let existing: Record<string, unknown> = {}
  
  try {
    const content = await fs.readFile(filePath, "utf-8")
    // Strip comments for JSONC files (like tsconfig.json)
    const cleanContent = stripJsonComments(content)
    existing = JSON.parse(cleanContent) as Record<string, unknown>
  } catch {
    // File doesn't exist or is not valid JSON, start fresh
  }

  const merged = deepMerge(existing, action.value)
  await fs.writeFile(filePath, JSON.stringify(merged, null, 2), "utf-8")
}

/**
 * Push values to an array in a JSON file
 */
async function applyJsonArrayPush(
  filePath: string,
  action: JsonArrayPushAction
): Promise<void> {
  let existing: Record<string, unknown> = {}
  
  try {
    const content = await fs.readFile(filePath, "utf-8")
    // Strip comments for JSONC files (like tsconfig.json)
    const cleanContent = stripJsonComments(content)
    existing = JSON.parse(cleanContent) as Record<string, unknown>
  } catch {
    // File doesn't exist or is not valid JSON, start fresh
  }

  const pathParts = action.path.split(".")
  let target: unknown = existing

  for (let i = 0; i < pathParts.length - 1; i++) {
    const part = pathParts[i]
    if (part === undefined) continue
    
    if ((target as Record<string, unknown>)[part] === undefined) {
      (target as Record<string, unknown>)[part] = {}
    }
    target = (target as Record<string, unknown>)[part]
  }

  const lastPart = pathParts[pathParts.length - 1]
  if (lastPart === undefined) {
    throw new Error("Invalid path")
  }

  const targetObj = target as Record<string, unknown>
  if (!Array.isArray(targetObj[lastPart])) {
    targetObj[lastPart] = []
  }

  const arr = targetObj[lastPart] as unknown[]
  for (const value of action.values) {
    if (!arr.includes(value)) {
      arr.push(value)
    }
  }

  await fs.writeFile(filePath, JSON.stringify(existing, null, 2), "utf-8")
}

/**
 * Create a new file with content
 */
async function applyCreateFile(
  filePath: string,
  action: CreateFileAction
): Promise<void> {
  const dir = path.dirname(filePath)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(filePath, action.content, "utf-8")
}

/**
 * Deep merge two objects
 */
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
