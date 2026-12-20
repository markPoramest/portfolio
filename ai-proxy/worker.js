/**
 * Cloudflare Worker: Secure Gemini AI Proxy for Mark Poramest's Portfolio
 *
 * Keeps GEMINI_API_KEY hidden on the server, locks CORS to your portfolio,
 * enforces input limits, and injects Mark's authoritative portfolio context.
 */

import { buildSystemInstruction, extractNavigationActions } from './skills/index.js';

const SYSTEM_INSTRUCTION = buildSystemInstruction();

const DEFAULT_ALLOWED_ORIGINS = [
  'https://markporamest.github.io',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
  'http://localhost:3000',
];

function getCorsHeaders(origin, env) {
  const extraOrigins = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowed = new Set([...DEFAULT_ALLOWED_ORIGINS, ...extraOrigins]);
  const allowOrigin = origin && allowed.has(origin) ? origin : DEFAULT_ALLOWED_ORIGINS[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const corsHeaders = getCorsHeaders(origin, env);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Server missing GEMINI_API_KEY secret' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    try {
      const body = await request.json();
      const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

      if (rawMessages.length === 0) {
        return new Response(JSON.stringify({ error: 'No messages provided' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Limit conversation window & message size to protect free-tier quota
      const trimmedMessages = rawMessages.slice(-12).map((msg) => ({
        role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(msg.content || '').slice(0, 1200) }],
      }));

      const apiKey = String(env.GEMINI_API_KEY || '').trim();
      const model = (env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`;

      const geminiResponse = await fetch(geminiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: trimmedMessages,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 600,
          },
        }),
      });

      if (!geminiResponse.ok) {
        const errText = await geminiResponse.text();
        console.error('Gemini API error:', geminiResponse.status, errText);

        let apiMessage = '';
        try {
          const errJson = JSON.parse(errText);
          apiMessage = errJson?.error?.message || '';
        } catch {
          // ignore parse error
        }

        const friendlyError =
          geminiResponse.status === 429
            ? 'AI rate limit reached. Please wait a moment and try again.'
            : `AI service error (${geminiResponse.status})${apiMessage ? `: ${apiMessage}` : ''}`;

        return new Response(
          JSON.stringify({
            error: friendlyError,
          }),
          {
            status: geminiResponse.status === 429 ? 429 : 502,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const data = await geminiResponse.json();
      const rawReply =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || "Sorry, I couldn't generate a response right now.";

      const { reply, actions, autoNavigate } = extractNavigationActions(rawReply);

      return new Response(JSON.stringify({ reply, actions, autoNavigate }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (err) {
      console.error('Worker exception:', err);
      return new Response(JSON.stringify({ error: 'Invalid request payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};
