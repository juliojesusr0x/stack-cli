/**
 * Frontend Plugins Catalog Index
 */

import frameworks from "./frameworks.js"
import metaFrameworks from "./meta-frameworks.js"
import bundlers from "./bundlers.js"
import styling from "./styling.js"
import state from "./state.js"
import routing from "./routing.js"
import forms from "./forms.js"
import ui from "./ui.js"
import testing from "./testing.js"
import e2eTesting from "./e2e-testing.js"

export const frontendPlugins = [
  ...frameworks,
  ...metaFrameworks,
  ...bundlers,
  ...styling,
  ...state,
  ...routing,
  ...forms,
  ...ui,
  ...testing,
  ...e2eTesting,
]

export default frontendPlugins
