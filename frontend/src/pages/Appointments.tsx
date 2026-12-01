import { CalendarDays, Clock, Stethoscope, Volume2 } from 'lucide-react';
import { api } from '../api';
import { useApp, usePageReader } from '../state';
import { useFetch } from '../useFetch';
import type { Appointment } from '../types';

export default function Appointments() {
  const { language: l, speakText } = useApp();
  const { data, error } = useFetch<Appointment[]>(api.appointments, 'appointments');
  const hi = l === 'hi';
  const fmt = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  usePageReader(data ? data.map((a) => `${fmt(a.date)}, ${a.time}, ${a.department_name}, ${a.doctor}. ${a.reminder}`).join(' . ') : null);
  if (!data) return <p className="text-lg">{error ? (hi ? 'अपॉइंटमेंट उपलब्ध नहीं हैं।' : 'Appointments not available.') : '…'}</p>;
  return (
    <div className="max-w-2xl">
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'अपॉइंटमेंट और रिमाइंडर' : 'Appointments and Reminders'}</h2>
      <p className="mb-4 rounded-lg bg-amber-50 p-2 font-semibold text-amber-900">{hi ? 'ये नमूना (सिम्युलेटेड) रिकॉर्ड हैं, असली अपॉइंटमेंट नहीं।' : 'These are simulated sample records, not real appointments.'}</p>
      <div className="space-y-3">
        {data.map((a) => (
          <div key={a.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="text-teal-700" /> {fmt(a.date)} <Clock className="ml-2 text-teal-700" /> {a.time}</p>
            <p className="mt-1 flex items-center gap-2 font-semibold"><Stethoscope className="text-teal-700" /> {a.department_name} · {a.doctor}</p>
            <p className="mt-1 text-slate-600">🔔 {a.reminder}</p>
            <button onClick={() => speakText(`${fmt(a.date)}, ${a.time}, ${a.department_name}, ${a.doctor}. ${a.reminder}`, hi ? 'hi' : 'en')}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 font-bold text-white"><Volume2 size={18} /> {hi ? 'सुनें' : 'Read aloud'}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
