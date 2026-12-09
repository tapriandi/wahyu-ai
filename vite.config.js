import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import gemini from './api/gemini.js';

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'GEMINI_'));
  return {
    plugins: [react(), tailwindcss(), {
      name: 'local-gemini-api',
      configureServer(server) {
        server.middlewares.use('/api/gemini', async (req, res) => {
          // ponytail: satu endpoint lokal; gunakan Vercel Functions saat deploy.
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (body) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(body));
          };
          await gemini(req, res);
        });
      }
    }],
  };
});
