/**
 * Email Catalog
 */

import { definePlugins } from "../../define-plugin.js"
import { deps } from "../../versions.js"

export default definePlugins([
  {
    name: "resend",
    category: "email",
    appliesTo: ["backend"],
    compatibleWith: ["node", "bun", "fastify", "hono", "express", "next"],
    incompatibleWith: ["nodemailer"],
    dependencies: deps("resend"),
    configSchema: "resend",
  },
  {
    name: "nodemailer",
    category: "email",
    appliesTo: ["backend"],
    compatibleWith: ["node", "fastify", "express"],
    incompatibleWith: ["resend"],
    dependencies: deps("nodemailer"),
    devDependencies: deps("@types/nodemailer"),
    configSchema: "nodemailer",
  },
  {
    name: "react-email",
    category: "email",
    appliesTo: ["backend"],
    compatibleWith: ["node", "next", "resend", "nodemailer", "react"],
    dependencies: deps("@react-email/components"),
    configSchema: "react-email",
  },
])
