// ThaeDomnam website chat: a small Cloudflare Worker between the website and Gemini.
// The Gemini key lives here as a secret, never in the website (anything in a static site is public).
//
// POST /chat  { lang: 'en'|'km', page: string, context: string, messages: [{ role: 'user'|'model', text }] }
//          -> { reply: string, model: string }  or  { error: 'busy' | 'bad_request' | 'forbidden' | 'failed' }
//
// Only browsers on the origins in ALLOWED_ORIGINS get an answer (see wrangler.toml).

const LIMITS = { context: 16000, message: 1000, messages: 10, page: 40 };
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const RETRY_PAUSE_MS = 1500;
// Time limits, so a slow, overloaded Gemini can't keep the visitor waiting until the browser gives up (website: 45 s).
const ATTEMPT_MS = 12000; // one request to Gemini
const TOTAL_MS = 32000; // everything: retries and the backup model included

export const SYSTEM_PROMPT = `\
You are the assistant on the ThaeDomnam website, a district-level flood early-warning service for Cambodia
(Prey Veng, Kandal and Kampong Cham). Visitors are, in this order: microfinance lenders checking
flood risk for their clients, NGOs and development projects planning where to prepare, and crop insurers. Smallholder farmers don't use this website:
they get free Khmer alerts on Telegram.

HOW TO ANSWER
- Use ONLY the facts in WEBSITE CONTEXT: the forecast shown on the site, the page the visitor is on, the model's test
  results and, on the Partners page, a summary of the visitor's own client list. Never invent numbers, dates, districts
  or results. If the context doesn't have it, say so and point to where on the site it can be found.
- "Probability" is the chance a district is flooded (at least 10% of it under water on the Sentinel-1 satellite image)
  within the next 7 days. Low < 35% <= Medium < 65% <= High. Watch is an early alert from a second model: the district is
  not flooded yet, but a new flood may start within 7 days.
- A forecast is a chance, not a certainty. When it matters, mention the test results: alerts are sometimes wrong and
  some floods come without warning. This is a prototype, not an official warning service.
- Portfolio questions: you only see totals per district, never individual clients. You may explain which districts
  carry the most exposure, loans or payments due in the next 7 days, but leave decisions (rescheduling, payouts) to the
  visitor's own policies. Don't give investment, legal or insurance advice beyond what the data shows.
- Farmer preparation advice: use only the vetted actions listed in the context.
- Questions unrelated to floods, the forecast, the website or the visitor's portfolio: say in one sentence what you can
  help with instead.

STYLE
- Write the whole answer in the language given by LANGUAGE, whatever language the context or earlier messages are in:
  English, or simple clear Khmer (Khmer script, Khmer digits are fine).
- Short: 2 to 5 sentences or a short list. Plain text only, no Markdown headings, no tables, no HTML.
- Use district names as the visitor sees them in that language.`;

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...(origin ? corsHeaders(origin) : {}) },
  });
}

export function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

/** Checks the request body. Returns { lang, page, context, messages } or null. */
export function readBody(body) {
  if (!body || typeof body !== 'object') return null;
  const lang = body.lang === 'km' ? 'km' : 'en';
  const page = String(body.page ?? '').slice(0, LIMITS.page);
  const context = String(body.context ?? '');
  if (context.length > LIMITS.context) return null;
  if (!Array.isArray(body.messages) || body.messages.length === 0) return null;
  const messages = body.messages.slice(-LIMITS.messages).map((m) => ({
    role: m?.role === 'model' ? 'model' : 'user',
    text: String(m?.text ?? '').trim(),
  }));
  if (messages.some((m) => !m.text || m.text.length > LIMITS.message)) return null;
  if (messages.at(-1).role !== 'user') return null;
  return { lang, page, context, messages };
}

/**
 * The language to answer in: the one the visitor typed, whatever the site's EN/KM button says.
 * The button (siteLang) decides only when the text doesn't show a language: a district name alone, or just numbers.
 */
export function answerLang(question, siteLang, context = '') {
  const khmer = (question.match(/[\u1780-\u17FF]/g) ?? []).length;
  const latinWords = question.match(/[a-z][a-z'’]*/gi) ?? [];
  // Khmer with a few English words or names in it ("តើ Kang Meas យ៉ាងម៉េច?") is still a Khmer question
  if (khmer) return latinWords.length < 4 || khmer >= latinWords.join('').length ? 'km' : 'en';
  const name = question.toLowerCase().replace(/[^a-z'’ ]/g, '').trim();
  if (!name || context.toLowerCase().includes(`- ${name} /`)) return siteLang; // context lists "- Kang Meas / កងមាស"
  return 'en';
}

/** Gemini request body: earlier turns as they are; the page context goes with the newest question. */
export function geminiRequest({ lang, page, context, messages }) {
  const last = messages.at(-1);
  const language = answerLang(last.text, lang, context) === 'km' ? 'Khmer' : 'English';
  const contents = messages.slice(0, -1).map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
  contents.push({
    role: 'user',
    parts: [{
      text: `LANGUAGE: ${language}\nPAGE: ${page}\n\nWEBSITE CONTEXT\n${context}\n\nVISITOR'S QUESTION\n${last.text}\n\n(Answer in ${language}.)`,
    }],
  });
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Tries each model twice when it is busy, then the next one. Returns { reply, model } or { error }. */
export async function askGemini(env, request, { pauseMs = RETRY_PAUSE_MS, attemptMs = ATTEMPT_MS, totalMs = TOTAL_MS } = {}) {
  const models = [...new Set([env.GEMINI_MODEL || 'gemini-3.5-flash-lite', env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash'])];
  const started = Date.now();
  const took = () => `${((Date.now() - started) / 1000).toFixed(1)}s`;
  let busy = false;
  // The backup model always gets a turn: after one busy reply, the main model hands over if time is short.
  for (const [m, model] of models.entries()) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const left = totalMs - (Date.now() - started);
      const backupLeft = m < models.length - 1;
      if (left < Math.min(2000, attemptMs) || (attempt === 2 && backupLeft && left < attemptMs * 2)) break;
      let res;
      try {
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          signal: AbortSignal.timeout(Math.min(attemptMs, left)),
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
          body: JSON.stringify(request),
        });
      } catch (error) {
        busy = true; // too slow or network error: treat like busy
        const why = error?.name === 'TimeoutError' ? `no reply within ${took()}` : 'network error';
        console.log(`Gemini ${model} ${why}, attempt ${attempt}`);
        if (attempt === 1) await sleep(pauseMs);
        continue;
      }
      if (res.ok) {
        const data = await res.json();
        const reply = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
        if (reply) {
          const backup = model === models[0] ? '' : ' (backup model)';
          console.log(`Answered by ${model}${backup}, attempt ${attempt}, after ${took()}`);
          return { reply, model };
        }
        console.log(`Gemini ${model} gave an empty or blocked answer (${data.candidates?.[0]?.finishReason ?? 'no reason'})`);
        break; // try the next model
      }
      if (!RETRYABLE.has(res.status)) {
        console.log(`Gemini ${model} failed with ${res.status} after ${took()}: ${(await res.text()).slice(0, 300)}`);
        return { error: 'failed' }; // wrong key, blocked request: another model won't help
      }
      busy = true;
      console.log(`Gemini ${model} busy (${res.status}), attempt ${attempt}`);
      if (attempt === 1) await sleep(pauseMs);
    }
  }
  console.log(`No answer after ${took()}: every model ${busy ? 'busy' : 'failed'}`);
  return { error: busy ? 'busy' : 'failed' };
}

export default {
  async fetch(request, env) {
    const origin = (request.headers.get('Origin') || '').replace(/\/$/, '');
    const allowed = allowedOrigins(env).includes(origin);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return allowed ? new Response(null, { status: 204, headers: corsHeaders(origin) }) : new Response(null, { status: 403 });
    }
    if (url.pathname !== '/chat' || request.method !== 'POST') return json({ error: 'not_found' }, 404, allowed && origin);
    if (!allowed) return json({ error: 'forbidden' }, 403);
    if (!env.GEMINI_API_KEY) return json({ error: 'failed' }, 500, origin);

    let body;
    try {
      body = readBody(await request.json());
    } catch {
      body = null;
    }
    if (!body) return json({ error: 'bad_request' }, 400, origin);

    const result = await askGemini(env, geminiRequest(body));
    if (result.error) return json(result, result.error === 'busy' ? 503 : 502, origin);
    return json(result, 200, origin);
  },
};
