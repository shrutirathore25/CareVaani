from datetime import date, timedelta

from app.assistant import respond
from app.seed_data import APPOINTMENTS, DEPARTMENTS, FLOOR_LABELS, JOURNEY

DEPTS = [dict(d, floor_label=FLOOR_LABELS[d["floor"]]) for d in DEPARTMENTS]
JOURNEY_D = [dict(j) for j in JOURNEY]
APPTS = [dict(a, date=(date.today() + timedelta(days=a["days_from_now"])).isoformat()) for a in APPOINTMENTS]


def ask(msg, lang="en", ctx=None):
    return respond(msg, lang, ctx, DEPTS, JOURNEY_D, APPTS)


def test_english_cardiology():
    r = ask("Where is the Cardiology Department?")
    assert r["intent"] == "department" and r["department"]["name"] == "Cardiology"
    assert "Block B, Second Floor" in r["reply"] and "directions" in r["reply"]
    assert r["highlight"]["floor"] == 2 and r["context"]["pending"] == "directions"


def test_directions_follow_up():
    r = ask("yes", ctx={"pending": "directions", "department_id": 9})
    assert r["intent"] == "directions" and "Block B" in r["reply"] and "Second Floor" in r["reply"]


def test_hindi_lab():
    r = ask("मुझे लैब कहाँ मिलेगी", "hi")
    assert r["department"]["kind"] == "lab" and r["language"] == "hi"


def test_blood_test():
    assert ask("Where can I get my blood test done?")["department"]["kind"] == "lab"


def test_hinglish_registration_then_type():
    r = ask("mujhe registration karwana hai", "hinglish")
    assert r["intent"] == "registration" and r["context"]["pending"] == "registration_type"
    r2 = ask("first time", ctx=r["context"])
    assert r2["intent"] == "registration_first"
    r3 = ask("returning patient", ctx=r["context"])
    assert r3["intent"] == "registration_returning"


def test_next_step():
    r = ask("What should I do next?")
    assert r["intent"] == "next_step" and "Doctor Consultation" in r["reply"] and "Laboratory Tests" in r["reply"]


def test_unknown_department():
    r = ask("Where is the neurosurgery department?")
    assert r["intent"] == "unknown_department" and r["department"] is None


def test_medical_advice_refused():
    assert ask("Which medicine should I take for fever?")["intent"] == "medical_advice"


def test_emergency():
    r = ask("I need an ambulance")
    assert r["intent"] == "emergency" and "112" in r["reply"]


def test_thanks_and_empty():
    assert "You're welcome" in ask("thank you")["reply"]
    assert ask("   ")["intent"] == "unclear"


def test_appointments_flagged_sample():
    assert "sample" in ask("show my appointment")["reply"].lower()


def test_discharge():
    assert ask("discharge process")["intent"] == "discharge"


def test_script_switch_to_hindi():
    assert ask("हृदय विभाग कहाँ है")["language"] == "hi"
