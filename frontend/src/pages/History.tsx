import { Trash2, Volume2 } from 'lucide-react';
import { useApp, usePageReader } from '../state';

export default function History() {
  const { language: l, messages, clearHistory, speakText } = useApp();
  const hi = l === 'hi';
  usePageReader(messages.filter((m) => m.role === 'assistant').slice(-3).map((m) => m.text).join(' ') || null);
  return (
    <div className="max-w-2xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-2xl font-extrabold text-teal-800">{hi ? 'बातचीत का इतिहास' : 'Conversation History'}</h2>
        {messages.length > 0 && <button onClick={clearHistory} className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-bold ring-1 ring-slate-400"><Trash2 size={18} /> {hi ? 'मिटाएँ' : 'Clear'}</button>}
      </div>
      {messages.length === 0 && <p className="text-lg">{hi ? 'अभी कोई बातचीत नहीं है।' : 'No conversation yet.'}</p>}
      <ul className="space-y-2">
        {messages.map((m) => (
          <li key={m.id} className={`rounded-2xl p-3 ${m.role === 'user' ? 'bg-slate-200' : 'bg-white ring-1 ring-teal-200'}`}>
            <p className="text-sm font-bold text-slate-500">{m.role === 'user' ? (hi ? 'आप' : 'You') : 'CareVaani'} · {new Date(m.time).toLocaleTimeString()}</p>
            <p className="text-lg">{m.text}</p>
            {m.role === 'assistant' && <button onClick={() => speakText(m.text, m.lang ?? 'en')} className="mt-1 inline-flex items-center gap-1 font-semibold text-teal-700"><Volume2 size={16} /> {hi ? 'सुनें' : 'Replay'}</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
