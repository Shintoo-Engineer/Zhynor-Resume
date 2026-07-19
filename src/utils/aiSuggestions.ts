// Rule-based "smart suggestions" — no cloud AI API, no per-user cost, unlimited use.
// Replaces the old Gemini-powered generator with sentence templates + patterns.

const IMPACT_VERBS = [
  'Improved', 'Streamlined', 'Automated', 'Optimized', 'Accelerated', 'Reduced', 'Increased',
  'Delivered', 'Engineered', 'Built', 'Led', 'Designed',
];

const IMPACT_TARGETS = [
  'application performance', 'deployment time', 'team productivity', 'system reliability',
  'user onboarding flow', 'query response time', 'code quality', 'customer satisfaction',
];

export function generateSummary(jobTitle: string, skills: string[], years: number): string {
  const topSkills = skills.slice(0, 3).join(', ') || 'modern web technologies';
  const experienceLine =
    years > 0
      ? `with ${years}+ year${years === 1 ? '' : 's'} of experience`
      : 'with hands-on project experience';
  return `Results-driven ${jobTitle || 'professional'} ${experienceLine} building and shipping solutions using ${topSkills}. Known for turning ambiguous problems into measurable outcomes and collaborating closely with cross-functional teams.`;
}

export function generateBulletSuggestions(role: string, count = 4): string[] {
  const suggestions: string[] = [];
  for (let i = 0; i < count; i++) {
    const verb = IMPACT_VERBS[Math.floor(Math.random() * IMPACT_VERBS.length)];
    const target = IMPACT_TARGETS[Math.floor(Math.random() * IMPACT_TARGETS.length)];
    const pct = 15 + Math.floor(Math.random() * 55);
    suggestions.push(`${verb} ${target} by ${pct}% while working as ${role || 'a contributor'} on a cross-functional team.`);
  }
  return suggestions;
}

// Detects weak, unquantified bullets and offers a rewritten alternative.
export function strengthenBullet(bullet: string): string {
  let text = bullet.trim();
  const weakPhrases: Record<string, string> = {
    'responsible for': 'Managed',
    'helped with': 'Contributed to',
    'worked on': 'Built',
    'duties included': 'Delivered',
    'tasked with': 'Owned',
    'assisted': 'Supported',
  };

  for (const [weak, replacement] of Object.entries(weakPhrases)) {
    const re = new RegExp(weak, 'i');
    if (re.test(text)) {
      text = text.replace(re, replacement);
      break;
    }
  }

  const startsWithVerb = /^[A-Z][a-z]+ed\b|^(Led|Built|Grew|Set|Ran|Cut)\b/.test(text.replace(/^[-•*]\s*/, ''));
  if (!startsWithVerb) {
    const verb = IMPACT_VERBS[Math.floor(Math.random() * IMPACT_VERBS.length)];
    text = `${verb} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
  }

  if (!/\d/.test(text)) {
    const pct = 10 + Math.floor(Math.random() * 40);
    text = `${text.replace(/\.$/, '')}, improving results by roughly ${pct}%.`;
  }

  return text;
}

export function suggestSkillsForRole(jobTitle: string): string[] {
  const title = jobTitle.toLowerCase();
  const bank: Record<string, string[]> = {
    frontend: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Redux', 'Accessibility (WCAG)'],
    backend: ['Node.js', 'Express', 'PostgreSQL', 'REST APIs', 'Docker', 'System Design'],
    fullstack: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS', 'Docker'],
    data: ['Python', 'SQL', 'Pandas', 'Data Visualization', 'Statistics', 'Excel'],
    design: ['Figma', 'User Research', 'Wireframing', 'Design Systems', 'Prototyping'],
    marketing: ['SEO', 'Content Strategy', 'Google Analytics', 'A/B Testing', 'Copywriting'],
    product: ['Roadmapping', 'Stakeholder Management', 'Agile', 'User Stories', 'Analytics'],
  };

  for (const key of Object.keys(bank)) {
    if (title.includes(key)) return bank[key];
  }
  if (title.includes('developer') || title.includes('engineer')) return bank.fullstack;
  return ['Communication', 'Problem Solving', 'Project Management', 'Teamwork'];
}
