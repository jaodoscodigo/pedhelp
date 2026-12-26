import express from 'express';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INDEX_FILE = path.join(__dirname, 'index.html');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Lido e comprimido uma única vez, na inicialização.
const html = readFileSync(INDEX_FILE);
const htmlGzip = gzipSync(html, { level: 9 });

// Arquivos do PWA (antes da rota que devolve o index.html).
for (const file of ['sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']) {
  app.get(`/${file}`, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.resolve(path.dirname(INDEX_FILE), file), (err) => {
      if (err && !res.headersSent) {
        res.status(err.statusCode || 404).send('Arquivo não encontrado.');
      }
    });
  });
}

app.use((req, res) => {
  res.type('html');
  res.setHeader('Cache-Control', 'no-cache');
  res.vary('Accept-Encoding');
  if (req.acceptsEncodings('gzip')) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.send(htmlGzip);
  }
  res.send(html);
});

app.listen(PORT, HOST, () => {
  console.log(`Helped static server listening at http://${HOST}:${PORT}`);
});
