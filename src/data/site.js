// One place for the site's settings and data helpers.
// Scores live in states.json, On the Wire items in wire.json, map shapes in map.json.
import rawStates from './states.json';
import wire from './wire.json';
import map from './map.json';

export const SITE = {
  url: 'https://nigeriaenergytracker.com',
  name: 'Nigeria Energy Tracker',
  edition: '2026',
  updated: 'Q3 2026',
  reportTitle: 'Nigeria State Electricity Tracker and Ranking Report',
  email: 'info@nigeriaenergytracker.com',
  // Launch switch. While reportLive is true, the "2026 Report" menu item and the report buttons
  // open the microsite at micrositeUrl. Set it to false to go back to "Report coming soon".
  reportLive: true,
  micrositeUrl: 'https://report.nigeriaenergytracker.com/',
};

export const NAV = [
  { href: '/rankings/', label: 'Rankings' },
  { href: '/highlights/', label: 'Highlights' },
  SITE.reportLive
    ? { href: SITE.micrositeUrl, label: '2026 Report', external: true }
    : { href: '/report/', label: '2026 Report' },
];
export const EXPLORE = { href: '/states/', label: 'Explore the data' };

export const PILLARS = [
  { name: 'Policy formulation', max: 3, blurb: 'A state electricity law, passed and aligned with the national framework.' },
  { name: 'Regulatory setup', max: 3, blurb: 'A state commission with tariff and licensing frameworks in place.' },
  { name: 'Infrastructure', max: 3, blurb: 'Generation, transmission and renewable projects on the ground.' },
  { name: 'Market participation', max: 3, blurb: 'Licensed generation, transmission and renewable companies entering.' },
  { name: 'Performance', max: 5, blurb: 'Grid reliance falling, access rising, clean transport taking hold.' },
];
export const MAX_SCORE = 17;
export const MAX_MOBILITY = 4;
// The four things the clean mobility score counts, in the order of each state's mobilityItems.
// Source: the team's database, sheet "state_ranking_clean_mobility".
export const MOBILITY_ITEMS = [
  'EV charging units',
  'Alternative electric transport (tricycles and motorcycles)',
  'EV taxis',
  'CNG buses',
];
export const REGIONS = [
  ['North Central', 'NC'], ['North East', 'NE'], ['North West', 'NW'],
  ['South East', 'SE'], ['South South', 'SS'], ['South West', 'SW'],
];

// Ranks: states with the same score share a rank, so ranks run from 1 to 12.
// No order is invented inside a tie; tied states are listed A to Z.
const levels = [...new Set(rawStates.map((s) => s.score))].sort((a, b) => b - a);
export const STATES = rawStates
  .map((s) => ({
    ...s,
    rank: levels.indexOf(s.score) + 1,
    tied: rawStates.filter((x) => x.score === s.score).length > 1,
    href: `/states/${s.slug}/`,
    longName: s.name === 'FCT' ? 'Federal Capital Territory' : s.name,
  }))
  .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
export const RANKS = levels.length;
export const rankLabel = (s) => (s.tied ? '=' : '') + s.rank;
export const byName = (name) => STATES.find((s) => s.name === name);
export const shade = (value, max) => (0.3 + (0.7 * value) / max).toFixed(2);
export const list = (names) =>
  names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];

export const WIRE = wire;
export const MAP = map;

// Bounding box of a map shape. The shapes only use M (move), l (relative line) and z (close).
export function bbox(d) {
  let x = 0, y = 0, sx = 0, sy = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const mark = () => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  for (const m of d.matchAll(/([Mlz])([^Mlz]*)/g)) {
    const n = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number);
    if (m[1] === 'M') { x = n[0]; y = n[1]; sx = x; sy = y; mark(); for (let i = 2; i < n.length; i += 2) { x = n[i]; y = n[i + 1]; mark(); } }
    else if (m[1] === 'l') { for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; mark(); } }
    else { x = sx; y = sy; }
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
