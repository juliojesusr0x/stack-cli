/**
 * Queues Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "bullmq",
    category: "queue",
    appliesTo: ["backend"],
    requires: ["redis"],
    dependencies: deps("bullmq"),
    configSchema: "bullmq",
  },
  {
    name: "trigger-dev",
    category: "queue",
    appliesTo: ["backend"],
    install: {
      cmd: "npx",
      args: ["trigger.dev@latest", "init"],
      interactive: true,
    },
    dependencies: deps("@trigger.dev/sdk"),
    configSchema: "trigger-dev",
  },
])
