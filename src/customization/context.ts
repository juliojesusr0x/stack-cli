/**
 * Module Customization Context
 *
 * Collects actions when user calls customize(ctx) in tool options.
 * Does not perform I/O; only registers actions for later execution.
 */

import type {
  ModuleCustomizationContext,
  CustomizationAction,
  PatchStrategy,
} from "../core/types.js"

export function createCustomizationContext(): {
  context: ModuleCustomizationContext
  getActions: () => CustomizationAction[]
} {
  const actions: CustomizationAction[] = []

  const context: ModuleCustomizationContext = {
    createFile(path: string, content: string): void {
      actions.push({ kind: "create-file", path, content })
    },

    ensureFile(path: string, content: string): void {
      actions.push({ kind: "ensure-file", path, content })
    },

    removeFile(path: string): void {
      actions.push({ kind: "remove-file", path })
    },

    patchFile(path: string, patch: PatchStrategy): void {
      actions.push({ kind: "patch-file", path, patch })
    },

    patchJson(path: string, value: unknown): void {
      actions.push({ kind: "patch-json", path, value })
    },

    addImport(path: string, value: string): void {
      actions.push({ kind: "add-import", path, value })
    },

    addExport(path: string, value: string): void {
      actions.push({ kind: "add-export", path, value })
    },

    addDependency(name: string, version?: string): void {
      actions.push({ kind: "add-dependency", name, ...(version !== undefined ? { version } : {}) })
    },

    addDevDependency(name: string, version?: string): void {
      actions.push({ kind: "add-dev-dependency", name, ...(version !== undefined ? { version } : {}) })
    },

    addScript(name: string, command: string): void {
      actions.push({ kind: "add-script", name, command })
    },

    extendConfig(target: string, fragment: unknown): void {
      actions.push({ kind: "extend-config", target, fragment })
    },
  }

  return {
    context,
    getActions: () => [...actions],
  }
}
