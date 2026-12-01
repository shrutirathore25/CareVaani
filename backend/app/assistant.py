"""Rule-based CareVaani assistant. Pure functions: no database, no network.

It only states facts found in the department / journey / appointment data passed in.
It never gives medical advice.
"""
import re
from datetime import date

DEV = re.compile(r"[\u0900-\u097F]")
FLOORS_EN = {0: "Ground Floor", 1: "First Floor", 2: "Second Floor"}
FLOORS_HI = {0: "भूतल", 1: "पहली मंज़िल", 2: "दूसरी मंज़िल"}

YES = {"yes", "yeah", "yep", "haan", "han", "ha", "ok", "okay", "sure", "please", "हाँ", "हां", "हा", "जी", "ठीक"}
NO = {"no", "nope", "nahi", "nahin", "नहीं", "नही"}

LOCATE = ["where", "location", "kahan", "kaha", "kidhar", "address", "find", "route", "way to", "directions",
          "department", "vibhag", "ward", "room", "take me", "go to", "jana", "कहाँ", "कहां", "कहा", "किधर",
          "रास्ता", "जाना", "विभाग", "कमरा"]
EMERGENCY = ["emergency", "ambulance", "accident", "heart attack", "unconscious", "not breathing", "bleeding",
             "इमरजेंसी", "आपातकाल", "एम्बुलेंस", "एंबुलेंस", "दुर्घटना", "बेहोश"]
MEDICAL = ["should i take", "dosage", "dose", "prescribe", "diagnose", "diagnosis", "what medicine", "which medicine",
           "medicine for", "treatment for", "is it serious", "do i have", "symptom", "kaunsi dawai", "kaun si dawai",
           "konsi dawai", "kya khana", "क्या दवा", "कौन सी दवा", "कौन सी दवाई", "कौनसी दवा", "इलाज", "लक्षण", "बीमारी"]
THANKS = ["thank", "thanks", "dhanyavad", "shukriya", "bye", "goodbye", "alvida", "that s all", "धन्यवाद", "शुक्रिया", "अलविदा"]
APPT = ["appointment", "reminder", "booking", "slot", "अपॉइंटमेंट", "अपॉइन्टमेंट", "रिमाइंडर"]
NEXT = ["next", "what now", "ab kya", "aage kya", "my journey", "journey", "progress", "अब क्या", "आगे क्या", "अगला", "यात्रा"]
DISCHARGE = ["discharge", "chutti", "डिस्चार्ज", "छुट्टी"]
REGISTER = ["registration", "register", "opd card", "panjikaran", "रजिस्ट्रेशन", "पंजीकरण", "पंजीयन"]
RETURNING = ["return", "old patient", "already", "purana", "purane", "pehle se", "pehle", "dobara", "वापस", "पुराना", "पुरानी", "दोबारा", "पहले"]
FIRST = ["first", "new", "pehli", "pehla", "naya", "naye", "nayi", "पहली", "पहला", "नया", "नए", "नई"]
GREET = ["hello", "hi", "hey", "namaste", "namaskar", "नमस्ते", "नमस्कार", "हैलो"]

WELCOME_EN = ("Welcome to CareVaani! I can help you find hospital departments, understand registration, "
              "and manage your hospital journey. How can I help you today?")
WELCOME_HI = ("केयरवाणी में आपका स्वागत है! मैं आपको अस्पताल के विभाग ढूँढने, पंजीकरण समझने और अपनी "
              "अस्पताल यात्रा संभालने में मदद कर सकता हूँ। मैं आपकी कैसे मदद करूँ?")

QUICK_EN = ["Where is Cardiology?", "Where can I get my blood test done?", "I need help with registration", "What should I do next?"]
QUICK_HI = ["कार्डियोलॉजी कहाँ है?", "ब्लड टेस्ट कहाँ होगा?", "रजिस्ट्रेशन में मदद चाहिए", "अब मुझे क्या करना है?"]


def normalize(text: str) -> str:
    text = (text or "").lower().strip()
    text = re.sub(r"[^\w\s\u0900-\u097F]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def hit(text: str, kw: str) -> bool:
    kw = normalize(kw)
    if not kw:
        return False
    if DEV.search(kw):
        return kw in text
    suffix = r"\w*" if len(kw) >= 4 else r"(?!\w)"
    return re.search(r"(?<!\w)" + re.escape(kw) + suffix, text) is not None


def any_hit(text: str, kws) -> bool:
    return any(hit(text, k) for k in kws)


def floor_label(dept, lang):
    return (FLOORS_HI if lang == "hi" else FLOORS_EN).get(dept["floor"], str(dept["floor"]))


def loc_text(dept, lang):
    block = f"ब्लॉक {dept['block']}" if lang == "hi" else f"Block {dept['block']}"
    return f"{block}, {floor_label(dept, lang)}"


def directions(dept, lang):
    if lang == "hi":
        steps = ["मुख्य प्रवेश द्वार (ब्लॉक A, भूतल) से शुरू करें।"]
        if dept["block"] == "B":
            steps.append("जोड़ने वाले गलियारे से होकर ब्लॉक B में जाएँ।")
        if dept["floor"] > 0:
            steps.append(f"लिफ्ट या सीढ़ियों से {floor_label(dept, lang)} पर जाएँ।")
        steps.append(f"{dept['name_hi']} {dept['landmark_hi']} है।")
        return " ".join(steps)
    steps = ["Start at the Main Entrance (Block A, Ground Floor)."]
    if dept["block"] == "B":
        steps.append("Walk through the connecting corridor to Block B.")
    if dept["floor"] > 0:
        steps.append(f"Take the lift or stairs to the {floor_label(dept, lang)}.")
    steps.append(f"The {dept['name']} is {dept['landmark']}.")
    return " ".join(steps)


def _quick(lang):
    return QUICK_HI if lang == "hi" else QUICK_EN


def _r(reply, intent, lang, dept=None, quick=None, context=None):
    return {
        "reply": reply,
        "language": lang,
        "intent": intent,
        "department": dept,
        "highlight": ({"department_id": dept["id"], "floor": dept["floor"], "block": dept["block"]} if dept else None),
        "quick_replies": quick if quick is not None else _quick(lang),
        "context": context,
    }


def _kind(departments, kind):
    return next((d for d in departments if d["kind"] == kind), None)


def _best_department(text, departments):
    best, best_score = None, 0
    for d in departments:
        score = sum(1 for k in d["keywords"] if hit(text, k))
        if score > best_score:
            best, best_score = d, score
    return best


def _registration_reply(kind, reg, lang):
    where = loc_text(reg, lang)
    if lang == "hi":
        if kind == "first":
            return (f"पहली बार आने वाले मरीज़ के लिए: 1) {reg['name_hi']} पर जाएँ ({where}, {reg['landmark_hi']})। "
                    "2) फोटो पहचान पत्र जैसे आधार साथ रखें। 3) छोटा फॉर्म भरें, स्टाफ आपकी मदद करेगा। "
                    "4) आपको मरीज़ कार्ड और ओपीडी पर्ची मिलेगी। यह नमूना (सैंपल) अस्पताल की प्रक्रिया है।")
        return (f"पहले आ चुके मरीज़ के लिए: अपना मरीज़ कार्ड या UHID नंबर लेकर {reg['name_hi']} ({where}) पर जाएँ। "
                "स्टाफ आपका रिकॉर्ड खोलकर नई ओपीडी पर्ची देगा। यह नमूना (सैंपल) प्रक्रिया है।")
    if kind == "first":
        return (f"For a first-time patient: 1) Go to the {reg['name']} ({where}, {reg['landmark']}). "
                "2) Carry a photo ID such as Aadhaar. 3) Fill the short form; staff will help you. "
                "4) You will receive a patient card and an OPD slip. This is the sample hospital procedure.")
    return (f"For a returning patient: take your patient card or UHID number to the {reg['name']} ({where}). "
            "Staff will open your record and give you a new OPD slip. This is the sample hospital procedure.")


def respond(message, language="en", context=None, departments=(), journey=(), appointments=()):
    raw = (message or "").strip()
    text = normalize(raw)
    lang = "hi" if (language == "hi" or DEV.search(raw)) else "en"
    ctx = context or {}
    tokens = set(text.split())
    by_id = {d["id"]: d for d in departments}
    reg = _kind(departments, "registration")

    if not text:
        return _r("मुझे आपकी बात सुनाई नहीं दी। कृपया फिर से कोशिश करें।" if lang == "hi"
                  else "I did not catch that. Please try again.", "unclear", lang)

    # --- follow-ups to the previous assistant question ---
    if ctx.get("pending") == "registration_type" and reg:
        if any_hit(text, RETURNING):
            return _r(_registration_reply("returning", reg, lang), "registration_returning", lang, reg)
        if any_hit(text, FIRST):
            return _r(_registration_reply("first", reg, lang), "registration_first", lang, reg)

    if ctx.get("pending") == "directions" and ctx.get("department_id") in by_id:
        dept = by_id[ctx["department_id"]]
        if tokens & YES:
            return _r(directions(dept, lang), "directions", lang, dept)
        if tokens & NO:
            return _r("ठीक है। और कुछ चाहिए तो बताइए।" if lang == "hi" else "Alright. Let me know if you need anything else.",
                      "ack", lang)

    # --- safety first ---
    if any_hit(text, EMERGENCY):
        em = _kind(departments, "emergency")
        if lang == "hi":
            msg = "यदि यह आपातकाल है तो तुरंत आपातकालीन विभाग जाएँ या 112 पर कॉल करें।"
            if em:
                msg += f" आपातकालीन विभाग {loc_text(em, lang)} में है, {em['landmark_hi']}।"
        else:
            msg = "If this is an emergency, please go to the Emergency Department immediately or call 112."
            if em:
                msg += f" The Emergency Department is in {loc_text(em, lang)}, {em['landmark']}."
        return _r(msg, "emergency", lang, em)

    if any_hit(text, MEDICAL):
        msg = ("मैं केवल अस्पताल में रास्ता और प्रक्रिया बताने वाला सहायक हूँ, इसलिए मैं चिकित्सा सलाह नहीं दे सकता। "
               "कृपया डॉक्टर या नर्स से बात करें। आपातकाल में 112 पर कॉल करें।" if lang == "hi" else
               "I am a hospital navigation assistant, so I cannot give medical advice. "
               "Please speak to a doctor or nurse. In an emergency, call 112.")
        return _r(msg, "medical_advice", lang)

    if any_hit(text, THANKS):
        return _r("आपका स्वागत है! मुझे आशा है कि आपकी अस्पताल यात्रा सुगम रहेगी।" if lang == "hi"
                  else "You're welcome! I hope your hospital visit goes smoothly.", "thanks", lang, quick=[])

    # --- journey, appointments, discharge, registration ---
    if any_hit(text, APPT):
        upcoming = sorted([a for a in appointments if a.get("days_from_now", 0) >= 0], key=lambda a: a["date"])
        if not upcoming:
            return _r("मुझे कोई नमूना अपॉइंटमेंट नहीं मिला।" if lang == "hi" else "I could not find any sample appointments.",
                      "appointments", lang)
        a = upcoming[0]
        dname = by_id[a["department_id"]]["name_hi" if lang == "hi" else "name"] if a["department_id"] in by_id else ""
        when = date.fromisoformat(a["date"]).strftime("%d %b %Y")
        if lang == "hi":
            msg = (f"आपका अगला अपॉइंटमेंट (नमूना रिकॉर्ड): {when}, {a['time']}, {dname}, {a['doctor']}। {a['reminder']}")
        else:
            msg = (f"Your next appointment (sample record): {when} at {a['time']}, {dname}, with {a['doctor']}. {a['reminder']}")
        return _r(msg, "appointments", lang, by_id.get(a["department_id"]))

    if any_hit(text, DISCHARGE):
        from .seed_data import DISCHARGE_STEPS_EN, DISCHARGE_STEPS_HI
        steps = DISCHARGE_STEPS_HI if lang == "hi" else DISCHARGE_STEPS_EN
        desk = _kind(departments, "discharge")
        body = " ".join(f"{i}) {s}" for i, s in enumerate(steps, 1))
        intro = "छुट्टी (डिस्चार्ज) की नमूना प्रक्रिया: " if lang == "hi" else "Sample discharge process: "
        return _r(intro + body, "discharge", lang, desk)

    if any_hit(text, NEXT) and journey:
        cur = next((s for s in journey if s["status"] == "current"), None) or \
              next((s for s in journey if s["status"] == "upcoming"), None)
        if not cur:
            return _r("आपकी सभी चरण पूरे हो चुके हैं।" if lang == "hi" else "All steps of your visit are complete.", "next_step", lang)
        idx = journey.index(cur)
        after = journey[idx + 1] if idx + 1 < len(journey) else None
        dept = by_id.get(cur.get("department_id"))
        title = cur["title_hi"] if lang == "hi" else cur["title"]
        if lang == "hi":
            msg = f"आपका वर्तमान चरण {cur['step_order']}: {title}।"
            if dept:
                msg += f" यह {dept['name_hi']} में है, {loc_text(dept, lang)}।"
            if after:
                msg += f" इसके बाद: {after['title_hi']}।"
        else:
            msg = f"Your current step is step {cur['step_order']}: {title}."
            if dept:
                msg += f" It is at the {dept['name']}, {loc_text(dept, lang)}."
            if after:
                msg += f" After that: {after['title']}."
        return _r(msg, "next_step", lang, dept)

    if reg and any_hit(text, REGISTER):
        if any_hit(text, RETURNING):
            return _r(_registration_reply("returning", reg, lang), "registration_returning", lang, reg)
        if any_hit(text, FIRST):
            return _r(_registration_reply("first", reg, lang), "registration_first", lang, reg)
        q = ("क्या आप पहली बार आए मरीज़ हैं या पहले भी आ चुके हैं?" if lang == "hi"
             else "Are you a first-time patient or a returning patient?")
        quick = ["पहली बार का मरीज़", "पहले आ चुका मरीज़"] if lang == "hi" else ["First-time patient", "Returning patient"]
        return _r(q, "registration", lang, reg, quick=quick, context={"pending": "registration_type"})

    # --- department lookup ---
    dept = _best_department(text, departments)
    if dept:
        if lang == "hi":
            msg = f"{dept['name_hi']} {loc_text(dept, lang)} में है, {dept['landmark_hi']}। क्या आप रास्ता जानना चाहेंगे?"
            quick = ["हाँ", "नहीं"]
        else:
            msg = f"{dept['name']} is located in {loc_text(dept, lang)}, {dept['landmark']}. Would you like directions?"
            quick = ["Yes", "No"]
        return _r(msg, "department", lang, dept, quick=quick, context={"pending": "directions", "department_id": dept["id"]})

    if any_hit(text, LOCATE):
        names = ", ".join(d["name_hi" if lang == "hi" else "name"] for d in departments[:6])
        msg = (f"क्षमा करें, यह स्थान मेरी अस्पताल सूची में उपलब्ध नहीं है। मैं इनमें मदद कर सकता हूँ: {names}। "
               "कृपया स्टाफ या सूचना काउंटर से पूछें।" if lang == "hi" else
               f"Sorry, that location is not available in my hospital directory. I can help with: {names}. "
               "Please ask the hospital staff or the help desk.")
        return _r(msg, "unknown_department", lang)

    if any_hit(text, GREET):
        return _r(WELCOME_HI if lang == "hi" else WELCOME_EN, "greeting", lang)

    return _r("क्षमा करें, मैं समझ नहीं पाया। क्या आप किसी विभाग, पंजीकरण या अगले चरण के बारे में पूछ रहे हैं?" if lang == "hi"
              else "Sorry, I did not understand. Are you asking about a department, registration, or your next step?",
              "unclear", lang)
