// Run: npm test   (no Cloudflare account or Gemini key needed: Gemini is faked)
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import worker, { answerLang, askGemini, geminiRequest, readBody } from '../src/index.js';

const SITE = 'https://hen-sopanha.github.io';
const env = {
  ALLOWED_ORIGINS: `${SITE},http://localhost:5173`,
  GEMINI_API_KEY: 'test-key',
  GEMINI_MODEL: 'main-model',
  GEMINI_FALLBACK_MODEL: 'backup-model',
};
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Fake Gemini: answers[model] is a list of HTTP statuses or reply texts, used in order. */
function fakeGemini(answers) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const model = /models\/([^:]+):/.exec(url)[1];
    calls.push({ model, key: init.headers['x-goog-api-key'], body: JSON.parse(init.body) });
    const next = answers[model].shift();
    if (typeof next === 'number') return new Response('{"error":{}}', { status: next });
    return Response.json({ candidates: [{ content: { parts: [{ text: next }] } }] });
  };
  return calls;
}

const chat = (body, origin = SITE) =>
  worker.fetch(
    new Request('https://worker.example/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) },
      body: JSON.stringify(body),
    }),
    env
  );

const good = { lang: 'en', page: 'Dashboard', context: 'Lvea Aem: High 79%', messages: [{ role: 'user', text: 'Which district is riskiest?' }] };

test('answers a question from our website, with CORS and the context sent to Gemini', async () => {
  const calls = fakeGemini({ 'main-model': ['Lvea Aem is at High risk.'] });
  const res = await chat(good);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), SITE);
  assert.deepEqual(await res.json(), { reply: 'Lvea Aem is at High risk.', model: 'main-model' });
  assert.equal(calls[0].key, 'test-key');
  const sent = calls[0].body.contents.at(-1).parts[0].text;
  assert.match(sent, /LANGUAGE: English/);
  assert.match(sent, /Lvea Aem: High 79%/);
  assert.match(calls[0].body.systemInstruction.parts[0].text, /Use ONLY the facts/);
});

test('refuses other websites and requests without an Origin', async () => {
  fakeGemini({ 'main-model': ['never'] });
  assert.equal((await chat(good, 'https://evil.example')).status, 403);
  assert.equal((await chat(good, null)).status, 403);
});

test('preflight (OPTIONS) only for allowed origins', async () => {
  const pre = (origin) =>
    worker.fetch(new Request('https://worker.example/chat', { method: 'OPTIONS', headers: { Origin: origin } }), env);
  assert.equal((await pre('http://localhost:5173')).status, 204);
  assert.equal((await pre('https://evil.example')).status, 403);
});

test('rejects bad requests', async () => {
  fakeGemini({ 'main-model': ['never'] });
  for (const body of [
    { ...good, messages: [] },
    { ...good, messages: [{ role: 'user', text: 'x'.repeat(1001) }] },
    { ...good, context: 'x'.repeat(16001) },
    { ...good, messages: [{ role: 'user', text: 'hi' }, { role: 'model', text: 'hello' }] },
  ]) {
    assert.equal((await chat(body)).status, 400);
  }
});

test('busy model: retry, then the backup model', async () => {
  const calls = fakeGemini({ 'main-model': [503, 503], 'backup-model': ['from backup'] });
  const result = await askGemini(env, geminiRequest(readBody(good)), { pauseMs: 0 });
  assert.deepEqual(result, { reply: 'from backup', model: 'backup-model' });
  assert.deepEqual(calls.map((c) => c.model), ['main-model', 'main-model', 'backup-model']);
});

test('everything busy -> busy; wrong key -> failed without retrying', async () => {
  fakeGemini({ 'main-model': [503, 429], 'backup-model': [503, 503] });
  assert.deepEqual(await askGemini(env, geminiRequest(readBody(good)), { pauseMs: 0 }), { error: 'busy' });
  const calls = fakeGemini({ 'main-model': [403], 'backup-model': ['never'] });
  assert.deepEqual(await askGemini(env, geminiRequest(readBody(good)), { pauseMs: 0 }), { error: 'failed' });
  assert.equal(calls.length, 1);
});

test('earlier turns are kept; the answer is asked for in the language of the newest question', () => {
  const body = readBody({
    lang: 'en',
    page: 'Partners',
    context: 'c',
    messages: [{ role: 'user', text: 'a' }, { role: 'model', text: 'b' }, { role: 'user', text: 'តើស្រុកកងមាសយ៉ាងម៉េចដែរ?' }],
  });
  const req = geminiRequest(body);
  assert.deepEqual(req.contents.map((c) => c.role), ['user', 'model', 'user']);
  assert.match(req.contents.at(-1).parts[0].text, /^LANGUAGE: Khmer/);
  assert.match(req.contents.at(-1).parts[0].text, /Answer in Khmer/);
});

test('the typed language wins over the site button; the button decides only when the text shows none', () => {
  const context = "- Kang Meas / កងមាស (Kampong Cham): High 77%\n- S'ang / ស្អាង (Kandal): Low 2%";
  for (const site of ['en', 'km']) {
    const lang = (q) => answerLang(q, site, context);
    assert.equal(lang('តើការលិចទឹកនៅស្រុកកងមាសមានស្ថានភាពយ៉ាងម៉េចដែរ'), 'km');
    assert.equal(lang('តើ Kang Meas យ៉ាងម៉េច?'), 'km');
    assert.equal(lang('កងមាស'), 'km');
    assert.equal(lang('What is the flood risk in Kang Meas?'), 'en');
    assert.equal(lang('What is the flood risk in កងមាស?'), 'en');
    assert.equal(lang('Why?'), 'en');
    assert.equal(lang('Kang Meas?'), site);
    assert.equal(lang("S'ang"), site);
    assert.equal(lang('2026?'), site);
  }
});

test('a main model that never replies is cut off and the backup answers in time', async () => {
  const calls = [];
  globalThis.fetch = (url, init) => {
    const model = /models\/([^:]+):/.exec(url)[1];
    calls.push(model);
    if (model === 'backup-model') return Promise.resolve(Response.json({ candidates: [{ content: { parts: [{ text: 'fast' }] } }] }));
    return new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason))); // hangs
  };
  const keepAlive = setTimeout(() => {}, 1000); // Node lets AbortSignal.timeout timers end the process; Workers don't
  const t0 = Date.now();
  // same proportions as the real limits (12 s per attempt, 32 s in all)
  const result = await askGemini(env, geminiRequest(readBody(good)), { pauseMs: 0, attemptMs: 120, totalMs: 320 });
  clearTimeout(keepAlive);
  assert.deepEqual(result, { reply: 'fast', model: 'backup-model' });
  assert.deepEqual(calls, ['main-model', 'backup-model']); // no second wait on the slow model when time is short
  assert.ok(Date.now() - t0 < 320);
});

test('gives up within the total time when everything hangs', async () => {
  globalThis.fetch = (url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason)));
  const keepAlive = setTimeout(() => {}, 1000);
  const t0 = Date.now();
  assert.deepEqual(await askGemini(env, geminiRequest(readBody(good)), { pauseMs: 0, attemptMs: 60, totalMs: 200 }), { error: 'busy' });
  clearTimeout(keepAlive);
  assert.ok(Date.now() - t0 < 260);
});
