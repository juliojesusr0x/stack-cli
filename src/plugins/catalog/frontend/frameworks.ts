/**
 * Frontend Frameworks Catalog
 * 
 * Uses official scaffolding tools - no custom templates needed.
 */

import { definePlugins } from "../../define-plugin.js"

export default definePlugins([
  {
    name: "react",
    category: "framework",
    appliesTo: ["frontend"],
    compatibleWith: ["vite", "next", "tailwind", "zustand", "jotai", "tanstack-query", "react-router", "tanstack-router", "react-hook-form", "shadcn", "radix", "vitest", "playwright"],
    incompatibleWith: ["vue", "svelte", "solid", "qwik", "nuxt", "sveltekit", "pinia", "vue-router"],
    configSchema: "react",
  },
  {
    name: "vue",
    category: "framework",
    appliesTo: ["frontend"],
    compatibleWith: ["vite", "nuxt", "tailwind", "pinia", "tanstack-query", "vue-router", "vitest", "playwright"],
    incompatibleWith: ["react", "svelte", "solid", "qwik", "next", "sveltekit", "zustand", "jotai", "react-router", "tanstack-router", "react-hook-form"],
    configSchema: "vue",
  },
  {
    name: "svelte",
    category: "framework",
    appliesTo: ["frontend"],
    compatibleWith: ["vite", "sveltekit", "tailwind", "tanstack-query", "vitest", "playwright"],
    incompatibleWith: ["react", "vue", "solid", "qwik", "next", "nuxt", "zustand", "jotai", "pinia", "react-router", "tanstack-router", "vue-router"],
    configSchema: "svelte",
  },
  {
    name: "solid",
    category: "framework",
    appliesTo: ["frontend"],
    compatibleWith: ["vite", "tailwind", "tanstack-query", "vitest", "playwright"],
    incompatibleWith: ["react", "vue", "svelte", "qwik", "next", "nuxt", "sveltekit", "zustand", "jotai", "pinia", "react-router", "vue-router"],
    configSchema: "solid",
  },
])
