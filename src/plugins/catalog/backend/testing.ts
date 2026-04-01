/**
 * Backend Testing Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "supertest",
    category: "testing",
    appliesTo: ["backend"],
    compatibleWith: ["node", "fastify", "express", "vitest"],
    requires: ["vitest"],
    devDependencies: deps("supertest", "@types/supertest"),
    configSchema: "supertest",
  },
  {
    name: "msw",
    category: "testing",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["node", "react", "vue", "next", "vitest"],
    devDependencies: deps("msw"),
    configSchema: "msw",
  },
])
