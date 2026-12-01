import { NavLink, Route, Routes } from 'react-router-dom';
import { Building2, CalendarDays, ClipboardList, FileCheck2, History as HistoryIcon, Home as HomeIcon, Map as MapIcon, Phone, Route as RouteIcon, Sparkles } from 'lucide-react';
import { Mic, MicOff } from 'lucide-react';
import { useApp } from './state';
import { t } from './i18n';
import type { Lang } from './types';
import Home from './pages/Home';
import Directory from './pages/Directory';
import MapPage from './pages/MapPage';
import Journey from './pages/Journey';
import Appointments from './pages/Appointments';
import Registration from './pages/Registration';
import Discharge from './pages/Discharge';
import History from './pages/History';

const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' }, { id: 'hi', label: 'हिंदी' }, { id: 'hinglish', label: 'Hinglish' },
];

export default function App() {
  const { language, setLanguage, voiceActive, listening, transcribing, speaking, startListening, stopListening, notice, heard } = useApp();
  const micState = transcribing ? (language === 'hi' ? 'समझ रहा हूँ…' : 'Understanding…') : listening ? (language === 'hi' ? 'सुन रहा हूँ' : 'Listening') : speaking ? (language === 'hi' ? 'बोल रहा हूँ' : 'Speaking') : voiceActive ? (language === 'hi' ? 'तैयार' : 'Ready') : (language === 'hi' ? 'आवाज़ से चलाएँ' : 'Voice control');
  const nav = [
    { to: '/', key: 'home', icon: HomeIcon }, { to: '/directory', key: 'directory', icon: Building2 },
    { to: '/map', key: 'map', icon: MapIcon }, { to: '/journey', key: 'journey', icon: RouteIcon },
    { to: '/appointments', key: 'appointments', icon: CalendarDays }, { to: '/registration', key: 'registration', icon: ClipboardList },
    { to: '/discharge', key: 'discharge', icon: FileCheck2 }, { to: '/history', key: 'history', icon: HistoryIcon },
  ] as const;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* soft colour blobs */}
      <div aria-hidden className="pointer-events-none absolute -left-32 top-48 -z-0 h-80 w-80 rounded-full bg-sage/60 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-24 -z-0 h-72 w-72 rounded-full bg-peach/70 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-40 left-1/3 -z-0 h-72 w-72 rounded-full bg-lavender/40 blur-3xl" />

      <div className="relative z-10 bg-coral px-4 py-1.5 text-center text-sm font-extrabold text-plum">
        <Phone size={14} className="mr-1 inline" /> {t(language, 'emergency')}
      </div>

      <header className="sticky top-0 z-30 border-b-2 border-plum/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <h1 className="font-display text-4xl leading-none text-plum">care<span className="text-coral">vaani</span></h1>
              <Sparkles size={22} className="absolute -right-6 -top-2 animate-wiggle text-butter" fill="#F6C94C" />
            </div>
            <p className="hidden max-w-[16rem] font-accent text-sm italic leading-tight text-plum/70 sm:block">{t(language, 'tagline')}</p>
          </div>
          <button onClick={voiceActive ? stopListening : startListening} aria-pressed={voiceActive}
            className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold ring-2 ring-plum transition ${voiceActive ? 'bg-coral text-plum' : 'bg-butter text-plum'} ${listening ? 'animate-pulse' : ''}`}>
            {voiceActive ? <MicOff size={20} /> : <Mic size={20} />} {micState}
          </button>
          <div role="group" aria-label={t(language, 'language')} className="flex gap-1 rounded-full bg-white p-1 ring-2 ring-plum/20">
            {LANGS.map((l) => (
              <button key={l.id} onClick={() => setLanguage(l.id)} aria-pressed={language === l.id}
                className={`rounded-full px-4 py-2 font-bold transition ${language === l.id ? 'bg-plum text-cream shadow-pop' : 'text-plum hover:bg-butter/60'}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-3 pb-3">
          {nav.map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-bold transition ${isActive ? 'bg-butter text-plum ring-2 ring-plum shadow-pop' : 'bg-white/70 text-plum ring-2 ring-plum/10 hover:-translate-y-0.5 hover:bg-peach/60'}`}>
              <Icon size={20} /> {t(language, key)}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/registration" element={<Registration />} />
          <Route path="/discharge" element={<Discharge />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>

      {(notice || (voiceActive && heard)) && (
        <div aria-live="polite" className="fixed bottom-4 left-1/2 z-40 max-w-[90vw] -translate-x-1/2 rounded-full bg-plum px-5 py-3 text-center font-bold text-cream shadow-pop-lg">
          {notice ?? `“${heard}”`}
        </div>
      )}

      <footer className="relative z-10 mt-16 bg-plum px-4 pb-8 pt-8 text-center text-sm font-medium text-cream/90">
        <div className="scallop-top" />
        {t(language, 'safety')}
      </footer>
    </div>
  );
}
