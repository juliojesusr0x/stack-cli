import type { Integration } from "../types.js"

export const prettierTailwind: Integration = {
  id: "prettier-tailwind",
  name: "Prettier + Tailwind",
  description: "Configure Prettier with Tailwind CSS class sorting plugin",
  when: {
    hasAll: ["prettier", "tailwind"],
  },
  modifications: [
    {
      file: ".prettierrc",
      action: {
        type: "json-merge",
        value: {
          semi: false,
          singleQuote: true,
          tabWidth: 2,
          trailingComma: "es5",
          plugins: ["prettier-plugin-tailwindcss"],
        },
      },
    },
  ],
}
