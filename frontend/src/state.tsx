import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from './api';
import { HELP_TEXT, PAGE_NAME, PAGE_PATH, parseCommand, type Command } from './commands';
import { offlineReply } from './offline';
import type { Department, Lang, Message, ReplyLang } from './types';
import {
  canRecord, hasVoice, recLang, speak, speechRecognitionCtor, startRecording, stopSpeaking, type RecorderHandle,
} from './voice';

const WELCOME = {
  en: 'Welcome to CareVaani! I can help you find hospital departments, understand registration, and manage your hospital journey. How can I help you today?',
  hi: 'केयरवाणी में आपका स्वागत है! मैं आपको अस्पताल के विभाग ढूँढने, पंजीकरण समझने और अपनी अस्पताल यात्रा संभालने में मदद कर सकता हूँ। मैं आपकी कैसे मदद करूँ?',
};

// Listening times. The "silence" timer only starts AFTER you begin speaking.
const START_WAIT_MS = 12000;   // how long we wait for you to start talking
const SILENCE_MS = 3500;       // pause allowed between words once you are speaking
const MAX_LISTEN_MS = 30000;
const ENDING = /\b(thank you|thanks|thank u|bye|goodbye|that is all|that's all|dhanyavad|shukriya|alvida)\b|धन्यवाद|शुक्रिया|अलविदा|बस इतना ही/i;

export type VoiceEngine = 'browser' | 'groq';

interface Ctx {
  language: Lang; setLanguage: (l: Lang) => void;
  messages: Message[]; clearHistory: () => void;
  sendMessage: (t: string) => Promise<void>; loading: boolean; offline: boolean; quickReplies: string[];
  focusDept: Department | null; setFocusDept: (d: Department | null) => void;
  listening: boolean; transcribing: boolean; interim: string; heard: string; voiceError: string | null;
  pendingConfirm: string | null; confirmHeard: (action: 'send' | 'edit' | 'retry') => void;
  draft: string; setDraft: (s: string) => void;
  startListening: () => void; stopListening: () => void;
  speaking: boolean; speakText: (text: string, lang?: ReplyLang, rate?: number) => void; stopSpeech: () => void;
  replayLast: (rate?: number) => void; autoSpeak: boolean; setAutoSpeak: (b: boolean) => void;
  hindiVoiceMissing: boolean; welcomeText: string; replayWelcome: () => void;
  // hands-free + engine
  handsFree: boolean; setHandsFree: (b: boolean) => void;
  voiceEngine: VoiceEngine; setVoiceEngine: (e: VoiceEngine) => void; groqAvailable: boolean;
  voiceActive: boolean;                       // a voice session is running (mic stays on across pages)
  notice: string | null;                      // short "what I did" message for the screen
  // site-wide voice control
  registerReader: (text: string | null) => void;
  voiceSearch: string; setVoiceSearch: (s: string) => void;
  voiceKind: 'first' | 'returning' | null; setVoiceKind: (k: 'first' | 'returning' | null) => void;
}

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
};

/** Pages call this with the text that "read this page" should speak. */
export function usePageReader(text: string | null) {
  const { registerReader } = useApp();
  useEffect(() => {
    registerReader(text);
    return () => registerReader(null);
  }, [text, registerReader]);
}

const load = <T,>(key: string, fallback: T): T => {
  try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fallback; } catch { return fallback; }
};
const save = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

interface Capture { text?: string; error?: string; conf?: number }

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [language, setLang] = useState<Lang>(() => load<Lang>('cv_lang', 'en'));
  const [messages, setMessages] = useState<Message[]>(() => load<Message[]>('cv_msgs', []));
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [focusDept, setFocusDept] = useState<Department | null>(null);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [interim, setInterim] = useState('');
  const [heard, setHeard] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [hindiVoiceMissing, setHindiVoiceMissing] = useState(false);
  const [handsFree, setHandsFreeState] = useState<boolean>(() => load<boolean>('cv_handsfree', true));
  const [engineSaved, setEngineSaved] = useState<VoiceEngine | null>(() => load<VoiceEngine | null>('cv_engine', null));
  const [groqAvailable, setGroqAvailable] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [wantRelisten, setWantRelisten] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [voiceSearch, setVoiceSearch] = useState('');
  const [voiceKind, setVoiceKind] = useState<'first' | 'returning' | null>(null);

  const voiceEngine: VoiceEngine = groqAvailable && canRecord() ? (engineSaved ?? 'groq') : 'browser';

  // refs hold the latest values so long-running voice callbacks never use stale state
  const ctxRef = useRef<Record<string, unknown> | null>(null);
  const recRef = useRef<any>(null);
  const recorderRef = useRef<RecorderHandle | null>(null);
  const cancelRef = useRef(false);
  const sessionRef = useRef(false);
  const emptyStreak = useRef(0);
  const langRef = useRef(language);
  const autoSpeakRef = useRef(autoSpeak);
  const handsFreeRef = useRef(handsFree);
  const engineRef = useRef<VoiceEngine>(voiceEngine);
  const groqRef = useRef(groqAvailable);
  const speakingRef = useRef(false);
  const lastSpokenRef = useRef<{ text: string; lang: ReplyLang } | null>(null);
  const pathRef = useRef(location.pathname);
  const focusRef = useRef<Department | null>(null);
  const messagesRef = useRef<Message[]>(messages);
  const readerRef = useRef<string | null>(null);
  const pendingReadRef = useRef(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  langRef.current = language;
  autoSpeakRef.current = autoSpeak;
  handsFreeRef.current = handsFree;
  engineRef.current = voiceEngine;
  groqRef.current = groqAvailable;
  pathRef.current = location.pathname;
  focusRef.current = focusDept;
  messagesRef.current = messages;

  const welcomeText = language === 'hi' ? WELCOME.hi : WELCOME.en;

  useEffect(() => save('cv_lang', language), [language]);
  useEffect(() => save('cv_msgs', messages.slice(-100)), [messages]);
  useEffect(() => save('cv_handsfree', handsFree), [handsFree]);
  useEffect(() => save('cv_engine', engineSaved), [engineSaved]);

  const setHandsFree = useCallback((b: boolean) => setHandsFreeState(b), []);
  const setVoiceEngine = useCallback((e: VoiceEngine) => setEngineSaved(e), []);

  const showNotice = useCallback((text: string) => {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }, []);

  // prime the offline cache, detect installed voices, and ask the backend whether the Groq key is set
  useEffect(() => {
    api.departments().then((d) => save('cv_cache_departments', d)).catch(() => {});
    api.voiceStatus().then((s) => setGroqAvailable(!!s.groq_configured)).catch(() => setGroqAvailable(false));
    const check = () => setHindiVoiceMissing(!hasVoice('hi-IN'));
    check();
    if ('speechSynthesis' in window) window.speechSynthesis.addEventListener('voiceschanged', check);
    return () => { if ('speechSynthesis' in window) window.speechSynthesis.removeEventListener('voiceschanged', check); };
  }, []);

  // ---------------------------------------------------------------- speaking
  const speakText = useCallback((text: string, lang?: ReplyLang, rate?: number, track = true) => {
    const l: ReplyLang = lang ?? (langRef.current === 'hi' ? 'hi' : 'en');
    if (track) lastSpokenRef.current = { text, lang: l };
    speak(text, l, {
      rate,
      onStart: () => { speakingRef.current = true; setSpeaking(true); },
      onEnd: () => { speakingRef.current = false; setSpeaking(false); },
    });
  }, []);

  const stopSpeech = useCallback(() => { stopSpeaking(); speakingRef.current = false; setSpeaking(false); }, []);

  /** Short spoken confirmation such as "Opening the map". It is not remembered for "repeat". */
  const say = useCallback((en: string, hi: string) => {
    const isHi = langRef.current === 'hi';
    showNotice(isHi ? hi : en);
    if (autoSpeakRef.current) speakText(isHi ? hi : en, isHi ? 'hi' : 'en', undefined, false);
  }, [showNotice, speakText]);

  const addMessage = useCallback((m: Omit<Message, 'id' | 'time'>) => {
    setMessages((prev) => [...prev, { ...m, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, time: Date.now() }]);
  }, []);

  // ---------------------------------------------------------------- assistant chat
  const sendChat = useCallback(async (text: string, opts: { fromVoice?: boolean; stayOnPage?: boolean } = {}) => {
    const t = text.trim();
    if (!t) return;
    stopSpeech();
    setDraft('');
    setPendingConfirm(null);
    addMessage({ role: 'user', text: t });
    setLoading(true);
    // the answer card lives on the home screen, so bring voice users there
    if (opts.fromVoice && !opts.stayOnPage && pathRef.current !== '/') navigate('/');
    try {
      const res = await api.chat({ message: t, language: langRef.current, context: ctxRef.current });
      ctxRef.current = res.context ?? null;
      setOffline(false);
      addMessage({ role: 'assistant', text: res.reply, lang: res.language, intent: res.intent, source: res.source });
      setQuickReplies(res.quick_replies ?? []);
      if (res.department) setFocusDept(res.department);
      if (autoSpeakRef.current) speakText(res.reply, res.language);
    } catch {
      setOffline(true);
      const off = offlineReply(t, langRef.current);
      ctxRef.current = null;
      addMessage({ role: 'assistant', text: off.reply, lang: off.lang, intent: 'offline', source: 'offline' });
      setQuickReplies([]);
      if (off.department) setFocusDept(off.department);
      if (autoSpeakRef.current) speakText(off.reply, off.lang);
    } finally {
      setLoading(false);
    }
  }, [addMessage, navigate, speakText, stopSpeech]);

  const sendMessage = useCallback((text: string) => sendChat(text), [sendChat]);

  // ---------------------------------------------------------------- page reader
  const readPageNow = useCallback((): boolean => {
    let text = readerRef.current;
    if (!text && pathRef.current === '/') {
      text = [...messagesRef.current].reverse().find((m) => m.role === 'assistant')?.text ?? null;
    }
    if (!text) return false;
    stopSpeech();
    speakText(text, langRef.current === 'hi' ? 'hi' : 'en');
    return true;
  }, [speakText, stopSpeech]);

  const registerReader = useCallback((text: string | null) => {
    readerRef.current = text;
    if (text && pendingReadRef.current) {     // "read my appointments" from another page: read once the page is ready
      pendingReadRef.current = false;
      setTimeout(() => { readPageNow(); }, 350);
    }
  }, [readPageNow]);

  // ---------------------------------------------------------------- voice commands
  const runCommand = useCallback(async (cmd: Command) => {
    const isHi = langRef.current === 'hi';
    switch (cmd.type) {
      case 'nav': {
        const name = PAGE_NAME[cmd.page];
        navigate(PAGE_PATH[cmd.page]);
        window.scrollTo({ top: 0 });
        if (cmd.read) {
          pendingReadRef.current = true;
          setTimeout(() => { if (pendingReadRef.current) { pendingReadRef.current = false; say('There is nothing to read yet.', 'अभी पढ़ने के लिए कुछ नहीं है।'); } }, 6000);
          showNotice(isHi ? `${name.hi} खुल रहा है…` : `Opening ${name.en}…`);
        } else {
          say(`Opening ${name.en}.`, `${name.hi} खोल रहा हूँ।`);
        }
        return;
      }
      case 'repeat': {
        const last = lastSpokenRef.current;
        if (!last) { say('There is nothing to repeat yet.', 'अभी दोहराने के लिए कुछ नहीं है।'); return; }
        stopSpeech();
        showNotice(cmd.slow ? (isHi ? 'धीरे दोहरा रहा हूँ…' : 'Repeating slowly…') : (isHi ? 'दोहरा रहा हूँ…' : 'Repeating…'));
        speakText(last.text, last.lang, cmd.slow ? 0.65 : undefined);
        return;
      }
      case 'stop':
        stopSpeech(); showNotice(isHi ? 'आवाज़ बंद।' : 'Stopped speaking.');
        return;
      case 'micOff':
        sessionRef.current = false; setVoiceActive(false);
        say('Voice control is off. Tap the microphone to start again.', 'वॉइस कंट्रोल बंद है। फिर शुरू करने के लिए माइक दबाएँ।');
        return;
      case 'directions': {
        const d = focusRef.current;
        if (!d) { say('Please ask for a department first, for example: where is Cardiology.', 'पहले किसी विभाग के बारे में पूछिए, जैसे: कार्डियोलॉजी कहाँ है।'); return; }
        navigate('/map');
        await sendChat(isHi ? `${d.name_hi} का रास्ता बताओ` : `Directions to ${d.name}`, { fromVoice: true, stayOnPage: true });
        return;
      }
      case 'lang': {
        langRef.current = cmd.lang;
        setLang(cmd.lang);
        setVoiceError(null);
        const hiNow = cmd.lang === 'hi';
        const msg = hiNow ? 'ठीक है, अब हिंदी में बोलूँगा।' : cmd.lang === 'hinglish' ? 'Okay, Hinglish mode on. I will reply in simple English.' : 'Okay, switching to English.';
        showNotice(msg);
        if (autoSpeakRef.current) speakText(msg, hiNow ? 'hi' : 'en', undefined, false);
        return;
      }
      case 'scroll': {
        const h = window.innerHeight * 0.7;
        if (cmd.dir === 'down') window.scrollBy({ top: h, behavior: 'smooth' });
        else if (cmd.dir === 'up') window.scrollBy({ top: -h, behavior: 'smooth' });
        else if (cmd.dir === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
        else window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        showNotice(isHi ? 'स्क्रॉल कर रहा हूँ…' : 'Scrolling…');
        return;
      }
      case 'back':
        navigate(-1); say('Going back.', 'पीछे जा रहा हूँ।');
        return;
      case 'readPage':
        if (!readPageNow()) say('There is nothing to read on this page.', 'इस पेज पर पढ़ने के लिए कुछ नहीं है।');
        return;
      case 'search':
        setVoiceSearch(cmd.q);
        navigate('/directory');
        say(`Searching departments for ${cmd.q}.`, `विभागों में ${cmd.q} खोज रहा हूँ।`);
        return;
      case 'regKind':
        setVoiceKind(cmd.kind);
        if (pathRef.current !== '/registration') navigate('/registration');
        pendingReadRef.current = true;
        setTimeout(() => { pendingReadRef.current = false; }, 6000);
        showNotice(isHi ? 'पंजीकरण के चरण…' : 'Registration steps…');
        return;
      case 'help':
        stopSpeech();
        showNotice(isHi ? 'आप क्या बोल सकते हैं' : 'What you can say');
        if (autoSpeakRef.current) speakText(isHi ? HELP_TEXT.hi : HELP_TEXT.en, isHi ? 'hi' : 'en', undefined, false);
        return;
    }
  }, [navigate, readPageNow, say, sendChat, showNotice, speakText, stopSpeech]);

  // ---------------------------------------------------------------- listening
  const captureBrowser = useCallback((): Promise<Capture> => new Promise((resolve) => {
    const SR = speechRecognitionCtor();
    if (!SR) { resolve({ error: 'unsupported' }); return; }
    const t0 = Date.now();
    let attempts = 0;
    let finalText = '';
    let confSum = 0;
    let confCount = 0;
    let errored: string | null = null;
    let spoke = false;
    let silenceTimer: ReturnType<typeof setTimeout> | undefined;
    const startTimer = setTimeout(() => { try { recRef.current?.stop(); } catch { /* ignore */ } }, START_WAIT_MS);
    const maxTimer = setTimeout(() => { try { recRef.current?.stop(); } catch { /* ignore */ } }, MAX_LISTEN_MS);
    const armSilence = () => {
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => { try { recRef.current?.stop(); } catch { /* ignore */ } }, SILENCE_MS);
    };
    const run = () => {
      attempts++;
      const rec = new SR();
      recRef.current = rec;
      rec.lang = recLang(langRef.current);
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onresult = (e: any) => {
        spoke = true;
        clearTimeout(startTimer);             // you started talking: only the pause timer counts now
        let interimText = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) { finalText += r[0].transcript + ' '; confSum += r[0].confidence || 1; confCount++; }
          else interimText += r[0].transcript;
        }
        setInterim((finalText + interimText).trim());
        armSilence();
      };
      rec.onerror = (e: any) => { errored = e.error || 'unclear'; };
      rec.onend = () => {
        const text = finalText.trim();
        // Chrome sometimes closes the session early with nothing heard: quietly try again while we still have time
        if (!text && !errored && !spoke && !cancelRef.current && attempts < 3 && Date.now() - t0 < START_WAIT_MS - 1500) {
          try { run(); return; } catch { /* fall through */ }
        }
        clearTimeout(startTimer); clearTimeout(maxTimer); clearTimeout(silenceTimer);
        recRef.current = null;
        setListening(false); setInterim('');
        if (errored && !text) resolve({ error: errored });
        else if (!text) resolve({ error: 'no-speech' });
        else resolve({ text, conf: confCount ? confSum / confCount : 1 });
      };
      try { rec.start(); } catch { clearTimeout(startTimer); clearTimeout(maxTimer); setListening(false); resolve({ error: 'unclear' }); }
    };
    run();
  }), []);

  const captureGroq = useCallback(async (): Promise<Capture> => {
    const handle = startRecording({ startWaitMs: START_WAIT_MS, silenceMs: SILENCE_MS, maxMs: MAX_LISTEN_MS });
    recorderRef.current = handle;
    setListening(true);
    let blob: Blob | null = null;
    try {
      blob = (await handle.result).blob;
    } catch (e: any) {
      recorderRef.current = null; setListening(false);
      return { error: e?.message === 'audio-capture' ? 'audio-capture' : 'not-allowed' };
    }
    recorderRef.current = null;
    setListening(false);
    if (!blob || cancelRef.current) return { error: cancelRef.current ? 'aborted' : 'no-speech' };
    setTranscribing(true);
    try {
      const { text } = await api.transcribe(blob, langRef.current);
      const clean = (text ?? '').trim();
      return clean ? { text: clean, conf: 1 } : { error: 'no-speech' };
    } catch {
      return { error: 'groq-failed' };
    } finally {
      setTranscribing(false);
    }
  }, []);

  const handleUtterance = useCallback(async (text: string, conf: number) => {
    setHeard(text);
    const cmd = parseCommand(text);
    if (cmd) {
      await runCommand(cmd);
    } else if (conf < 0.6) {
      setPendingConfirm(text);              // misrecognition guard: confirm before acting
      sessionRef.current = false; setVoiceActive(false);
      return;
    } else {
      await sendChat(text, { fromVoice: true });
    }
    if (ENDING.test(text)) { sessionRef.current = false; setVoiceActive(false); return; }
    if (sessionRef.current && handsFreeRef.current) setWantRelisten(true);
    else { sessionRef.current = false; setVoiceActive(false); }
  }, [runCommand, sendChat]);

  const beginListen = useCallback(async () => {
    if (recRef.current || recorderRef.current) return;
    cancelRef.current = false;
    stopSpeech();
    setVoiceError(null); setInterim(''); setPendingConfirm(null);
    let useGroq = engineRef.current === 'groq';
    if (!useGroq && !speechRecognitionCtor()) {
      if (groqRef.current && canRecord()) useGroq = true;
      else { setVoiceError('unsupported'); sessionRef.current = false; setVoiceActive(false); return; }
    }
    let r = useGroq ? await captureGroq() : await captureBrowser();
    // the browser's speech service was unreachable: switch to Groq automatically if it is set up
    if (!useGroq && (r.error === 'network' || r.error === 'service-not-allowed') && groqRef.current && canRecord() && !cancelRef.current) {
      setEngineSaved('groq');
      r = await captureGroq();
    }
    if (r.error === 'aborted' || cancelRef.current) { setListening(false); return; }
    if (r.text) {
      emptyStreak.current = 0;
      if (r.conf !== undefined && r.conf < 0.4 && !parseCommand(r.text)) { setHeard(r.text); setVoiceError('noisy'); sessionRef.current = false; setVoiceActive(false); return; }
      await handleUtterance(r.text, r.conf ?? 1);
      return;
    }
    // nothing usable: during a hands-free session, stay quiet and try again twice before complaining
    if (r.error === 'no-speech' && sessionRef.current && handsFreeRef.current && emptyStreak.current < 2) {
      emptyStreak.current++;
      setWantRelisten(true);
      return;
    }
    emptyStreak.current = 0;
    sessionRef.current = false; setVoiceActive(false);
    setVoiceError(r.error ?? 'unclear');
  }, [captureBrowser, captureGroq, handleUtterance, stopSpeech]);

  /** Tap on the microphone: starts a voice session that can stay on across all pages. */
  const startListening = useCallback(() => {
    sessionRef.current = true;
    setVoiceActive(true);
    emptyStreak.current = 0;
    setWantRelisten(false);
    void beginListen();
  }, [beginListen]);

  const stopListening = useCallback(() => {
    sessionRef.current = false;
    setVoiceActive(false);
    setWantRelisten(false);
    // browser engine: stop() sends what was heard so far. Groq engine: stop() sends what was recorded so far.
    try { recRef.current?.stop(); } catch { /* ignore */ }
    recorderRef.current?.stop();
  }, []);

  // hands-free: after the assistant finishes speaking, listen again (the mic never listens while it is talking)
  useEffect(() => {
    if (!wantRelisten) return;
    let tries = 0;
    let id: ReturnType<typeof setTimeout>;
    const attempt = () => {
      if (!sessionRef.current || !handsFreeRef.current) { setWantRelisten(false); return; }
      const talking = speakingRef.current || ('speechSynthesis' in window && window.speechSynthesis.speaking);
      if ((talking || recRef.current || recorderRef.current) && tries++ < 120) { id = setTimeout(attempt, 400); return; }
      setWantRelisten(false);
      void beginListen();
    };
    id = setTimeout(attempt, 900);
    return () => clearTimeout(id);
  }, [wantRelisten, beginListen]);

  const confirmHeard = useCallback((action: 'send' | 'edit' | 'retry') => {
    const text = pendingConfirm;
    setPendingConfirm(null);
    if (action === 'send' && text) void sendChat(text, { fromVoice: true });
    else if (action === 'edit' && text) setDraft(text);
    else if (action === 'retry') startListening();
  }, [pendingConfirm, sendChat, startListening]);

  const setLanguage = useCallback((l: Lang) => {
    cancelRef.current = true;
    try { recRef.current?.abort?.(); } catch { /* ignore */ }
    recorderRef.current?.cancel();
    sessionRef.current = false; setVoiceActive(false); setWantRelisten(false);
    stopSpeech(); setVoiceError(null); setLang(l);
  }, [stopSpeech]);

  const replayLast = useCallback((rate?: number) => {
    const last = [...messages].reverse().find((m) => m.role === 'assistant');
    if (last) speakText(last.text, last.lang ?? 'en', rate);
  }, [messages, speakText]);

  const replayWelcome = useCallback(() => speakText(welcomeText, language === 'hi' ? 'hi' : 'en'), [speakText, welcomeText, language]);

  // try to speak the welcome once; browsers may block until the first tap, so a Play button is always shown
  useEffect(() => {
    const id = setTimeout(() => { if (autoSpeakRef.current) speakText(welcomeText, language === 'hi' ? 'hi' : 'en'); }, 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearHistory = useCallback(() => { setMessages([]); ctxRef.current = null; setQuickReplies([]); }, []);

  const value = useMemo<Ctx>(() => ({
    language, setLanguage, messages, clearHistory, sendMessage, loading, offline, quickReplies,
    focusDept, setFocusDept, listening, transcribing, interim, heard, voiceError, pendingConfirm, confirmHeard,
    draft, setDraft, startListening, stopListening, speaking, speakText, stopSpeech, replayLast,
    autoSpeak, setAutoSpeak, hindiVoiceMissing, welcomeText, replayWelcome,
    handsFree, setHandsFree, voiceEngine, setVoiceEngine, groqAvailable, voiceActive, notice,
    registerReader, voiceSearch, setVoiceSearch, voiceKind, setVoiceKind,
  }), [language, setLanguage, messages, clearHistory, sendMessage, loading, offline, quickReplies, focusDept,
       listening, transcribing, interim, heard, voiceError, pendingConfirm, confirmHeard, draft, startListening, stopListening,
       speaking, speakText, stopSpeech, replayLast, autoSpeak, hindiVoiceMissing, welcomeText, replayWelcome,
       handsFree, setHandsFree, voiceEngine, setVoiceEngine, groqAvailable, voiceActive, notice,
       registerReader, voiceSearch, voiceKind]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
