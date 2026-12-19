import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Production build is served by XAMPP at http://localhost/oathbox-app/
// ("npm run dev" still uses the normal root path).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/oathbox-app/' : '/',
  plugins: [react(), tailwindcss()],
}))
