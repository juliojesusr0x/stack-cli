/**
 * Frontend Testing Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "vitest",
    category: "testing",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "sveltekit", "vite", "node", "bun"],
    devDependencies: deps("vitest", "@vitest/ui", "@vitest/coverage-v8", "jsdom"),
    configSchema: "vitest",
  },
  {
    name: "testing-library",
    category: "testing",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "svelte", "next", "vite", "vitest"],
    requires: ["vitest"],
    devDependencies: deps("@testing-library/react", "@testing-library/jest-dom", "@testing-library/user-event"),
    configSchema: "testing-library",
  },
])
