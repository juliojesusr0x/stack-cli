/**
 * Frontend E2E Testing Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "playwright",
    category: "e2eTesting",
    appliesTo: ["frontend"],
    devDependencies: deps("@playwright/test"),
    install: {
      cmd: "npx",
      args: ["playwright", "install"],
    },
    configSchema: "playwright",
  },
])
