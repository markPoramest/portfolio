// AI Assistant configuration & suggested prompts for Mark Poramest's portfolio

export const AI_PROXY_URL: string =
  import.meta.env.PUBLIC_AI_PROXY_URL ||
  'https://portfolio-ai-agent.mark-portfolio.workers.dev';

export const SUGGESTED_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'Profile & Career',
    prompt: 'Tell me about yourself and your career journey.',
  },
  {
    label: 'Tech Stack & AI',
    prompt: 'What tech stack and AI skills do you work with?',
  },
  {
    label: 'My Projects',
    prompt: 'What projects have you built?',
  },
  {
    label: 'Passion for Japan',
    prompt: 'Tell me about your passion for Japan!',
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
    "Hi! I'm Mark — Senior Software Engineer & Japan travel enthusiast. Pick a topic below or ask me anything!",
  notConfigured:
    'The Gemini AI proxy is not connected yet. To activate live AI responses, deploy the Cloudflare Worker in `ai-proxy/` and set `PUBLIC_AI_PROXY_URL` in your `.env` file.',
};
