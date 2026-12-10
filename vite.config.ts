import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import seoPlugin from './scripts/seo-plugin.ts'
import liteDataPlugin from './scripts/lite-data-plugin.ts'
import brotliPlugin from './scripts/brotli-plugin.ts'

// Axihex is hosted at the root of https://axihex.com/
export default defineConfig({
  // seoPlugin: a page title, description and link preview for every page, plus the sitemap.
  // liteDataPlugin: the long texts (blog posts, project write-ups) left out of the code every page
  // loads first; only their own pages download them.
  // brotliPlugin: a ready-made, smaller brotli copy of each text file for the server to send.
  plugins: [liteDataPlugin(), react(), seoPlugin(), brotliPlugin()],
  base: '/',
})
