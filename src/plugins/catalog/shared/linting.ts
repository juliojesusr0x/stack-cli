/**
 * Linting Catalog (ESLint 9 Flat Config, Oxlint, Biome)
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "eslint",
    category: "linting",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "node", "bun", "vite", "typescript", "prettier"],
    incompatibleWith: ["biome"],
    devDependencies: deps("eslint", "@eslint/js", "globals", "typescript-eslint"),
    configSchema: "eslint",
  },
  {
    name: "eslint-react",
    category: "linting",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "eslint"],
    incompatibleWith: ["vue", "svelte", "solid", "biome"],
    requires: ["eslint", "react"],
    devDependencies: deps("eslint-plugin-react", "eslint-plugin-react-hooks"),
    configSchema: "eslint-react",
  },
  {
    name: "oxlint",
    category: "linting",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "node", "bun", "vite", "eslint", "prettier"],
    devDependencies: deps("oxlint"),
    configSchema: "oxlint",
  },
  {
    name: "biome",
    category: "linting",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "node", "bun", "vite"],
    incompatibleWith: ["eslint", "prettier"],
    install: {
      cmd: "npx",
      args: ["@biomejs/biome", "init"],
    },
    devDependencies: deps("@biomejs/biome"),
    configSchema: "biome",
  },
])
