import { AI_PROXY_URL } from '../data/aiContext';

export interface NavAction {
  path: string;
  label: string;
  download?: boolean;
}

export interface StoredChatMessage {
  role: 'user' | 'assistant';
  content: string;
  actions?: NavAction[];
}

export interface AIProxyResponse {
  reply?: string;
  actions?: NavAction[];
  autoNavigate?: NavAction | null;
  error?: string;
}

const STORAGE_KEY = 'mark_portfolio_ai_chat_v1';

export function loadChatHistory(): StoredChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: StoredChatMessage[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
  } catch {
    // ignore storage quota errors
  }
}

export function clearChatHistory(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatSafeMarkdown(raw: string): string {
  let html = escapeHtml(raw);
  const linkPlaceholders: string[] = [];
  const stashLink = (anchorHtml: string): string => {
    const idx = linkPlaceholders.length;
    linkPlaceholders.push(anchorHtml);
    return `\u0000LINK_${idx}\u0000`;
  };
  const linkClass =
    'inline-flex items-center gap-0.5 font-semibold text-[#D94E18] dark:text-tokyo-accent underline decoration-[#EB5E28]/50 underline-offset-2 hover:decoration-[#EB5E28]';

  html = html.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-[#F5EFEA] dark:bg-tokyo-secondary/20 text-[#1A1816] dark:text-tokyo-text text-xs font-mono font-medium">$1</code>'
  );

  html = html.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="font-bold text-[#141210] dark:text-white">$1</strong>'
  );

  // 1. Markdown links [label](https://...) — stashed so later regexes never touch href attributes
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) =>
    stashLink(
      `<a href="${url}" target="_blank" rel="noopener noreferrer" class="${linkClass}">${label}<span aria-hidden="true" class="text-[11px] no-underline">↗</span></a>`
    )
  );

  // 2. Full URLs (https://...)
  html = html.replace(/(https?:\/\/[^\s<)]+)/g, (match) => {
    const cleanUrl = match.replace(/[.,!?;:]+$/, '');
    const trailing = match.slice(cleanUrl.length);
    const display = cleanUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    return `${stashLink(
      `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" class="${linkClass} break-all">${display}<span aria-hidden="true" class="text-[11px] no-underline">↗</span></a>`
    )}${trailing}`;
  });

  // 3. Bare domain links (e.g., plan.marknonihontabi.com, github.com/...)
  html = html.replace(
    /(?<![/@"'\w.>])((?:plan|mapgen)\.marknonihontabi\.com(?:\/[^\s<)]*)?|(?:www\.)?(?:github\.com|linkedin\.com|facebook\.com|youtube\.com|tiktok\.com|medium\.com)\/[^\s<)]+)/gi,
    (match) => {
      const clean = match.replace(/[.,!?;:]+$/, '');
      const trailing = match.slice(clean.length);
      return `${stashLink(
        `<a href="https://${clean}" target="_blank" rel="noopener noreferrer" class="${linkClass} break-all">${clean}<span aria-hidden="true" class="text-[11px] no-underline">↗</span></a>`
      )}${trailing}`;
    }
  );

  const lines = html.split('\n');
  const formattedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return `<div class="flex gap-2 mt-1.5"><span class="text-[#EB5E28] dark:text-tokyo-accent font-bold shrink-0">•</span><span>${trimmed.slice(2)}</span></div>`;
    }
    return line;
  });

  const joined = formattedLines.join('<br />').replace(/(<br \/>){3,}/g, '<br /><br />');
  return joined.replace(/\u0000LINK_(\d+)\u0000/g, (_m, i) => linkPlaceholders[Number(i)] || '');
}

export function getRouteIcon(path: string): string {
  if (path.includes('/about')) return '👤';
  if (path.includes('/passions')) return '🗾';
  if (path.includes('/projects')) return '🚀';
  if (path.includes('/work')) return '💼';
  if (path.includes('/skill')) return '⚡';
  if (path.includes('/contact')) return '📬';
  if (path.endsWith('.pdf')) return '📄';
  return '✨';
}

function renderRichProjectsCardHtml(): string {
  return `
    <div class="w-full p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-tokyo-bg/80 border border-[#E8DFD5] dark:border-tokyo-secondary/20 space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-bold uppercase tracking-wider text-[#EB5E28]">Featured Projects</span>
        <a href="/portfolio/projects" class="text-[11px] font-bold text-[#EB5E28] hover:underline">View All →</a>
      </div>
      <div class="grid grid-cols-1 gap-2">
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-tokyo-surface border border-[#E8DFD5] dark:border-tokyo-secondary/20 hover:border-[#EB5E28]/60 transition-colors">
          <div class="min-w-0">
            <div class="text-xs font-bold text-[#1A1816] dark:text-tokyo-text truncate">🗾 Japan Trip Planner</div>
            <div class="text-[11px] text-[#5C544E] dark:text-tokyo-secondary mt-0.5 truncate">Daily timelines, JPY⇄THB budget &amp; split bills</div>
          </div>
          <a
            href="https://plan.marknonihontabi.com/"
            target="_blank"
            rel="noopener noreferrer"
            class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EB5E28] text-white text-[11px] font-bold hover:bg-[#d9501c] transition-colors shadow-2xs"
          >
            <span>Live Demo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-tokyo-surface border border-[#E8DFD5] dark:border-tokyo-secondary/20 hover:border-[#EB5E28]/60 transition-colors">
          <div class="min-w-0">
            <div class="text-xs font-bold text-[#1A1816] dark:text-tokyo-text truncate">🎬 Map Animation Generator</div>
            <div class="text-[11px] text-[#5C544E] dark:text-tokyo-secondary mt-0.5 truncate">3D Japan travel route video creator for YouTube</div>
          </div>
          <a
            href="https://mapgen.marknonihontabi.com/"
            target="_blank"
            rel="noopener noreferrer"
            class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EB5E28] text-white text-[11px] font-bold hover:bg-[#d9501c] transition-colors shadow-2xs"
          >
            <span>Live Demo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  `;
}

export function renderInlinePreviewCardsHtml(
  actions: NavAction[] = [],
  replyContent = ''
): string {
  const validActions = Array.isArray(actions)
    ? actions.filter((a) => a && typeof a.path === 'string' && a.path.startsWith('/portfolio'))
    : [];

  const mentionsProjects =
    /japan trip planner|map animation generator|plan\.marknonihontabi\.com|mapgen\.marknonihontabi\.com/i.test(
      replyContent
    );

  // Render at most 1 compact rich preview card for the primary action (or auto-detected projects)
  const primary = validActions[0];
  if (primary?.path === '/portfolio/projects' || (mentionsProjects && !primary)) {
    return renderRichProjectsCardHtml();
  }

  if (!primary) return '';

  if (primary.path.startsWith('/portfolio/work')) {
    return `
      <div class="w-full p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-tokyo-bg/80 border border-[#E8DFD5] dark:border-tokyo-secondary/20 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#EB5E28]">Experience Timeline</span>
          <a href="/portfolio/work" class="text-[11px] font-bold text-[#EB5E28] hover:underline">Full History →</a>
        </div>
        <div class="space-y-1.5 text-xs">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-[#1F1F1F] dark:text-tokyo-text">Feedme POS • Senior SWE</span>
            <span class="text-[11px] text-[#736D65] dark:text-tokyo-secondary shrink-0">2026–Present</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-[#1F1F1F] dark:text-tokyo-text">Ascend Group • Senior SWE</span>
            <span class="text-[11px] text-[#736D65] dark:text-tokyo-secondary shrink-0">2021–2026</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-[#1F1F1F] dark:text-tokyo-text">Motif Technology • SWE</span>
            <span class="text-[11px] text-[#736D65] dark:text-tokyo-secondary shrink-0">2020–2021</span>
          </div>
        </div>
      </div>
    `;
  }

  if (primary.path === '/portfolio/passions') {
    return `
      <div class="w-full p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-tokyo-bg/80 border border-[#E8DFD5] dark:border-tokyo-secondary/20 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#EB5E28]">🗾 Japan Travel Footprint</span>
          <a href="/portfolio/passions" class="text-[11px] font-bold text-[#EB5E28] hover:underline">Explore Passions →</a>
        </div>
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-[#1F1F1F] dark:text-tokyo-text">31 of 47 Prefectures • 11 Trips</span>
          <span class="font-mono font-bold text-[#EB5E28]">66%</span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-[#E8DFD5] dark:bg-tokyo-secondary/20 overflow-hidden">
          <div class="h-full rounded-full bg-[#EB5E28]" style="width: 66%"></div>
        </div>
      </div>
    `;
  }

  if (primary.path === '/portfolio/skill') {
    const badges = ['Golang', 'Node.js', 'Flutter', 'AI Agents & MCP', 'Docker / K8s', 'JLPT N2', 'CEFR C1'];
    return `
      <div class="w-full p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-tokyo-bg/80 border border-[#E8DFD5] dark:border-tokyo-secondary/20 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#EB5E28]">⚡ Tech Stack &amp; Linguistics</span>
          <a href="/portfolio/skill" class="text-[11px] font-bold text-[#EB5E28] hover:underline">Full Skills →</a>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${badges
            .map(
              (b) =>
                `<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white dark:bg-tokyo-surface text-[#1F1F1F] dark:text-tokyo-text border border-[#E8DFD5] dark:border-tokyo-secondary/20">${b}</span>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  if (primary.path === '/portfolio/file/poramest-cv.pdf') {
    return `
      <div class="w-full p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-tokyo-bg/80 border border-[#E8DFD5] dark:border-tokyo-secondary/20 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-9 h-9 rounded-lg bg-[#FFF3EC] dark:bg-tokyo-accent/20 border border-[#EB5E28]/25 flex items-center justify-center text-base shrink-0">📄</span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-[#1F1F1F] dark:text-tokyo-text truncate">Poramest_CV.pdf</div>
            <div class="text-[11px] text-[#736D65] dark:text-tokyo-secondary truncate">Senior Software Engineer Resume</div>
          </div>
        </div>
        <a href="/portfolio/file/poramest-cv.pdf" download class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EB5E28] text-white text-xs font-bold hover:bg-[#d9501c] transition-colors shadow-xs">
          Download
        </a>
      </div>
    `;
  }

  return '';
}

export function renderNavActionsHtml(
  actions: NavAction[] = [],
  replyContent = ''
): string {
  const validActions = Array.isArray(actions)
    ? actions.filter(
        (a) =>
          a &&
          typeof a.path === 'string' &&
          a.path.startsWith('/portfolio') &&
          typeof a.label === 'string' &&
          a.label.trim().length > 0
      )
    : [];

  const previewCard = renderInlinePreviewCardsHtml(validActions, replyContent);

  if (validActions.length === 0 && !previewCard) return '';

  // Avoid showing a duplicate bottom pill for the same route already linked inside the Rich Card
  const primaryCoveredByCard =
    Boolean(previewCard) && validActions.length > 0 ? validActions[0].path : null;
  const remainingActions = primaryCoveredByCard
    ? validActions.filter((a) => a.path !== primaryCoveredByCard)
    : validActions;

  const pills =
    remainingActions.length > 0
      ? `<div class="flex flex-wrap gap-2">${remainingActions
          .map(
            (a) =>
              `<a href="${escapeHtml(a.path)}"${
                a.download ? ' download' : ''
              } class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FFF3EC] dark:bg-tokyo-accent/20 text-[#EB5E28] dark:text-tokyo-accent border border-[#EB5E28]/30 hover:bg-[#EB5E28] hover:text-white dark:hover:bg-tokyo-accent dark:hover:text-white transition-all shadow-2xs"><span>${getRouteIcon(
                a.path
              )}</span><span>${escapeHtml(
                a.label
              )}</span><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg></a>`
          )
          .join('')}</div>`
      : '';

  return `${previewCard}${pills}`;
}

export function navigateToPortfolioPath(action: NavAction): void {
  if (!action.path.startsWith('/portfolio')) return;
  const link = document.createElement('a');
  link.href = action.path;
  if (action.download) {
    link.download = '';
  }
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function sendToPortfolioAI(
  messages: StoredChatMessage[],
  proxyUrlOverride?: string
): Promise<AIProxyResponse> {
  const url = (proxyUrlOverride || AI_PROXY_URL || '').trim();
  if (!url) {
    return {
      error:
        'AI proxy URL is not configured. Set PUBLIC_AI_PROXY_URL in your .env file.',
    };
  }

  const payloadMessages = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: payloadMessages }),
  });

  const data = (await res.json().catch(() => ({}))) as AIProxyResponse;
  if (!res.ok) {
    return {
      error:
        data?.error ||
        'Sorry, I had trouble reaching the AI service. Please try again in a moment.',
    };
  }
  return data;
}

function segmentGraphemes(text: string): string[] {
  const SegmenterCtor = (Intl as unknown as {
    Segmenter?: new (
      locales?: string | string[],
      options?: { granularity: 'grapheme' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  }).Segmenter;

  if (SegmenterCtor) {
    const segmenter = new SegmenterCtor(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function streamMarkdownReply(
  targetEl: HTMLElement,
  rawMarkdown: string,
  onTick?: () => void,
  onDone?: () => void
): () => void {
  if (!rawMarkdown) {
    targetEl.innerHTML = '';
    onDone?.();
    return () => {};
  }

  // Always stream smoothly by grapheme so Thai, Japanese, emojis & English type out naturally
  const graphemes = segmentGraphemes(rawMarkdown);
  const stepSize = graphemes.length > 600 ? 3 : 2;
  let idx = 0;
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const tick = () => {
    if (cancelled) return;
    idx = Math.min(graphemes.length, idx + stepSize);
    const partial = graphemes.slice(0, idx).join('');
    const isComplete = idx >= graphemes.length;

    targetEl.innerHTML =
      formatSafeMarkdown(partial) +
      (isComplete
        ? ''
        : '<span class="ai-stream-caret inline-block w-1.5 h-3.5 ml-0.5 align-middle rounded-xs bg-[#EB5E28]"></span>');

    onTick?.();

    if (isComplete) {
      onDone?.();
      return;
    }

    timer = setTimeout(tick, 18);
  };

  tick();

  return () => {
    cancelled = true;
    if (timer) clearTimeout(timer);
  };
}
