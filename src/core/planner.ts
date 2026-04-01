/**
 * Generation Planner
 * 
 * Resolves plugins from normalized config and builds a generation plan.
 * The plan contains commands to execute (scaffold, install, npm install).
 */

import type {
  NormalizedWorkspaceConfig,
  NormalizedAppConfig,
  NormalizedFrontendConfig,
  GenerationPlan,
  GenerationStep,
  Plugin,
  ScaffoldCommand,
  InstallCommand,
} from "./types.js"
import { extractToolsFromApp } from "./normalization.js"
import type { PluginRegistry } from "../plugins/registry.js"

/**
 * Map framework + bundler to vite template
 */
function getViteTemplate(framework: string, language: string = "typescript"): string {
  const isTs = language === "typescript"
  
  switch (framework) {
    case "react": return isTs ? "react-ts" : "react"
    case "vue": return isTs ? "vue-ts" : "vue"
    case "svelte": return isTs ? "svelte-ts" : "svelte"
    case "solid": return isTs ? "solid-ts" : "solid"
    default: return isTs ? "react-ts" : "react"
  }
}

/**
 * Replace template variables in command args
 */
function replaceTemplateVars(
  args: string[] | undefined,
  vars: Record<string, string>
): string[] {
  if (!args) return []
  
  return args.map(arg => {
    let result = arg
    for (const [key, value] of Object.entries(vars)) {
      result = result.replace(`{{${key}}}`, value)
    }
    return result
  })
}

/**
 * Create a generation plan from workspace configuration
 */
export function createGenerationPlan(
  config: NormalizedWorkspaceConfig,
  registry: PluginRegistry
): GenerationPlan {
  const plan: GenerationPlan = {
    steps: [],
    dependencies: {},
    devDependencies: {},
  }

  for (const [appName, appConfig] of Object.entries(config.apps)) {
    const appPlan = createAppPlan(appName, appConfig, config.layout, registry)
    
    plan.steps.push(...appPlan.steps)
    plan.dependencies[appName] = appPlan.dependencies[appName] ?? []
    plan.devDependencies[appName] = appPlan.devDependencies[appName] ?? []
  }

  return plan
}

/**
 * Create generation plan for a single app
 */
function createAppPlan(
  appName: string,
  appConfig: NormalizedAppConfig,
  layout: "single" | "monorepo",
  registry: PluginRegistry
): GenerationPlan {
  const plan: GenerationPlan = {
    steps: [],
    dependencies: { [appName]: [] },
    devDependencies: { [appName]: [] },
  }

  // App root directory where the app will be created
  // Monorepo: apps/{appName}/, Single: {appName}/
  const appRoot = layout === "monorepo" ? `apps/${appName}` : appName
  const tools = extractToolsFromApp(appConfig)
  const orderedPlugins = getPluginOrder(resolvePlugins(appConfig, registry, tools))

  let scaffoldExecuted = false

  for (const pluginName of orderedPlugins) {
    const plugin = registry.get(pluginName)
    if (!plugin) continue

    const templateVars: Record<string, string> = {
      appName: appRoot, // Use full path (apps/web for monorepo, web for single)
      viteTemplate: getViteTemplateForApp(appConfig),
    }

    if (plugin.scaffold && !scaffoldExecuted) {
      const scaffoldCmd: ScaffoldCommand = {
        cmd: plugin.scaffold.cmd,
        args: replaceTemplateVars(plugin.scaffold.args, templateVars),
      }
      if (plugin.scaffold.env) scaffoldCmd.env = plugin.scaffold.env
      
      const step: GenerationStep = {
        type: "scaffold",
        plugin: plugin.name,
        command: scaffoldCmd,
      }
      if (layout === "monorepo") step.workingDir = "."
      
      plan.steps.push(step)
      scaffoldExecuted = true
    }

    if (plugin.install) {
      const installCmd: InstallCommand = {
        cmd: plugin.install.cmd,
        args: replaceTemplateVars(plugin.install.args, templateVars),
      }
      if (plugin.install.interactive) installCmd.interactive = plugin.install.interactive
      if (plugin.install.env) installCmd.env = plugin.install.env
      
      plan.steps.push({
        type: "install",
        plugin: plugin.name,
        command: installCmd,
        workingDir: appRoot,
      })
    }

    if (plugin.postInstall) {
      for (const postCmd of plugin.postInstall) {
        const postInstallCmd: InstallCommand = {
          cmd: postCmd.cmd,
          args: replaceTemplateVars(postCmd.args, templateVars),
        }
        if (postCmd.env) postInstallCmd.env = postCmd.env
        
        plan.steps.push({
          type: "post-install",
          plugin: plugin.name,
          command: postInstallCmd,
          workingDir: appRoot,
        })
      }
    }

    if (plugin.dependencies) {
      plan.dependencies[appName]?.push(...plugin.dependencies)
    }

    if (plugin.devDependencies) {
      plan.devDependencies[appName]?.push(...plugin.devDependencies)
    }
  }

  const deps = plan.dependencies[appName] ?? []
  const devDeps = plan.devDependencies[appName] ?? []

  if (deps.length > 0) {
    plan.steps.push({
      type: "npm-install",
      plugin: "stack-cli",
      command: { cmd: "npm", args: ["install", ...deps] },
      workingDir: appRoot,
    })
  }

  if (devDeps.length > 0) {
    plan.steps.push({
      type: "npm-install",
      plugin: "stack-cli",
      command: { cmd: "npm", args: ["install", "-D", ...devDeps] },
      workingDir: appRoot,
    })
  }

  return plan
}

/**
 * Get vite template based on frontend config
 */
function getViteTemplateForApp(appConfig: NormalizedAppConfig): string {
  if (appConfig.type !== "frontend") return "react-ts"
  
  const frontendConfig = appConfig as NormalizedFrontendConfig
  const framework = frontendConfig.framework?.tool ?? "react"
  const language = (frontendConfig.framework?.options as { language?: string })?.language ?? "typescript"
  
  return getViteTemplate(framework, language)
}

/**
 * Resolve plugins for an app
 */
function resolvePlugins(
  _appConfig: NormalizedAppConfig,
  registry: PluginRegistry,
  tools: string[]
): Map<string, Plugin> {
  const plugins = new Map<string, Plugin>()
  
  for (const toolName of tools) {
    const plugin = registry.get(toolName)
    if (plugin && !plugins.has(toolName)) {
      plugins.set(toolName, plugin)
    }
  }

  return plugins
}

/**
 * Get all plugins used in a workspace configuration
 */
export function resolveWorkspacePlugins(
  config: NormalizedWorkspaceConfig,
  registry: PluginRegistry
): Map<string, Plugin> {
  const plugins = new Map<string, Plugin>()

  for (const appConfig of Object.values(config.apps)) {
    const tools = extractToolsFromApp(appConfig)
    
    for (const toolName of tools) {
      const plugin = registry.get(toolName)
      if (plugin && !plugins.has(toolName)) {
        plugins.set(toolName, plugin)
      }
    }
  }

  return plugins
}

/**
 * Calculate the order to process plugins based on dependencies
 */
export function getPluginOrder(plugins: Map<string, Plugin>): string[] {
  const order: string[] = []
  const visited = new Set<string>()
  const visiting = new Set<string>()

  function visit(name: string): void {
    if (visited.has(name)) return
    if (visiting.has(name)) {
      throw new Error(`Circular dependency detected involving ${name}`)
    }

    visiting.add(name)

    const plugin = plugins.get(name)
    if (plugin?.requires) {
      for (const dep of plugin.requires) {
        if (plugins.has(dep)) {
          visit(dep)
        }
      }
    }

    visiting.delete(name)
    visited.add(name)
    order.push(name)
  }

  for (const name of plugins.keys()) {
    visit(name)
  }

  return order
}
