/**
 * Integration Registry
 *
 * Central registry of all integration definitions.
 * These are imported statically so they're included in the compiled output.
 */

import type { Integration } from "./types.js"
import { tailwindVite } from "./definitions/tailwind-vite.js"
import { shadcnVite } from "./definitions/shadcn-vite.js"
import { vitestVite } from "./definitions/vitest-vite.js"
import { eslintReact } from "./definitions/eslint-react.js"
import { prettierTailwind } from "./definitions/prettier-tailwind.js"
import { fastifyTypescript } from "./definitions/fastify-typescript.js"

export const integrations: Integration[] = [
  // Frontend integrations
  tailwindVite,
  shadcnVite,
  vitestVite,
  eslintReact,
  prettierTailwind,
  // Backend integrations
  fastifyTypescript,
]
