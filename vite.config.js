import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // relative, so the site works whatever the repository (and so its GitHub Pages address) is called
});
