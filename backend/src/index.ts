import express from 'express';
import { createServer } from 'http';
import { initSocket } from './socket';

const app = express();
const httpServer = createServer(app);

initSocket(httpServer);

app.use(express.static('public'));

app.get('/api/status', (_req, res) => {
  res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
