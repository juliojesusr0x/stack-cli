/**
 * Styling Catalog
 * 
 * Tailwind v4 uses @tailwindcss/vite plugin - installed via npm.
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "tailwind",
    category: "styling",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "sveltekit", "remix", "vite", "shadcn"],
    devDependencies: deps("tailwindcss", "@tailwindcss/vite"),
    configSchema: "tailwind",
  },
  {
    name: "styled-components",
    category: "styling",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next"],
    incompatibleWith: ["vue", "svelte", "solid", "emotion"],
    requires: ["react"],
    dependencies: deps("styled-components"),
    configSchema: "styled-components",
  },
  {
    name: "emotion",
    category: "styling",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next"],
    incompatibleWith: ["vue", "svelte", "solid", "styled-components"],
    requires: ["react"],
    dependencies: deps("@emotion/react", "@emotion/styled"),
    configSchema: "emotion",
  },
  {
    name: "sass",
    category: "styling",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "sveltekit", "vite"],
    devDependencies: deps("sass"),
    configSchema: "sass",
  },
  {
    name: "css-modules",
    category: "styling",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "vite"],
    configSchema: "css-modules",
  },
])
