/**
 * Built-in presets registered for createFrontend().preset(name) and createApi().preset(name).
 * Loaded by the CLI so presets are available when user config runs.
 */

import { createFrontend } from "../builders/frontend.js"
import { createApi } from "../builders/api.js"
import {
  registerFrontendPreset,
  registerBackendPreset,
} from "../preset-registry.js"

// --- Frontend Standard: React + Vite + TypeScript + Tailwind + ESLint + Prettier + Vitest
const frontendStandard = createFrontend()
  .react()
  .bundler("vite")
  .typescript()
  .styling("tailwind")
  .linter("eslint")
  .formatter("prettier")
  .unitTest("vitest")
  .toConfig()
registerFrontendPreset("frontend-standard", frontendStandard)
registerFrontendPreset("react-standard", frontendStandard)

// --- Frontend Full: same + E2E (Playwright)
registerFrontendPreset(
  "frontend-full",
  createFrontend()
    .react()
    .bundler("vite")
    .typescript()
    .styling("tailwind")
    .linter("eslint")
    .formatter("prettier")
    .unitTest("vitest")
    .e2eTest("playwright")
    .toConfig()
)

// --- Backend Standard: Node + Fastify + Postgres + Drizzle
registerBackendPreset(
  "backend-standard",
  createApi()
    .runtime("node")
    .framework("fastify")
    .db("postgres")
    .orm("drizzle")
    .toConfig()
)

// --- Fullstack Standard: web + api (same as frontend-standard + backend-standard)
registerFrontendPreset(
  "fullstack-standard",
  createFrontend()
    .react()
    .bundler("vite")
    .typescript()
    .styling("tailwind")
    .toConfig()
)
registerBackendPreset(
  "fullstack-standard",
  createApi()
    .runtime("node")
    .framework("fastify")
    .db("postgres")
    .orm("drizzle")
    .toConfig()
)
