/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import { build, defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function previewScript(): Plugin {
  const entry = fileURLToPath(new URL('./src/components/previewFrame.tsx', import.meta.url))
  const moduleId = '\0virtual:preview-script'

  return {
    name: 'preview-script',
    resolveId(id) {
      if (id === 'virtual:preview-script') return moduleId
    },
    async load(id) {
      if (id !== moduleId) return
      this.addWatchFile(entry)

      // The opaque iframe runs a self-contained script without importing from the app origin.
      const result = await build({
        configFile: false,
        publicDir: false,
        define: { 'process.env.NODE_ENV': JSON.stringify('production') },
        oxc: { jsx: { development: false } },
        build: {
          write: false,
          lib: { entry, name: 'PreviewFrame', formats: ['iife'] },
        },
      })
      const bundle = Array.isArray(result) ? result[0] : result
      if (!('output' in bundle)) throw new Error('Expected a preview script bundle')
      const script = bundle.output.find((item) => item.type === 'chunk' && item.isEntry)
      if (script?.type !== 'chunk') throw new Error('Preview script bundle is missing its entry')
      return `export default ${JSON.stringify(script.code)}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), previewScript()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
  },
})
