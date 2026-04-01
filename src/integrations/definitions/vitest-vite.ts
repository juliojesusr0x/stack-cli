import type { Integration } from "../types.js"

export const vitestVite: Integration = {
  id: "vitest-vite",
  name: "Vitest + Vite",
  description: "Configure Vitest with Vite for React projects",
  when: {
    hasAll: ["vitest", "vite", "react"],
  },
  modifications: [
    {
      file: "vite.config.ts",
      action: {
        type: "ts-object-merge",
        path: "test",
        value: {
          globals: true,
          environment: "jsdom",
          setupFiles: "./src/test/setup.ts",
          css: true,
        },
      },
    },
    {
      file: "tsconfig.app.json",
      action: {
        type: "json-array-push",
        path: "compilerOptions.types",
        values: ["vitest/globals"],
      },
    },
    {
      file: "src/test/setup.ts",
      action: {
        type: "create-file",
        content: "import '@testing-library/jest-dom/vitest'\n",
      },
    },
  ],
}
