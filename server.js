import express from 'express';
import path from 'node:path';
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

app.use((_req, res) => {
  res.sendFile(INDEX_FILE, (err) => {
    if (err && !res.headersSent) {
      res.status(500).send('Erro ao carregar a aplicação.');
    }
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Helped static server listening at http://${HOST}:${PORT}`);
});
