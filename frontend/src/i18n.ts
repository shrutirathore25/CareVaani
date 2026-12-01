import type { Lang } from './types';

const en = {
  tagline: 'Your Hospital Journey, Just a Conversation Away.',
  home: 'Assistant', directory: 'Departments', map: 'Map', journey: 'My Journey',
  appointments: 'Appointments', registration: 'Registration', discharge: 'Discharge', history: 'History',
  tapToSpeak: 'Tap the microphone and speak', listening: 'Listening… speak now. Pause 3 seconds when done, or tap Stop.',
  start: 'Start listening', stop: 'Stop listening', typeHere: 'Or type your question here', send: 'Send',
  replay: 'Replay', stopVoice: 'Stop voice', slowly: 'Repeat slowly', heard: 'I heard', playWelcome: 'Play welcome',
  thinking: 'Thinking…', emergency: 'Emergency? Call 112 or go to the Emergency Department.',
  safety: 'Administrative help only, no medical advice. All hospital data shown is simulated sample data.',
  language: 'Language', suggestions: 'You can say:', confirmQ: 'Did you say this?', yes: 'Yes, send', edit: 'Edit', retry: 'Try again',
  noHindiVoice: 'Hindi voice is not installed on this device, so Hindi replies may be silent. Install a Hindi voice in system settings, or read the text.',
  hinglishTip: 'Hinglish tip: speech recognition may not understand mixed Hindi-English perfectly. If it mishears, edit the text or type.',
  offline: 'Server not reachable. Showing saved sample information.',
  handsFree: 'Hands-free: listen again after each reply',
  eyebrow: 'Your hospital friend', heroLine1: 'Just ask.', heroPre: 'We’ll', heroWord: 'guide', heroPost: 'you.',
  heroSub: 'Find any department, understand registration and follow your hospital journey, just by talking.',
  badge: 'Talk, don’t type!', f1: 'Hindi, English & Hinglish', f2: 'Big, simple buttons', f3: 'Sample hospital data',
  groqVoice: 'Use Groq AI voice (works when browser voice says “no network”)',
  transcribing: 'Understanding your voice…',
  voiceTips: 'Voice commands: “repeat”, “repeat slowly”, “stop”, “directions”, “switch to Hindi”.',
};
const hi: typeof en = {
  tagline: 'आपकी अस्पताल यात्रा, बस एक बातचीत दूर।',
  home: 'सहायक', directory: 'विभाग', map: 'नक्शा', journey: 'मेरी यात्रा',
  appointments: 'अपॉइंटमेंट', registration: 'पंजीकरण', discharge: 'डिस्चार्ज', history: 'इतिहास',
  tapToSpeak: 'माइक दबाएँ और बोलें', listening: 'सुन रहा हूँ… अब बोलें। पूरा होने पर 3 सेकंड रुकें या Stop दबाएँ।',
  start: 'सुनना शुरू करें', stop: 'सुनना बंद करें', typeHere: 'या अपना सवाल यहाँ लिखें', send: 'भेजें',
  replay: 'फिर सुनें', stopVoice: 'आवाज़ बंद करें', slowly: 'धीरे दोहराएँ', heard: 'मैंने सुना', playWelcome: 'स्वागत सुनें',
  thinking: 'सोच रहा हूँ…', emergency: 'आपातकाल? 112 पर कॉल करें या आपातकालीन विभाग जाएँ।',
  safety: 'केवल प्रशासनिक सहायता, कोई चिकित्सा सलाह नहीं। दिखाया गया सारा अस्पताल डेटा नमूना (सिम्युलेटेड) है।',
  language: 'भाषा', suggestions: 'आप कह सकते हैं:', confirmQ: 'क्या आपने यही कहा?', yes: 'हाँ, भेजें', edit: 'बदलें', retry: 'फिर कोशिश करें',
  noHindiVoice: 'इस डिवाइस पर हिंदी आवाज़ इंस्टॉल नहीं है, इसलिए हिंदी जवाब सुनाई नहीं दे सकते। सिस्टम सेटिंग में हिंदी आवाज़ जोड़ें, या लिखा हुआ पढ़ें।',
  hinglishTip: 'हिंग्लिश सुझाव: मिली-जुली हिंदी-अंग्रेज़ी को पहचानना हमेशा सही नहीं होता। गलत सुनाई दे तो टेक्स्ट बदलें या लिखें।',
  offline: 'सर्वर से संपर्क नहीं हो पा रहा। सहेजी हुई नमूना जानकारी दिखाई जा रही है।',
  handsFree: 'हैंड्स-फ्री: हर जवाब के बाद फिर से सुनें',
  eyebrow: 'आपका अस्पताल साथी', heroLine1: 'बस पूछिए।', heroPre: 'हम', heroWord: 'रास्ता', heroPost: 'दिखाएँगे।',
  heroSub: 'बस बोलिए। कोई भी विभाग ढूँढिए, पंजीकरण समझिए और अपनी अस्पताल यात्रा आसानी से पूरी कीजिए।',
  badge: 'बोलिए, लिखिए नहीं!', f1: 'हिंदी, English और Hinglish', f2: 'बड़े, सरल बटन', f3: 'नमूना अस्पताल डेटा',
  groqVoice: 'Groq AI वॉइस इस्तेमाल करें (जब ब्राउज़र वॉइस “नेटवर्क नहीं” कहे)',
  transcribing: 'आपकी आवाज़ समझ रहा हूँ…',
  voiceTips: 'आवाज़ से कहें: “दोबारा”, “धीरे बोलो”, “रुको”, “रास्ता”, “English mein bolo”।',
};

export type Key = keyof typeof en;
export const t = (lang: Lang, key: Key): string => (lang === 'hi' ? hi : en)[key];
