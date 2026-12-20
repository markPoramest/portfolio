// AI Assistant configuration & suggested prompts for Mark Poramest's portfolio

export const AI_PROXY_URL: string =
  import.meta.env.PUBLIC_AI_PROXY_URL ||
  'https://portfolio-ai-agent.mark-portfolio.workers.dev';

export const SUGGESTED_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'Profile & Career',
    prompt: 'Tell me about your profile, education, languages, and career experience.',
  },
  {
    label: 'Tech Stack & AI',
    prompt: 'What is your tech stack, AI/MCP skills, and language certifications?',
  },
  {
    label: 'My Projects',
    prompt: 'Show me your featured projects and what they do.',
  },
  {
    label: 'Passion for Japan',
    prompt: 'Tell me about your passion for Japan, your 31/47 travel map, and Mark no Nihon Tabi!',
  },
];

// Preset speech bubble lines shown randomly above the 3D Mascot on Home
export const MASCOT_BUBBLE_PRESETS: string[] = [
  "Hi! Ask me anything about my work or Japan trips!",
  "Say 'Take me to Projects' or 'Show Japan map'!",
  "I've explored 31 of 47 prefectures in Japan! 🗾",
  "Chat with me in English, ไทย, or 日本語!",
  "Need my resume? Just ask to download my CV!",
  "6+ yrs in Golang, microservices & AI agents!",
];

// Fallback intro used in the chat widget
export const PORTFOLIO_QUICK_FACTS = {
  intro:
    "Hi! I'm Mark (AI) — ask me anything about my engineering experience, tech stack, projects, or my Japan travels!",
  notConfigured:
    'The Gemini AI proxy is not connected yet. To activate live AI responses, deploy the Cloudflare Worker in `ai-proxy/` and set `PUBLIC_AI_PROXY_URL` in your `.env` file.',
};
