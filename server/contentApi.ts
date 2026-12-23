import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin } from 'vite';

/**
 * Speichert die Spielinhalte (Fragen, Rankings, …) und hochgeladene Bilder als Dateien im Ordner `data/`.
 * Läuft im Vite-Server (npm run dev / npm run preview), damit alles einen Neustart übersteht.
 *
 *   GET    /api/content        → data/content.json (204, wenn noch nichts gespeichert ist)
 *   PUT    /api/content        → data/content.json schreiben
 *   POST   /api/images         → Bild speichern, Antwort { url }
 *   GET    /api/images/<name>  → Bild ausliefern
 *   DELETE /api/images/<name>  → Bild löschen
 */

const DATA_DIR = path.resolve(process.cwd(), 'data');
const IMAGE_DIR = path.join(DATA_DIR, 'images');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

const MAX_CONTENT_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};
const TYPE_BY_EXT = Object.fromEntries(Object.entries(EXT_BY_TYPE).map(([type, ext]) => [ext, type]));
const IMAGE_NAME = /^[a-z0-9-]+\.(jpg|png|webp|gif|avif)$/;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) {
        reject(new HttpError(413, 'Datei zu groß'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** Erst in eine temporäre Datei schreiben, dann umbenennen – so ist content.json nie halb geschrieben. */
async function writeAtomic(file: string, data: Buffer | string) {
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, file);
}

function send(res: ServerResponse, status: number, body?: unknown) {
  res.statusCode = status;
  if (body === undefined) return res.end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');

  if (pathname === '/api/content') {
    if (req.method === 'GET') {
      try {
        const json = await fs.readFile(CONTENT_FILE, 'utf8');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        return res.end(json);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return send(res, 204);
        throw e;
      }
    }
    if (req.method === 'PUT') {
      const body = await readBody(req, MAX_CONTENT_BYTES);
      let parsed: unknown;
      try {
        parsed = JSON.parse(body.toString('utf8'));
      } catch {
        throw new HttpError(400, 'Kein gültiges JSON');
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, 'Inhalt muss ein Objekt sein');
      await fs.mkdir(DATA_DIR, { recursive: true });
      await writeAtomic(CONTENT_FILE, JSON.stringify(parsed, null, 2));
      return send(res, 200, { ok: true });
    }
    throw new HttpError(405, 'Methode nicht erlaubt');
  }

  if (pathname === '/api/images') {
    if (req.method !== 'POST') throw new HttpError(405, 'Methode nicht erlaubt');
    const type = (req.headers['content-type'] ?? '').split(';')[0].trim();
    const ext = EXT_BY_TYPE[type];
    if (!ext) throw new HttpError(415, 'Nur JPG, PNG, WebP, GIF oder AVIF');
    const body = await readBody(req, MAX_IMAGE_BYTES);
    if (body.length === 0) throw new HttpError(400, 'Leere Datei');
    const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    await fs.mkdir(IMAGE_DIR, { recursive: true });
    await writeAtomic(path.join(IMAGE_DIR, name), body);
    return send(res, 201, { url: `/api/images/${name}` });
  }

  const match = pathname.match(/^\/api\/images\/([^/]+)$/);
  if (match) {
    const name = match[1];
    if (!IMAGE_NAME.test(name)) throw new HttpError(400, 'Ungültiger Dateiname');
    const file = path.join(IMAGE_DIR, name);
    if (req.method === 'GET') {
      try {
        const data = await fs.readFile(file);
        res.setHeader('Content-Type', TYPE_BY_EXT[name.split('.').pop()!] ?? 'application/octet-stream');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return res.end(data);
      } catch {
        throw new HttpError(404, 'Bild nicht gefunden');
      }
    }
    if (req.method === 'DELETE') {
      await fs.rm(file, { force: true });
      return send(res, 200, { ok: true });
    }
    throw new HttpError(405, 'Methode nicht erlaubt');
  }

  throw new HttpError(404, 'Unbekannter Pfad');
}

export function contentApi(): Plugin {
  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url?.startsWith('/api/')) return next();
    handle(req, res).catch((e: unknown) => {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error('[content-api]', e);
      if (!res.headersSent) send(res, status, { error: e instanceof Error ? e.message : String(e) });
    });
  };
  return {
    name: 'content-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
