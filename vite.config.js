import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vercel from './vercel.json'
const headers = Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key, value]))
export default defineConfig({
  preview: { headers },
  plugins: [react()],
  esbuild: { pure: ['console.log', 'console.debug'] },
  build: { sourcemap: false, chunkSizeWarningLimit: 620 },
})
