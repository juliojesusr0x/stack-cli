import type { Integration } from "../types.js"

export const shadcnVite: Integration = {
  id: "shadcn-vite",
  name: "shadcn/ui + Vite",
  description: "Configure path aliases for shadcn/ui components in Vite projects",
  when: {
    hasAll: ["shadcn", "vite"],
    notHas: ["next"],
  },
  modifications: [
    {
      file: "vite.config.ts",
      action: {
        type: "ts-import",
        module: "path",
        defaultImport: "path",
      },
    },
    {
      file: "vite.config.ts",
      action: {
        type: "ts-object-merge",
        path: "resolve.alias",
        value: {
          "@": '__raw:path.resolve(__dirname, "./src")',
        },
      },
    },
    {
      file: "tsconfig.json",
      action: {
        type: "json-merge",
        value: {
          compilerOptions: {
            baseUrl: ".",
            paths: {
              "@/*": ["./src/*"],
            },
          },
        },
      },
    },
    {
      file: "tsconfig.app.json",
      action: {
        type: "json-merge",
        value: {
          compilerOptions: {
            baseUrl: ".",
            paths: {
              "@/*": ["./src/*"],
            },
          },
        },
      },
    },
  ],
}
