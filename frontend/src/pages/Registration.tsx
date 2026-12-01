import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { api } from '../api';
import { REG_FIRST, REG_RETURNING } from '../content';
import { useApp, usePageReader } from '../state';
import { useFetch } from '../useFetch';
import type { Department } from '../types';

export default function Registration() {
  const { language: l, speakText, stopSpeech, setFocusDept, voiceKind, setVoiceKind } = useApp();
  const nav = useNavigate();
  const { data: depts } = useFetch<Department[]>(api.departments, 'departments');
  const [kind, setKind] = useState<'first' | 'returning' | null>(null);
  const hi = l === 'hi';
  useEffect(() => { if (voiceKind) { setKind(voiceKind); setVoiceKind(null); } }, [voiceKind, setVoiceKind]);
  const steps = kind ? (kind === 'first' ? REG_FIRST : REG_RETURNING)[hi ? 'hi' : 'en'] : [];
  usePageReader(kind ? steps.map((s, i) => `${i + 1}. ${s}`).join(' ') : (hi ? 'क्या आप पहली बार आए मरीज़ हैं या पहले भी आ चुके हैं? पहली बार, या पहले आ चुका, कहें।' : 'Are you a first-time patient or a returning patient? Say first time, or returning.'));
  const counter = depts?.find((d) => d.kind === 'registration');
  return (
    <div className="max-w-2xl">
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'पंजीकरण सहायता' : 'Registration Assistance'}</h2>
      <p className="mb-4 text-lg">{hi ? 'क्या आप पहली बार आए मरीज़ हैं या पहले भी आ चुके हैं?' : 'Are you a first-time patient or a returning patient?'}</p>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {(['first', 'returning'] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} className={`rounded-2xl p-5 text-xl font-bold ${kind === k ? 'bg-teal-700 text-white' : 'bg-white ring-2 ring-teal-300'}`}>
            {k === 'first' ? (hi ? 'पहली बार' : 'First-time') : (hi ? 'पहले आ चुका' : 'Returning')}
          </button>
        ))}
      </div>
      {kind && (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <ol className="list-decimal space-y-2 pl-6 text-lg">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <p className="mt-2 text-sm text-slate-500">{hi ? 'यह नमूना (सिम्युलेटेड) प्रक्रिया है।' : 'This is a simulated sample procedure.'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => speakText(steps.map((s, i) => `${i + 1}. ${s}`).join(' '), hi ? 'hi' : 'en')} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 font-bold text-white"><Volume2 size={18} /> {hi ? 'सुनें' : 'Read aloud'}</button>
            <button onClick={stopSpeech} className="inline-flex items-center gap-2 rounded-xl bg-slate-700 px-4 py-2 font-bold text-white"><VolumeX size={18} /> {hi ? 'बंद करें' : 'Stop'}</button>
            {counter && <button onClick={() => { setFocusDept(counter); nav('/map'); }} className="rounded-xl bg-amber-500 px-4 py-2 font-bold text-white">{hi ? 'काउंटर नक्शे पर देखें' : 'Show counter on map'}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
