import { Link } from 'react-router-dom';
import { AlertTriangle, Heart, Loader2, Mic, MicOff, RotateCcw, Send, Sparkles, Square, Volume2, VolumeX, Wand2 } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';
import { useApp } from '../state';
import { useFetch } from '../useFetch';
import { voiceMessage } from '../voice';
import type { MapData } from '../types';
import DepartmentCard from '../components/DepartmentCard';
import FloorMap from '../components/FloorMap';

export default function Home() {
  const a = useApp();
  const l = a.language;
  const { data: map } = useFetch<MapData>(api.map, 'map');
  const lastAssistant = [...a.messages].reverse().find((m) => m.role === 'assistant');
  const lastUser = [...a.messages].reverse().find((m) => m.role === 'user');
  const errMsg = a.voiceError ? voiceMessage(a.voiceError, l) : null;
  const suggestions = a.quickReplies.length ? a.quickReplies :
    (l === 'hi' ? ['कार्डियोलॉजी कहाँ है?', 'ब्लड टेस्ट कहाँ होगा?', 'रजिस्ट्रेशन में मदद चाहिए', 'अब मुझे क्या करना है?']
      : ['Where is Cardiology?', 'Where can I get my blood test done?', 'I need help with registration', 'What should I do next?']);
  const chipColors = ['bg-peach', 'bg-sage', 'bg-lavender', 'bg-butter'];

  return (
    <div className="space-y-8">
      {/* ---------- hero ---------- */}
      <section className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="eyebrow mb-3 flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-coral" /> {t(l, 'eyebrow')}</p>
          <h2 className="font-display text-5xl leading-[1.05] text-plum sm:text-6xl">
            {t(l, 'heroLine1')}<br />
            {t(l, 'heroPre')}{' '}
            <span className="swash font-accent italic"><span>{t(l, 'heroWord')}</span></span>{' '}
            {t(l, 'heroPost')}
          </h2>
          <p className="mt-5 max-w-md text-lg font-medium text-plum/80">{t(l, 'heroSub')}</p>
          <div className="mt-6 grid gap-3 border-t-2 border-plum/10 pt-5 sm:grid-cols-3">
            {[{ i: Sparkles, k: 'f1' as const }, { i: Heart, k: 'f2' as const }, { i: Wand2, k: 'f3' as const }].map(({ i: Icon, k }) => (
              <p key={k} className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-plum/80"><Icon size={20} className="shrink-0 text-coral" />{t(l, k)}</p>
            ))}
          </div>
        </div>

        {/* mic card */}
        <div className="relative">
          <div className="absolute -right-2 -top-6 z-20 flex h-28 w-28 rotate-12 items-center justify-center rounded-full border-2 border-plum bg-butter p-2 text-center font-display text-base leading-tight text-plum shadow-pop animate-wiggle">
            {t(l, 'badge')}
          </div>
          <div className="relative rounded-[2rem] bg-white p-6 text-center ring-2 ring-plum shadow-pop-lg">
            <div className="absolute -left-3 -top-3 h-full w-full -z-10 rounded-[2rem] bg-sage" aria-hidden />
            <div className="relative mx-auto h-40 w-40">
              {a.listening && (<>
                <span className="absolute inset-0 animate-ping rounded-full bg-coral/50" />
                <span className="absolute -inset-3 animate-pulse rounded-full bg-butter/60" />
              </>)}
              <button
                onClick={a.listening ? a.stopListening : a.startListening}
                disabled={a.transcribing}
                aria-label={a.listening ? t(l, 'stop') : t(l, 'start')}
                className={`relative z-10 flex h-40 w-40 items-center justify-center rounded-full border-4 border-plum text-plum shadow-pop-lg transition hover:scale-105 disabled:opacity-60 ${a.listening ? 'bg-coral' : 'animate-float bg-butter'}`}>
                {a.transcribing ? <Loader2 size={64} className="animate-spin" /> : a.listening ? <MicOff size={64} /> : <Mic size={64} />}
              </button>
            </div>
            <p className="mt-5 font-display text-2xl text-plum" aria-live="polite">
              {a.transcribing ? t(l, 'transcribing') : a.listening ? t(l, 'listening') : t(l, 'tapToSpeak')}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button onClick={a.startListening} disabled={a.listening || a.transcribing} className="btn-plum"><Mic size={20} /> {t(l, 'start')}</button>
              <button onClick={a.stopListening} disabled={!a.listening} className="btn-ghost"><Square size={18} /> {t(l, 'stop')}</button>
            </div>
            {(a.interim || a.heard) && (
              <p className="mt-4 rounded-2xl bg-lavender/40 p-3 text-lg font-medium"><span className="font-extrabold">{t(l, 'heard')}:</span> “{a.interim || a.heard}”</p>
            )}
            {l === 'hinglish' && <p className="mt-2 text-sm text-plum/70">{t(l, 'hinglishTip')}</p>}
            <label className="mt-4 flex items-center justify-center gap-2 text-base font-bold">
              <input type="checkbox" checked={a.handsFree} onChange={(e) => a.setHandsFree(e.target.checked)} className="h-5 w-5 accent-plum" />
              {t(l, 'handsFree')}
            </label>
            {a.groqAvailable && (
              <label className="mt-2 flex items-center justify-center gap-2 text-base font-bold">
                <input type="checkbox" checked={a.voiceEngine === 'groq'} onChange={(e) => a.setVoiceEngine(e.target.checked ? 'groq' : 'browser')} className="h-5 w-5 accent-plum" />
                {t(l, 'groqVoice')}
              </label>
            )}
            <p className="mt-2 text-sm text-plum/60">{t(l, 'voiceTips')}</p>
          </div>
        </div>
      </section>

      {/* ---------- alerts ---------- */}
      <div className="space-y-3">
        {a.offline && <div className="rounded-2xl bg-butter/40 p-3 font-bold ring-2 ring-butter">{t(l, 'offline')}</div>}
        {a.pendingConfirm && (
          <div className="animate-pop rounded-3xl border-2 border-butter bg-butter/25 p-4">
            <p className="font-extrabold">{t(l, 'confirmQ')}</p>
            <p className="my-2 font-display text-2xl">“{a.pendingConfirm}”</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => a.confirmHeard('send')} className="btn-plum">{t(l, 'yes')}</button>
              <button onClick={() => a.confirmHeard('edit')} className="btn-butter">{t(l, 'edit')}</button>
              <button onClick={() => a.confirmHeard('retry')} className="btn-ghost">{t(l, 'retry')}</button>
            </div>
          </div>
        )}
        {errMsg && (
          <div role="alert" className="animate-pop flex gap-3 rounded-3xl bg-coral/25 p-4 ring-2 ring-coral">
            <AlertTriangle className="shrink-0 text-plum" /> <p className="font-bold">{errMsg}</p>
          </div>
        )}
        {l === 'hi' && a.hindiVoiceMissing && <p className="rounded-2xl bg-butter/30 p-3 text-sm font-medium">{t(l, 'noHindiVoice')}</p>}
      </div>

      {/* ---------- conversation ---------- */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); void a.sendMessage(a.draft); }} className="flex gap-2">
            <input value={a.draft} onChange={(e) => a.setDraft(e.target.value)} maxLength={500}
              placeholder={t(l, 'typeHere')} aria-label={t(l, 'typeHere')}
              className="min-w-0 flex-1 rounded-full border-2 border-plum/40 bg-white px-5 py-3 text-lg placeholder:text-plum/40" />
            <button type="submit" className="btn-plum"><Send size={20} /> {t(l, 'send')}</button>
          </form>
          <div>
            <p className="mb-2 font-accent text-lg italic text-plum/80">{t(l, 'suggestions')}</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s, i) => (
                <button key={s} onClick={() => void a.sendMessage(s)}
                  className={`rounded-full px-4 py-2 font-bold text-plum ring-2 ring-plum/20 transition hover:-translate-y-1 hover:rotate-1 ${chipColors[i % chipColors.length]}`}>{s}</button>
              ))}
            </div>
          </div>
          {lastUser && <p className="rounded-3xl rounded-br-lg bg-lavender/50 p-4 text-lg font-medium">{lastUser.text}</p>}
          {a.loading && <p className="flex items-center gap-2 text-lg font-bold"><Loader2 className="animate-spin" /> {t(l, 'thinking')}</p>}
          {lastAssistant && !a.loading && (
            <div className="animate-pop rounded-3xl rounded-bl-lg bg-white p-5 ring-2 ring-plum shadow-pop">
              <p className="text-xl font-medium leading-relaxed" aria-live="polite">{lastAssistant.text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => a.replayLast()} className="btn-plum"><Volume2 size={20} /> {t(l, 'replay')}</button>
                <button onClick={() => a.replayLast(0.65)} className="btn-butter"><RotateCcw size={20} /> {t(l, 'slowly')}</button>
                <button onClick={a.stopSpeech} disabled={!a.speaking} className="btn-ghost"><VolumeX size={20} /> {t(l, 'stopVoice')}</button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {a.focusDept ? (
            <>
              <DepartmentCard d={a.focusDept} language={l}>
                <Link to="/map" className="btn-plum">{t(l, 'map')}</Link>
              </DepartmentCard>
              {map && <FloorMap data={map} floor={a.focusDept.floor} highlightId={a.focusDept.id} />}
            </>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-plum/30 bg-white/60 p-8 text-center">
              <Sparkles className="mx-auto mb-2 animate-wiggle text-butter" size={36} fill="#F6C94C" />
              <p className="font-display text-2xl">{l === 'hi' ? 'कोई विभाग पूछिए' : 'Ask for a department'}</p>
              <p className="mt-1 font-medium text-plum/70">{l === 'hi' ? 'उसका नक्शा और रास्ता यहाँ दिखेगा।' : 'Its location and route will appear here.'}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
