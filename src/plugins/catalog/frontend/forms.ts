/**
 * Forms & Validation Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "react-hook-form",
    category: "forms",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "next", "remix", "vite", "tailwind", "zod", "valibot", "zustand", "jotai", "tanstack-query", "react-router", "tanstack-router", "shadcn", "radix"],
    incompatibleWith: ["vue", "svelte", "solid", "tanstack-form"],
    requires: ["react"],
    dependencies: deps("react-hook-form", "@hookform/resolvers"),
    configSchema: "react-hook-form",
  },
  {
    name: "tanstack-form",
    category: "forms",
    appliesTo: ["frontend"],
    compatibleWith: ["react", "vue", "solid", "next", "vite", "tailwind", "zod", "valibot", "zustand", "jotai", "tanstack-query", "react-router", "tanstack-router", "shadcn", "radix"],
    incompatibleWith: ["react-hook-form"],
    dependencies: deps("@tanstack/react-form"),
    configSchema: "tanstack-form",
  },
  {
    name: "zod",
    category: "validation",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "vite", "react-hook-form", "tanstack-form", "fastify", "hono", "express", "trpc"],
    dependencies: deps("zod"),
    configSchema: "zod",
  },
  {
    name: "valibot",
    category: "validation",
    appliesTo: ["frontend", "backend"],
    compatibleWith: ["react", "vue", "svelte", "solid", "next", "nuxt", "vite", "react-hook-form", "tanstack-form", "fastify", "hono", "express"],
    incompatibleWith: ["zod"],
    dependencies: deps("valibot"),
    configSchema: "valibot",
  },
])
