import http from 'node:http';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, createReadStream } from 'node:fs';
import { WebSocketServer, type RawData } from 'ws';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const distDir = join(rootDir, 'dist');
const port = Number(process.env.VNC_HUB_SERVER_PORT ?? process.env.PORT ?? 8787);
const allowedHosts = (process.env.VNC_HUB_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

function isHostAllowed(host: string): boolean {
  if (allowedHosts.length === 0) return true;
  return allowedHosts.includes(host);
}

function contentType(pathname: string): string {
  if (pathname.endsWith('.html')) return 'text/html; charset=utf-8';
  if (pathname.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (pathname.endsWith('.css')) return 'text/css; charset=utf-8';
  if (pathname.endsWith('.svg')) return 'image/svg+xml';
  if (pathname.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

  if (requestUrl.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (!existsSync(distDir)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('dist/ not found. Run npm run build first, or use npm run dev for Vite.');
    return;
  }

  const safePath = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const filePath = join(distDir, safePath.replace(/^\/+/, ''));
  const fallbackPath = join(distDir, 'index.html');
  const finalPath = existsSync(filePath) ? filePath : fallbackPath;

  res.writeHead(200, { 'Content-Type': contentType(finalPath) });
  createReadStream(finalPath).pipe(res);
});

function rawDataToBuffer(data: RawData): Buffer {
  if (Buffer.isBuffer(data)) return data;
  if (Array.isArray(data)) return Buffer.concat(data);
  return Buffer.from(data);
}

const wss = new WebSocketServer({ server, path: '/api/vnc-proxy' });

wss.on('connection', (ws, req) => {
  const requestUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  const host = requestUrl.searchParams.get('host')?.trim() ?? '';
  const portText = requestUrl.searchParams.get('port')?.trim() ?? '';
  const targetPort = Number(portText);

  if (!host || !Number.isInteger(targetPort) || targetPort < 1 || targetPort > 65535) {
    ws.close(1008, 'Invalid VNC host or port');
    return;
  }

  if (!isHostAllowed(host)) {
    ws.close(1008, 'VNC host is not allowed by server policy');
    return;
  }

  const socket = net.createConnection({ host, port: targetPort });
  let tcpReady = false;
  const pending: RawData[] = [];

  socket.on('connect', () => {
    tcpReady = true;
    for (const chunk of pending.splice(0)) {
      socket.write(rawDataToBuffer(chunk));
    }
  });

  socket.on('data', (chunk) => {
    if (ws.readyState === ws.OPEN) ws.send(chunk);
  });

  socket.on('error', (error) => {
    console.error(`[vnc-proxy] ${host}:${targetPort} error:`, error.message);
    if (ws.readyState === ws.OPEN) ws.close(1011, error.message.slice(0, 120));
  });

  socket.on('close', () => {
    if (ws.readyState === ws.OPEN) ws.close(1000, 'VNC socket closed');
  });

  ws.on('message', (data) => {
    if (tcpReady) {
      socket.write(rawDataToBuffer(data));
    } else {
      pending.push(data);
    }
  });

  ws.on('close', () => socket.destroy());
  ws.on('error', () => socket.destroy());
});

server.listen(port, () => {
  console.log(`[vnc-hub] server listening on http://0.0.0.0:${port}`);
  console.log('[vnc-hub] websocket proxy path: /api/vnc-proxy?host=<host>&port=<port>');
  if (allowedHosts.length > 0) {
    console.log(`[vnc-hub] allowed VNC hosts: ${allowedHosts.join(', ')}`);
  } else {
    console.warn('[vnc-hub] VNC_HUB_ALLOWED_HOSTS is empty; proxy allows any host reachable by this server.');
  }
});
