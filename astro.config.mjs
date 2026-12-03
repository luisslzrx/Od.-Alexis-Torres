// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// Actualiza `site` (o define la variable de entorno SITE_URL) con el dominio final de producción
// registrado en Google Search Console antes de desplegar.
export default defineConfig({
  site: process.env.SITE_URL || 'https://odalexistorres.com',
  vite: {
    plugins: [tailwindcss()]
  }
});