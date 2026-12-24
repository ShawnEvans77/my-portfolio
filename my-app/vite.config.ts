import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Small font files would be copied into the stylesheet, where every visitor downloads them. The page needs none of them.
  build: { assetsInlineLimit: file => (file.endsWith('.woff2') ? false : undefined) },
})
