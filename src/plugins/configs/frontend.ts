/**
 * Frontend Plugin Configuration Schemas
 */

import { z } from "zod"

export const reactConfig = z.object({
  language: z.enum(["typescript", "javascript"]).default("typescript"),
  strictMode: z.boolean().default(true),
  compiler: z.boolean().default(false),
}).describe("React configuration options")

export const vueConfig = z.object({
  language: z.enum(["typescript", "javascript"]).default("typescript"),
  composition: z.boolean().default(true),
}).describe("Vue configuration options")

export const svelteConfig = z.object({
  language: z.enum(["typescript", "javascript"]).default("typescript"),
  runes: z.boolean().default(true),
}).describe("Svelte 5 configuration options")

export const solidConfig = z.object({
  language: z.enum(["typescript", "javascript"]).default("typescript"),
  ssr: z.boolean().default(false),
}).describe("SolidJS configuration options")

export const viteConfig = z.object({
  port: z.number().min(1024).max(65535).default(5173),
  host: z.union([z.boolean(), z.string()]).default(false),
  open: z.boolean().default(false),
  strictPort: z.boolean().default(false),
}).describe("Vite configuration options")

export const nextConfig = z.object({
  appDir: z.boolean().default(true),
  srcDir: z.boolean().default(false),
  turbopack: z.boolean().default(true),
  i18n: z.object({
    locales: z.array(z.string()).default(["en"]),
    defaultLocale: z.string().default("en"),
  }).optional(),
}).describe("Next.js configuration options")

export const nuxtConfig = z.object({
  srcDir: z.string().default(""),
  ssr: z.boolean().default(true),
  typescript: z.object({
    strict: z.boolean().default(true),
    typeCheck: z.boolean().default(false),
  }).default({}),
}).describe("Nuxt configuration options")

export const tailwindConfig = z.object({
  content: z.array(z.string()).optional(),
  darkMode: z.enum(["media", "class", "selector"]).default("class"),
  prefix: z.string().optional(),
}).describe("Tailwind CSS configuration options")

export const zustandConfig = z.object({
  persist: z.boolean().default(false),
  devtools: z.boolean().default(true),
}).describe("Zustand store configuration options")

export const jotaiConfig = z.object({
  devtools: z.boolean().default(true),
}).describe("Jotai configuration options")

export const tanstackQueryConfig = z.object({
  staleTime: z.number().default(0),
  gcTime: z.number().default(300000),
  refetchOnWindowFocus: z.boolean().default(true),
  devtools: z.boolean().default(true),
}).describe("TanStack Query configuration options")

export const reactRouterConfig = z.object({
  basename: z.string().optional(),
  future: z.object({
    v7_startTransition: z.boolean().default(true),
    v7_relativeSplatPath: z.boolean().default(true),
  }).default({}),
}).describe("React Router configuration options")

export const reactHookFormConfig = z.object({
  mode: z.enum(["onSubmit", "onBlur", "onChange", "onTouched", "all"]).default("onSubmit"),
  reValidateMode: z.enum(["onSubmit", "onBlur", "onChange"]).default("onChange"),
}).describe("React Hook Form configuration options")

export const shadcnConfig = z.object({
  style: z.enum(["default", "new-york"]).default("default"),
  baseColor: z.enum(["slate", "gray", "zinc", "neutral", "stone"]).default("slate"),
  cssVariables: z.boolean().default(true),
  rsc: z.boolean().default(false),
}).describe("shadcn/ui configuration options")

export const vitestConfig = z.object({
  globals: z.boolean().default(true),
  environment: z.enum(["node", "jsdom", "happy-dom"]).default("jsdom"),
  coverage: z.object({
    provider: z.enum(["v8", "istanbul"]).default("v8"),
    enabled: z.boolean().default(false),
  }).default({}),
}).describe("Vitest configuration options")

export const playwrightConfig = z.object({
  browsers: z.array(z.enum(["chromium", "firefox", "webkit"])).default(["chromium"]),
  baseURL: z.string().optional(),
  headless: z.boolean().default(true),
}).describe("Playwright configuration options")

export type ReactConfig = z.infer<typeof reactConfig>
export type VueConfig = z.infer<typeof vueConfig>
export type SvelteConfig = z.infer<typeof svelteConfig>
export type SolidConfig = z.infer<typeof solidConfig>
export type ViteConfig = z.infer<typeof viteConfig>
export type NextConfig = z.infer<typeof nextConfig>
export type NuxtConfig = z.infer<typeof nuxtConfig>
export type TailwindConfig = z.infer<typeof tailwindConfig>
export type ZustandConfig = z.infer<typeof zustandConfig>
export type JotaiConfig = z.infer<typeof jotaiConfig>
export type TanstackQueryConfig = z.infer<typeof tanstackQueryConfig>
export type ReactRouterConfig = z.infer<typeof reactRouterConfig>
export type ReactHookFormConfig = z.infer<typeof reactHookFormConfig>
export type ShadcnConfig = z.infer<typeof shadcnConfig>
export type VitestConfig = z.infer<typeof vitestConfig>
export type PlaywrightConfig = z.infer<typeof playwrightConfig>
