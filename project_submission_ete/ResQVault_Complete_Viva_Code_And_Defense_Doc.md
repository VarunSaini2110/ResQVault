# ResQVault — Complete Teammate Guide, Live Demo Playbook & Viva Defense
**Chitkara University • CSE • COOP-I (`22CS411`) • Mentor:** Dr. Ashish Kumar (`CET1002509`)  
**Team:** Varun Saini (`2310992319`), Rashmika Sharma (`2310990863`), Utkarsh Rohilla (`2310992313`), Bhumika Chopra (`2310991555`)  
**Live Website:** `https://res-q-vault.vercel.app`

---

# PART 1: Complete Project & Flow Guide (For You & Your Teammates)
*(Read Part 1 together before the viva. After reading these first few pages, all 4 teammates will understand the whole project story, all 3 user flows from start to finish, every screen, and what to show live.)*

## 1. Explain the Project to Your Teammates in 2 Minutes
Suppose one of us meets with a bad bike or car accident on a highway and is **unconscious**.
- When an ambulance or bystander reaches the spot, **the victim can't talk and their phone is locked with FaceID/PIN**.
- Right now in India, paramedics have **no way** to know the victim's **Blood Group**, **lethal drug allergies** (like Penicillin), or **family phone number**.
- Even after reaching the hospital, doctors waste **35 to 45 minutes** doing blood tests and asking who the person is. If a junior doctor accidentally gives a Penicillin injection (like Augmentin) to an allergic patient, it can be fatal.
- **Why don't normal medical apps work here?**
  1. Apps behind a login or fingerprint cannot be opened when the victim is unconscious.
  2. Paramedics on the road cannot download a big app and sign up while someone is bleeding.
  3. Making *everything* public (like old surgeries, CT scans, prescriptions) violates privacy.

**So what did we build in ResQVault?**
We solved this using a **"Two-Door" Idea**:
- **Door 1 — Public Emergency Screen (Zero Login, Open to Anyone Scanning QR):**
  Shows **ONLY** the 4 things needed to save a life in the first hour: **Blood Group**, **Critical Drug Allergies**, **Chronic Conditions/Medications** (like Asthma or a Pacemaker), and **1-Tap Call + WhatsApp SOS with live location** to family (like Big Bro).
- **Door 2 — Private Hospital Screen (Doctor Login + Patient 8-Digit OTP Needed):**
  Keeps **private CT scans, X-rays, surgeries, and old prescriptions locked**. Only a doctor with an **official Medical Registration Number** plus a **real 8-digit OTP sent to the patient/family email** can unlock those records — and only for **15 minutes**. Every scan or unlock is permanently saved in the patient's **Audit History**, so the patient knows *who* checked their file, *when*, and *where*.

---

## 2. How Everything Connects — The 3 Complete User Flows

### Flow A: Before Any Accident — Patient Setup Flow
1. **Sign Up / Log In:** A citizen opens **Patient Profile**, types their **registered Email**, gets a **real 8-digit OTP** in Gmail, and opens their private profile (or registers as a brand-new user and gets a unique ID like `RQV-8821`).
2. **Add Medical Details:** They set **Blood Group (`A+`)**, **Organ Donor** status, **Critical Allergies** (e.g., Penicillin), **Chronic Conditions**, and **Emergency Family Contacts** like **Big Bro (`+91 87085 62470`, `varunsaini1410@gmail.com`)** and Utkarsh.
3. **Download Printable QR Cards:** In **Safety QR Studio**, they choose a card color (5 themes) and download **3 ready-to-print formats**: **Wallet Card**, **Helmet/Vehicle Sticker**, and **Phone Lockscreen Wallpaper**.
   - *Smart part:* The QR code only holds their permanent webpage link — so if they change an allergy or phone number later, they **never** have to reprint the sticker!
4. **Track Health & Upload Reports:** In **Vitals**, they track BP, blood sugar, and heart rate on a live chart. In **Medical Records**, they upload lab reports, X-rays, or surgery notes.

### Flow B: Highway Crash — Roadside Emergency Flow
1. **Scan QR (No App, No Login):** A bystander or ambulance paramedic points any normal phone camera at the victim's Lockscreen / Wallet Card / Helmet Sticker (or uses our built-in **Live Camera Scanner**, **Photo Upload**, or **Manual ID Entry**).
2. **Opens in Under 2 Seconds:** The browser opens the victim's emergency page immediately and plays an alert beep.
3. **Instant Life-Saving Info:** The paramedic sees giant red **Blood Group `A+`**, **Organ Donor**, red **Critical Allergies (Do NOT give Penicillin)**, and current medications.
4. **Hands-Free Voice Readout:** Paramedic taps **Speak Vitals Aloud** -> the phone speaks the victim's name, blood group, allergies, and family number aloud so a paramedic wearing gloves doesn't have to scroll.
5. **Live Location + 1-Tap Family SOS:** The page automatically detects the spot's GPS / city location, puts a **Google Maps pin** straight into a **WhatsApp SOS** message or **Email Alert** for **Big Bro**, and offers a **1-Tap Phone Call** button.
6. **Automatic Audit Entry:** Behind the scenes, ResQVault saves a record in our cloud database showing that an emergency scan happened along with the location and time.

### Flow C: Hospital Trauma Ward — Doctor Flow
1. **Doctor Login Gate:** Victim reaches the hospital. Doctor opens **Doctor Portal** and enters their **Name, MCI/NMC Medical Registration Number, Hospital, and Department** (or picks a quick demo doctor preset).
2. **Search Victim:** Doctor searches by **Patient ID (`RQV-8821`)**, **Name**, or **Email**. Vital allergies show immediately, while private scans/surgeries remain locked.
3. **Patient 2FA OTP Unlock:** Doctor clicks **Request Patient Consent OTP**. Our system sends a **real 8-digit OTP** to the patient/family email (with a backup code if internet is down during testing).
4. **15-Minute Countdown Access:** Entering the OTP unlocks old surgeries, CT scans, and prescriptions with a **15-minute live countdown timer**. Once time expires, private files lock automatically.
5. **Doctor Tools Inside the Portal:**
   - **X-Ray / CT Viewer & Digital Prescription Slip:** Zoom in up to 3x and flip dark/light contrast like a real hospital scan viewer, or read formatted digital prescriptions (`℞`).
   - **GCS Trauma Calculator:** Pick Eye, Verbal, and Motor responses to calculate the brain trauma score (`3 to 15`). If `8` or below, it warns **Severe Traumatic Brain Injury** and inserts it straight into doctor notes.
   - **Drug-Allergy Safety Checker:** As the doctor types a medicine (e.g., Augmentin or Amoxicillin), the system automatically catches if it clashes with the victim's Penicillin allergy, flashes a **red danger alert**, blocks mistakes, and suggests safe alternatives like **Azithromycin or Ciprofloxacin**.
6. **Live Audit Sync:** Every doctor unlock and new prescription is recorded immediately in the patient's **Audit Trail** in real time.

---

## 3. Quick Map of All Screens
- **Home Page (`/`):** Project overview, live scannable QR card, Demo Victim switcher, Hospital Delay vs ResQVault Speed comparison, and Healthcare Compliance cards.
- **Live Camera QR Scanner (`/scanner`):** 3 modes — Live Camera scan, Upload Card Photo, or Manual ID typing.
- **Roadside Emergency Page (`/emergency/RQV-8821`):** Zero-login emergency card with live GPS/city banner, WhatsApp SOS, Email alert, 1-Tap Call, and Voice Readout.
- **Patient Profile (`/dashboard`):** Citizen email-OTP login/signup + 4 tabs (**QR Card Studio**, **Vitals & Graphs**, **Medical Records**, **Audit Trail & FHIR Export**).
- **Doctor Clinical Portal (`/doctor`):** Doctor license login, 8-digit OTP unlock + 15-min timer, GCS calculator, X-Ray/Prescription viewer, and Drug-Allergy Blocker.
- **Crash Walkthrough (`/simulator`):** 6-step story showing a real bike accident from crash time to ICU.
- **Security Architecture (`/architecture`):** 4-stage interactive protocol flow + 4-role permission table.

---

## 4. Step-by-Step Live Demo Script (What to Click & Say)
*Keep 2 tabs open before joining the call: (1) `https://res-q-vault.vercel.app` and (2) Gmail inbox (to show the live 8-digit OTP email).*

1. **Home Page (`/`) — 20 sec:**
   - **Click:** Point to the QR on the right, then click **Scan Emergency QR Badge**.
   - **Say:** *"Sir, instead of making a paramedic install an app or ask an unconscious victim for a password, any mobile camera scans this QR and opens emergency info in under 2 seconds."*
2. **Roadside Emergency Page (`/emergency/RQV-8821`) — 45 sec:**
   - **Click:** Point to the live location banner at the top, show **Blood `A+`** and **Penicillin Allergy**, click **Speak Vitals Aloud**, then click **WhatsApp SOS**.
   - **Say:** *"Zero login happened here, and private CT scans are hidden. The browser automatically picked up live location, put a Google Maps pin into WhatsApp SOS for Big Bro, read the vitals aloud for a gloved paramedic, and logged this scan to our cloud database."*
3. **Patient Profile (`/dashboard`) — 45 sec:**
   - **Click:** Sign in as Varun -> on **Card Tab**, switch card color/format -> on **Vitals Tab**, type a new BP reading and click **Log Vitals Reading** -> on **Records Tab**, open a CT scan and click **Zoom / Invert Contrast** -> on **Audit Tab**, show the scan from Step 2 at the top and click **Export ABDM / FHIR R4 JSON**.
   - **Say:** *"Nothing here is fake static text — adding a BP reading updates the chart and top summary live, our roadside scan just appeared in the Audit Trail from the database, and we can export everything as a standard hospital FHIR file."*
4. **Doctor Portal (`/doctor`) — 50 sec:**
   - **Click:** Log in as `Dr. Sameer Gupta` -> search `RQV-8821` -> click **Request Patient Consent OTP** -> show the live 8-digit OTP email (or use backup `482910`) -> show the **15:00 timer** -> open **GCS Calculator** -> click **Add Consultation** and type **`Augmentin`**.
   - **Say:** *"When a doctor tries to prescribe Augmentin to a Penicillin-allergic patient, our safety checker immediately flashes a red alert and recommends Azithromycin or Ciprofloxacin instead."*
5. **Security Architecture (`/architecture`) — 15 sec:**
   - **Click:** Briefly show the **Permissions Matrix** table.
   - **Say:** *"All 4 roles — Paramedic, Doctor, Patient, and Dispatcher — have strict limits on what they can view and edit."*

<!-- PAGEBREAK -->

# PART 2: What We Built, Data Sources & Viva Defense

## 5. *"What did you 4 people do? This looks like a 1-day project!"*
**Say this naturally:**
> *"Sir/Ma'am, the screen you see is only the frontend. Behind it, we built a full emergency healthcare system split into public roadside access (zero login) and private hospital access (doctor license + 8-digit email OTP).*
>
> *We actually built **two backends**: first a local **Node.js + SQLite server** (~750 lines), and then we migrated to **Supabase Cloud PostgreSQL** with 5 linked database tables, live real-time updates, and **real 8-digit Gmail OTP login**. On top of that, we built live camera QR scanning, live GPS + WhatsApp SOS, voice readout, a drug-allergy safety checker, X-ray zoom & contrast viewer, downloadable 300 DPI cards, live BP/sugar graphs, standard hospital FHIR JSON export, and we even **filed for official Indian Copyright (Form XIV)** covering ~10,700 lines of code across 37 files."*

---

## 6. *"Where is each number/detail on the screen coming from?"*

- **Patient Name, Blood Group, Allergies, Emergency Contacts:** Loaded live from our **Supabase PostgreSQL database** (and cached in the browser so it still opens if internet drops).
- **The QR Code on Screen:** Generated live inside the browser — it encodes the patient's unique emergency web link (`https://res-q-vault.vercel.app/emergency/RQV-8821`).
- **`~35 mins` vs `< 2 seconds` Comparison Cards:** A side-by-side comparison showing normal hospital wait time for blood tests vs opening a QR card on a browser.
- **City Name & Exact GPS Location:** First asks the device's **built-in GPS** and converts coordinates into a city/area name using a free location-to-address API (`BigDataCloud`). If GPS permission is blocked on a laptop, it falls back to **live internet IP location** (`ipwho.is` / `ipapi.co`), and only uses a default coordinate if completely offline.
- **WhatsApp SOS & Email Buttons:** Automatically paste the patient's details and live Google Maps location link into WhatsApp or the Email app.
- **Emergency Beep & Voice Readout:** Generated directly by the browser's built-in audio and speech engines — no audio files needed.
- **8-Digit Email OTP & `15:00` Timer:** Sent as a real email by **Supabase Auth + our Gmail SMTP setup**, with a live 15-minute countdown clock that re-locks private records when time hits zero.
- **Vitals Chart & Top 4 Summary Cards:** Starts with 5 saved sample readings so the chart isn't empty on first load, and **updates live** whenever you log a new BP/sugar reading. The top 4 cards automatically calculate the difference from the last reading, average heart rate, and highlight high BP or high sugar.
- **Audit Trail Numbers (`Total Events`, `OTP Unlocks`, `QR Scans`):** Counted live from the database audit table and updated automatically whenever a scan or doctor unlock happens.
- **Downloadable Wallet / Helmet / Lockscreen PNG Cards:** Drawn live onto a blank digital canvas inside the browser (sized for wallet cards, helmet decals, and phone lockscreens) and saved as a crisp PNG image.
- **FHIR JSON File:** Built live from the patient's profile, allergies, conditions, records, and audit logs into the standard hospital data-sharing format.

---

## 7. Tech Stack & Individual Contributions

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts (for health graphs), QRCode generator, Lucide Icons.
- **Backend & Database:** Supabase Cloud PostgreSQL (5 linked tables + security rules), Supabase Auth with Gmail SMTP (real 8-digit OTP), Supabase Realtime (live updates) — plus our earlier Node.js + SQLite prototype server.
- **Built-in Browser Tools:** GPS Location, Camera QR Scanner, Voice Readout, Web Audio Beeps, Canvas Image Drawing, and Offline Browser Storage.

**Individual Work Split (Make sure all 4 say the exact same split):**
- **Varun Saini (`2310992319`) — Team Lead & Cloud Integration:** Built the shared app state, connected the frontend to Supabase Cloud database + real-time sync + Gmail OTP login, built the Home page and downloadable card image generator, and handled the Copyright Form XIV filing.
- **Rashmika Sharma (`2310990863`) — Roadside Emergency & Device Features:** Built the Roadside Emergency page, Live Camera QR Scanner, GPS/IP location finder + 1-tap WhatsApp SOS, voice readout, and alert sounds.
- **Utkarsh Rohilla (`2310992313`) — Doctor Portal & Safety Engine:** Built the Doctor Portal, Medical License login screen, 15-minute OTP lock timer, Drug-Allergy Safety Blocker, GCS brain trauma calculator, and X-Ray/Prescription viewer.
- **Bhumika Chopra (`2310991555`) — Patient Vault, Charts & Database Schema:** Built the Patient Profile dashboard, user signup & single-user privacy protection, live BP/Sugar charts, standard hospital FHIR JSON export, and the 5-table SQL database design.

---

## 8. Viva Questions & Simple Spoken Answers (25 Questions in Plain Language)

### A. Project Concept & Real-Life Use
- **Q1: Why will someone use it in a severe accident? What if someone is crushed by a car and the QR code can't be found or scanned — is this even real-life friendly?**
  -> *"Sir, that is why we don't rely on just one sticker. Users download **3 different formats**: a **Phone Lockscreen Wallpaper** (first responders almost always check the victim's phone screen first), a **Wallet ID Card** (kept right next to Aadhaar/Driving License, which police always pull out to identify someone), and a **Helmet/Vehicle Sticker** (which stays visible even if the phone breaks). And even if all QR codes are damaged, once police or doctors identify the victim from their ID at the hospital, they can still search them manually by **Name, Patient ID, or Email** inside the scanner or Doctor Portal without needing any QR scan."*
- **Q2: If I update my Allergy or Big Bro's Phone Number tomorrow, do I have to reprint my QR card?**
  -> *"No! Because the QR code only stores the patient's permanent web link, not fixed text. So whenever you update your Blood Group, Allergy, or Guardian number in your profile, the exact same old printed sticker automatically shows the updated details."*
- **Q3: Why keep Blood Group & Allergies public without login? Doesn't that hurt privacy?**
  -> *"No — it follows India's **DPDP Privacy Act (Data Minimization)**. Only the bare minimum info needed to save a life in the first hour (Blood Group, Allergies, Family Phone) is public. Private surgeries, lab reports, and scans stay locked behind Doctor login + Patient OTP."*
- **Q4: What if the victim is unconscious alone in the ICU with no family standing there — how does the doctor get the OTP?**
  -> *"First, the doctor already sees Blood Group, Lethal Allergies, Implants, and Current Medicines right away without needing an OTP. Second, the 8-digit OTP is emailed to the **Primary Guardian's Email** (like Big Bro's email `varunsaini1410@gmail.com`), so even if family is in another city, they can read the OTP over a 10-second phone call."*
- **Q5: What is an MCI / NMC Doctor Number, and why can't a new doctor sign up with just Gmail?**
  -> *"In India, the **National Medical Commission (NMC)** — earlier called **Medical Council of India (MCI)** — gives every licensed doctor a unique Government registration number (like `MCI-2018-8842`). On our Doctor Portal, the 2 preset buttons are just demo shortcuts; any new doctor can actually type their own **Name, MCI/NMC Number, Hospital, and Department** right on that screen to enter. We don't allow plain Gmail-only doctor signup because otherwise anyone could pretend to be a doctor — and even after a doctor signs in, private records stay locked unless the patient shares the 8-digit email OTP."*
- **Q6: Why build a website instead of an Android or iOS mobile app?**
  -> *"At a highway crash, nobody has 3–5 minutes to download an 80 MB app and create an account. Any normal phone camera scans a QR code and opens a webpage in under 2 seconds on both Android and iPhone."*
- **Q7: What happens if an accident happens on a highway with zero internet?**
  -> *"Previously opened profiles stay cached inside the browser so they still open offline, the voice readout and alert sounds work completely without internet, and we included a backup OTP code (`482910`) so offline hospital unlock can still be demonstrated."*
- **Q8: Why is your project folder/package called `ap-coop` and why is there a `server/` folder if you use Supabase?**
  -> *"`ap-coop` was our college project repo name from the beginning of the semester. The `server/` folder holds our Phase-1 local Node.js and SQLite backend that we built earlier before moving everything to Supabase Cloud so the live website runs 24/7 on Vercel without needing a laptop server turned on."*

### B. Architecture, Database & Security
- **Q9: What Architecture did you follow in ResQVault?**
  -> *"We followed a **3-part architecture**: (1) **Two-Door Privacy Design** (public roadside screen vs OTP-locked hospital screen), (2) **React Frontend + Serverless Supabase Cloud** (PostgreSQL database, Gmail OTP authentication, and live real-time updates), and (3) **Offline Browser Fallback** so basic features keep working without network."*
- **Q10: Explain your Database Design. What tables did you make and how are they connected?**
  -> *"We designed **5 relational SQL tables**: `patients` (main profile with ID like `RQV-8821`), `emergency_contacts` (family numbers/emails), `medical_records` (surgeries, lab reports, prescriptions), `access_logs` (who scanned or unlocked), and `ambulance_dispatches` (location alerts). All child tables connect to `patients` using foreign keys with cascading delete, plus validation rules (like valid blood groups and age limits)."*
- **Q11: What is Row-Level Security (RLS) in your database?**
  -> *"It is a database security rule inside PostgreSQL that controls which table rows are public and which are restricted. For example, basic triage info can be read for emergencies, while private medical records require an authenticated session."*
- **Q12: Why did you use an 8-digit OTP instead of the usual 6-digit OTP?**
  -> *"A 6-digit code has 1 million guesses, while an 8-digit code has 100 million guesses — making it 100 times harder to brute-force during the 15-minute unlock window."*
- **Q13: Why is there a backup OTP code `482910`? Isn't that unsafe?**
  -> *"Supabase's real 8-digit Gmail OTP is the primary check. We only kept `482910` as an evaluator/offline fallback so demos never stall if college Wi-Fi blocks emails or during airplane-mode testing — removing it for real hospital use takes just one line."*
- **Q14: How does the 15-minute auto-lock timer work?**
  -> *"As soon as the doctor enters the right OTP, a 15-minute (900-second) countdown timer starts on screen. When the timer reaches zero, private scans and reports automatically lock again so a doctor can't keep viewing records forever."*
- **Q15: If someone refreshes the emergency page 10 times, does it spam 10 rows into the Audit Trail?**
  -> *"No. We added a 15-minute cooldown check in the browser plus a duplicate-render guard, so refreshing the same patient's emergency page repeatedly logs only one clean entry."*
- **Q16: How does the Audit Trail show new scans without refreshing the page?**
  -> *"We subscribe to **Supabase Realtime**, which pushes live database changes over a WebSocket straight to the Patient Profile whenever a new scan or doctor unlock is inserted."*

### C. Basic Project & Tech Questions (Plain Language)
- **Q17: How do different pages in your app share data cleanly?**
  -> *"We keep one central shared memory store for the whole app (using React Context). Every page — Home, Emergency Card, Patient Profile, and Doctor Portal — reads and updates the same shared patient data, which automatically saves both locally and to Supabase."*
- **Q18: Why did you use TypeScript instead of normal JavaScript?**
  -> *"TypeScript checks our data structure before the app even runs, so if a field is misspelled or a blood group is invalid, the build catches it immediately instead of crashing during an emergency."*
- **Q19: What React Hooks did you mainly use and why?**
  -> *"We used state hooks to track inputs, timers, and tabs; effect hooks to load database records, count down the 15-minute timer, and run live drug checks; reference hooks to manage the camera feed cleanly; and router hooks to read the patient ID directly from the URL."*
- **Q20: Why didn't you integrate AI / Machine Learning into this project (especially for the Drug-Allergy Checker)?**
  -> *"Sir, we intentionally avoided black-box AI in emergency decisions for **3 real-world reasons**:*
  *1. **Zero Hallucination Tolerance:** An LLM or ML model can guess wrong even 2–5% of the time — and guessing wrong on a Penicillin allergy or blood group during a crash can kill the patient. Exact deterministic rules give 100% predictable, 0-error safety every single time.*
  *2. **Speed & Offline Highways:** Calling external AI APIs adds 2–5 seconds of lag and completely fails on rural highways with weak internet. Our system loads in under 2 seconds and works offline.*
  *3. **Patient Privacy (DPDP Act):** Sending sensitive Indian medical records and CT scans to third-party cloud AI servers creates privacy risk.*
  *However, in **Phase 2 (Future Scope)**, we can safely use AI strictly as a helper — for example, **AI OCR** to scan old handwritten prescriptions into digital text while keeping our strict rule-based engine as the final safety lock."*
- **Q21: How does your GPS detection work if a laptop blocks Location permission?**
  -> *"It checks in 3 smart steps: first it asks for accurate device GPS and looks up the city name; if the browser blocks GPS, it checks the device's internet IP location; and only if completely offline does it fall back to a default city coordinate."*
- **Q22: How does the Live Camera QR Scanner work?**
  -> *"The browser asks for camera permission, watches the video feed in real time, spots the QR square automatically, reads the patient link inside it, and takes the paramedic straight to that victim's emergency page."*
- **Q23: How are the downloadable Wallet, Helmet, and Lockscreen PNG cards generated?**
  -> *"The browser draws the entire card — background theme, red blood group badge, allergy warning box, guardian phone number, and scannable QR code — onto a blank digital drawing sheet (HTML5 Canvas) and downloads it as a high-resolution PNG image."*
- **Q24: How does the X-Ray / CT Scan Viewer work, and how are scans uploaded?**
  -> *"Patients or doctors can upload any scan photo or PDF from their device, or test with a sample CT/surgery scan. Inside the viewer, doctors can zoom in up to 3x to inspect details and invert dark/light colors like a hospital radiology lightbox."*
- **Q25: How are the Vitals summary cards calculated, and what does Export FHIR JSON do?**
  -> *"The top summary cards compare the newest BP reading with the previous one, calculate the average heart rate across all readings, and flag high BP or high blood sugar automatically. Clicking Export FHIR JSON downloads the patient's entire record in the universal hospital format (HL7 FHIR R4) so any hospital system can import it."*

### D. Location Security, Multi-Patient ER Flow & Live Demo Questions
- **Q26: If someone scans my QR card from 100 km away, does it change my saved home/profile location to that 100 km-away place? Isn't that a security flaw?**
  -> *"No — it NEVER modifies the patient's saved profile or home location! The location shown on `/emergency/RQV-XXXX` is strictly **that single scan's crash-site GPS** taken from the rescuer's phone browser at that exact moment so family gets the real accident spot on Google Maps. Second, even if someone scans your card 100 km away out of curiosity, that scan's city, actor, and timestamp are immediately written to your **Audit Log** — and **zero private surgeries, scans, or prescriptions** open without your 8-digit Email OTP. So an unauthorized remote scan gives away neither past medical records nor permanent profile control, and immediately leaves an audit trace!"*
- **Q27: Why does the Doctor Portal show multiple patients (Varun, Ananya, Col. Harpreet Singh), while Patient Login shows only one person? And how does a doctor add a brand-new walk-in crash victim?**
  -> *"Under privacy rules, a patient logging into `/dashboard` sees **only their own 1 vault** (`DPDP isolation`). But an ER doctor works at a hospital seeing dozens of incoming patients every shift, so `/doctor` lets the doctor look up **any registered patient** by ID, Name, or Email—or click **`+ New ER Patient`** at the top of the Doctor Portal to create a brand-new patient profile right inside the ER without logging out of their doctor session!"*
- **Q28: How does attaching a file inside a Doctor Prescription work now?**
  -> *"When a doctor enters a prescription (`℞`) and also uploads an X-ray/lab PDF or image, both the digital `℞` slip and the attached scan/report sync together into the patient's vault. Opening that record on either `/doctor` or `/dashboard` renders the hospital `℞` slip on top plus the interactive scan/PDF viewer right below it (with zoom and invert controls)."*
- **Q29: What realistic improvements can you add next in Future Scope?**
  -> *"First, showing **Active Cashless Insurance Policy** status during hospital intake so both the victim's family and hospital billing desk skip deposit delays and start ICU care faster. Second, sending a **Pre-Arrival Alert** (blood group + allergies + ETA) to the nearest trauma hospital before the ambulance reaches. Third, adding **Hindi/regional language voice readout + SMS SOS backup** when highway data is too weak for WhatsApp."*
- **Q30: Won't an ER doctor be too busy to type 9–10 fields when registering a new patient in an emergency?**
  -> *"Yes! That is why we redesigned **`+ New ER Patient`** as a **5-second Express ER Intake**: (1) For a conscious or accompanied patient, the doctor or reception nurse only types **Patient Name** and picks **Blood Group** (even phone/email/allergies are hidden under Optional), OR (2) for an **unconscious unknown crash victim**, the doctor clicks **`1-Tap Admit Unknown`**, which creates an `Unknown ER Trauma` chart in **1 click** with zero typing so treatment and GCS scoring start immediately."*

---

## 9. Exact 2-Minute Live Demo Script (What to Click in Front of Examiners)

1. **Public Emergency Card (`/emergency/RQV-8821`):** Show `Blood Group A+`, `Penicillin Anaphylaxis`, `Big Bro (+91 87085 62470)`, tap **`Voice Readout`** and **`Send WhatsApp SOS`** (explaining live GPS crash pin).
2. **Verified Doctor Login (`/doctor`):** Show **`Dr. Sameer Kulkarni (MCI-2018-8842)`** and patient selector pills (`Varun`, `Ananya`, `Col. Harpreet Singh`) + **`+ New ER Patient`** button.
3. **2FA Consent Unlock:** Enter backup code `482910` (or real 8-digit email OTP) -> show **`15:00` countdown timer** unlocking private records.
4. **Live Drug-Allergy & MRI Safety Checker:**
   - Select **`Varun Saini`** -> open **`Add Record / Prescribe ℞`** -> type **`Augmentin 625mg`** -> show **RED LETHAL BLOCK** recommending **`Azithromycin / Macrolides`** (click **`Use Azithromycin`** to auto-replace!).
   - Select **`Col. Harpreet Singh`** -> type **`MRI Brain Scan`** -> show **RED PACEMAKER HAZARD** recommending **`Non-Contrast CT Scan or Bedside Ultrasound (USG)`**.
   - Toggle **GCS Eye (1-4), Verbal (1-5), Motor (1-6)** sliders to show live brain-injury score (`3–15`).
5. **Prescription + Attachment Sync & Patient Vault (`/dashboard`):** Attach any image/PDF with a prescription -> switch to `/dashboard` -> open that record to show both the **`℞` slip AND uploaded attachment**, plus **Card Theme colors**, **QR Studio**, and **Doctor Access Audit Log**.
