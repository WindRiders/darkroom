import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署：如果仓库名是 darkroom，则 base 为 '/darkroom/'
  // 如果是 username.github.io 用户页，则为 '/'
  base: process.env.GH_PAGES_BASE || '/darkroom/',
  build: {
    // 生成 404.html 作为 SPA 回退
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
})