import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Volume2 } from 'lucide-react';
import { api } from '../api';
import { useFetch } from '../useFetch';
import { useApp, usePageReader } from '../state';
import { matchDepartment } from '../offline';
import type { Department } from '../types';
import DepartmentCard from '../components/DepartmentCard';

export default function Directory() {
  const { language: l, setFocusDept, speakText, voiceSearch, setVoiceSearch } = useApp();
  const nav = useNavigate();
  const { data, error } = useFetch<Department[]>(api.departments, 'departments');
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Department[] | null>(null);

  useEffect(() => { if (voiceSearch) { setQ(voiceSearch); setVoiceSearch(''); } }, [voiceSearch, setVoiceSearch]);
  useEffect(() => {
    if (!q.trim()) { setResults(null); return; }
    const id = setTimeout(() => {
      api.search(q.trim()).then(setResults).catch(() => {
        // offline: filter the saved list locally
        const m = data?.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) || d.name_hi.includes(q)) ?? [];
        const k = data ? matchDepartment(q, data) : null;
        setResults(k && !m.includes(k) ? [k, ...m] : m);
      });
    }, 250);
    return () => clearTimeout(id);
  }, [q, data]);

  const list = results ?? data ?? [];
  const hi = l === 'hi';
  usePageReader(list.length ? list.slice(0, 6).map((d) => (hi ? `${d.name_hi}, ब्लॉक ${d.block}, ${d.floor_label}` : `${d.name}, Block ${d.block}, ${d.floor_label}`)).join('. ') : null);
  return (
    <div>
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'विभाग सूची' : 'Department Directory'}</h2>
      <p className="mb-3 text-sm text-slate-500">{hi ? 'नमूना (सिम्युलेटेड) अस्पताल डेटा' : 'Simulated sample hospital data'}</p>
      {error && <p className="mb-3 rounded-lg bg-amber-100 p-2 font-semibold text-amber-900">{hi ? 'सर्वर नहीं मिला, सहेजी हुई सूची दिख रही है।' : 'Server not reachable, showing saved list.'}</p>}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3.5 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? 'विभाग खोजें (जैसे: हृदय, लैब)' : 'Search (e.g. heart, lab, x-ray)'}
          aria-label="Search departments" className="w-full rounded-xl border-2 border-slate-300 py-3 pl-11 pr-4 text-lg" />
      </div>
      {list.length === 0 && <p className="text-lg">{hi ? 'यह विभाग सूची में उपलब्ध नहीं है।' : 'No matching department found in the directory.'}</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <DepartmentCard key={d.id} d={d} language={l}>
            <button onClick={() => { setFocusDept(d); nav('/map'); }} className="rounded-xl bg-amber-500 px-4 py-2 font-bold text-white">{hi ? 'नक्शे पर देखें' : 'Show on map'}</button>
            <button onClick={() => speakText(hi ? `${d.name_hi} ब्लॉक ${d.block}, ${d.floor_label}, ${d.landmark_hi}` : `${d.name}, Block ${d.block}, ${d.floor_label}, ${d.landmark}`, hi ? 'hi' : 'en')}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 font-bold text-white"><Volume2 size={18} /> {hi ? 'सुनें' : 'Listen'}</button>
          </DepartmentCard>
        ))}
      </div>
    </div>
  );
}
