/**
 * State Management Catalog
 * 
 * All state managers are npm packages - just add dependencies.
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "zustand",
    category: "state",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind", "react-router", "tanstack-router", "react-hook-form", "tanstack-form", "shadcn", "radix", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid", "pinia"],
    requires: ["react"],
    dependencies: deps("zustand"),
    configSchema: "zustand",
  },
  {
    name: "jotai",
    category: "state",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind", "react-router", "tanstack-router", "react-hook-form", "tanstack-form", "shadcn", "radix", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid", "pinia"],
    requires: ["react"],
    dependencies: deps("jotai"),
    configSchema: "jotai",
  },
  {
    name: "tanstack-query",
    category: "state",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "sveltekit", "vite", "tailwind"],
    dependencies: deps("@tanstack/react-query"),
    configSchema: "tanstack-query",
  },
  {
    name: "redux-toolkit",
    category: "state",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind"],
    incompatibleWith: ["vue", "svelte", "solid", "pinia", "zustand", "jotai"],
    requires: ["react"],
    dependencies: deps("@reduxjs/toolkit", "react-redux"),
    configSchema: "redux-toolkit",
  },
  {
    name: "pinia",
    category: "state",
    appliesTo: ["frontend"],
    compatibleWith: ["vue", "nuxt", "vite", "tailwind"],
    incompatibleWith: ["react", "svelte", "solid", "zustand", "jotai", "redux-toolkit"],
    requires: ["vue"],
    dependencies: deps("pinia"),
    configSchema: "pinia",
  },
])
