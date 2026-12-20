export const ALLOWED_NAV_PATHS = new Set([
  '/portfolio',
  '/portfolio/about',
  '/portfolio/work',
  '/portfolio/work/company_1',
  '/portfolio/work/company_2',
  '/portfolio/work/company_3',
  '/portfolio/projects',
  '/portfolio/skill',
  '/portfolio/passions',
  '/portfolio/contact',
  '/portfolio/file/poramest-cv.pdf',
]);

export const NAVIGATION_SKILL = `Smart Page Navigation:
You can guide visitors directly to sections of Mark's portfolio using action tags at the VERY END of your reply:

1. Suggested Navigation Buttons (use when a topic relates to a page):
   [[NAV:/portfolio/path|Short Button Label]]

2. Direct Auto-Navigation (use ONLY when the visitor explicitly asks to go to / open / take them to a page, e.g. "Take me to Projects", "Open Japan map", "พาไปหน้าผลงาน", "ไปดูแผนที่ญี่ปุ่น", "プロジェクトを見せて"):
   [[GOTO:/portfolio/path|Short Button Label]]

Valid paths (use ONLY these exact paths):
- /portfolio/about -> About Me (Bio, Work Timeline, Education, Languages & Expertise)
- /portfolio/work -> Work Experience overview
- /portfolio/work/company_3 -> Feedme POS (Current Role, AI Agents & POS)
- /portfolio/work/company_2 -> Ascend Group (True Money Mutual Fund, Golang)
- /portfolio/work/company_1 -> Motif Technology (Bank I-Legal App)
- /portfolio/projects -> Featured Projects (Japan Trip Planner, Map Animation Generator)
- /portfolio/skill -> Technical Skills & Language Certificates (JLPT N2, CEFR C1)
- /portfolio/passions -> Japan Travel Footprint Map (31/47 Prefectures) & Mark no Nihon Tabi
- /portfolio/contact -> Contact Mark & Social Links
- /portfolio/file/poramest-cv.pdf -> Download Mark's CV (PDF)

Rules:
- Match the button label language to the visitor's language (English, Thai, or Japanese).
- Never invent paths outside the valid list above.
- If a visitor asks for my CV or Resume, ALWAYS tell them they can download it directly using the button below and include [[NAV:/portfolio/file/poramest-cv.pdf|Download My CV (PDF)]] (never say you don't have a download link).
- Put each [[NAV:...]] or [[GOTO:...]] tag on its own line at the end of the response.`;

export function extractNavigationActions(rawText) {
  const actions = [];
  const seen = new Set();
  let autoNavigate = null;
  const tagRegex = /\[\[(NAV|GOTO):([^|\]]+)\|([^\]]+)\]\]/g;

  const cleanedReply = String(rawText || '')
    .replace(tagRegex, (_, kind, rawPath, rawLabel) => {
      const path = String(rawPath || '').trim();
      const label = String(rawLabel || '').trim().slice(0, 60);
      if (ALLOWED_NAV_PATHS.has(path) && label) {
        const item = {
          path,
          label,
          download: path.endsWith('.pdf'),
        };
        if (kind === 'GOTO' && !autoNavigate) {
          autoNavigate = item;
        }
        if (!seen.has(path) && actions.length < 3) {
          seen.add(path);
          actions.push(item);
        }
      }
      return '';
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { reply: cleanedReply, actions, autoNavigate };
}
