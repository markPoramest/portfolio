import { PERSONA_SKILL } from './persona.js';
import { CAREER_SKILL } from './career.js';
import { TECH_AND_LANGUAGE_SKILL } from './techSkills.js';
import { PROJECTS_AND_TRAVEL_SKILL } from './projectsAndTravel.js';
import { NAVIGATION_SKILL } from './navigation.js';

export { extractNavigationActions } from './navigation.js';

export function buildSystemInstruction() {
  return [
    PERSONA_SKILL,
    '--- MARK PORAMEST PROFILE ---',
    CAREER_SKILL,
    TECH_AND_LANGUAGE_SKILL,
    PROJECTS_AND_TRAVEL_SKILL,
    NAVIGATION_SKILL,
  ].join('\n\n');
}
