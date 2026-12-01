"""SAMPLE hospital data (simulated). Single source of truth for the DB seed and the tests."""

FLOOR_LABELS = {0: "Ground Floor", 1: "First Floor", 2: "Second Floor"}
FLOOR_LABELS_HI = {0: "भूतल", 1: "पहली मंज़िल", 2: "दूसरी मंज़िल"}

# map_* = rectangle on the SVG floor plan (viewBox 0 0 800 400). Block A: x 20-380, Block B: x 420-780.
DEPARTMENTS = [
    dict(id=1, name="Registration Counter", name_hi="पंजीकरण काउंटर", kind="registration", block="A", floor=0,
         landmark="right next to the Main Entrance", landmark_hi="मुख्य प्रवेश द्वार के ठीक बगल में",
         description="New and returning patient registration, OPD cards and slips.",
         keywords=["registration", "register", "opd card", "patient card", "रजिस्ट्रेशन", "पंजीकरण", "पंजीयन", "panjikaran"],
         map_x=40, map_y=80, map_w=140, map_h=90),
    dict(id=2, name="Emergency Department", name_hi="आपातकालीन विभाग", kind="emergency", block="A", floor=0,
         landmark="on the right of the Main Entrance, follow the red signs", landmark_hi="मुख्य प्रवेश द्वार के दाईं ओर, लाल संकेतों का पालन करें",
         description="24x7 emergency care.",
         keywords=["emergency", "ambulance", "accident", "casualty", "इमरजेंसी", "आपातकाल", "आपातकालीन", "एम्बुलेंस", "एंबुलेंस"],
         map_x=220, map_y=80, map_w=140, map_h=90),
    dict(id=3, name="Pharmacy", name_hi="फार्मेसी", kind="pharmacy", block="A", floor=0,
         landmark="beside the Billing and Discharge Desk, near the exit", landmark_hi="बिलिंग और डिस्चार्ज डेस्क के पास, निकास द्वार के नज़दीक",
         description="Hospital pharmacy for prescribed medicines.",
         keywords=["pharmacy", "medical store", "medicine shop", "dawai", "dawa", "दवा", "दवाई", "फार्मेसी", "मेडिकल स्टोर"],
         map_x=40, map_y=220, map_w=140, map_h=90),
    dict(id=4, name="Billing and Discharge Desk", name_hi="बिलिंग और डिस्चार्ज डेस्क", kind="discharge", block="A", floor=0,
         landmark="opposite the Pharmacy", landmark_hi="फार्मेसी के सामने",
         description="Bill payment and discharge paperwork.",
         keywords=["discharge", "billing", "bill", "chutti", "डिस्चार्ज", "छुट्टी", "बिल", "बिलिंग"],
         map_x=220, map_y=220, map_w=140, map_h=90),
    dict(id=5, name="Radiology (X-Ray and Scan)", name_hi="रेडियोलॉजी (एक्स-रे और स्कैन)", kind="radiology", block="B", floor=0,
         landmark="next to the Cafeteria, past the connecting corridor", landmark_hi="कैफेटेरिया के पास, जोड़ने वाले गलियारे के बाद",
         description="X-ray, ultrasound, CT and MRI.",
         keywords=["radiology", "x ray", "xray", "scan", "ct", "mri", "ultrasound", "एक्स रे", "एक्सरे", "रेडियोलॉजी", "स्कैन"],
         map_x=440, map_y=80, map_w=140, map_h=90),
    dict(id=6, name="General Medicine OPD", name_hi="जनरल मेडिसिन ओपीडी", kind="department", block="A", floor=1,
         landmark="to the left as you step out of the lift", landmark_hi="लिफ्ट से बाहर निकलते ही बाईं ओर",
         description="General physician outpatient clinic.",
         keywords=["general medicine", "physician", "opd", "general doctor", "जनरल मेडिसिन", "ओपीडी", "फिजिशियन"],
         map_x=40, map_y=80, map_w=140, map_h=90),
    dict(id=7, name="Blood Collection Laboratory", name_hi="रक्त जांच प्रयोगशाला (ब्लड कलेक्शन लैब)", kind="lab", block="A", floor=1,
         landmark="straight ahead of the lift, next to the waiting area", landmark_hi="लिफ्ट के ठीक सामने, प्रतीक्षा क्षेत्र के पास",
         description="Blood and urine sample collection, pathology tests.",
         keywords=["lab", "labs", "laboratory", "blood test", "blood", "pathology", "urine", "sample", "test",
                   "लैब", "प्रयोगशाला", "ब्लड", "खून", "जांच", "जाँच", "टेस्ट"],
         map_x=220, map_y=80, map_w=140, map_h=90),
    dict(id=8, name="Orthopedics", name_hi="हड्डी रोग विभाग (ऑर्थोपेडिक्स)", kind="department", block="B", floor=1,
         landmark="beside the Plaster Room", landmark_hi="प्लास्टर रूम के बगल में",
         description="Bone and joint outpatient clinic.",
         keywords=["orthopedic", "orthopedics", "orthopaedic", "orthopaedics", "ortho", "bone", "fracture", "हड्डी", "ऑर्थोपेडिक", "ऑर्थोपेडिक्स"],
         map_x=440, map_y=80, map_w=140, map_h=90),
    dict(id=9, name="Cardiology", name_hi="हृदय रोग विभाग (कार्डियोलॉजी)", kind="department", block="B", floor=2,
         landmark="opposite the ECG Room, near the Block B lift", landmark_hi="ईसीजी रूम के सामने, ब्लॉक B की लिफ्ट के पास",
         description="Heart outpatient clinic.",
         keywords=["cardiology", "cardiologist", "heart", "dil", "हृदय", "दिल", "कार्डियोलॉजी", "हार्ट"],
         map_x=440, map_y=80, map_w=140, map_h=90),
    dict(id=10, name="ENT", name_hi="कान नाक गला विभाग (ईएनटी)", kind="department", block="B", floor=2,
         landmark="at the end of the corridor, after Cardiology", landmark_hi="गलियारे के अंत में, कार्डियोलॉजी के बाद",
         description="Ear, nose and throat clinic.",
         keywords=["ent", "ear", "nose", "throat", "कान", "नाक", "गला", "ईएनटी"],
         map_x=620, map_y=80, map_w=140, map_h=90),
    dict(id=11, name="Pediatrics", name_hi="बाल रोग विभाग (पीडियाट्रिक्स)", kind="department", block="A", floor=2,
         landmark="in the colourful corridor to the right of the lift", landmark_hi="लिफ्ट के दाईं ओर रंगीन गलियारे में",
         description="Children's outpatient clinic.",
         keywords=["pediatric", "pediatrics", "paediatric", "paediatrics", "child", "children", "kids", "baby",
                   "बच्चों", "बच्चे", "बच्चा", "बाल रोग", "पीडियाट्रिक", "पीडियाट्रिक्स"],
         map_x=40, map_y=80, map_w=140, map_h=90),
]

# Sample patient journey. status: completed | current | upcoming
JOURNEY = [
    dict(step_order=1, title="Registration", title_hi="पंजीकरण", status="completed", department_id=1,
         description="Patient card and OPD slip collected."),
    dict(step_order=2, title="Doctor Consultation", title_hi="डॉक्टर से परामर्श", status="current", department_id=9,
         description="Meet the doctor at the OPD. Keep your OPD slip ready."),
    dict(step_order=3, title="Laboratory Tests", title_hi="प्रयोगशाला जांच", status="upcoming", department_id=7,
         description="Give samples if the doctor has requested tests."),
    dict(step_order=4, title="Pharmacy", title_hi="फार्मेसी", status="upcoming", department_id=3,
         description="Collect medicines written by your doctor."),
    dict(step_order=5, title="Completion", title_hi="पूर्णता", status="upcoming", department_id=None,
         description="Your visit is complete. Ask staff if you have any doubt."),
]

# SAMPLE appointments (simulated). Dates are computed from days_from_now when served.
APPOINTMENTS = [
    dict(id=1, days_from_now=2, time="10:30 AM", department_id=9, doctor="Dr. A. Sharma (sample)",
         reminder="Reach 15 minutes early and carry your OPD card. Reminder: 1 day before."),
    dict(id=2, days_from_now=9, time="02:00 PM", department_id=7, doctor="Lab Technician Desk (sample)",
         reminder="Fasting may be required only if your doctor said so. Reminder: 1 day before."),
]

DISCHARGE_STEPS_EN = [
    "Collect your discharge summary from the Billing and Discharge Desk once your doctor approves discharge.",
    "Complete the bill payment at the same desk and keep all receipts.",
    "Collect the medicines written by your doctor from the Pharmacy.",
    "Ask your doctor or nurse about follow-up visits. Follow only what your treating doctor told you.",
    "Take all your reports, files and belongings before leaving.",
]
DISCHARGE_STEPS_HI = [
    "डॉक्टर द्वारा छुट्टी की मंज़ूरी मिलने के बाद बिलिंग और डिस्चार्ज डेस्क से अपना डिस्चार्ज सारांश लें।",
    "उसी डेस्क पर बिल का भुगतान करें और सभी रसीदें संभालकर रखें।",
    "डॉक्टर द्वारा लिखी दवाइयाँ फार्मेसी से लें।",
    "फॉलो-अप के बारे में अपने डॉक्टर या नर्स से पूछें। केवल वही करें जो आपके इलाज करने वाले डॉक्टर ने बताया है।",
    "जाने से पहले अपनी सभी रिपोर्ट, फाइलें और सामान साथ ले लें।",
]
