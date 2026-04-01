/**
 * Logging Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "pino",
    category: "logging",
    appliesTo: ["backend"],
    compatibleWith: ["node", "fastify", "hono", "express"],
    incompatibleWith: ["winston"],
    dependencies: deps("pino", "pino-pretty"),
    configSchema: "pino",
  },
  {
    name: "winston",
    category: "logging",
    appliesTo: ["backend"],
    compatibleWith: ["node", "express"],
    incompatibleWith: ["pino"],
    dependencies: deps("winston"),
    configSchema: "winston",
  },
])
