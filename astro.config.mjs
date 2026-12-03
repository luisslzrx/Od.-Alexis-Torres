// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

// https://astro.build/config
// En Vercel toma automáticamente el dominio de producción (incluido un dominio propio si luego conectas uno).
export default defineConfig({
  site: process.env.SITE_URL || vercelProductionUrl || 'https://odalexistorres.vercel.app',
  vite: {
    plugins: [tailwindcss()]
  }
});