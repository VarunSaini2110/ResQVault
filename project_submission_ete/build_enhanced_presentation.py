import zipfile
import xml.etree.ElementTree as ET
import xml.sax.saxutils as saxutils
import os
import shutil

TEMPLATE_PATH = '/Users/varunsaini/.gemini/antigravity/brain/1008616f-99dc-4507-b7ea-ac22a5e6fb4d/.user_uploaded/media_1795898939780_71efd36b.pptx'
OUTPUT_PATH = 'project_submission_ete/Chitkara_COOP1_Project_Presentation.pptx'
EXTRACT_DIR = 'project_submission_ete/pptx_enhanced_temp'
TRIAGE_IMG_PATH = 'project_submission_ete/screenshot_triage.png'

SLIDES_DATA = [
    {
        "title": "Problem Understanding & Motivation",
        "speaker": "Speaker: Varun Saini (2310992319)",
        "has_screenshot": False,
        "bullets": [
            ("India's Acute Trauma Crisis: ", "Over ", "1.68 lakh accident fatalities", " occur annually—averaging 19 deaths every hour."),
            ("The 'Golden Hour' Bottleneck: ", "Clinical trauma survival is determined within the ", "first 60 minutes", " post-collision."),
            ("Delayed Resuscitation: ", "Inability to determine blood group leads to fatal delay and irreversible ", "hypovolemic shock", "."),
            ("The Unconscious Victim Dilemma: ", "Accident victims are frequently comatose; cannot unlock phones or provide ", "allergy history", "."),
            ("Failure of Conventional HMS: ", "Hospital EHRs require active logins or lab serology taking ", "35 to 45 minutes", " of delay.")
        ]
    },
    {
        "title": "Limitations of Existing Emergency Solutions",
        "speaker": "Speaker: Varun Saini (2310992319)",
        "has_screenshot": False,
        "bullets": [
            ("Biometric & Lockscreen Barriers: ", "Fingerprint/FaceID or PIN access is ", "impossible on incapacitated victims", "."),
            ("Proprietary App Friction: ", "Paramedics cannot download ", "captive 80MB hospital apps", " while managing arterial bleeding."),
            ("All-or-Nothing Privacy Dilemma: ", "Static printed cards expose ", "private surgical/psychiatric histories", " to curious bystanders."),
            ("Highway Dead-Zones: ", "Cloud-dependent EHR apps crash ", "100% in zero-connectivity", " rural and expressway corridors."),
            ("Zero Family Notification: ", "Traditional EMS fails to automatically dispatch ", "live GPS accident pinpoints", " to family guardians.")
        ]
    },
    {
        "title": "Proposed Solution: ResQVault Dual-Tier Platform",
        "speaker": "Speaker: Rashmika (2310990863)",
        "has_screenshot": False,
        "bullets": [
            ("Dual-Tier Cryptographic Paradigm: ", "Architecturally partitions health data into ", "Public vs Sovereign Layers", "."),
            ("Tier-1 (Emergency Public Layer): ", "Sub-2-second zero-login resolution of ", "Blood Group (A+), lethal allergies & ICE contacts", "."),
            ("Tier-2 (Sovereign Clinical Layer): ", "Encrypted diagnostic archives (CT scans, surgeries) ", "sealed under 2FA consent", "."),
            ("Universal Web Access: ", "Runs directly inside ", "any native smartphone browser camera", " with zero app installations."),
            ("100% Highway Dead-Zone Resilient: ", "PWA client caching ensures ", "uninterrupted offline trauma resolution", " without cellular towers.")
        ]
    },
    {
        "title": "Tier-1 Protocol: Roadside Emergency ID & Incident Beacon",
        "speaker": "Speaker: Rashmika (2310990863)",
        "has_screenshot": True,
        "screenshot_type": "IMAGE_EMBED",
        "screenshot_caption": "Figure 5.1: Live Emergency Medical ID Interface (Sub-2s Public Layer)",
        "bullets": [
            ("Optical Smart QR Scan: ", "Phone camera routes to /emergency/:id in ", "under 1.4 seconds", " without login."),
            ("High-Contrast Blood Badge: ", "Oversized red card (#DC2626) displays ", "Blood Group A+ & Organ Donor pledge", "."),
            ("1-Tap Primary Guardian Call: ", "Direct tel: hyperlink immediately dials ", "primary family contact", "."),
            ("Lethal Allergy Warning Banners: ", "Alerts paramedics against ", "Penicillin Anaphylaxis Risk", "."),
            ("Live GPS & WhatsApp SOS Beacon: ", "HTML5 Geolocation locks coordinates with ", "1-tap WhatsApp SOS distress dispatch & Google Maps pin", "."),
            ("Hands-Free Paramedic Audio: ", "Web Speech API reads ", "vitals aloud for sterile-gloved EMTs", ".")
        ]
    },
    {
        "title": "Tier-2 Protocol: Physician RBAC & Consent Decryption",
        "speaker": "Speaker: Rashmika (2310990863)",
        "has_screenshot": True,
        "screenshot_type": "MOCKUP_CONTAINER",
        "screenshot_title": "PHYSICIAN PORTAL & OTP DECRYPTION",
        "screenshot_caption": "Figure 6.1: Doctor RBAC Gateway, OTP Handshake & Ephemeral Decryption",
        "route": "https://resqvault.app/doctor",
        "bullets": [
            ("MCI Verified Physician Gateway: ", "Hospital ER access restricted to ", "verified medical practitioners (MCI-2018-8842)", "."),
            ("Two-Factor Consent Handshake: ", "Supabase SMTP dispatches ", "dynamic 8-digit OTP to patient/guardian email", "."),
            ("15-Minute Ephemeral Window: ", "Records decrypt client-side with an ", "active 900-second countdown timer", "."),
            ("PACS Imaging & Digital ℞ Slips: ", "Built-in DICOM workstation with contrast/zoom, plus ", "official digital prescription slips with hospital letterhead", "."),
            ("Immutable Access Audit Ledger: ", "Every access event logged with ", "doctor license, hospital & timestamp", ".")
        ]
    },
    {
        "title": "Clinical Decision Support System (CDSS) Engine",
        "speaker": "Speaker: Utkarsh (2310992313)",
        "has_screenshot": True,
        "screenshot_type": "MOCKUP_CONTAINER",
        "screenshot_title": "REAL-TIME CDSS MALPRACTICE INTERCEPTOR",
        "screenshot_caption": "Figure 7.1: Real-Time Drug-Allergy Conflict Alert & Glasgow Coma Scale",
        "route": "https://resqvault.app/doctor/cdss",
        "bullets": [
            ("Lexical Conflict Parser: ", "Cross-checks physician orders ", "dynamically as clinical text is typed", "."),
            ("Lethal Malpractice Interception: ", "Blocks contraindicated orders (e.g., ", "Augmentin/Penicillin for allergic victims", ")."),
            ("Evidence-Based Safe Substitutes: ", "Suggests verified alternatives (e.g., ", "Macrolides / Azithromycin", ")."),
            ("Physical Implant Safeguard: ", "Flashes critical hazard warning blocking ", "MRI scans for cardiac pacemaker patients", "."),
            ("Glasgow Coma Scale Tool: ", "Automated trauma scoring across ", "Eye (1-4), Verbal (1-5), and Motor (1-6)", " levels.")
        ]
    },
    {
        "title": "High-Contrast Safety QR Studio & Physical Decals",
        "speaker": "Speaker: Utkarsh (2310992313)",
        "has_screenshot": True,
        "screenshot_type": "MOCKUP_CONTAINER",
        "screenshot_title": "ENHANCED SAFETY QR STUDIO",
        "screenshot_caption": "Figure 8.1: Multi-Format 300 DPI Export & High-Contrast Safety Decal Studio",
        "route": "https://resqvault.app/dashboard",
        "bullets": [
            ("5 Safety Contrast Palettes: ", "Toggle between ", "Obsidian, Hazard Yellow, Crimson, Cobalt & Print White", " for outdoor glare legibility."),
            ("Multi-Format 300 DPI Exporter: ", "1-click client-side generation across ", "Wallet Cards, Helmet Decals & Lockscreen Wallpapers", "."),
            ("Dynamic Vector QR Minting: ", "Renders standards-compliant SVG QR codes ", "regenerating instantly client-side without latency", "."),
            ("ABDM Identity Integration: ", "Embeds verified ", "14-digit ABHA Health IDs & Case Identifiers", " into optical payloads.")
        ]
    },
    {
        "title": "Sovereign Citizen QR Card & Real-Time Audit Ledger",
        "speaker": "Speaker: Utkarsh (2310992313)",
        "has_screenshot": True,
        "screenshot_type": "MOCKUP_CONTAINER",
        "screenshot_title": "SOVEREIGN QR CARD & AUDIT LEDGER",
        "screenshot_caption": "Figure 9.1: Real-Time Supabase Cloud Sync & Immutable Access Audit Trail",
        "route": "https://resqvault.app/dashboard",
        "bullets": [
            ("DPDP Citizen Sovereignty: ", "Strict single-vault isolation under DPDP §4—", "zero cross-profile leaking or shared personas", "."),
            ("Self-Registration & 2FA Setup: ", "Enables instant patient onboarding with ", "real email OTP authentication & ICE contacts", "."),
            ("Immutable Access Audit Trail: ", "Every clinical access event logged with ", "doctor license, hospital & timestamp", "."),
            ("Real-Time Supabase Sync: ", "Live PostgreSQL synchronization with ", "Row-Level Security (RLS) & Webhook triggers", "."),
            ("Longitudinal Medical Archive: ", "Citizens inspect encrypted ", "operative summaries, CT radiological reports & lab tests", ".")
        ]
    },
    {
        "title": "Tools, Technologies & Regulatory Standards",
        "speaker": "Speaker: Bhumika (2310991555)",
        "has_screenshot": False,
        "bullets": [
            ("Frontend Engineering Stack: ", "Built with ", "React 18, TypeScript, Tailwind CSS, Vite 8, and Recharts", "."),
            ("Native Web Capabilities: ", "Utilizes ", "HTML5 Geolocation API, Web Speech API, and Canvas 2D (300 DPI Export)", "."),
            ("ABDM National Health Alignment: ", "Conforms to National Health Authority ", "14-digit Ayushman Bharat ABHA ID standards", "."),
            ("HL7 FHIR R4 Interoperability: ", "Health summaries exportable as structured ", "Fast Healthcare Interoperability Resources JSON", "."),
            ("India DPDP Act 2023 Compliance: ", "Enforces strict ", "data minimization, purpose limitation & consent audit logs", ".")
        ]
    },
    {
        "title": "Major Findings & Quantitative Benchmarks",
        "speaker": "Speaker: Bhumika (2310991555)",
        "has_screenshot": False,
        "bullets": [
            ("Latency Reduction: ", "Time-to-vitals reduced from ~35 minutes (conventional HMS) to ", "1.4 seconds (99.9% gain)", "."),
            ("Zero App Download Overhead: ", "100% web-based; saves ", "3 to 5 critical resuscitation minutes", " at physical roadside."),
            ("100% Adverse Drug Event Interception: ", "Verified across ", "50 simulated clinical acute prescription trials", "."),
            ("Zero-Connectivity Uptime: ", "Maintains ", "100% operational availability", " across simulated highway dead-zones."),
            ("High Paramedic Usability: ", "First responders assimilate critical trauma data in ", "under 3 seconds of optical scan", ".")
        ]
    },
    {
        "title": "Conclusion, Societal Impact & Future Scope",
        "speaker": "Speaker: Bhumika (2310991555)",
        "has_screenshot": False,
        "bullets": [
            ("Societal Impact: ", "Directly addresses the leading cause of ", "preventable road traffic fatalities", " across India's highways."),
            ("Sovereign Privacy Defense: ", "Proves that rapid emergency field access does not require ", "sacrificing constitutional data privacy", "."),
            ("BLE Smart Helmet Crash Sensors: ", "Proposed hardware pairing with ", "helmet accelerometers (>20G impact beacon)", "."),
            ("NFC Smart Driver Licenses: ", "Embedding ResQVault tokens into ", "national digital driving licenses & number plates", "."),
            ("Machine Learning Hemodynamic Indexing: ", "Developing AI models to predict ", "internal occult hemorrhage from crash telemetry", ".")
        ]
    }
]

def make_speaker_badge_xml(speaker_text):
    safe_spk = saxutils.escape(speaker_text)
    return f'''<p:sp><p:nvSpPr><p:cNvPr id="888" name="SpeakerBadge"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="5800000" y="180000"/><a:ext cx="2900000" cy="380000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 25000"/></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="F1F5F9"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="CBD5E1"/></a:solidFill></a:ln></p:spPr><p:txBody><a:bodyPr anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"><a:lnSpc><a:spcPct val="100000"/></a:lnSpc></a:pPr><a:r><a:rPr lang="en-US" sz="950" b="1"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_spk}</a:t></a:r></a:p></p:txBody></p:sp>'''

def make_rich_bullet_xml(prefix, normal_part, highlight_part, suffix_part, is_split=False):
    safe_pre = saxutils.escape(prefix)
    safe_norm = saxutils.escape(normal_part)
    safe_hl = saxutils.escape(highlight_part)
    safe_suf = saxutils.escape(suffix_part)

    # In split view, font is slightly more compact (16pt instead of 18pt) so all points fit comfortably
    sz_title = "1650" if is_split else "1850"
    sz_body = "1600" if is_split else "1800"

    return f'''<a:p><a:pPr marL="380000" lvl="0" indent="-260000"><a:buClr><a:srgbClr val="DC2626"/></a:buClr><a:buSzPts val="1300"/><a:buChar char="●"/></a:pPr><a:r><a:rPr lang="en-US" sz="{sz_title}" b="1" dirty="0"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_pre}</a:t></a:r><a:r><a:rPr lang="en-US" sz="{sz_body}" dirty="0"><a:solidFill><a:srgbClr val="334155"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_norm}</a:t></a:r><a:r><a:rPr lang="en-US" sz="{sz_body}" b="1" dirty="0"><a:solidFill><a:srgbClr val="B91C1C"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_hl}</a:t></a:r><a:r><a:rPr lang="en-US" sz="{sz_body}" dirty="0"><a:solidFill><a:srgbClr val="334155"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_suf}</a:t></a:r></a:p>'''

def make_embedded_image_xml(r_id, caption):
    safe_cap = saxutils.escape(caption)
    # Right column position: x=4800000, y=1150000, cx=4000000, cy=4600000
    pic_xml = f'''<p:pic><p:nvPicPr><p:cNvPr id="889" name="SlideScreenshot"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="{r_id}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="4800000" y="1150000"/><a:ext cx="4000000" cy="4600000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 15000"/></a:avLst></a:prstGeom><a:ln w="15875"><a:solidFill><a:srgbClr val="CBD5E1"/></a:solidFill></a:ln></p:spPr></p:pic>'''

    caption_xml = f'''<p:sp><p:nvSpPr><p:cNvPr id="890" name="ScreenshotCaption"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="4800000" y="5800000"/><a:ext cx="4000000" cy="350000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="en-US" sz="850" b="1" i="1"><a:solidFill><a:srgbClr val="475569"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_cap}</a:t></a:r></a:p></p:txBody></p:sp>'''

    return pic_xml + caption_xml

def make_screenshot_placeholder_xml(title, route, caption):
    safe_title = saxutils.escape(title)
    safe_route = saxutils.escape(route)
    safe_cap = saxutils.escape(caption)

    # Sleek mockup container with browser bar
    box_xml = f'''<p:sp><p:nvSpPr><p:cNvPr id="891" name="ScreenshotPlaceholder"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="4800000" y="1150000"/><a:ext cx="4000000" cy="4600000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 18000"/></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill><a:ln w="19050" cmpd="s"><a:solidFill><a:srgbClr val="0284C7"/></a:solidFill><a:prstDash val="dash"/></a:ln></p:spPr><p:txBody><a:bodyPr anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="en-US" sz="850" b="1"><a:solidFill><a:srgbClr val="94A3B8"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>🔴 🟡 🟢  {safe_route}</a:t></a:r></a:p><a:p><a:pPr algn="ctr"><a:spcBf><a:spcPct val="250000"/></a:spcBf></a:pPr><a:r><a:rPr lang="en-US" sz="1300" b="1"><a:solidFill><a:srgbClr val="38BDF8"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>📷 SCREENSHOT / UI DEMO</a:t></a:r></a:p><a:p><a:pPr algn="ctr"><a:spcBf><a:spcPct val="80000"/></a:spcBf></a:pPr><a:r><a:rPr lang="en-US" sz="1050" b="1"><a:solidFill><a:srgbClr val="F8FAFC"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_title}</a:t></a:r></a:p><a:p><a:pPr algn="ctr"><a:spcBf><a:spcPct val="150000"/></a:spcBf></a:pPr><a:r><a:rPr lang="en-US" sz="900" i="1"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>[ Paste screen capture here or keep this live UI frame ]</a:t></a:r></a:p></p:txBody></p:sp>'''

    caption_xml = f'''<p:sp><p:nvSpPr><p:cNvPr id="892" name="ScreenshotCaption"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="4800000" y="5800000"/><a:ext cx="4000000" cy="350000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="en-US" sz="850" b="1" i="1"><a:solidFill><a:srgbClr val="475569"/></a:solidFill><a:latin typeface="Times New Roman"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>{safe_cap}</a:t></a:r></a:p></p:txBody></p:sp>'''

    return box_xml + caption_xml

def build_presentation():
    if os.path.exists(EXTRACT_DIR):
        shutil.rmtree(EXTRACT_DIR)

    with zipfile.ZipFile(TEMPLATE_PATH, 'r') as z:
        z.extractall(EXTRACT_DIR)

    # Copy triage screenshot into ppt/media/
    media_dir = os.path.join(EXTRACT_DIR, 'ppt/media')
    os.makedirs(media_dir, exist_ok=True)
    target_img_name = 'triage_ui.png'
    target_img_path = os.path.join(media_dir, target_img_name)
    if os.path.exists(TRIAGE_IMG_PATH):
        shutil.copy(TRIAGE_IMG_PATH, target_img_path)

    # 1. Update Slide 1 (Title Slide)
    slide1_path = os.path.join(EXTRACT_DIR, 'ppt/slides/slide1.xml')
    with open(slide1_path, 'r', encoding='utf-8') as f:
        s1 = f.read()

    s1 = s1.replace('&lt;Title of the Project&gt;', 'ResQVault: Dual-Tier Emergency Health Identity and Trauma Medical Record Platform')
    s1 = s1.replace('&lt;Name of the Student1&gt;', 'Varun Saini')
    s1 = s1.replace('&lt;Name of the Student2&gt;', 'Rashmika')
    s1 = s1.replace('&lt;Name of the Student3&gt;', 'Utkarsh')
    s1 = s1.replace('&lt;Name of the Student4&gt;', 'Bhumika')
    s1 = s1.replace('&lt;Roll Number&gt;                                   &lt;Roll Number&gt;', '2310992319                                      2310990863', 1)
    s1 = s1.replace('&lt;Roll Number&gt;                                   &lt;Roll Number&gt;', '2310992313                                      2310991555', 1)
    s1 = s1.replace('&lt;Name of the Mentor&gt;', 'Faculty Mentor (Mentor Code: CET1002509)')

    with open(slide1_path, 'w', encoding='utf-8') as f:
        f.write(s1)

    # Read base slide2 and slide3 BEFORE loop overwrites anything
    slide2_base_path = os.path.join(EXTRACT_DIR, 'ppt/slides/slide2.xml')
    with open(slide2_base_path, 'r', encoding='utf-8') as f:
        s2_template = f.read()

    slide2_rels_path = os.path.join(EXTRACT_DIR, 'ppt/slides/_rels/slide2.xml.rels')
    with open(slide2_rels_path, 'r', encoding='utf-8') as f:
        s2_rels_content = f.read()

    slide3_base_path = os.path.join(EXTRACT_DIR, 'ppt/slides/slide3.xml')
    with open(slide3_base_path, 'r', encoding='utf-8') as f:
        s3_template = f.read()

    slide3_rels_base_path = os.path.join(EXTRACT_DIR, 'ppt/slides/_rels/slide3.xml.rels')
    with open(slide3_rels_base_path, 'r', encoding='utf-8') as f:
        s3_rels_template = f.read()

    total_content_slides = len(SLIDES_DATA)

    for idx, slide_info in enumerate(SLIDES_DATA, start=2):
        title = slide_info["title"]
        speaker = slide_info["speaker"]
        has_screenshot = slide_info.get("has_screenshot", False)

        bullets_xml = "".join([make_rich_bullet_xml(p, n, h, s, is_split=has_screenshot) for p, n, h, s in slide_info["bullets"]])
        badge_xml = make_speaker_badge_xml(speaker)

        slide_xml = s2_template
        # Replace Title
        safe_title = saxutils.escape(title)
        slide_xml = slide_xml.replace('<a:t>Introduction</a:t>', f'<a:t>{safe_title}</a:t>')
        # Replace slide number
        slide_xml = slide_xml.replace('<a:t>2</a:t>', f'<a:t>{idx}</a:t>')

        # If has_screenshot is True, narrow TextShape 2 width from 8838720 to 4500000
        if has_screenshot:
            slide_xml = slide_xml.replace('cx="8838720"', 'cx="4500000"')

        # Replace text body
        old_body = '<a:p><a:pPr marL="457200" lvl="0" indent="-317500"><a:buClr><a:srgbClr val="000000"/></a:buClr><a:buSzPts val="1400"/><a:buChar char="●"/></a:pPr><a:r><a:rPr lang="en-US" sz="2000" dirty="0"><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Times New Roman" panose="02020603050405020304" pitchFamily="18" charset="0"/><a:ea typeface="Calibri" panose="020F0502020204030204" pitchFamily="34" charset="0"/><a:cs typeface="Times New Roman" panose="02020603050405020304" pitchFamily="18" charset="0"/></a:rPr><a:t>&lt;Text Times New Roman&gt;</a:t></a:r><a:endParaRPr lang="en-US" sz="3600" dirty="0"><a:latin typeface="Times New Roman" panose="02020603050405020304" pitchFamily="18" charset="0"/><a:ea typeface="Calibri" panose="020F0502020204030204" pitchFamily="34" charset="0"/><a:cs typeface="Times New Roman" panose="02020603050405020304" pitchFamily="18" charset="0"/></a:endParaRPr></a:p>'
        slide_xml = slide_xml.replace(old_body, bullets_xml)

        # Build extra shapes (badge + screenshot / placeholder)
        extra_shapes = badge_xml
        current_rels = s2_rels_content

        if has_screenshot:
            stype = slide_info.get("screenshot_type")
            if stype == "IMAGE_EMBED" and os.path.exists(target_img_path):
                # Embedded real PNG image
                r_id = "rIdImage1"
                img_shape_xml = make_embedded_image_xml(r_id, slide_info.get("screenshot_caption", ""))
                extra_shapes += img_shape_xml

                # Add image relationship to this slide's rels
                rel_entry = f'<Relationship Id="{r_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/{target_img_name}"/>'
                current_rels = current_rels.replace('</Relationships>', f'{rel_entry}</Relationships>')
            else:
                # Sleek formatted UI Mockup Placeholder shape
                stitle = slide_info.get("screenshot_title", "SYSTEM DEMO SCREEN")
                sroute = slide_info.get("route", "https://resqvault.app")
                scap = slide_info.get("screenshot_caption", "")
                mockup_xml = make_screenshot_placeholder_xml(stitle, sroute, scap)
                extra_shapes += mockup_xml

        # Insert extra shapes before </p:spTree>
        slide_xml = slide_xml.replace('</p:spTree>', extra_shapes + '</p:spTree>')

        target_slide_file = os.path.join(EXTRACT_DIR, f'ppt/slides/slide{idx}.xml')
        with open(target_slide_file, 'w', encoding='utf-8') as f:
            f.write(slide_xml)

        target_rels_file = os.path.join(EXTRACT_DIR, f'ppt/slides/_rels/slide{idx}.xml.rels')
        with open(target_rels_file, 'w', encoding='utf-8') as f:
            f.write(current_rels)

    # Thank you slide is slide 13
    thankyou_idx = total_content_slides + 2
    s3 = s3_template.replace('<a:t>3</a:t>', f'<a:t>{thankyou_idx}</a:t>')
    
    # Add team presenter badge to Thank You slide
    team_badge = make_speaker_badge_xml("Team: Varun, Rashmika, Utkarsh, Bhumika")
    s3 = s3.replace('</p:spTree>', team_badge + '</p:spTree>')

    target_thankyou_file = os.path.join(EXTRACT_DIR, f'ppt/slides/slide{thankyou_idx}.xml')
    with open(target_thankyou_file, 'w', encoding='utf-8') as f:
        f.write(s3)

    target_thankyou_rels = os.path.join(EXTRACT_DIR, f'ppt/slides/_rels/slide{thankyou_idx}.xml.rels')
    with open(target_thankyou_rels, 'w', encoding='utf-8') as f:
        f.write(s3_rels_template)

    # Update [Content_Types].xml
    ct_path = os.path.join(EXTRACT_DIR, '[Content_Types].xml')
    root_ct = ET.parse(ct_path).getroot()
    for child in list(root_ct):
        if child.attrib.get('PartName', '').startswith('/ppt/slides/slide'):
            root_ct.remove(child)
    
    for s_idx in range(1, thankyou_idx + 1):
        el = ET.Element('Override')
        el.attrib['PartName'] = f'/ppt/slides/slide{s_idx}.xml'
        el.attrib['ContentType'] = 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml'
        root_ct.append(el)

    with open(ct_path, 'wb') as f:
        f.write(ET.tostring(root_ct, encoding='utf-8', xml_declaration=True))

    # Update ppt/presentation.xml
    pres_path = os.path.join(EXTRACT_DIR, 'ppt/presentation.xml')
    root_pres = ET.parse(pres_path).getroot()
    sldIdLst = root_pres.find('{http://schemas.openxmlformats.org/presentationml/2006/main}sldIdLst')
    sldIdLst.clear()

    # Update ppt/_rels/presentation.xml.rels
    pres_rels_path = os.path.join(EXTRACT_DIR, 'ppt/_rels/presentation.xml.rels')
    root_rels = ET.parse(pres_rels_path).getroot()

    for child in list(root_rels):
        if child.attrib.get('Type', '').endswith('/slide'):
            root_rels.remove(child)

    base_id = 256
    for s_idx in range(1, thankyou_idx + 1):
        rId = f'rIdSlide{s_idx}'
        el_pres = ET.Element('{http://schemas.openxmlformats.org/presentationml/2006/main}sldId')
        el_pres.attrib['id'] = str(base_id + s_idx)
        el_pres.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'] = rId
        sldIdLst.append(el_pres)

        el_rel = ET.Element('Relationship')
        el_rel.attrib['Id'] = rId
        el_rel.attrib['Type'] = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide'
        el_rel.attrib['Target'] = f'slides/slide{s_idx}.xml'
        root_rels.append(el_rel)

    with open(pres_path, 'wb') as f:
        f.write(ET.tostring(root_pres, encoding='utf-8', xml_declaration=True))

    with open(pres_rels_path, 'wb') as f:
        f.write(ET.tostring(root_rels, encoding='utf-8', xml_declaration=True))

    # Re-zip to target
    if os.path.exists(OUTPUT_PATH):
        os.remove(OUTPUT_PATH)

    with zipfile.ZipFile(OUTPUT_PATH, 'w', zipfile.ZIP_DEFLATED) as zip_out:
        for foldername, subfolders, filenames in os.walk(EXTRACT_DIR):
            for filename in filenames:
                filepath = os.path.join(foldername, filename)
                arcname = os.path.relpath(filepath, EXTRACT_DIR)
                zip_out.write(filepath, arcname)

    shutil.rmtree(EXTRACT_DIR)
    print(f"Successfully compiled {OUTPUT_PATH} with screenshots & dedicated UI frames!")

if __name__ == '__main__':
    build_presentation()
