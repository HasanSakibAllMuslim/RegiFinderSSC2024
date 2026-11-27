import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type Request, type Response} from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BOARD_ORIGIN = 'https://www.mymensingheducationboard.gov.bd';
const BOARD_BASE_PATH = '/resultmbs24/';
const BOARD_RESULT_URL = `${BOARD_ORIGIN}${BOARD_BASE_PATH}result.php`;
// In-memory cookie store for the board origin so challenge verification persists across requests
const cookieJar = new Map<string, string>();

function storeCookies(headers: Headers): void {
  const getSetCookie = (headers as Headers & {getSetCookie?: () => string[]}).getSetCookie;
  const rawCookies = typeof getSetCookie === 'function' ? getSetCookie.call(headers) : [];
  const fallback = headers.get('set-cookie');
  const list = rawCookies.length > 0 ? rawCookies : fallback ? [fallback] : [];

  for (const line of list) {
    const firstPart = line.split(';')[0]?.trim();
    if (!firstPart) continue;
    const eqIndex = firstPart.indexOf('=');
    if (eqIndex <= 0) continue;
    const name = firstPart.slice(0, eqIndex).trim();
    const value = firstPart.slice(eqIndex + 1).trim();
    if (name) cookieJar.set(name, value);
  }
}

function cookieHeader(): string {
  return Array.from(cookieJar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function parseChallenge(html: string): {seed: string | number; salt: string; token: string} | null {
  const match = html.match(/var\s+challenge\s*=\s*(\{[\s\S]*?\});/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]) as {seed?: string | number; salt?: string; token?: string};
    if (parsed.seed !== undefined && typeof parsed.salt === 'string' && typeof parsed.token === 'string') {
      return {seed: parsed.seed, salt: parsed.salt, token: parsed.token};
    }
  } catch {
    return null;
  }
  return null;
}

async function solveBoardChallenge(challengeHtml: string, userAgent: string): Promise<boolean> {
  const challenge = parseChallenge(challengeHtml);
  if (!challenge) return false;

  const proofInput = `browser-proof:${challenge.seed}:${challenge.salt}`;
  const hashHex = crypto.createHash('sha256').update(proofInput).digest('hex');

  const verifyRes = await fetch(`${BOARD_ORIGIN}/_challenge-verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': userAgent,
      ...(cookieHeader() ? {Cookie: cookieHeader()} : {}),
    },
    body: JSON.stringify({
      token: challenge.token,
      answer: `hash:${hashHex}`,
    }),
    signal: AbortSignal.timeout(15000),
  });

  storeCookies(verifyRes.headers);
  if (!verifyRes.ok) return false;
  const payload = (await verifyRes.json().catch(() => null)) as {ok?: boolean} | null;
  return Boolean(payload?.ok);
}

function extractSummary(html: string): {
  isNotFound: boolean;
  studentName?: string;
  gpa?: string;
  resultStatus?: string;
  institute?: string;
  regno?: string;
} {
  const normalized = html.replace(/\s+/g, ' ').trim();
  const isNotFound =
    /not valid roll/i.test(normalized) ||
    /no result/i.test(normalized) ||
    /not found/i.test(normalized) ||
    !/<table/i.test(html);

  const readField = (labelPattern: RegExp): string | undefined => {
    const rowMatches = html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);
    for (const row of rowMatches) {
      const cells = Array.from(row[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)).map((c) =>
        c[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim(),
      );
      for (let i = 0; i < cells.length - 1; i++) {
        if (labelPattern.test(cells[i]) && cells[i + 1]) {
          return cells[i + 1];
        }
      }
    }
    return undefined;
  };

  return {
    isNotFound,
    studentName: readField(/^(student'?s?\s*name|name)$/i),
    gpa: readField(/^gpa$/i),
    resultStatus: readField(/^result$/i),
    institute: readField(/^(institute|college|school)$/i),
    regno: readField(/^(registration\s*(no|number)?|reg\.?\s*no\.?)$/i),
  };
}

async function queryBoardResult(roll: string, regno: string, attempt = 0): Promise<{status: number; html: string}> {
  const userAgent =
    'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

  const body = new URLSearchParams({roll, regno}).toString();
  const response = await fetch(BOARD_RESULT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': userAgent,
      Origin: BOARD_ORIGIN,
      Referer: `${BOARD_ORIGIN}${BOARD_BASE_PATH}`,
      ...(cookieHeader() ? {Cookie: cookieHeader()} : {}),
    },
    body,
    redirect: 'manual',
    signal: AbortSignal.timeout(25000),
  });

  storeCookies(response.headers);

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    if (location && location.includes('_challenge-engine') && attempt < 2) {
      const challengeUrl = location.startsWith('http') ? location : `${BOARD_ORIGIN}${location}`;
      const challengeRes = await fetch(challengeUrl, {
        headers: {
          'User-Agent': userAgent,
          ...(cookieHeader() ? {Cookie: cookieHeader()} : {}),
        },
        signal: AbortSignal.timeout(15000),
      });
      storeCookies(challengeRes.headers);
      const challengeHtml = await challengeRes.text();
      const solved = await solveBoardChallenge(challengeHtml, userAgent);
      if (solved) {
        return queryBoardResult(roll, regno, attempt + 1);
      }
    }
  }

  const html = await response.text();
  if (html.includes('/_challenge-verify') && html.includes('var challenge =') && attempt < 2) {
    const solved = await solveBoardChallenge(html, userAgent);
    if (solved) {
      return queryBoardResult(roll, regno, attempt + 1);
    }
  }

  return {status: response.status, html};
}

async function createServer(): Promise<void> {
  const app = express();
  app.use(express.json({limit: '16kb'}));

  // Allow Capacitor / Android WebView origins to talk to a hosted backend cleanly
  app.use('/api', (req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    if (
      origin &&
      (origin.startsWith('capacitor://') ||
        origin.startsWith('http://localhost') ||
        origin.startsWith('https://localhost'))
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const probe = await fetch(`${BOARD_ORIGIN}${BOARD_BASE_PATH}`, {
        method: 'HEAD',
        signal: AbortSignal.timeout(8000),
      });
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: probe.ok || probe.status === 405,
        boardReachable: probe.status >= 200 && probe.status < 500,
        status: probe.status,
      });
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        boardReachable: false,
        status: 0,
      });
    }
  });

  // Bulk registration discovery is intentionally unavailable on the public deployment.
  app.get('/api/recovery/status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({enabled: false});
  });
  app.post('/api/recovery/config', (_req: Request, res: Response) => {
    res.status(410).json({success: false, message: 'Bulk registration recovery is disabled.'});
  });
  app.post('/api/recovery/find', (_req: Request, res: Response) => {
    res.status(410).json({success: false, message: 'Bulk registration recovery is disabled.'});
  });

  app.post('/api/result', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');

    const roll = typeof req.body?.roll === 'string' ? req.body.roll.trim() : '';
    const regno = typeof req.body?.regno === 'string' ? req.body.regno.trim() : '';

    if (!/^\d{6}$/.test(roll) || (regno !== '' && !/^\d{10}$/.test(regno))) {
      res.status(422).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Roll must be 6 digits. Registration number is optional, or 10 digits for marks.',
      });
      return;
    }

    try {
      const {status, html} = await queryBoardResult(roll, regno);

      if (status < 200 || status >= 300) {
        res.status(502).json({
          success: false,
          code: 'BOARD_HTTP_ERROR',
          message: `The education board server returned HTTP ${status}. Please try again shortly.`,
        });
        return;
      }

      const trimmed = html.trim();
      if (!trimmed) {
        res.status(404).json({
          success: false,
          code: 'EMPTY_RESPONSE',
          message: 'No result data was returned for those numbers.',
        });
        return;
      }

      if (trimmed.includes('/_challenge-verify') && trimmed.includes('var challenge =')) {
        res.status(503).json({
          success: false,
          code: 'CHALLENGE_REQUIRED',
          message: 'The board portal requested additional browser verification. Please retry in a moment.',
        });
        return;
      }

      const summary = extractSummary(trimmed);
      res.json({
        success: true,
        html: trimmed,
        ...summary,
      });
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'TimeoutError';
      res.status(isTimeout ? 504 : 502).json({
        success: false,
        code: isTimeout ? 'BOARD_TIMEOUT' : 'BOARD_UNREACHABLE',
        message: isTimeout
          ? 'The education board server timed out. Please try again.'
          : 'Could not connect to the education board server. Check network access and retry.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ResultFinder server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
