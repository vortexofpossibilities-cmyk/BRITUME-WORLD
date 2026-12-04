import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project-site path for vortexofpossibilities-cmyk/BRITUME-WORLD
export default defineConfig({
  base: '/BRITUME-WORLD/',
  plugins: [react()],
});
