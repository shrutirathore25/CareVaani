import type { Lang, ReplyLang } from './types';

export const recLang = (l: Lang) => (l === 'hi' ? 'hi-IN' : 'en-IN');

export function speechRecognitionCtor(): any {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function voices(): SpeechSynthesisVoice[] {
  return canSpeak() ? window.speechSynthesis.getVoices() : [];
}

export function hasVoice(tag: string): boolean {
  const base = tag.split('-')[0].toLowerCase();
  return voices().some((v) => v.lang.toLowerCase().startsWith(base));
}

function pickVoice(tag: string): SpeechSynthesisVoice | null {
  const vs = voices();
  const t = tag.toLowerCase();
  return (
    vs.find((v) => v.lang.replace('_', '-').toLowerCase() === t) ||
    vs.find((v) => v.lang.toLowerCase().startsWith(t.split('-')[0])) ||
    null
  );
}

let token = 0;

export function stopSpeaking() {
  token++;
  if (canSpeak()) window.speechSynthesis.cancel();
}

export function speak(
  text: string,
  lang: ReplyLang,
  opts: { rate?: number; onStart?: () => void; onEnd?: () => void } = {},
): boolean {
  if (!canSpeak() || !text) { opts.onEnd?.(); return false; }
  const synth = window.speechSynthesis;
  const mine = ++token;
  synth.cancel();
  const tag = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const parts = text.split(/(?<=[.!?।])\s+/).filter(Boolean); // short chunks avoid Chrome cutting off long speech
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = tag;
    u.rate = opts.rate ?? 0.92;
    const v = pickVoice(tag);
    if (v) u.voice = v;
    if (i === 0) u.onstart = () => { if (mine === token) opts.onStart?.(); };
    if (i === parts.length - 1) {
      u.onend = () => { if (mine === token) opts.onEnd?.(); };
      u.onerror = () => { if (mine === token) opts.onEnd?.(); };
    }
    synth.speak(u);
  });
  return true;
}

const MESSAGES: Record<string, { en: string; hi: string }> = {
  'not-allowed': {
    en: 'Microphone permission was denied. Please type your question below, or allow the microphone in your browser settings.',
    hi: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया नीचे अपना सवाल लिखें, या ब्राउज़र सेटिंग में माइक्रोफ़ोन की अनुमति दें।',
  },
  'service-not-allowed': {
    en: 'Voice input is blocked in this browser. Please type your question below.',
    hi: 'इस ब्राउज़र में वॉइस इनपुट बंद है। कृपया नीचे अपना सवाल लिखें।',
  },
  'no-speech': {
    en: 'I did not hear anything. Please tap the microphone and try again.',
    hi: 'मुझे कुछ सुनाई नहीं दिया। कृपया माइक दबाकर फिर कोशिश करें।',
  },
  noisy: {
    en: 'It seems noisy and I could not understand. Please say it again, a little closer to the microphone.',
    hi: 'आसपास शोर है और मैं समझ नहीं पाया। कृपया माइक के थोड़ा पास आकर फिर बोलें।',
  },
  'audio-capture': {
    en: 'No microphone was found. Please type your question below.',
    hi: 'कोई माइक्रोफ़ोन नहीं मिला। कृपया नीचे अपना सवाल लिखें।',
  },
  network: {
    en: 'Voice recognition needs an internet connection. Please type your question below.',
    hi: 'आवाज़ पहचानने के लिए इंटरनेट चाहिए। कृपया नीचे अपना सवाल लिखें।',
  },
  'language-not-supported': {
    en: 'This language is not supported for voice in your browser. Please change the language or type.',
    hi: 'आपके ब्राउज़र में इस भाषा के लिए वॉइस उपलब्ध नहीं है। कृपया भाषा बदलें या लिखें।',
  },
  unsupported: {
    en: 'Voice input is not supported in this browser. Please use Chrome or Edge, or type below.',
    hi: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome या Edge इस्तेमाल करें, या नीचे लिखें।',
  },
  'groq-failed': {
    en: 'The Groq voice service did not respond. Please try again, or type your question.',
    hi: 'Groq वॉइस सेवा से जवाब नहीं मिला। कृपया फिर कोशिश करें, या अपना सवाल लिखें।',
  },
  unclear: {
    en: 'I could not understand that. Please try again, or type your question.',
    hi: 'मैं समझ नहीं पाया। कृपया फिर बोलें, या अपना सवाल लिखें।',
  },
};

export function voiceMessage(code: string, lang: Lang): string | null {
  if (code === 'aborted') return null;
  const m = MESSAGES[code] ?? MESSAGES.unclear;
  return lang === 'hi' ? m.hi : m.en;
}

// ---------------------------------------------------------------------------------------------
// Recording for the Groq (Whisper) voice route. Works in any browser with a microphone,
// because it does not use the browser's online speech service.
// ---------------------------------------------------------------------------------------------
export const canRecord = () =>
  typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

export interface RecordOptions { startWaitMs: number; silenceMs: number; maxMs: number }
export interface RecordResult { blob: Blob | null }
export interface RecorderHandle { stop: () => void; cancel: () => void; result: Promise<RecordResult> }

/**
 * Records until you have spoken and then stayed quiet for `silenceMs`.
 * The silence timer only starts AFTER speech is detected, so slow starters are not cut off.
 * If nothing is heard within `startWaitMs`, it returns null (nothing is sent, so no invented words).
 */
export function startRecording(o: RecordOptions): RecorderHandle {
  let stopFlag = false;
  let cancelFlag = false;
  let stopper: (() => void) | null = null;

  const result = (async (): Promise<RecordResult> => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e: any) {
      throw new Error(e?.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed');
    }
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };

    const AC: typeof AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AC();
    void ctx.resume().catch(() => {});
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);

    return new Promise<RecordResult>((resolve) => {
      const t0 = performance.now();
      let last = t0;
      let lastLoud = t0;
      let speechMs = 0;
      let spoke = false;
      let calibSum = 0;
      let calibN = 0;
      let threshold = 0.02;
      let iv: ReturnType<typeof setInterval> | undefined;

      const finish = () => {
        if (iv) clearInterval(iv);
        if (rec.state !== 'inactive') rec.stop();
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close().catch(() => {});
        const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' });
        const long = performance.now() - t0 > 900;
        // a manual "Stop" after speaking quietly still sends, as long as there is real audio
        const send = !cancelFlag && blob.size > 1500 && (spoke || (stopFlag && long && blob.size > 4000));
        resolve({ blob: send ? blob : null });
      };
      stopper = finish;
      rec.start(250);
      if (stopFlag || cancelFlag) { finish(); return; }

      iv = setInterval(() => {
        const now = performance.now();
        const dt = now - last;
        last = now;
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        if (now - t0 < 500) {               // measure background noise first
          calibSum += rms; calibN++;
          threshold = Math.max(0.02, (calibSum / calibN) * 3);
          return;
        }
        if (rms > threshold) {
          speechMs += dt; lastLoud = now;
          if (speechMs >= 200) spoke = true;
        }
        if (!spoke && now - t0 > o.startWaitMs) finish();
        else if (spoke && now - lastLoud > o.silenceMs) finish();
        else if (now - t0 > o.maxMs) finish();
      }, 80);
    });
  })();

  return {
    result,
    stop: () => { stopFlag = true; stopper?.(); },
    cancel: () => { cancelFlag = true; stopper?.(); },
  };
}
