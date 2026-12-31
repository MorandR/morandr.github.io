import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base './' lets the built site run from any folder (GitHub Pages, Netlify, a subfolder...)
export default defineConfig(({ mode }) => ({
  base: './',
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
}))
