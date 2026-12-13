import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { createOnlineMelaRouter } from './server/onlineMelaRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

interface SupportChatRequestBody {
  messages?: unknown;
  siteContext?: {
    facebookHandle?: unknown;
    officialShortUrl?: unknown;
    contactWhatsApp?: unknown;
    contactPhone?: unknown;
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const rawKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (!rawKey || rawKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: rawKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeChatTurns(raw: unknown): ChatTurnInput[] {
  if (!Array.isArray(raw)) return [];
  const parsed: ChatTurnInput[] = [];
  for (const item of raw.slice(-16)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as { role?: unknown; text?: unknown };
    const role = record.role === 'model' ? 'model' : record.role === 'user' ? 'user' : null;
    const text = typeof record.text === 'string' ? record.text.trim().slice(0, 1500) : '';
    if (!role || !text) continue;
    // Drop leading model turns so conversation always starts with a user turn
    if (parsed.length === 0 && role === 'model') continue;
    const prev = parsed[parsed.length - 1];
    if (prev && prev.role === role) {
      // Merge consecutive same-role turns (e.g. retries after a transient error)
      prev.text = `${prev.text}\n\n${text}`.slice(0, 3000);
    } else {
      parsed.push({ role, text });
    }
  }
  while (parsed.length > 0 && parsed[parsed.length - 1].role !== 'user') {
    parsed.pop();
  }
  return parsed;
}

function clampText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const message = error instanceof Error ? error.message : String(error || 'AI service error');
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Gemini API key could not be verified. Check Settings > Secrets, or leave a message in the Support Inbox tab.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      message:
        'AI support is experiencing high traffic right now. Please use the Support Inbox tab to reach Blame Riad directly.',
    };
  }
  return {
    status: 500,
    message:
      'Unable to reach AI Support at the moment. Please use the Support Inbox tab so your message goes straight to the Admin Panel.',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '512kb' }));
  app.get('/api', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'blameriad-api' });
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, status: 'healthy' });
  });

  app.get('/api/download-php', (_req: Request, res: Response) => {
    const phpPath = path.resolve(__dirname, 'exports', 'blameriad-website.php');
    res.setHeader('Content-Type', 'application/x-httpd-php; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="blameriad-website.php"');
    res.sendFile(phpPath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: 'PHP export file not found.' });
      }
    });
  });

  app.use('/api/onlinemela', createOnlineMelaRouter());

  app.get('/api/support-chat', (_req: Request, res: Response) => {
    res.json({ ok: true, endpoint: '/api/support-chat', method: 'POST' });
  });

  app.post('/api/support-chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as SupportChatRequestBody;
    const turns = sanitizeChatTurns(body.messages);

    if (turns.length === 0 || turns[turns.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please provide a support question.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Live AI chat requires a GEMINI_API_KEY in Settings > Secrets. You can switch to the Support Inbox tab right here to message the Admin Panel directly.',
      });
      return;
    }

    const fbHandle = clampText(body.siteContext?.facebookHandle, '@blameriad', 64);
    const shortUrl = clampText(
      body.siteContext?.officialShortUrl,
      'https://is.gd/blameriad',
      200
    );
    const whatsapp = clampText(body.siteContext?.contactWhatsApp, '01336556060', 40);
    const phone = clampText(body.siteContext?.contactPhone, '01816232419', 40);

    const systemInstruction = [
      'You are the 24/7 AI Customer Support Assistant for Blame Riad — a Bangladeshi Digital Creator & Vlogger based in Dhaka, Bangladesh.',
      `Official Details: Facebook & YouTube Handle: ${fbHandle}, Official Short Link: ${shortUrl}, Booking WhatsApp: ${whatsapp}, Direct Voice Phone: ${phone}, Email: tourblame@gmail.com.`,
      'Content Focus: Daily Bengali lifestyle vlogs, motorcycle rides, mobile gaming (Free Fire custom rooms & livestreams), and authentic brand promotional ads.',
      'Promotional Ad Packages & Budget Tiers:',
      '- Dedicated Facebook Promotional Reel (BDT 2,000 - 15,000 depending on scope; 3-5 day turnaround).',
      '- Cross-Platform Facebook & YouTube Integration (BDT 15,000 - 35,000; 5-7 day turnaround, includes optional 30-day Meta ads whitelisting).',
      '- Monthly Brand Retainer / Dhaka Store & Showroom Event Launch (BDT 35,000+; on-site Dhaka shoots).',
      '- Payments accepted via Bangladeshi bank transfer, bKash, or Nagad.',
      'Future Own Outlet Expansion Plan: Pabna Sadar, Uttara, Banani, and Mirpur (Dhaka).',
      'Rules:',
      '1. Reply concisely (2-4 sentences max), warmly, and accurately in the same language as the visitor (English, Bengali, or Banglish).',
      '2. Never invent analytics numbers beyond the creator profile, and never share private/admin credentials.',
      '3. When a visitor wants custom campaign pricing, direct human follow-up, or to leave a message for Blame Riad, tell them they can click "Send to Support Inbox" or switch to the "Support Inbox" tab in this widget so their message goes straight to the Admin Panel.',
    ].join('\n');

    const wantsStream =
      typeof req.headers.accept === 'string' &&
      req.headers.accept.includes('text/event-stream');

    const contents = turns.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();
      res.write(': connected\n\n');

      let closed = false;
      res.on('close', () => {
        if (!res.writableEnded) {
          closed = true;
        }
      });

      const runStreamAttempt = async () => {
        const stream = await ai.models.generateContentStream({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        let fullReply = '';
        for await (const chunk of stream) {
          if (closed) break;
          const delta = chunk.text ?? '';
          if (delta) {
            fullReply += delta;
            res.write(`data: ${JSON.stringify({ delta })}\n\n`);
          }
        }
        return fullReply;
      };

      try {
        let fullReply = '';
        try {
          fullReply = await runStreamAttempt();
        } catch (firstErr) {
          const mappedFirst = mapGeminiError(firstErr);
          if (mappedFirst.status === 403 || mappedFirst.status === 429 || closed) {
            throw firstErr;
          }
          await new Promise((r) => setTimeout(r, 400));
          if (!closed) {
            fullReply = await runStreamAttempt();
          }
        }

        if (!closed) {
          if (!fullReply.trim()) {
            res.write(
              `data: ${JSON.stringify({
                error:
                  'No response generated right now. Please try again or use the Support Inbox tab.',
              })}\n\n`
            );
          } else {
            res.write(`data: ${JSON.stringify({ done: true, reply: fullReply.trim() })}\n\n`);
          }
          res.end();
        }
      } catch (error) {
        const mapped = mapGeminiError(error);
        console.error('Gemini support chat stream error:', error);
        if (!closed) {
          res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
          res.end();
        }
      }
      return;
    }

    const runJsonAttempt = () =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

    try {
      let response;
      try {
        response = await runJsonAttempt();
      } catch (firstErr) {
        const mappedFirst = mapGeminiError(firstErr);
        if (mappedFirst.status === 403 || mappedFirst.status === 429) {
          throw firstErr;
        }
        await new Promise((r) => setTimeout(r, 400));
        response = await runJsonAttempt();
      }

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'No response generated right now. Please try again or use the Support Inbox tab.',
        });
        return;
      }

      res.json({ reply });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error('Gemini support chat error:', error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Never fall through to SPA HTML for /api/* routes or body-parser errors
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    });
  });

  app.use(
    (
      err: unknown,
      req: Request,
      res: Response,
      next: (err?: unknown) => void
    ) => {
      if (req.path.startsWith('/api')) {
        const message = err instanceof Error ? err.message : 'Server error processing API request.';
        res.status(400).json({ error: message });
        return;
      }
      next(err);
    }
  );

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
