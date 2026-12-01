import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { api } from '../api';
import { useApp, usePageReader } from '../state';
import { useFetch } from '../useFetch';
import type { Department, Journey as J } from '../types';

export default function Journey() {
  const { language: l, sendMessage, setFocusDept } = useApp();
  const nav = useNavigate();
  const { data, error } = useFetch<J>(api.journey, 'journey');
  const { data: depts } = useFetch<Department[]>(api.departments, 'departments');
  const hi = l === 'hi';
  usePageReader(data ? data.steps.map((s) => `${s.step_order}. ${hi ? s.title_hi : s.title}: ${s.status === 'completed' ? (hi ? 'पूरा हुआ' : 'completed') : s.status === 'current' ? (hi ? 'अभी यहाँ' : 'current step') : (hi ? 'आगे' : 'upcoming')}.`).join(' ') : null);
  if (!data) return <p className="text-lg">{error ? (hi ? 'यात्रा जानकारी उपलब्ध नहीं है।' : 'Journey data not available.') : '…'}</p>;
  return (
    <div className="max-w-2xl">
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'मेरी अस्पताल यात्रा' : 'My Hospital Journey'}</h2>
      <p className="mb-4 text-sm text-slate-500">{hi ? 'नमूना (सिम्युलेटेड) मरीज़ यात्रा' : 'Simulated sample patient journey'}</p>
      <ol className="space-y-3">
        {data.steps.map((s) => {
          const d = depts?.find((x) => x.id === s.department_id);
          const cur = s.status === 'current';
          return (
            <li key={s.step_order} className={`flex gap-3 rounded-2xl p-4 ring-2 ${cur ? 'bg-amber-50 ring-amber-400' : s.status === 'completed' ? 'bg-teal-50 ring-teal-200' : 'bg-white ring-slate-200'}`}>
              <div className="pt-1">
                {s.status === 'completed' ? <CheckCircle2 className="text-teal-600" size={30} /> : cur ? <Loader2 className="text-amber-600" size={30} /> : <Circle className="text-slate-400" size={30} />}
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">{s.step_order}. {hi ? s.title_hi : s.title}
                  <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-sm font-semibold ring-1 ring-slate-300">
                    {s.status === 'completed' ? (hi ? 'पूरा हुआ' : 'Completed') : cur ? (hi ? 'अभी यहाँ' : 'Current') : (hi ? 'आगे' : 'Upcoming')}
                  </span></p>
                <p className="text-slate-600">{s.description}</p>
                {d && <button onClick={() => { setFocusDept(d); nav('/map'); }} className="mt-2 rounded-lg bg-white px-3 py-1 font-semibold text-teal-800 ring-1 ring-teal-300">
                  {hi ? `${d.name_hi}: नक्शा देखें` : `${d.name}: view on map`}</button>}
              </div>
            </li>
          );
        })}
      </ol>
      <button onClick={() => { void sendMessage(hi ? 'अब मुझे क्या करना है?' : 'What should I do next?'); nav('/'); }}
        className="mt-5 rounded-xl bg-teal-700 px-5 py-3 text-lg font-bold text-white">{hi ? 'अब मुझे क्या करना है?' : 'What should I do next?'}</button>
    </div>
  );
}
