/**
 * Backend Plugins Catalog Index
 */

import runtimes from "./runtimes.js"
import frameworks from "./frameworks.js"
import databases from "./databases.js"
import orms from "./orms.js"
import auth from "./auth.js"
import queues from "./queues.js"
import email from "./email.js"
import logging from "./logging.js"
import testing from "./testing.js"

export const backendPlugins = [
  ...runtimes,
  ...frameworks,
  ...databases,
  ...orms,
  ...auth,
  ...queues,
  ...email,
  ...logging,
  ...testing,
]

export default backendPlugins
