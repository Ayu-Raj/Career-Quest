import { awards, jobs, skills, type Job } from '../data/resume';
import type { RoomId } from './level';

export type Stop = { kicker: string; title: string; subtitle?: string; text?: string; items?: string[]; tags?: string[] };
export type Theme = { outer: string; mortar: string; inner: string; innerLight: string; wall: string; accent: string; decor: 'server' | 'office' | 'vault' | 'trophy' | 'circuit' };

const skillWords = skills.flatMap((group) => group.items).map((item) => item.toUpperCase());
export const skillChips = skillWords.filter((word) => word.length <= 6);
export const skillCloud = skillWords.filter((word) => word.length > 6 && word.length <= 14);

const jobStops = (job: Job): Stop[] => [
  { kicker: job.dates.toUpperCase(), title: job.role, subtitle: job.company, text: job.intro },
  ...job.highlights.map((highlight) => ({ kicker: 'KEY WORK', title: highlight.title, text: highlight.text, tags: highlight.tags })),
  { kicker: 'MORE IMPACT', title: job.alsoTitle, items: job.alsoDid },
];

export const roomStops: Record<RoomId, Stop[]> = {
  lexisnexis: jobStops(jobs.lexisnexis),
  abhs: jobStops(jobs.abhs),
  skills: skills.map((group) => ({ kicker: 'SKILLS', title: group.group, tags: group.items })),
  awards: awards.map((award) => ({ kicker: award.count ? `AWARD · ${award.count}` : 'AWARD', title: award.title, text: award.detail })),
};

export const roomNames: Record<RoomId, string> = {
  lexisnexis: 'LEXISNEXIS',
  abhs: 'ONEADVANCED',
  skills: 'SKILLS',
  awards: 'AWARDS',
};

export const roomThemes: Record<RoomId, Theme> = {
  lexisnexis: { outer: '#0c1426', mortar: '#091020', inner: '#16243d', innerLight: '#1f3352', wall: '#2d4570', accent: '#5ff0e0', decor: 'server' },
  abhs: { outer: '#24160f', mortar: '#1a0f0a', inner: '#352318', innerLight: '#45301f', wall: '#6b4a35', accent: '#ffc65a', decor: 'office' },
  skills: { outer: '#151129', mortar: '#0e0b1d', inner: '#14102b', innerLight: '#221c46', wall: '#3d3175', accent: '#c08cff', decor: 'circuit' },
  awards: { outer: '#230f20', mortar: '#180a16', inner: '#341830', innerLight: '#45213f', wall: '#7a3b5e', accent: '#ffd54a', decor: 'trophy' },
};
