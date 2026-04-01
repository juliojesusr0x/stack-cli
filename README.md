# Stack CLI

A one-shot scaffolding CLI for modern web application stacks. Define your stack in `stack.config.ts` (fluent builders or object form), then run `stack create` to generate the project. Use `stack add` / `stack remove` to update the config and apply changes without re-scaffolding.

## Features

- **Fluent Builder API** - Chainable, type-safe API with progressive autocomplete
- **Preset-first** - Start from a preset: `createFrontend().preset("react-standard").toConfig()`
- **createWorkspace** - Use `createWorkspace({ layout, apps })` or `defineConfig` (alias)
- **Module customization** - Use `customize(ctx)` in tool options to register actions (create files, patch config, add scripts)
- **Plugin system** - Extensible architecture for frameworks and tools
- **Compatibility checking** - Validates tool combinations
- **Add/remove** - Update `stack.config.ts` and run apply (deps, integrations, customizations) without re-scaffolding

## Installation

```bash
npm install -g stack-cli
```

## Quick Start

### Using a Preset

```bash
# Create a full-stack React project
stack create --preset fullstack-react
```

### Preset-first (single app)

```ts
import { defineConfig, createFrontend } from 'stack-cli'

// Use a built-in preset, then optionally customize
export default defineConfig({
  layout: 'single',
  apps: {
    web: createFrontend().preset('react-standard').toConfig()
  }
})
```

### Using a Config File (builders or object)

Create `stack.config.ts`:

```ts
import { createWorkspace, createFrontend, createApi } from 'stack-cli'

export default createWorkspace({
  layout: 'monorepo',
  apps: {
    web: createFrontend()
      .react()
      .bundler('vite')
      .typescript()
      .styling('tailwind')
      .state('zustand')
      .toConfig(),
    api: createApi()
      .node()
      .fastify()
      .postgres()
      .drizzle()
      .toConfig()
  }
})
```

You can use `defineConfig` instead of `createWorkspace` (same shape).

Then run:

```bash
stack create
```

## Commands

### `stack create`

Generate a project from `stack.config.ts` or a preset.

```bash
# From config file
stack create

# From preset
stack create --preset fullstack-react

# List available presets
stack create --list-presets

# Force regeneration
stack create --force

# Dry run (show what would be generated)
stack create --dry-run
```

### `stack add`

Add a tool to an app. Updates `stack.config.ts` and runs the **apply step** (install deps, apply integrations and customizations) without re-scaffolding.

```bash
stack add tailwind --app web
stack add zustand --app web
stack add vitest --app web

# Dry run
stack add tailwind --app web --dry-run
```

### `stack remove`

Remove a tool from an app. Updates `stack.config.ts` and the manifest. Does not revert integrations or prune deps.

```bash
stack remove tailwind --app web
stack remove vitest --app web --dry-run
```

### `stack list`

Show current stack configuration.

```bash
stack list
```

## Configuration Styles

### Fluent Builder API

```ts
const web = createFrontend()
  .react({ language: 'typescript' })
  .bundler('vite')
  .typescript()
  .styling('tailwind')
  .state('zustand')
  .unitTest('vitest')
  .linter('eslint')
  .formatter('prettier')
  .toConfig()
```

Aliases: `.unitTest()` / `.testing()`, `.linter()` / `.linting()`, `.formatter()` / `.formatting()`. Use `.e2eTest('playwright')` for E2E.

### Preset-first

```ts
const web = createFrontend().preset('react-standard').toConfig()
// or: .preset('frontend-full') for React + Vite + Tailwind + Vitest + Playwright
```

### Module customization (`customize`)

Use `customize(ctx)` in a tool option to register actions that run after integrations (create files, patch JSON, add scripts, etc.):

```ts
createFrontend()
  .react()
  .bundler('vite')
  .styling({
    tool: 'tailwind',
    customize(ctx) {
      ctx.addScript('theme:generate', 'node scripts/generate-theme.js')
      ctx.createFile('src/theme.css', '/* custom theme */')
    }
  })
  .toConfig()
```

### Declarative Object

```ts
const web = {
  type: 'frontend',
  framework: 'react',
  bundler: 'vite',
  styling: 'tailwind',
  state: 'zustand'
}
```

## Bundled Plugins (v1)

### Frontend
- `react` - React framework
- `vite` - Vite bundler
- `tailwind` - Tailwind CSS
- `zustand` - Zustand state management

### Backend
- `node` - Node.js runtime
- `fastify` - Fastify framework
- `postgres` - PostgreSQL database
- `drizzle` - Drizzle ORM

## Custom Plugins

Create plugins in `.stack/plugins/`:

```ts
// .stack/plugins/my-plugin.ts
import { definePlugin } from 'stack-cli'

export default definePlugin({
  name: 'my-plugin',
  version: '1.0.0',
  category: 'styling',
  appliesTo: ['frontend'],
  compatibleWith: ['react', 'vite'],
  dependencies: ['my-library'],
  files: [
    { path: 'src/my-config.ts', template: 'my-plugin/config.ts' }
  ]
})
```

## Custom Presets

Create presets in `.stack/presets/`:

```ts
// .stack/presets/my-preset.ts
import { definePreset, createFrontend } from 'stack-cli'

export default definePreset({
  name: 'my-preset',
  description: 'My custom stack preset',
  layout: 'monorepo',
  apps: {
    web: createFrontend()
      .react()
      .bundler('vite')
      .toConfig()
  }
})
```

## Project Structure

Generated projects follow this structure:

```
project/
├── web/                    # Frontend app
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── api/                    # Backend app
│   ├── src/
│   ├── package.json
│   └── drizzle.config.ts
├── .stack/
│   └── manifest.json       # Stack state (config hash, apps, tools)
└── stack.config.ts         # Source of truth (use add/remove to edit and apply)
```

## License

MIT
