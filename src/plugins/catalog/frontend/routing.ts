/**
 * Routing Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "react-router",
    category: "routing",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vite", "tailwind", "zustand", "jotai", "tanstack-query", "react-hook-form", "tanstack-form", "shadcn", "radix", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid", "next", "nuxt", "sveltekit", "remix", "tanstack-router", "vue-router"],
    requires: ["react"],
    dependencies: deps("react-router-dom"),
    configSchema: "react-router",
  },
  {
    name: "tanstack-router",
    category: "routing",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vite", "tailwind", "zustand", "jotai", "tanstack-query", "react-hook-form", "tanstack-form", "shadcn", "radix", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid", "next", "nuxt", "sveltekit", "remix", "react-router", "vue-router"],
    requires: ["react"],
    dependencies: deps("@tanstack/react-router"),
    configSchema: "tanstack-router",
  },
  {
    name: "vue-router",
    category: "routing",
    appliesTo: ["frontend"],
    compatibleWith: ["vue", "vite", "tailwind", "pinia", "tanstack-query"],
    incompatibleWith: ["react", "svelte", "solid", "next", "sveltekit", "remix", "react-router", "tanstack-router"],
    requires: ["vue"],
    dependencies: deps("vue-router"),
    configSchema: "vue-router",
  },
  {
    name: "wouter",
    category: "routing",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vite", "tailwind"],
    incompatibleWith: ["vue", "svelte", "solid", "next", "nuxt", "sveltekit", "remix", "react-router", "tanstack-router", "vue-router"],
    requires: ["react"],
    dependencies: deps("wouter"),
    configSchema: "wouter",
  },
])
