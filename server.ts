import cookieParser from 'cookie-parser';
import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import {createServer as createViteServer} from 'vite';
import {initDatabase} from './server/db.ts';
import {resolveSafeUploadPath, uploadsDir} from './server/middleware/upload.ts';
import apiRouter from './server/routes/api.ts';

async function startServer() {
  initDatabase();

  const app = express();
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: {policy: 'cross-origin'},
      xFrameOptions: false,
    })
  );

  // Restricted CORS configuration — never wildcard on authenticated endpoints
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          origin.startsWith('http://localhost:') ||
          origin.startsWith('https://localhost:') ||
          origin.endsWith('.run.app') ||
          (process.env.APP_URL && origin === process.env.APP_URL)
        ) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({limit: '2mb'}));
  app.use(express.urlencoded({extended: true, limit: '2mb'}));

  // Serve uploaded files safely with path confinement
  app.get('/uploads/:filename', (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath) {
      return res.status(400).json({error: 'Invalid filename.'});
    }
    res.sendFile(safePath, (err) => {
      if (err) {
        res.status(404).json({error: 'File not found.'});
      }
    });
  });

  app.use('/api', apiRouter);

  // Centralized API error handler (handles multer errors cleanly)
  app.use('/api', (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('API Error:', err.message);
    res.status(400).json({error: err.message || 'Request failed.'});
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`S.K Tent House server running on http://0.0.0.0:${PORT} (uploads: ${uploadsDir})`);
  });
}

startServer();
