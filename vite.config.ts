import { BRAND } from './server/brand.ts'
import { adminApiPlugin } from './server/adminApiPlugin.ts'
import { engineChatPlugin } from './server/engineChat.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    tailwindcss(),
    engineChatPlugin(),
    adminApiPlugin(),
    {
      name: 'brand-html',
      transformIndexHtml(html) {
        return html.replaceAll('Baazex Academy', BRAND.name)
      },
    },
    {
      // Vercel serves 404.html with a real 404 status for any address vercel.json does not list.
      name: 'not-found-page',
      apply: 'build',
      closeBundle() {
        copyFileSync(path.resolve(root, 'dist/index.html'), path.resolve(root, 'dist/404.html'))
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
      'tesseract.js/src/worker/node/index.js': path.resolve(root, 'node_modules/tesseract.js/src/worker/browser/index.js'),
    },
  },
})
