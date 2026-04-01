/**
 * Meta-Frameworks Catalog
 * 
 * Each has its own official scaffolding CLI.
 */

import { definePlugins } from "../../define-plugin.js"

export default definePlugins([
  {
    name: "next",
    category: "meta-framework",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "tailwind", "zustand", "jotai", "tanstack-query", "react-hook-form", "shadcn", "radix", "vitest", "playwright", "trpc"],
    incompatibleWith: ["vue", "svelte", "solid", "nuxt", "sveltekit", "remix", "vite", "pinia"],
    requires: ["react"],
    scaffold: {
      cmd: "npx",
      args: ["create-next-app@latest", "{{appName}}", "--typescript", "--tailwind", "--eslint", "--app", "--src-dir", "--turbopack", "--no-import-alias"],
    },
    configSchema: "next",
  },
  {
    name: "nuxt",
    category: "meta-framework",
    appliesTo: ["frontend"],
    compatibleWith: ["vue", "tailwind", "pinia", "tanstack-query", "vitest", "playwright"],
    incompatibleWith: ["react", "svelte", "solid", "next", "sveltekit", "remix", "vite", "zustand", "jotai"],
    requires: ["vue"],
    scaffold: {
      cmd: "npx",
      args: ["nuxi@latest", "init", "{{appName}}"],
    },
    configSchema: "nuxt",
  },
  {
    name: "sveltekit",
    category: "meta-framework",
    appliesTo: ["frontend"],
    compatibleWith: ["svelte", "tailwind", "tanstack-query", "vitest", "playwright"],
    incompatibleWith: ["react", "vue", "solid", "next", "nuxt", "remix", "vite"],
    requires: ["svelte"],
    scaffold: {
      cmd: "npx",
      args: ["sv", "create", "{{appName}}"],
    },
    configSchema: "sveltekit",
  },
  {
    name: "remix",
    category: "meta-framework",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "tailwind", "zustand", "jotai", "tanstack-query", "vitest", "playwright"],
    incompatibleWith: ["vue", "svelte", "solid", "next", "nuxt", "sveltekit", "pinia"],
    requires: ["react"],
    scaffold: {
      cmd: "npx",
      args: ["create-remix@latest", "{{appName}}"],
    },
    configSchema: "remix",
  },
])
