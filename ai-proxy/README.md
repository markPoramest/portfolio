# Portfolio AI Agent Proxy (Cloudflare Worker + Google Gemini)

This lightweight Cloudflare Worker acts as a secure backend proxy for the floating AI assistant widget on Mark Poramest's static GitHub Pages portfolio.

## Why a Proxy?
GitHub Pages hosts only static files. Placing a `GEMINI_API_KEY` in frontend JavaScript would expose it to anyone inspecting the browser network tab. This Worker keeps your API key encrypted on Cloudflare's edge, enforces CORS, limits input sizes, and locks the system prompt to your portfolio context.

## Quick Deploy (3 Minutes, Free Tier)

### 1. Get a Free Google Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/apikey).
2. Click **Create API key** and copy it.

### 2. Deploy the Cloudflare Worker
From the `ai-proxy/` directory:

```bash
cd ai-proxy

# Log in to your free Cloudflare account
npx wrangler login

# Store your Gemini API key securely as an encrypted Worker secret
npx wrangler secret put GEMINI_API_KEY

# Deploy to Cloudflare's global edge network
npx wrangler deploy
```

Wrangler will output your live Worker URL, e.g.:
`https://portfolio-ai-agent.<your-subdomain>.workers.dev`

### 3. Connect Your Portfolio to the Worker
1. Create a `.env` file in the portfolio root (copy `.env.example`):
   ```env
   PUBLIC_AI_PROXY_URL=https://portfolio-ai-agent.<your-subdomain>.workers.dev
   ```
2. Run locally with `pnpm dev` and test the floating AI chat button in the bottom-right corner!
3. When deploying to GitHub Pages, make sure `PUBLIC_AI_PROXY_URL` is set in your build environment (or GitHub Actions repository secret/variable) before running `pnpm build`.
