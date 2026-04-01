import type { Integration } from "../types.js"

export const tailwindVite: Integration = {
  id: "tailwind-vite",
  name: "Tailwind + Vite",
  description: "Configure Tailwind CSS v4 with Vite using the official @tailwindcss/vite plugin",
  when: {
    hasAll: ["tailwind", "vite"],
    notHas: ["next"],
  },
  modifications: [
    {
      file: "vite.config.ts",
      action: {
        type: "ts-import",
        module: "@tailwindcss/vite",
        defaultImport: "tailwindcss",
      },
    },
    {
      file: "vite.config.ts",
      action: {
        type: "ts-array-push",
        path: "plugins",
        value: "tailwindcss()",
      },
    },
    {
      file: "src/index.css",
      action: {
        type: "create-file",
        content: '@import "tailwindcss";\n',
      },
    },
  ],
}
