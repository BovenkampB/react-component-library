import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Standalone demo-app build for GitHub Pages.
// Does NOT use lib mode — produces a normal index.html app bundle.
export default defineConfig({
  plugins: [react()],
  base: '/react-component-library/',
})
