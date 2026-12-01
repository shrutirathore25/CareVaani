// Voice commands for the whole site. Pure functions, no React, so they are easy to test.
import type { Lang } from './types';

export type PageId = 'home' | 'directory' | 'map' | 'journey' | 'appointments' | 'registration' | 'discharge' | 'history';

export type Command =
  | { type: 'nav'; page: PageId; read?: boolean }
  | { type: 'repeat'; slow: boolean }
  | { type: 'stop' }
  | { type: 'micOff' }
  | { type: 'directions' }
  | { type: 'lang'; lang: Lang }
  | { type: 'scroll'; dir: 'up' | 'down' | 'top' | 'bottom' }
  | { type: 'back' }
  | { type: 'readPage' }
  | { type: 'search'; q: string }
  | { type: 'regKind'; kind: 'first' | 'returning' }
  | { type: 'help' };

export const PAGE_PATH: Record<PageId, string> = {
  home: '/', directory: '/directory', map: '/map', journey: '/journey', appointments: '/appointments',
  registration: '/registration', discharge: '/discharge', history: '/history',
};

export const PAGE_NAME: Record<PageId, { en: string; hi: string }> = {
  home: { en: 'the assistant', hi: 'सहायक' },
  directory: { en: 'the departments list', hi: 'विभाग सूची' },
  map: { en: 'the hospital map', hi: 'अस्पताल का नक्शा' },
  journey: { en: 'your hospital journey', hi: 'आपकी अस्पताल यात्रा' },
  appointments: { en: 'your appointments', hi: 'आपके अपॉइंटमेंट' },
  registration: { en: 'registration help', hi: 'पंजीकरण सहायता' },
  discharge: { en: 'discharge help', hi: 'डिस्चार्ज सहायता' },
  history: { en: 'the conversation history', hi: 'बातचीत का इतिहास' },
};

// words that mean "open/show/go to" in English, Hindi and Hinglish
const NAV_VERB =
  /\b(open|show|go to|goto|go|take me to|take me|visit|display|switch to|kholo|khol do|kholiye|dikhao|dikha do|dikhaiye|chalo|jao|jaiye)\b|खोलो|खोलिए|खोल दो|दिखाओ|दिखाइए|दिखा दो|चलो|जाओ|जाइए|पर जाएँ|पर जाएं/;

const TARGETS: { page: PageId; re: RegExp }[] = [
  { page: 'home', re: /\b(home|assistant|main page|main screen|start page)\b|होम|सहायक|मुख्य पेज/ },
  { page: 'directory', re: /\b(departments?|directory|department list|vibhag)\b|विभाग|डिपार्टमेंट|डायरेक्टरी/ },
  { page: 'map', re: /\b(map|naksh\w*|floor plan)\b|नक्शा|नक्शे|नक़्शा|मैप/ },
  { page: 'journey', re: /\b(journey|my journey|yatra|progress)\b|यात्रा|जर्नी/ },
  { page: 'appointments', re: /\b(appointments?|reminders?)\b|अपॉइंटमेंट|अपॉइन्टमेंट|एपॉइंटमेंट|रिमाइंडर/ },
  { page: 'registration', re: /\b(registration|register|panjikaran)\b|पंजीकरण|रजिस्ट्रेशन|रजिस्टर/ },
  { page: 'discharge', re: /\b(discharge|chutti)\b|डिस्चार्ज|छुट्टी/ },
  { page: 'history', re: /\b(history|conversation history|chat history|itihas)\b|इतिहास|हिस्ट्री/ },
];

export const normalize = (s: string) =>
  s.toLowerCase().replace(/[.,!?;:"“”'’।|]/g, ' ').replace(/\s+/g, ' ').trim();

const wc = (s: string) => (s ? s.split(' ').length : 0);
const QUESTION = /\b(where|what|how|when|who|which|kahan|kahaan|kaise|kya|kab)\b|कहाँ|कहां|कैसे|क्या|कब|कौन/;

export function parseCommand(raw: string): Command | null {
  const s = normalize(raw);
  if (!s) return null;
  const n = wc(s);

  // --- stop listening (turn the microphone off) ---
  if (/\b(stop|turn off|switch off|close)\b.*\b(listening|mic|microphone|voice control)\b|\b(mic|microphone) (band|off)\b|माइक बंद|सुनना बंद|वॉइस कंट्रोल बंद/.test(s)) return { type: 'micOff' };

  // --- stop speaking ---
  if (/^(please )?(stop|stop it|stop speaking|stop talking|quiet|silence|be quiet|shut up|ruko|ruk jao|chup|chup raho|bas|bas karo|band karo|रुको|रुक जाओ|चुप|चुप रहो|बस|बस करो|बंद करो|आवाज़ बंद करो|आवाज बंद करो)( please)?$/.test(s)) return { type: 'stop' };

  // --- language switching ---
  const wantsEn = /\b(english|angrezi|अंग्रेज़ी|अंग्रेजी|इंग्लिश)\b|अंग्रेज़ी|अंग्रेजी|इंग्लिश/.test(s);
  const wantsHi = /\bhindi\b|हिंदी|हिन्दी/.test(s);
  const wantsHing = /\bhinglish\b|हिंग्लिश/.test(s);
  if ((wantsEn || wantsHi || wantsHing) && n <= 8 &&
      (/\b(switch|change|set|speak|talk|use|bolo|bol|baat)\b|बोलो|बोलिए|बात|बदलो|बदलें|में|mein|me\b/.test(s))) {
    return { type: 'lang', lang: wantsHing ? 'hinglish' : wantsHi ? 'hi' : 'en' };
  }

  // --- repeat ---
  if (!QUESTION.test(s) && n <= 6 &&
      /\b(repeat|again|once more|say that again|dobara|dubara|phir se|fir se|ek baar aur|ek bar aur|slowly|dheere|dhire)\b|दोबारा|दुबारा|फिर से|फिरसे|एक बार और|धीरे|दोहराओ|दोहराइए|repeat/.test(s)) {
    return { type: 'repeat', slow: /\b(slow|slowly|dheere|dhire)\b|धीरे/.test(s) };
  }

  // --- directions to the department already on screen ---
  if (n <= 5 && /^(please )?(give me |tell me |show me |get )?(the )?(directions?|route|way|rasta|raasta|rasta batao|raasta batao|रास्ता|रास्ता बताओ|रास्ता दिखाओ|दिशा|दिशा बताओ)( please| batao| dikhao)?$/.test(s)) {
    return { type: 'directions' };
  }

  // --- scrolling ---
  if (/\b(scroll|go|move)?\s*(down|neeche|niche)\b|नीचे/.test(s) && n <= 4) return { type: 'scroll', dir: 'down' };
  if (/\b(scroll|go|move)?\s*(up|upar|oopar)\b|ऊपर/.test(s) && n <= 4) return { type: 'scroll', dir: 'up' };
  if (/\b(top of (the )?page|go to top|scroll to top|page top)\b|सबसे ऊपर/.test(s)) return { type: 'scroll', dir: 'top' };
  if (/\b(bottom of (the )?page|go to bottom|scroll to bottom|end of page)\b|सबसे नीचे/.test(s)) return { type: 'scroll', dir: 'bottom' };

  // --- back ---
  if (/^(please )?(go )?(back|previous page|peeche|piche|wapas|wapas jao|go back)$|^पीछे( जाओ)?$|^वापस( जाओ)?$/.test(s)) return { type: 'back' };

  // --- help ---
  if (/\b(help me with voice|what can i say|voice commands|commands|kya bol sakta|kya bolun)\b|मैं क्या बोल|क्या बोलूँ|क्या बोलूं|वॉइस कमांड/.test(s)) return { type: 'help' };

  // --- registration kind (works on any page, short phrases only) ---
  if (n <= 4 && /\b(first time|first-time|new patient|pehli baar)\b|पहली बार|नया मरीज़|नया मरीज/.test(s)) return { type: 'regKind', kind: 'first' };
  if (n <= 4 && /\b(returning|old patient|purana|pehle aa chuka|already registered)\b|पहले आ चुका|पुराना मरीज़|पुराना मरीज|पहले आ चुकी/.test(s)) return { type: 'regKind', kind: 'returning' };

  // --- read the page aloud (also "read my appointments" etc.) ---
  const readVerb = /\b(read|read out|read aloud|padho|padh do|padhkar sunao|sunao|suna do|sunaiye)\b|पढ़ो|पढ़ दो|पढ़कर सुनाओ|पढ़कर सुनाइए|सुनाओ|सुनाइए|सुना दो/.test(s);
  if (readVerb && n <= 8 && !QUESTION.test(s)) {
    const t = TARGETS.find((x) => x.re.test(s) && x.page !== 'home');
    if (t) return { type: 'nav', page: t.page, read: true };
    if (/\b(instructions?|steps?)\b|निर्देश|चरण/.test(s)) return { type: 'nav', page: 'discharge', read: true };
    return { type: 'readPage' };
  }

  // --- search the department directory ---
  const sm = s.match(/^(?:search|search for|find|look up|dhundo|dhoondo|khojo)\s+(?:for\s+)?(.+)$/) || raw.trim().match(/^(?:खोजो|ढूंढो|ढूँढो|खोजिए|खोजें)\s+(.+)$/);
  if (sm && /\b(search|look up|khojo|dhundo|dhoondo)\b|खोज|ढूं|ढूँ/.test(s)) {
    const q = sm[1].replace(/\b(in|on) (the )?(departments?|directory)\b/g, '').trim();
    if (q) return { type: 'search', q };
  }

  // --- go to a page ---
  // "I need help with registration" is a question for the assistant, so a page name alone is not enough:
  // we need an open/show verb, or a very short phrase that is basically just the page name.
  const target = TARGETS.find((x) => x.re.test(s));
  if (target) {
    const hasVerb = NAV_VERB.test(s);
    const justName = n <= 3 && !QUESTION.test(s);
    if ((hasVerb && n <= 7 && !QUESTION.test(s)) || justName) return { type: 'nav', page: target.page };
  }
  return null;
}

export const HELP_TEXT = {
  en: 'You can say: open departments, show the map, my appointments, my journey, registration, discharge, history, or go home. Say scroll down, go back, or read this page. Say repeat, repeat slowly, or stop. Say switch to Hindi to change language. Or just ask where a department is.',
  hi: 'आप कह सकते हैं: विभाग खोलो, नक्शा दिखाओ, मेरे अपॉइंटमेंट, मेरी यात्रा, पंजीकरण, डिस्चार्ज, इतिहास, या होम। नीचे जाओ, पीछे जाओ, या यह पेज पढ़ो। दोबारा, धीरे बोलो, या रुको। भाषा बदलने के लिए English mein bolo कहें। या सीधे पूछें कि कोई विभाग कहाँ है।',
};
