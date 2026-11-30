import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-server',
    configureServer(server) {
      // Load .env into process.env if available
      try {
        const envPath = path.resolve(__dirname, '.env');
        if (fs.existsSync(envPath)) {
          const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#')) {
              const eqIdx = trimmed.indexOf('=');
              if (eqIdx > 0) {
                const key = trimmed.substring(0, eqIdx).trim();
                const val = trimmed.substring(eqIdx + 1).trim();
                if (!process.env[key]) {
                  process.env[key] = val;
                }
              }
            }
          }
        }
      } catch (e) {
        console.warn('Could not read .env for dev server:', e);
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        const url = new URL(req.url, 'http://localhost:5173');
        const pathname = url.pathname;

        let body: any = {};
        if (req.method === 'POST' || req.method === 'PUT') {
          const buffers: Buffer[] = [];
          for await (const chunk of req) {
            buffers.push(chunk);
          }
          const raw = Buffer.concat(buffers).toString('utf-8');
          try {
            body = raw ? JSON.parse(raw) : {};
          } catch {
            body = {};
          }
        }

        (res as any).status = function (code: number) {
          res.statusCode = code;
          return res;
        };
        (res as any).json = function (data: any) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return res;
        };
        (req as any).body = body;
        (req as any).query = Object.fromEntries(url.searchParams.entries());

        try {
          if (pathname === '/api/auth/login') {
            const mod = await import('./api/auth/login');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/auth/verify') {
            const mod = await import('./api/auth/verify');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/news/sources') {
            const mod = await import('./api/news/sources');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/news/publish') {
            const mod = await import('./api/news/publish');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/chat/public') {
            const mod = await import('./api/chat/public');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/chat/admin') {
            const mod = await import('./api/chat/admin');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/news/scan') {
            const mod = await import('./api/news/scan');
            return mod.default(req as any, res as any);
          }
          if (pathname === '/api/news/cron') {
            const mod = await import('./api/news/cron');
            return mod.default(req as any, res as any);
          }
          next();
        } catch (err: any) {
          console.error('Local API route error:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || 'API Route Execution Error' }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
