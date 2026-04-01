import type { Integration } from "../types.js"

export const fastifyTypescript: Integration = {
  id: "fastify-typescript",
  name: "Fastify + TypeScript",
  description: "Configure TypeScript for Fastify Node.js backend projects",
  when: {
    hasAll: ["fastify", "node"],
  },
  modifications: [
    {
      file: "tsconfig.json",
      action: {
        type: "json-merge",
        value: {
          compilerOptions: {
            target: "ES2022",
            module: "NodeNext",
            moduleResolution: "NodeNext",
            lib: ["ES2022"],
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            forceConsistentCasingInFileNames: true,
            outDir: "./dist",
            rootDir: "./src",
            resolveJsonModule: true,
            declaration: true,
            declarationMap: true,
            sourceMap: true,
          },
          include: ["src/**/*"],
          exclude: ["node_modules", "dist"],
        },
      },
    },
    {
      file: "src/index.ts",
      action: {
        type: "create-file",
        content: `import Fastify from 'fastify'

const fastify = Fastify({
  logger: true
})

fastify.get('/', async () => {
  return { hello: 'world' }
})

const start = async () => {
  try {
    await fastify.listen({ port: 3000 })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
`,
      },
    },
  ],
}
