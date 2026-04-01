#!/usr/bin/env node

/**
 * Stack CLI - Main entrypoint
 * 
 * A one-shot scaffolding tool for modern web applications.
 * Once the project is created, the CLI's job is complete.
 */

import { Command } from "commander"
import { createCommand } from "./commands/create.js"
import { addCommand } from "./commands/add.js"
import { removeCommand } from "./commands/remove.js"
import { listCommand } from "./commands/list.js"
import { recipesCommand } from "./commands/recipes.js"

const program = new Command()

program
  .name("stack")
  .description("A one-shot scaffolding tool for modern web application stacks")
  .version("1.0.0")

program.addCommand(createCommand)
program.addCommand(addCommand)
program.addCommand(removeCommand)
program.addCommand(recipesCommand)
program.addCommand(listCommand)

program.parse()
