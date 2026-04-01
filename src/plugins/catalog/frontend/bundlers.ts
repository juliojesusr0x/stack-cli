/**
 * Bundlers Catalog
 * 
 * Vite is the primary bundler - scaffolds with framework template.
 */

import { definePlugins } from "../../define-plugin.js"

export default definePlugins([
  {
    name: "vite",
    category: "bundler",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "tailwind", "zustand", "jotai", "tanstack-query", "vitest"],
    incompatibleWith: ["next", "nuxt", "sveltekit", "remix", "turbopack"],
    scaffold: {
      cmd: "npm",
      args: ["create", "vite@latest", "{{appName}}", "--", "--template", "{{viteTemplate}}"],
    },
    configSchema: "vite",
  },
  {
    name: "turbopack",
    category: "bundler",
    appliesTo: ["frontend"],
    compatibleWith: ["next", "react", "tailwind"],
    incompatibleWith: ["vite", "vue", "svelte", "solid", "nuxt", "sveltekit", "remix"],
    requires: ["next"],
    configSchema: "turbopack",
  },
])
