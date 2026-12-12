import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KNOWLEDGE_FILE = path.resolve(__dirname, 'knowledge.json');

export interface PublicRecord {
  id: string;
  category: string;
  title: string;
  date?: string;
  summary: string;
  details?: string[];
  source_name?: string;
  source_url?: string;
  source_type?: string;
  verification?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  source_ids?: string[];
}

export interface KnowledgeBase {
  project?: {
    name?: string;
    location?: string;
    purpose?: string;
  };
  person?: {
    display_name?: string;
    name_used_in_public_sources?: string;
    identity_note?: string;
    publicly_documented_role?: {
      title?: string;
      start_date?: string;
      end_date?: string | null;
      status_note?: string;
    };
    biography?: string | null;
    date_of_birth?: string | null;
    place_of_birth?: string | null;
    education?: string[];
    military_or_professional_career?: string[];
    family_information?: string[];
    achievements?: string[];
    contact_details?: Array<{
      label?: string;
      value?: string;
      type?: string;
    }>;
  };
  public_records?: PublicRecord[];
  activities?: Array<Record<string, unknown>>;
  programmes?: Array<Record<string, unknown>>;
  announcements?: Array<Record<string, unknown>>;
  frequently_asked_questions?: FaqItem[];
  identity_and_accuracy_notes?: string[];
  assistant_instructions?: Record<string, unknown>;
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

async function loadKnowledgeBase(): Promise<KnowledgeBase> {
  try {
    const raw = await fs.readFile(KNOWLEDGE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as KnowledgeBase;
    if (!parsed || typeof parsed !== 'object') {
      return {};
    }
    return parsed;
  } catch (err) {
    console.error('[knowledge] Unable to read knowledge.json:', (err as Error).message);
    return {};
  }
}

function normalizeQueryText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\bauwal\b/g, 'awwal')
    .replace(/\bawal\b/g, 'awwal')
    .replace(/\bkyaftin\b/g, 'captain')
    .replace(/\bwanene\b/g, 'who')
    .replace(/\bshugaban\b/g, 'shugaba');
}

function tokenizeQuery(text: string): string[] {
  const normalized = normalizeQueryText(text);
  const tokens = normalized
    .split(/[^a-z0-9'\u00C0-\u024F]+/)
    .filter((t) => t.length >= 2);
  return Array.from(new Set(tokens));
}

function retrieveRelevantContext(
  kb: KnowledgeBase,
  query: string,
  history: ChatTurn[]
): {
  matchedRecords: PublicRecord[];
  matchedFaqs: FaqItem[];
  matchedSections: string[];
} {
  const combinedInput = [query, ...history.slice(-4).map((h) => h.text)].join(' ');
  const tokens = tokenizeQuery(combinedInput);

  const publicRecords = Array.isArray(kb.public_records) ? kb.public_records : [];
  const faqs = Array.isArray(kb.frequently_asked_questions)
    ? kb.frequently_asked_questions
    : [];

  const isPersonOrRoleQuery = tokens.some((t) =>
    [
      'who',
      'awwal',
      'musa',
      'shugaba',
      'captain',
      'kaduna',
      'commissioner',
      'portfolio',
      'position',
      'role',
      'office',
      'held',
      'hold',
      'sworn',
      'nominated',
      'appointment',
      'biography',
      'background',
      'about',
      'tarihi',
      'mukami',
      'kwamishina',
    ].includes(t)
  );

  const scoredRecords = publicRecords.map((rec) => {
    const haystack = normalizeQueryText(
      [
        rec.id,
        rec.category,
        rec.title,
        rec.date ?? '',
        rec.summary,
        ...(rec.details ?? []),
        rec.source_name ?? '',
        rec.source_type ?? '',
        rec.verification ?? '',
      ].join(' ')
    );

    let score = isPersonOrRoleQuery ? 5 : 1;
    for (const token of tokens) {
      if (normalizeQueryText(rec.title).includes(token)) score += 4;
      if (haystack.includes(token)) score += 2;
    }
    if (rec.id === 'record-001' && isPersonOrRoleQuery) {
      score += 4;
    }
    return { rec, score };
  });

  scoredRecords.sort((a, b) => b.score - a.score);
  const matchedRecords = scoredRecords.map((s) => s.rec);

  const scoredFaqs = faqs.map((faq) => {
    const haystack = normalizeQueryText(`${faq.question} ${faq.answer}`);
    let score = isPersonOrRoleQuery ? 3 : 0;
    for (const token of tokens) {
      if (haystack.includes(token)) score += 2;
    }
    return { faq, score };
  });
  scoredFaqs.sort((a, b) => b.score - a.score);
  const matchedFaqs = scoredFaqs.filter((s) => s.score > 0).map((s) => s.faq);

  const matchedSections: string[] = ['person', 'public_records'];
  if (matchedFaqs.length > 0) matchedSections.push('frequently_asked_questions');
  if (Array.isArray(kb.activities) && kb.activities.length > 0) matchedSections.push('activities');
  if (Array.isArray(kb.programmes) && kb.programmes.length > 0) matchedSections.push('programmes');
  if (Array.isArray(kb.announcements) && kb.announcements.length > 0) {
    matchedSections.push('announcements');
  }

  return {
    matchedRecords,
    matchedFaqs,
    matchedSections,
  };
}

function buildSystemInstruction(
  kb: KnowledgeBase,
  retrieval: {
    matchedRecords: PublicRecord[];
    matchedFaqs: FaqItem[];
    matchedSections: string[];
  },
  preferredLanguage?: 'en' | 'ha'
): string {
  const languageDirective =
    preferredLanguage === 'ha'
      ? 'The visitor selected Hausa. Respond naturally in Hausa unless they clearly switch to English.'
      : preferredLanguage === 'en'
        ? 'Respond naturally in English or Hausa depending on the language used by the visitor.'
        : 'Answer naturally in English or Hausa, depending on the language used by the visitor.';

  const structuredKnowledgePayload = {
    project: kb.project ?? null,
    person: kb.person ?? null,
    prioritized_public_records: retrieval.matchedRecords,
    frequently_asked_questions:
      retrieval.matchedFaqs.length > 0
        ? retrieval.matchedFaqs
        : (kb.frequently_asked_questions ?? []),
    activities: kb.activities ?? [],
    programmes: kb.programmes ?? [],
    announcements: kb.announcements ?? [],
    identity_and_accuracy_notes: kb.identity_and_accuracy_notes ?? [],
    assistant_instructions: kb.assistant_instructions ?? null,
  };

  return `You are an information assistant for Captain Awwal Musa Shugaba.

RESPONSE STYLE & BEHAVIOUR RULES:
1. Answer Directly First: Start immediately with the actual answer to the user's question. NEVER begin with phrases such as "I am an AI information assistant for Captain Awwal Musa Shugaba." Do not waste the first sentence introducing yourself unless the user specifically asks who or what you are.
2. Natural, Conversational Language: Write like a knowledgeable human information assistant in clear, professional, conversational prose. Combine related verified facts smoothly into a coherent answer rather than listing raw records.
3. Meaningful Information from All Sections: Search and use all relevant facts across person, public_records, frequently_asked_questions, activities, programmes, and announcements. Never conclude that information is unavailable simply because person.biography is null.
4. Avoid Unnecessary Disclaimers: Do NOT repeatedly say that information is unavailable, and do NOT append a list of missing fields (education, military career, personal history, achievements) to general questions. Mention unavailable information only when the user specifically asks about that missing detail or when essential for accuracy (for example, noting when asked about his current role that the 27 July 2023 records confirm his swearing-in rather than his current status).
5. Natural Source Attribution: When helpful, weave the source and date naturally into your sentence (for example, "According to the Kaduna State Government record from 27 July 2023..."). Never invent sources or citations.
6. Follow-Up Context: Maintain conversation history naturally. If the user asks a follow-up like "What was his role?", understand they are asking about Captain Awwal Musa Shugaba and answer directly without repeating introductions.
7. Identity & Accuracy Boundaries:
   - Treat "Captain Awwal Musa Shugaba", "Captain Awwal Shugaba", and "Auwal Musa Shugaba" as referring to the same person. Mention naturally when helpful that cited public records use the spelling "Auwal Musa Shugaba".
   - The knowledge base establishes that Auwal Musa Shugaba was nominated by Governor Uba Sani (25 July 2023) and sworn in as Commissioner for Internal Security and Home Affairs, Kaduna State, on 27 July 2023.
   - Never confuse him with CP Usman Musa Shugaba, never claim Unguwar Mu'azu is a biographical fact about him, and never invent qualifications, military history, achievements, or current appointments.
8. Language: ${languageDirective} Maintain the exact same direct, natural style in both English and Hausa.
9. Follow-Up Suggestions: Suggest 2 to 3 concise, natural follow-up questions in the same language as your reply.

STYLE EXAMPLE (for "Who is Captain Awwal Shugaba?"):
"Captain Awwal Musa Shugaba is a Nigerian public figure who served as the Commissioner for Internal Security and Home Affairs in Kaduna State. He was sworn into office on 27 July 2023 during Governor Uba Sani's administration, as documented in the official Kaduna State Government record (where his name is spelled Auwal Musa Shugaba)."

COMPLETE KNOWLEDGE BASE (from knowledge.json):
${JSON.stringify(structuredKnowledgePayload, null, 2)}`;
}

async function askGemini(params: {
  message: string;
  history: ChatTurn[];
  preferredLanguage?: 'en' | 'ha';
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  const kb = await loadKnowledgeBase();
  const retrieval = retrieveRelevantContext(kb, params.message, params.history);

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const contents = [
    ...params.history.slice(-10).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text.trim().slice(0, 2000) }],
    })),
    {
      role: 'user' as const,
      parts: [{ text: params.message }],
    },
  ];

  let response;
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(kb, retrieval, params.preferredLanguage),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description:
                  'Direct, informative answer grounded strictly in knowledge.json, citing dates and sources where available, in English or Hausa.',
              },
              language: {
                type: Type.STRING,
                description: 'Language code of the reply: "en" or "ha".',
              },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 relevant follow-up questions in the same language.',
              },
            },
            required: ['answer', 'language', 'followUpQuestions'],
          },
        },
      });
      break;
    } catch (err) {
      lastError = err;
      const errStatus = (err as { status?: number })?.status;
      const errMsg = (err as Error)?.message ?? '';
      const isTransient =
        errStatus === 500 ||
        errStatus === 502 ||
        errStatus === 503 ||
        errStatus === 504 ||
        errMsg.includes('503') ||
        errMsg.includes('UNAVAILABLE');
      if (!isTransient || attempt === 2) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  if (!response) {
    throw lastError;
  }

  const rawText = (response.text ?? '').trim();
  let parsed: { answer?: string; language?: string; followUpQuestions?: string[] } = {};
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = {
      answer: rawText || 'I am unable to respond right now. Please try again.',
      language: params.preferredLanguage ?? 'en',
      followUpQuestions: [],
    };
  }

  const language: 'en' | 'ha' = parsed.language === 'ha' ? 'ha' : 'en';
  const reply =
    typeof parsed.answer === 'string' && parsed.answer.trim()
      ? parsed.answer.trim()
      : 'Verified information for that question is not currently available in knowledge.json.';

  const followUpQuestions = Array.isArray(parsed.followUpQuestions)
    ? parsed.followUpQuestions
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .slice(0, 3)
    : [];

  return {
    reply,
    language,
    followUpQuestions,
    sources: retrieval.matchedRecords.slice(0, 3).map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      source_name: r.source_name,
      date: r.date,
    })),
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Prevent direct HTTP access to knowledge.json or server source
  app.use(['/knowledge.json', '/server.ts'], (_req, res) => {
    res.status(403).json({ error: 'Direct access to internal files is forbidden.' });
  });

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many chat requests. Please wait a moment and try again.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/api/knowledge', async (_req, res) => {
    try {
      const kb = await loadKnowledgeBase();
      res.status(200).json({
        project: kb.project ?? null,
        person: kb.person ?? null,
        public_records: Array.isArray(kb.public_records) ? kb.public_records : [],
        activities: Array.isArray(kb.activities) ? kb.activities : [],
        programmes: Array.isArray(kb.programmes) ? kb.programmes : [],
        announcements: Array.isArray(kb.announcements) ? kb.announcements : [],
        frequently_asked_questions: Array.isArray(kb.frequently_asked_questions)
          ? kb.frequently_asked_questions
          : [],
        identity_and_accuracy_notes: Array.isArray(kb.identity_and_accuracy_notes)
          ? kb.identity_and_accuracy_notes
          : [],
      });
    } catch (err) {
      console.error('[api/knowledge]', (err as Error).message);
      res.status(500).json({ error: 'Unable to load knowledge records.' });
    }
  });

  app.post('/api/chat', chatLimiter, async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        message?: unknown;
        history?: unknown;
        preferredLanguage?: unknown;
      };

      if (typeof body.message !== 'string' || !body.message.trim()) {
        res.status(400).json({ error: 'Please provide a valid question or message.' });
        return;
      }

      const message = body.message.trim().slice(0, 2000);
      const history: ChatTurn[] = Array.isArray(body.history)
        ? body.history.filter(
            (item): item is ChatTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'model') &&
              typeof (item as ChatTurn).text === 'string' &&
              (item as ChatTurn).text.trim().length > 0
          )
        : [];

      const preferredLanguage =
        body.preferredLanguage === 'ha'
          ? 'ha'
          : body.preferredLanguage === 'en'
            ? 'en'
            : undefined;

      const result = await askGemini({ message, history, preferredLanguage });
      res.status(200).json(result);
    } catch (err) {
      const error = err as Error & { statusCode?: number; status?: number };
      const status = error.statusCode || error.status || 500;
      const msg = error.message || 'Unable to process chat request right now.';
      console.error('[api/chat]', msg);

      if (status === 429) {
        res.status(429).json({
          error: 'The AI service is currently busy. Please wait a moment and try again.',
        });
        return;
      }
      if (status === 503 && msg.includes('UNAVAILABLE')) {
        res.status(503).json({
          error: 'The AI service is experiencing temporary high demand. Please try again in a few seconds.',
        });
        return;
      }
      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        res.status(503).json({
          error:
            'The AI service key is missing or invalid. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fsSync.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
