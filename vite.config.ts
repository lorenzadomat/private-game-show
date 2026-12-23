import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { contentApi } from './server/contentApi';

export default defineConfig({
  base: './',
  plugins: [react(), contentApi()],
  // Feste Ports: Der Spielstand liegt im Browser pro Adresse – bei wechselndem Port wäre er „weg“.
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
