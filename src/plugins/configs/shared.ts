/**
 * Shared Plugin Configuration Schemas
 */

import { z } from "zod"

export const eslintConfig = z.object({
  extends: z.array(z.string()).default([]),
  parser: z.enum(["typescript-eslint", "@babel/eslint-parser"]).optional(),
  react: z.object({
    version: z.string().default("detect"),
  }).optional(),
}).describe("ESLint 9 flat config options")

export const oxlintConfig = z.object({
  rules: z.record(z.enum(["off", "warn", "error"])).default({}),
  categories: z.object({
    correctness: z.enum(["off", "warn", "error"]).default("error"),
    suspicious: z.enum(["off", "warn", "error"]).default("warn"),
    pedantic: z.enum(["off", "warn", "error"]).default("off"),
    style: z.enum(["off", "warn", "error"]).default("off"),
  }).default({}),
}).describe("Oxlint configuration options")

export const biomeConfig = z.object({
  formatter: z.object({
    enabled: z.boolean().default(true),
    indentStyle: z.enum(["tab", "space"]).default("tab"),
    indentWidth: z.number().default(2),
    lineWidth: z.number().default(80),
  }).default({}),
  linter: z.object({
    enabled: z.boolean().default(true),
    rules: z.object({
      recommended: z.boolean().default(true),
    }).default({}),
  }).default({}),
  organizeImports: z.object({
    enabled: z.boolean().default(true),
  }).default({}),
}).describe("Biome configuration options")

export const prettierConfig = z.object({
  semi: z.boolean().default(false),
  singleQuote: z.boolean().default(false),
  tabWidth: z.number().default(2),
  useTabs: z.boolean().default(false),
  trailingComma: z.enum(["all", "es5", "none"]).default("all"),
  printWidth: z.number().default(80),
  bracketSpacing: z.boolean().default(true),
  arrowParens: z.enum(["always", "avoid"]).default("always"),
  endOfLine: z.enum(["lf", "crlf", "cr", "auto"]).default("lf"),
  plugins: z.array(z.string()).default([]),
}).describe("Prettier configuration options")

export const typescriptConfig = z.object({
  strict: z.boolean().default(true),
  target: z.enum(["ES2020", "ES2021", "ES2022", "ES2023", "ESNext"]).default("ES2022"),
  module: z.enum(["ESNext", "CommonJS", "NodeNext"]).default("ESNext"),
  moduleResolution: z.enum(["node", "bundler", "nodenext"]).default("bundler"),
  exactOptionalPropertyTypes: z.boolean().default(false),
  noUncheckedIndexedAccess: z.boolean().default(false),
}).describe("TypeScript configuration options")

export const zodConfig = z.object({
  errorMap: z.boolean().default(false),
  coerce: z.boolean().default(false),
}).describe("Zod configuration options")

export type EslintConfig = z.infer<typeof eslintConfig>
export type OxlintConfig = z.infer<typeof oxlintConfig>
export type BiomeConfig = z.infer<typeof biomeConfig>
export type PrettierConfig = z.infer<typeof prettierConfig>
export type TypescriptConfig = z.infer<typeof typescriptConfig>
export type ZodConfig = z.infer<typeof zodConfig>
