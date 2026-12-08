import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages servește aplicația de la /<nume-repo>/, local de la /.
// BASE_PATH e setat automat în workflow-ul de GitHub Actions.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
  server: { port: 5178 },
});
