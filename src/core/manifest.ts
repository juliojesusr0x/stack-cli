/**
 * Manifest management
 * 
 * Location: .stack/manifest.json
 * The manifest is the stored representation of the current stack configuration.
 */

import fs from "node:fs/promises"
import path from "node:path"
import crypto from "node:crypto"
import type {
  Manifest,
  NormalizedWorkspaceConfig,
  ManifestApp,
} from "./types.js"
import { getToolOptionsMap } from "./normalization.js"

const MANIFEST_DIR = ".stack"
const MANIFEST_FILE = "manifest.json"
const SCHEMA_VERSION = 1

/**
 * Get the manifest file path for a project
 */
export function getManifestPath(projectRoot: string): string {
  return path.join(projectRoot, MANIFEST_DIR, MANIFEST_FILE)
}

/**
 * Get the .stack directory path
 */
export function getStackDir(projectRoot: string): string {
  return path.join(projectRoot, MANIFEST_DIR)
}

/**
 * Compute hash of a file's contents
 */
export async function computeFileHash(filePath: string): Promise<string> {
  try {
    const content = await fs.readFile(filePath, "utf-8")
    return crypto.createHash("sha256").update(content).digest("hex").slice(0, 16)
  } catch {
    return ""
  }
}

/**
 * Read existing manifest from project
 */
export async function readManifest(projectRoot: string): Promise<Manifest | null> {
  const manifestPath = getManifestPath(projectRoot)

  try {
    const content = await fs.readFile(manifestPath, "utf-8")
    return JSON.parse(content) as Manifest
  } catch {
    return null
  }
}

/**
 * Check if manifest exists
 */
export async function manifestExists(projectRoot: string): Promise<boolean> {
  const manifestPath = getManifestPath(projectRoot)

  try {
    await fs.access(manifestPath)
    return true
  } catch {
    return false
  }
}

/**
 * Convert normalized workspace config to manifest format
 */
export function configToManifest(
  config: NormalizedWorkspaceConfig,
  configHash: string
): Manifest {
  const apps: Record<string, ManifestApp> = {}

  for (const [appName, appConfig] of Object.entries(config.apps)) {
    apps[appName] = {
      type: appConfig.type === "frontend" ? "frontend" : "backend",
      tools: getToolOptionsMap(appConfig),
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    configHash,
    workspace: {
      layout: config.layout,
    },
    apps,
  }
}

/**
 * Write manifest to project
 */
export async function writeManifest(
  projectRoot: string,
  manifest: Manifest
): Promise<void> {
  const stackDir = getStackDir(projectRoot)
  const manifestPath = getManifestPath(projectRoot)

  await fs.mkdir(stackDir, { recursive: true })

  const content = JSON.stringify(manifest, null, 2)
  await fs.writeFile(manifestPath, content, "utf-8")
}

/**
 * Check if config has changed since last generation
 */
export async function shouldRegenerate(
  projectRoot: string,
  configPath: string
): Promise<boolean> {
  const manifest = await readManifest(projectRoot)

  if (!manifest) {
    return true
  }

  const currentHash = await computeFileHash(configPath)
  return currentHash !== manifest.configHash
}
