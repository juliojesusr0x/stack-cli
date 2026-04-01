/**
 * UI Components Catalog
 * 
 * shadcn uses its own CLI for initialization.
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "shadcn",
    category: "ui",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind", "zustand", "jotai", "tanstack-query", "react-router", "tanstack-router", "react-hook-form", "tanstack-form", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid"],
    requires: ["react", "tailwind"],
    install: {
      cmd: "npx",
      args: ["shadcn@latest", "init", "--yes", "--defaults"],
      interactive: false,
    },
    dependencies: deps(
      "@radix-ui/react-slot",
      "class-variance-authority",
      "clsx",
      "tailwind-merge",
      "lucide-react"
    ),
    configSchema: "shadcn",
  },
  {
    name: "radix",
    category: "ui",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind", "zustand", "jotai", "tanstack-query", "react-router", "tanstack-router", "react-hook-form", "tanstack-form", "zod", "valibot"],
    incompatibleWith: ["vue", "svelte", "solid", "headless-ui"],
    requires: ["react"],
    dependencies: deps(
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-select"
    ),
    configSchema: "radix",
  },
  {
    name: "headless-ui",
    category: "ui",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "next", "nuxt", "vite", "tailwind"],
    incompatibleWith: ["svelte", "solid", "radix", "shadcn"],
    dependencies: deps("@headlessui/react"),
    configSchema: "headless-ui",
  },
])
