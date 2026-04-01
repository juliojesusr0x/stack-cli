/**
 * Shared Plugins Catalog Index
 */

import linting from "./linting.js"
import formatting from "./formatting.js"

export const sharedPlugins = [
  ...linting,
  ...formatting,
]

export default sharedPlugins
