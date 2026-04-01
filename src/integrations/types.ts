/**
 * Integration Types
 * 
 * Integrations define how different tools' configurations should be merged
 * and modified after initial scaffolding. They are declarative JSON files
 * that specify conditions and modifications.
 */

/**
 * Condition for when an integration should be applied
 */
export type IntegrationCondition = {
  /** All these plugins must be present for the integration to apply */
  hasAll: string[]
  
  /** At least one of these plugins must be present (optional) */
  hasAny?: string[]
  
  /** None of these plugins should be present (optional) */
  notHas?: string[]
}

/**
 * TypeScript import action
 * Adds an import statement to a TypeScript file
 */
export type TsImportAction = {
  type: "ts-import"
  /** Module to import from */
  module: string
  /** Named imports (e.g., ["tailwindcss"] -> import { tailwindcss } from "module") */
  imports?: string[]
  /** Default import name (e.g., "tailwind" -> import tailwind from "module") */
  defaultImport?: string
}

/**
 * TypeScript array push action
 * Adds a value to an array in a TypeScript config
 */
export type TsArrayPushAction = {
  type: "ts-array-push"
  /** Path to the array (e.g., "plugins" for vite config plugins array) */
  path: string
  /** Value to push (as string, will be parsed as code) */
  value: string
}

/**
 * TypeScript object merge action
 * Merges an object into an existing object in a TypeScript config
 */
export type TsObjectMergeAction = {
  type: "ts-object-merge"
  /** Path to the object (e.g., "resolve.alias" for vite config) */
  path: string
  /** Object to merge */
  value: Record<string, unknown>
}

/**
 * JSON merge action
 * Merges values into a JSON file
 */
export type JsonMergeAction = {
  type: "json-merge"
  /** Object to merge into the JSON file */
  value: Record<string, unknown>
}

/**
 * JSON array push action
 * Adds values to an array in a JSON file
 */
export type JsonArrayPushAction = {
  type: "json-array-push"
  /** Path to the array (e.g., "compilerOptions.types") */
  path: string
  /** Values to push */
  values: unknown[]
}

/**
 * Create file action
 * Creates a new file with the specified content
 */
export type CreateFileAction = {
  type: "create-file"
  /** File content (can include template variables) */
  content: string
}

/**
 * All possible modification actions
 */
export type ModificationAction =
  | TsImportAction
  | TsArrayPushAction
  | TsObjectMergeAction
  | JsonMergeAction
  | JsonArrayPushAction
  | CreateFileAction

/**
 * A single configuration modification
 */
export type ConfigModification = {
  /** File to modify (relative to app root) */
  file: string
  /** Action to perform */
  action: ModificationAction
}

/**
 * Integration definition
 * 
 * Defines when and how to modify configuration files to make
 * multiple tools work together.
 */
export type Integration = {
  /** Unique identifier (e.g., "tailwind-vite") */
  id: string
  
  /** Human-readable name */
  name: string
  
  /** Description of what this integration does */
  description: string
  
  /** Condition for when to apply this integration */
  when: IntegrationCondition
  
  /** List of modifications to apply */
  modifications: ConfigModification[]
}

/**
 * Result of applying an integration
 */
export type IntegrationResult = {
  integrationId: string
  success: boolean
  filesModified: string[]
  errors: string[]
}
