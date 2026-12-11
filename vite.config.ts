import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH fija la ruta base del despliegue (GitHub Pages: /ProyectoIA/).
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
})
