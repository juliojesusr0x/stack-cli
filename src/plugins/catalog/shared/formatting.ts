/**
 * Formatting Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "prettier",
    category: "formatting",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "node", "bun", "vite", "tailwind", "eslint", "oxlint"],
    incompatibleWith: ["biome"],
    devDependencies: deps("prettier"),
    configSchema: "prettier",
  },
  {
    name: "prettier-tailwind",
    category: "formatting",
    appliesTo: ["frontend"],
    compatibleWith: ["prettier", "tailwind"],
    requires: ["prettier", "tailwind"],
    devDependencies: deps("prettier-plugin-tailwindcss"),
    configSchema: "prettier-tailwind",
  },
])
