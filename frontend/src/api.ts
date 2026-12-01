import type { Appointment, ChatResponse, Department, Journey, Lang, MapData } from './types';

const BASE: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(BASE + path, { ...init, signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  departments: () => request<Department[]>('/departments'),
  search: (q: string) => request<Department[]>(`/departments/search?q=${encodeURIComponent(q)}`),
  journey: () => request<Journey>('/patient-journey'),
  appointments: () => request<Appointment[]>('/appointments'),
  map: () => request<MapData>('/hospital/map'),
  chat: (body: { message: string; language: Lang; context: Record<string, unknown> | null }) =>
    request<ChatResponse>('/assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),

  voiceStatus: () => request<{ groq_configured: boolean }>('/voice/status'),
  transcribe: async (blob: Blob, language: Lang): Promise<{ text: string }> => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      const fd = new FormData();
      fd.append('audio', blob, blob.type.includes('mp4') ? 'speech.mp4' : 'speech.webm');
      fd.append('language', language);
      const r = await fetch(BASE + '/voice/transcribe', { method: 'POST', body: fd, signal: ctrl.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()) as { text: string };
    } finally {
      clearTimeout(timer);
    }
  },
};
