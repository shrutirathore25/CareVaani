export type Lang = 'en' | 'hi' | 'hinglish';
export type ReplyLang = 'en' | 'hi';

export interface Department {
  id: number; name: string; name_hi: string; kind: string; block: string; floor: number; floor_label: string;
  landmark: string; landmark_hi: string; description: string; keywords: string[];
  map_x: number; map_y: number; map_w: number; map_h: number;
}
export interface Highlight { department_id: number; floor: number; block: string }
export interface ChatResponse {
  reply: string; language: ReplyLang; intent: string; department: Department | null; highlight: Highlight | null;
  quick_replies: string[]; context: Record<string, unknown> | null; source: 'rules' | 'groq';
}
export interface JourneyStep {
  step_order: number; title: string; title_hi: string; status: 'completed' | 'current' | 'upcoming';
  department_id: number | null; description: string;
}
export interface Journey { simulated: boolean; steps: JourneyStep[]; current_step: number | null }
export interface Appointment {
  id: number; date: string; time: string; department_id: number; department_name: string; doctor: string;
  reminder: string; is_simulated: boolean;
}
export interface MapData {
  simulated: boolean; view_box: number[];
  blocks: { id: string; name: string; x: number; y: number; w: number; h: number }[];
  floors: { floor: number; label: string }[];
  entrance: { block: string; floor: number; x: number; y: number; label: string };
  rooms: Department[];
}
export interface Message {
  id: string; role: 'user' | 'assistant'; text: string; time: number; lang?: ReplyLang; intent?: string; source?: string;
}
