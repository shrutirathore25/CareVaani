import type { Department, Lang, ReplyLang } from './types';
import { readCache } from './useFetch';

export interface OfflineResult { reply: string; lang: ReplyLang; department: Department | null }

function words(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
}

export function matchDepartment(text: string, depts: Department[]): Department | null {
  const lower = text.toLowerCase();
  const ws = words(text);
  let best: Department | null = null;
  let bestScore = 0;
  for (const d of depts) {
    let score = 0;
    for (const k of d.keywords) {
      const kw = k.toLowerCase();
      const isDev = /[\u0900-\u097F]/.test(kw);
      if (isDev || kw.includes(' ')) { if (lower.includes(kw)) score++; }
      else if (kw.length >= 4) { if (ws.some((w) => w.startsWith(kw))) score++; }
      else if (ws.includes(kw)) score++;
    }
    if (score > bestScore) { best = d; bestScore = score; }
  }
  return best;
}

/** Used when the backend cannot be reached. Only uses the last saved department list. */
export function offlineReply(text: string, language: Lang): OfflineResult {
  const lang: ReplyLang = language === 'hi' || /[\u0900-\u097F]/.test(text) ? 'hi' : 'en';
  const depts = readCache<Department[]>('departments') ?? [];
  const d = matchDepartment(text, depts);
  if (d) {
    const reply = lang === 'hi'
      ? `(ऑफ़लाइन मोड) ${d.name_hi} ब्लॉक ${d.block}, ${d.floor_label} में है, ${d.landmark_hi}।`
      : `(Offline mode) ${d.name} is located in Block ${d.block}, ${d.floor_label}, ${d.landmark}.`;
    return { reply, lang, department: d };
  }
  const reply = lang === 'hi'
    ? 'सर्वर से संपर्क नहीं हो पा रहा है। कृपया विभाग सूची देखें या अस्पताल स्टाफ से पूछें।'
    : 'I cannot reach the server right now. Please use the Departments page or ask the hospital staff.';
  return { reply, lang, department: null };
}
