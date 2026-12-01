import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { DISCHARGE } from '../content';
import { useApp, usePageReader } from '../state';

export default function Discharge() {
  const { language: l, speakText, stopSpeech } = useApp();
  const hi = l === 'hi';
  const steps = DISCHARGE[hi ? 'hi' : 'en'];
  const all = steps.map((s, i) => `${i + 1}. ${s}`).join(' ');
  usePageReader(all);
  return (
    <div className="max-w-2xl">
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'डिस्चार्ज सहायता' : 'Discharge Assistance'}</h2>
      <p className="mb-4 rounded-lg bg-amber-50 p-2 font-semibold text-amber-900">
        {hi ? 'यह सामान्य नमूना प्रक्रिया है। आपके इलाज से जुड़े निर्देश केवल आपके डॉक्टर या नर्स देंगे।' : 'This is general sample guidance. Instructions about your own treatment come only from your doctor or nurse.'}
      </p>
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 font-bold text-white">{i + 1}</span>
            <p className="flex-1 text-lg">{s}</p>
            <button onClick={() => speakText(s, hi ? 'hi' : 'en')} aria-label="Read this step" className="rounded-lg p-2 text-teal-700 hover:bg-teal-50"><Volume2 /></button>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => speakText(all, hi ? 'hi' : 'en')} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-3 font-bold text-white"><Volume2 size={20} /> {hi ? 'सभी सुनें' : 'Read all aloud'}</button>
        <button onClick={() => speakText(all, hi ? 'hi' : 'en', 0.65)} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-bold ring-1 ring-slate-400"><RotateCcw size={20} /> {hi ? 'धीरे दोहराएँ' : 'Repeat slowly'}</button>
        <button onClick={stopSpeech} className="inline-flex items-center gap-2 rounded-xl bg-slate-700 px-4 py-3 font-bold text-white"><VolumeX size={20} /> {hi ? 'बंद करें' : 'Stop'}</button>
      </div>
    </div>
  );
}
