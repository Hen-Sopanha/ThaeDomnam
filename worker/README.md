# Website chat Worker

The "Ask ThaeDomnam" chat on every page of the website sends its questions here. This small
[Cloudflare Worker](https://developers.cloudflare.com/workers/) holds the Gemini key and forwards the question.
The key can't go in the website itself: anything in a static site on GitHub Pages is public.

```
Website (GitHub Pages) ──question + page context──▶ Worker (Cloudflare) ──▶ Gemini
```

- **Only our website can use it:** it answers browsers on the origins in `ALLOWED_ORIGINS` (`wrangler.toml`):
  the GitHub Pages address and localhost for development. Other websites get "forbidden". A determined person
  can still fake the origin outside a browser, so keep an eye on usage (step 5).
- **Busy model:** if Gemini says it's busy (503), the Worker retries once, then uses `GEMINI_FALLBACK_MODEL`.
- **What is sent to Gemini:** the visitor's question, the last few messages, and the page context the website builds
  (`src/components/chatContext.js`): the forecast on screen, the page, the model's test results and, if a client list
  is loaded, **totals per district only**. Client names and rows never leave the browser.

## Deploy (once, about 10 minutes)

You need Node.js (already installed for the website) and a free Cloudflare account.

1. **Create the account** at https://dash.cloudflare.com/sign-up (free plan). Verify your email.
2. **Log in from your laptop** (opens the browser to approve):
   ```bat
   cd D:\Documents\CodeFile\open-data-hackathon\worker
   npm install
   npx wrangler login
   ```
3. **Add the Gemini key as a secret.** Paste the key when asked; it is stored at Cloudflare, not in any file:
   ```bat
   npx wrangler secret put GEMINI_API_KEY
   ```
   The first time, wrangler may ask you to pick a `workers.dev` subdomain. Any name works, e.g. `thaedomnam`.
4. **Deploy:**
   ```bat
   npx wrangler deploy
   ```
   It prints the address, e.g. `https://thaedomnam-chat.thaedomnam.workers.dev`. Copy it.
5. **Tell the website where the Worker is:**
   - **GitHub Pages:** on GitHub open the repo → **Settings → Secrets and variables → Actions → Variables tab →
     New repository variable**. Name: `CHAT_URL`, value: the address from step 4. Then re-run the
     "Deploy to GitHub Pages" workflow (Actions tab → Deploy to GitHub Pages → Run workflow), or push to main.
   - **On your laptop** (`npm run dev`): create a file `.env.local` in the repo folder with
     `VITE_CHAT_URL=https://thaedomnam-chat.thaedomnam.workers.dev` and restart `npm run dev`.
     `.env.local` is ignored by git.

To watch usage or errors: Cloudflare dashboard → Workers & Pages → thaedomnam-chat → Metrics / Logs.
The free plan allows 100,000 requests a day.

## Change something

| What | Where |
| --- | --- |
| Allowed websites | `ALLOWED_ORIGINS` in `wrangler.toml`, then `npx wrangler deploy` |
| Models | `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` in `wrangler.toml`, then deploy |
| How the assistant answers | `SYSTEM_PROMPT` in `src/index.js`, then deploy |
| What the website sends | `src/components/chatContext.js` in the website |
| New Gemini key | `npx wrangler secret put GEMINI_API_KEY` again (no deploy needed) |

## Test

```bat
npm test
```
Runs offline with a fake Gemini: allowed and refused origins, bad requests, busy model and fallback.
