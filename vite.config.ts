import { copyFile, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function preserveStandalonePage(): Plugin {
  let source: string
  let output: string

  return {
    name: 'preserve-standalone-page',
    apply: 'build',
    configResolved(config) {
      source = resolve(config.root, 'index.html')
      output = resolve(config.root, config.build.outDir, 'index.html')
    },
    async closeBundle() {
      // Standalone exports embed their script and styles. Publish the original
      // document byte-for-byte instead of the transformed Vite HTML.
      const html = await readFile(source, 'utf8')
      if (html.includes('<script type="module">') && !html.includes('src="/src/main.tsx"')) {
        await copyFile(source, output)
      }
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), preserveStandalonePage()],
})
