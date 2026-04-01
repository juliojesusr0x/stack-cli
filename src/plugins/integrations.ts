/**
 * Integration Configurations
 * 
 * Defines how tools integrate with each other via config modifications.
 * These run after scaffolding to merge configurations.
 */

export type ConfigModification = {
  file: string
  type: "json" | "ts" | "js"
  modifications: Record<string, unknown> | string
}

export type Integration = {
  requires: string[]
  modifications: ConfigModification[]
}

/**
 * Tailwind + Vite integration
 * Adds @tailwindcss/vite plugin to vite.config.ts
 */
export const tailwindVite: Integration = {
  requires: ["tailwind", "vite"],
  modifications: [
    {
      file: "vite.config.ts",
      type: "ts",
      modifications: `
// Add to imports:
import tailwindcss from '@tailwindcss/vite'

// Add to plugins array:
tailwindcss()
`,
    },
    {
      file: "src/index.css",
      type: "ts",
      modifications: `@import "tailwindcss";`,
    },
  ],
}

/**
 * shadcn + Vite integration
 * Adds path alias required by shadcn
 */
export const shadcnVite: Integration = {
  requires: ["shadcn", "vite"],
  modifications: [
    {
      file: "vite.config.ts",
      type: "ts",
      modifications: `
// Add to imports:
import path from "path"

// Add to defineConfig:
resolve: {
  alias: {
    "@": path.resolve(__dirname, "./src"),
  },
},
`,
    },
    {
      file: "tsconfig.json",
      type: "json",
      modifications: {
        compilerOptions: {
          baseUrl: ".",
          paths: {
            "@/*": ["./src/*"],
          },
        },
      },
    },
  ],
}

/**
 * Vitest + Vite integration
 * Configures vitest to use vite config
 */
export const vitestVite: Integration = {
  requires: ["vitest", "vite"],
  modifications: [
    {
      file: "vite.config.ts",
      type: "ts",
      modifications: `
// Add to imports:
/// <reference types="vitest" />

// Add to defineConfig:
test: {
  globals: true,
  environment: 'jsdom',
  setupFiles: './src/setupTests.ts',
},
`,
    },
  ],
}

/**
 * ESLint 9 flat config for React + TypeScript
 */
export const eslintReactTs: Integration = {
  requires: ["eslint", "react"],
  modifications: [
    {
      file: "eslint.config.js",
      type: "js",
      modifications: `import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
)
`,
    },
  ],
}

/**
 * Prettier config with Tailwind plugin
 */
export const prettierTailwind: Integration = {
  requires: ["prettier", "tailwind"],
  modifications: [
    {
      file: ".prettierrc",
      type: "json",
      modifications: {
        semi: false,
        singleQuote: true,
        tabWidth: 2,
        trailingComma: "es5",
        plugins: ["prettier-plugin-tailwindcss"],
      },
    },
  ],
}

/**
 * All integrations indexed by key
 */
export const integrations: Record<string, Integration> = {
  "tailwind+vite": tailwindVite,
  "shadcn+vite": shadcnVite,
  "vitest+vite": vitestVite,
  "eslint+react": eslintReactTs,
  "prettier+tailwind": prettierTailwind,
}

/**
 * Get all applicable integrations for a set of tools
 */
export function getApplicableIntegrations(tools: string[]): Integration[] {
  const applicable: Integration[] = []
  
  for (const integration of Object.values(integrations)) {
    const allRequirementsMet = integration.requires.every(req => 
      tools.includes(req)
    )
    if (allRequirementsMet) {
      applicable.push(integration)
    }
  }
  
  return applicable
}
