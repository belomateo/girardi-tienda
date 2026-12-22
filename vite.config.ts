import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dos páginas: la tienda (index.html) y el panel de ventas (admin.html).
export default defineConfig({
  base: './', // rutas relativas: anda en GitHub Pages (/girardi-tienda/) y en un dominio propio
  plugins: [react()],
  build: { rollupOptions: { input: { tienda: 'index.html', panel: 'admin.html' } } },
});
