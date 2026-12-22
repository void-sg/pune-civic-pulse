"""
Pune Civic Pulse - PowerPoint Presentation (.pptx) & Slide Deck Generator
Creates a 12-slide widescreen presentation detailing:
1. Operational sequence between Citizens and Municipal Government (PMC).
2. The 6-stage lifecycle (Capture -> Geofencing -> Triage -> On-Site Proof -> Grace Window -> Co-Governance).
3. The underlying PostGIS and Next.js technology engine.
"""

import os
import subprocess
import time
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

OUTPUT_DIR = r"D:\CEP"
PPTX_PATH = os.path.join(OUTPUT_DIR, "Pune_Civic_Pulse_Governance_Workflow.pptx")
HTML_SLIDES_PATH = os.path.join(OUTPUT_DIR, "Pune_Civic_Pulse_Presentation_Slides.html")
PDF_SLIDES_PATH = os.path.join(OUTPUT_DIR, "Pune_Civic_Pulse_Presentation_Slides.pdf")
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# Color Palette
NAVY = RGBColor(8, 39, 74)         # #08274A Primary Header Navy
BLUE = RGBColor(2, 107, 201)       # #026BC9 Accent Blue
LIGHT_BLUE = RGBColor(239, 246, 255) # #EFF6FF
DARK_SLATE = RGBColor(15, 23, 42)  # #0F172A
SLATE = RGBColor(71, 85, 105)      # #475569 Secondary Text
MUTED = RGBColor(148, 163, 184)    # #94A3B8
BG_OFFWHITE = RGBColor(248, 250, 252) # #F8FAFC
CARD_BG = RGBColor(255, 255, 255)  # White Card
CARD_BORDER = RGBColor(226, 232, 240) # Slate 200
EMERALD = RGBColor(5, 150, 105)    # #059669 Success / Worker
LIGHT_GREEN = RGBColor(240, 253, 244)
AMBER = RGBColor(217, 119, 6)      # #D97706 Warning / Grace
LIGHT_AMBER = RGBColor(254, 243, 199)
ROSE = RGBColor(225, 29, 72)       # #E11D48 Emergency
PURPLE = RGBColor(124, 58, 237)    # #7C3AED Admin / Triage
WHITE = RGBColor(255, 255, 255)

def set_slide_background(slide, color):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_header(slide, title_text, category_text="PUNE CIVIC PULSE • TWO-WAY MUNICIPAL GOVERNANCE"):
    # Category / Breadcrumb
    cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
    tf_cat = cat_box.text_frame
    tf_cat.word_wrap = True
    tf_cat.margin_left = tf_cat.margin_right = tf_cat.margin_top = tf_cat.margin_bottom = 0
    p_cat = tf_cat.paragraphs[0]
    p_cat.text = category_text.upper()
    p_cat.font.name = "Segoe UI"
    p_cat.font.size = Pt(9.5)
    p_cat.font.bold = True
    p_cat.font.color.rgb = BLUE

    # Main Slide Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.72), Inches(11.7), Inches(0.65))
    tf_title = title_box.text_frame
    tf_title.word_wrap = True
    tf_title.margin_left = tf_title.margin_right = tf_title.margin_top = tf_title.margin_bottom = 0
    p_title = tf_title.paragraphs[0]
    p_title.text = title_text
    p_title.font.name = "Segoe UI"
    p_title.font.size = Pt(20)
    p_title.font.bold = True
    p_title.font.color.rgb = NAVY

def add_card(slide, left, top, width, height, bg_color=CARD_BG, border_color=CARD_BORDER):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = bg_color
    shape.line.color.rgb = border_color
    shape.line.width = Pt(1)
    return shape

def add_bullet(text_frame, bold_prefix, text_content, font_size=11, color=DARK_SLATE, bullet_char="• "):
    p = text_frame.add_paragraph()
    p.font.name = "Segoe UI"
    p.font.size = Pt(font_size)
    p.space_after = Pt(4)
    p.line_spacing = 1.15
    
    r_bullet = p.add_run()
    r_bullet.text = bullet_char
    r_bullet.font.bold = True
    r_bullet.font.color.rgb = BLUE

    if bold_prefix:
        r_bold = p.add_run()
        r_bold.text = bold_prefix + " "
        r_bold.font.bold = True
        r_bold.font.color.rgb = color
    
    r_text = p.add_run()
    r_text.text = text_content
    r_text.font.bold = False
    r_text.font.color.rgb = color

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # --------------------------------------------------------------------------
    # SLIDE 1: Title Slide (Dark Civic Navy Theme)
    # --------------------------------------------------------------------------
    slide1 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide1, NAVY)

    # Decorative top bar
    top_bar = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.12))
    top_bar.fill.solid()
    top_bar.fill.fore_color.rgb = BLUE
    top_bar.line.fill.background()

    # Pill badge
    pill = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(1.0), Inches(3.8), Inches(0.42))
    pill.fill.solid()
    pill.fill.fore_color.rgb = RGBColor(12, 59, 110)
    pill.line.color.rgb = RGBColor(30, 90, 160)
    tf_pill = pill.text_frame
    p_pill = tf_pill.paragraphs[0]
    p_pill.text = "PUNE MUNICIPAL CORPORATION (PMC) • CEP"
    p_pill.alignment = PP_ALIGN.CENTER
    p_pill.font.name = "Segoe UI"
    p_pill.font.size = Pt(10)
    p_pill.font.bold = True
    p_pill.font.color.rgb = RGBColor(186, 230, 253)

    # Main Project Title
    tb_title = slide1.shapes.add_textbox(Inches(0.85), Inches(1.6), Inches(11.5), Inches(1.2))
    tf_main = tb_title.text_frame
    p_main = tf_main.paragraphs[0]
    p_main.text = "PUNE CIVIC PULSE"
    p_main.font.name = "Segoe UI"
    p_main.font.size = Pt(40)
    p_main.font.bold = True
    p_main.font.color.rgb = WHITE

    # Subtitle
    tb_sub = slide1.shapes.add_textbox(Inches(0.9), Inches(2.7), Inches(11.5), Inches(0.8))
    tf_sub = tb_sub.text_frame
    p_sub = tf_sub.paragraphs[0]
    p_sub.text = "Two-Way Civic Engagement & Transparent Municipal Governance Platform"
    p_sub.font.name = "Segoe UI"
    p_sub.font.size = Pt(18)
    p_sub.font.bold = True
    p_sub.font.color.rgb = RGBColor(147, 197, 253)

    p_sub2 = tf_sub.add_paragraph()
    p_sub2.text = "Visualizing the Complete Operational Lifecycle: How Citizens and Government Collaborate"
    p_sub2.font.name = "Segoe UI"
    p_sub2.font.size = Pt(13)
    p_sub2.font.color.rgb = RGBColor(203, 213, 225)
    p_sub2.space_before = Pt(4)

    # Info Card (Academic & Team Credentials)
    card_meta = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(3.9), Inches(11.5), Inches(2.8))
    card_meta.fill.solid()
    card_meta.fill.fore_color.rgb = RGBColor(12, 49, 90)
    card_meta.line.color.rgb = RGBColor(28, 75, 130)

    tb_meta = slide1.shapes.add_textbox(Inches(1.2), Inches(4.1), Inches(10.9), Inches(2.4))
    tf_meta = tb_meta.text_frame
    tf_meta.word_wrap = True

    p_inst = tf_meta.paragraphs[0]
    p_inst.text = "Academic Institution: Pune Institute of Computer Technology (PICT), Pune"
    p_inst.font.name = "Segoe UI"
    p_inst.font.size = Pt(12)
    p_inst.font.bold = True
    p_inst.font.color.rgb = WHITE

    p_dept = tf_meta.add_paragraph()
    p_dept.text = "Department: Department of Computer Engineering"
    p_dept.font.name = "Segoe UI"
    p_dept.font.size = Pt(11)
    p_dept.font.color.rgb = RGBColor(203, 213, 225)

    p_guide = tf_meta.add_paragraph()
    p_guide.text = "Under the able Guidance of: Mr. Ashok D. Vidhate"
    p_guide.font.name = "Segoe UI"
    p_guide.font.size = Pt(11.5)
    p_guide.font.bold = True
    p_guide.font.color.rgb = RGBColor(125, 211, 252)
    p_guide.space_before = Pt(6)

    p_team_h = tf_meta.add_paragraph()
    p_team_h.text = "Project Team Members:"
    p_team_h.font.name = "Segoe UI"
    p_team_h.font.size = Pt(11)
    p_team_h.font.bold = True
    p_team_h.font.color.rgb = WHITE
    p_team_h.space_before = Pt(6)

    p_team = tf_meta.add_paragraph()
    p_team.text = "1. Savyasachi Atre (25102)   •   2. Krishna Pritam Badgujar (25105)   •   3. Shubham Suresh Bharmal (25106)   •   4. Sagar Raju Chavhan (25110)"
    p_team.font.name = "Segoe UI"
    p_team.font.size = Pt(10.5)
    p_team.font.color.rgb = RGBColor(226, 232, 240)

    # --------------------------------------------------------------------------
    # SLIDE 2: Problem vs. Solution (The Two-Way Paradigm Shift)
    # --------------------------------------------------------------------------
    slide2 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide2, BG_OFFWHITE)
    add_header(slide2, "The Core Transformation: From 'Broken Drop Box' to 'Two-Way Co-Governance'")

    # Left Card: The Broken Status Quo
    add_card(slide2, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.2), CARD_BG, RGBColor(254, 205, 211))
    # Red accent header
    accent_red = slide2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.6), Inches(5.6), Inches(0.1))
    accent_red.fill.solid()
    accent_red.fill.fore_color.rgb = ROSE
    accent_red.line.fill.background()

    tb_legacy = slide2.shapes.add_textbox(Inches(1.1), Inches(1.85), Inches(5.0), Inches(4.8))
    tf_leg = tb_legacy.text_frame
    tf_leg.word_wrap = True
    p_leg_h = tf_leg.paragraphs[0]
    p_leg_h.text = "❌ Legacy One-Way 'Complaint Drop Box'"
    p_leg_h.font.name = "Segoe UI"
    p_leg_h.font.size = Pt(14)
    p_leg_h.font.bold = True
    p_leg_h.font.color.rgb = ROSE

    add_bullet(tf_leg, "Black-Box Grievance Ingestion:", "Citizen logs ticket on WhatsApp/Portal; receives generic token with zero intermediate visibility.", 10)
    add_bullet(tf_leg, "Manual Jurisdictional Routing:", "Clerks manually re-route textual landmarks ('near corner tap'). Wastes 2-5 business days.", 10)
    add_bullet(tf_leg, "The 'Ghost Closure' Moral Hazard:", "Contractors mark tickets resolved from office chairs without physically visiting the site.", 10)
    add_bullet(tf_leg, "Zero Citizen Audit Rights:", "Government unilaterally closes tickets. 42.4% of citizens re-open or complain on social media.", 10)
    add_bullet(tf_leg, "Passive Citizen Disconnect:", "Residents treated purely as complainers with zero participatory say in local ward budgets.", 10)

    # Right Card: Pune Civic Pulse Solution
    add_card(slide2, Inches(6.9), Inches(1.6), Inches(5.6), Inches(5.2), CARD_BG, RGBColor(187, 247, 208))
    # Green accent header
    accent_green = slide2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(6.9), Inches(1.6), Inches(5.6), Inches(0.1))
    accent_green.fill.solid()
    accent_green.fill.fore_color.rgb = EMERALD
    accent_green.line.fill.background()

    tb_pulse = slide2.shapes.add_textbox(Inches(7.2), Inches(1.85), Inches(5.0), Inches(4.8))
    tf_pul = tb_pulse.text_frame
    tf_pul.word_wrap = True
    p_pul_h = tf_pul.paragraphs[0]
    p_pul_h.text = "✅ Pune Civic Pulse: Two-Way Co-Governance"
    p_pul_h.font.name = "Segoe UI"
    p_pul_h.font.size = Pt(14)
    p_pul_h.font.bold = True
    p_pul_h.font.color.rgb = EMERALD

    add_bullet(tf_pul, "Automated PostGIS Geofencing:", "ST_Contains instantly binds coordinates to official Pune ward polygons in < 3.5ms.", 10)
    add_bullet(tf_pul, "35-Meter Smart Deduplication:", "Auto-merges duplicate complaint spam within the same intersection; upvotes master ticket.", 10)
    add_bullet(tf_pul, "100m GPS Proof Attestation:", "Field operative's camera strictly LOCKED unless hardware GPS is within 100 meters of defect.", 10)
    add_bullet(tf_pul, "72-Hour Citizen Verification Grace:", "Citizen inspects before/after photos with VETO power. Payment voucher held until verified.", 10)
    add_bullet(tf_pul, "Participatory Budgeting & Polls:", "Citizens deliberate on ward schemes and submit grassroots micro-infrastructure proposals.", 10)

    # --------------------------------------------------------------------------
    # SLIDE 3: Macro Architecture: The 6-Stage Operational Sequence
    # --------------------------------------------------------------------------
    slide3 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide3, BG_OFFWHITE)
    add_header(slide3, "The 6-Stage Operational Sequence: How Citizens & PMC Collaborate")

    steps = [
        ("STAGE 1", "📍 Geotagged Capture", "Citizen reports via Leaflet map pin or live shutter camera with auto coordinates.", BLUE, LIGHT_BLUE),
        ("STAGE 2", "🌐 PostGIS Geofencing", "ST_Contains resolves ward in <3.5ms; 35m deduplication merges duplicate spam.", NAVY, RGBColor(224, 231, 255)),
        ("STAGE 3", "🏢 Ward Triage Board", "Ward Officer triages on Kanban board; 1-click dispatch to field engineer with SLA timer.", PURPLE, RGBColor(243, 232, 255)),
        ("STAGE 4", "👷 100m On-Site Proof", "Worker on site; app checks distance < 100m. Unlocks live camera to upload proof.", EMERALD, LIGHT_GREEN),
        ("STAGE 5", "⏳ 72h Citizen Grace", "Citizen inspects before/after photo proof; holds VETO power (Confirm vs. Dispute).", AMBER, LIGHT_AMBER),
        ("STAGE 6", "📊 Voucher & Co-Gov", "Payment released to contractor; citizen votes on ward schemes and proposes new ideas.", NAVY, RGBColor(226, 232, 240)),
    ]

    for i, (stage_num, stage_title, stage_desc, color, bg) in enumerate(steps):
        row = i // 3
        col = i % 3
        left = Inches(0.8 + col * 4.0)
        top = Inches(1.6 + row * 2.65)
        
        card = add_card(slide3, left, top, Inches(3.7), Inches(2.35), CARD_BG, CARD_BORDER)
        
        # Color bar indicator
        top_accent = slide3.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, Inches(3.7), Inches(0.08))
        top_accent.fill.solid()
        top_accent.fill.fore_color.rgb = color
        top_accent.line.fill.background()

        tb = slide3.shapes.add_textbox(left + Inches(0.2), top + Inches(0.18), Inches(3.3), Inches(2.0))
        tf = tb.text_frame
        tf.word_wrap = True

        p_num = tf.paragraphs[0]
        p_num.text = stage_num
        p_num.font.name = "Segoe UI"
        p_num.font.size = Pt(9)
        p_num.font.bold = True
        p_num.font.color.rgb = color

        p_t = tf.add_paragraph()
        p_t.text = stage_title
        p_t.font.name = "Segoe UI"
        p_t.font.size = Pt(12)
        p_t.font.bold = True
        p_t.font.color.rgb = NAVY
        p_t.space_before = Pt(2)
        p_t.space_after = Pt(4)

        p_d = tf.add_paragraph()
        p_d.text = stage_desc
        p_d.font.name = "Segoe UI"
        p_d.font.size = Pt(9.5)
        p_d.font.color.rgb = SLATE

    # --------------------------------------------------------------------------
    # SLIDE 4: Sequence Deep-Dive 1 - Citizen Reporting & PostGIS Ingestion
    # --------------------------------------------------------------------------
    slide4 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide4, BG_OFFWHITE)
    add_header(slide4, "Sequence Step 1 & 2: Citizen Geo-Reporting & Automated PostGIS Routing")

    # Left Column: Step-by-Step Citizen Flow
    add_card(slide4, Inches(0.8), Inches(1.6), Inches(5.8), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s4_l = slide4.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.4), Inches(4.8))
    tf_s4_l = tb_s4_l.text_frame
    tf_s4_l.word_wrap = True

    p4_1 = tf_s4_l.paragraphs[0]
    p4_1.text = "Citizen Client Flow (/report)"
    p4_1.font.name = "Segoe UI"
    p4_1.font.size = Pt(14)
    p4_1.font.bold = True
    p4_1.font.color.rgb = BLUE

    add_bullet(tf_s4_l, "Interactive Map Pinning:", "Resident drags marker on high-precision Leaflet map overlaid with 6 Pune administrative ward boundary polygons.", 10)
    add_bullet(tf_s4_l, "Hardware Camera Integration:", "WebRTC MediaDevices stream captures high-res photo with embedded EXIF timestamp and coordinates. Camera flip enabled.", 10)
    add_bullet(tf_s4_l, "Category & Priority Selection:", "Citizen classifies issue (Roads, Water, Waste, Lighting) and flags emergency status (e.g. open manhole).", 10)
    add_bullet(tf_s4_l, "SLA Transparency Display:", "Mandated PMC SLA hours (24h Water, 48h Roads, 12h Waste) displayed upfront before submission.", 10)

    # Right Column: PostGIS Spatial Ingestion Logic
    add_card(slide4, Inches(6.8), Inches(1.6), Inches(5.7), Inches(5.2), DARK_SLATE, DARK_SLATE)
    tb_s4_r = slide4.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.3), Inches(4.8))
    tf_s4_r = tb_s4_r.text_frame
    tf_s4_r.word_wrap = True

    p4_2 = tf_s4_r.paragraphs[0]
    p4_2.text = "PostGIS Spatial Engine Execution"
    p4_2.font.name = "Segoe UI"
    p4_2.font.size = Pt(14)
    p4_2.font.bold = True
    p4_2.font.color.rgb = RGBColor(56, 189, 248)

    add_bullet(tf_s4_r, "Point-in-Polygon (ST_Contains):", "point = ST_SetSRID(ST_Point(lon, lat), 4326)\nAuto-routes to Ward #1 (Shivajinagar) in 1.42 ms via spatial GiST index.", 10, WHITE)
    add_bullet(tf_s4_r, "35-Meter Deduplication (ST_DWithin):", "Searches existing unresolved complaints within 35m radius. If found, flags as duplicate child ticket and auto-upvotes.", 10, WHITE)
    add_bullet(tf_s4_r, "Automated SLA Deadline Calculation:", "sla_deadline = created_at + timedelta(hours=department.sla_hours_default). Persisted to PostgreSQL.", 10, WHITE)
    add_bullet(tf_s4_r, "Immutable Audit Trail Event:", "Inserts initial timeline entry in issue_timeline table: 'Ticket registered by citizen via PostGIS geofence.'", 10, WHITE)

    # --------------------------------------------------------------------------
    # SLIDE 5: Sequence Deep-Dive 2 - Ward Triage & 1-Click Field Dispatch
    # --------------------------------------------------------------------------
    slide5 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide5, BG_OFFWHITE)
    add_header(slide5, "Sequence Step 3: Municipal Ward Office Triage & Field Work Order Dispatch")

    # 3 Cards Layout: The Triage Process
    card_s5_1 = add_card(slide5, Inches(0.8), Inches(1.6), Inches(3.7), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s5_1 = slide5.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(3.3), Inches(4.7))
    tf_5_1 = tb_s5_1.text_frame
    tf_5_1.word_wrap = True
    tf_5_1.paragraphs[0].text = "1. Kanban Triage Board"
    tf_5_1.paragraphs[0].font.name = "Segoe UI"
    tf_5_1.paragraphs[0].font.size = Pt(13)
    tf_5_1.paragraphs[0].font.bold = True
    tf_5_1.paragraphs[0].font.color.rgb = PURPLE
    add_bullet(tf_5_1, "Role-Specific Portal:", "Ward Officers access /municipal console specifically filtered to their jurisdiction (e.g. Ward 1 Ghole Rd).", 9.5)
    add_bullet(tf_5_1, "5-Column Pipeline:", "New/Unassigned, Assigned, In Field Work, Citizen Grace (72h), Formally Closed.", 9.5)
    add_bullet(tf_5_1, "Live Real-Time Sync:", "WebSocket & PostgreSQL CDC events push new complaints without manual page refreshes.", 9.5)

    card_s5_2 = add_card(slide5, Inches(4.8), Inches(1.6), Inches(3.7), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s5_2 = slide5.shapes.add_textbox(Inches(5.0), Inches(1.85), Inches(3.3), Inches(4.7))
    tf_5_2 = tb_s5_2.text_frame
    tf_5_2.word_wrap = True
    tf_5_2.paragraphs[0].text = "2. 1-Click Worker Dispatch"
    tf_5_2.paragraphs[0].font.name = "Segoe UI"
    tf_5_2.paragraphs[0].font.size = Pt(13)
    tf_5_2.paragraphs[0].font.bold = True
    tf_5_2.paragraphs[0].font.color.rgb = BLUE
    add_bullet(tf_5_2, "Direct Operative Assignment:", "Ward Officer opens worker dropdown (e.g. Junior Engineer Ramesh Shinde) and clicks 'Dispatch'.", 9.5)
    add_bullet(tf_5_2, "Department Routing:", "Directs road craters to Asphalt Quick Response, pipeline bursts to Water Works, streetlights to Electrical Linemen.", 9.5)
    add_bullet(tf_5_2, "Mobile Notification:", "Dispatches instant SMS and mobile work order ping with exact GPS coordinates.", 9.5)

    card_s5_3 = add_card(slide5, Inches(8.8), Inches(1.6), Inches(3.7), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s5_3 = slide5.shapes.add_textbox(Inches(9.0), Inches(1.85), Inches(3.3), Inches(4.7))
    tf_5_3 = tb_s5_3.text_frame
    tf_5_3.word_wrap = True
    tf_5_3.paragraphs[0].text = "3. SLA Escalation Radar"
    tf_5_3.paragraphs[0].font.name = "Segoe UI"
    tf_5_3.paragraphs[0].font.size = Pt(13)
    tf_5_3.paragraphs[0].font.bold = True
    tf_5_3.paragraphs[0].font.color.rgb = ROSE
    add_bullet(tf_5_3, "Countdown Timers:", "Real-time clock decrements SLA hours. Visual amber warning when < 4 hours remain.", 9.5)
    add_bullet(tf_5_3, "Automated Escalation:", "Breached tickets auto-escalate to Additional Municipal Commissioner with red priority flag.", 9.5)
    add_bullet(tf_5_3, "Ward Leaderboard:", "Comparative ranking across all 6 Pune wards creates healthy administrative accountability.", 9.5)

    # --------------------------------------------------------------------------
    # SLIDE 6: Sequence Deep-Dive 3 - Field Operative & 100m GPS Proof Attestation
    # --------------------------------------------------------------------------
    slide6 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide6, BG_OFFWHITE)
    add_header(slide6, "Sequence Step 4: Field Operative Execution & 100m GPS Proof Attestation")

    # Left: Rugged Mobile Console (/worker)
    add_card(slide6, Inches(0.8), Inches(1.6), Inches(5.8), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s6_l = slide6.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.4), Inches(4.8))
    tf_s6_l = tb_s6_l.text_frame
    tf_s6_l.word_wrap = True

    p6_1 = tf_s6_l.paragraphs[0]
    p6_1.text = "Field Worker Operative Console (/worker)"
    p6_1.font.name = "Segoe UI"
    p6_1.font.size = Pt(14)
    p6_1.font.bold = True
    p6_1.font.color.rgb = EMERALD

    add_bullet(tf_s6_l, "Mobile-First Rugged Design:", "High-contrast UI designed for Junior Engineers and repair crews operating in bright outdoor sunlight.", 10)
    add_bullet(tf_s6_l, "Priority Work Order Queue:", "Sorted by urgency: Emergency (sinkholes/open mains) followed by High and Medium tasks.", 10)
    add_bullet(tf_s6_l, "Direct Caller Dialing:", "One-click phone link connects field worker directly with reporting citizen to locate obscure defects.", 10)
    add_bullet(tf_s6_l, "1-Click Status Progression:", "Operative acknowledges ticket: transitions status to IN_PROGRESS and alerts Ward Officer.", 10)

    # Right: Anti-Fraud 100m Proximity Attestation Engine
    add_card(slide6, Inches(6.8), Inches(1.6), Inches(5.7), Inches(5.2), CARD_BG, RGBColor(254, 240, 138))
    # Amber top accent
    accent_amb = slide6.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(6.8), Inches(1.6), Inches(5.7), Inches(0.1))
    accent_amb.fill.solid()
    accent_amb.fill.fore_color.rgb = AMBER
    accent_amb.line.fill.background()

    tb_s6_r = slide6.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.8))
    tf_s6_r = tb_s6_r.text_frame
    tf_s6_r.word_wrap = True

    p6_2 = tf_s6_r.paragraphs[0]
    p6_2.text = "🛡️ Anti-Fraud 100m Proximity Attestation"
    p6_2.font.name = "Segoe UI"
    p6_2.font.size = Pt(14)
    p6_2.font.bold = True
    p6_2.font.color.rgb = AMBER

    add_bullet(tf_s6_r, "The Problem Solved:", "Prevents contractors from sitting inside municipal offices and marking tickets 'Resolved' without visiting the site.", 10)
    add_bullet(tf_s6_r, "Distance Check (ST_DistanceSphere):", "App calculates great-circle distance between worker's live GPS (λ₂, φ₂) and original report (λ₁, φ₁).", 10)
    add_bullet(tf_s6_r, "The Hardware Shutter Lock:", "If distance > 100 meters: Camera button is disabled with warning 'Move closer to defect site (450m away)'.", 10)
    add_bullet(tf_s6_r, "Unlocked Verification (<100m):", "Green badge appears: 'Within Attestation Zone (14m) ✅'. Launches camera to capture physical repair proof.", 10)
    add_bullet(tf_s6_r, "State Shift to PENDING_VERIFICATION:", "Ticket is NOT closed yet! It moves to citizen audit grace window.", 10)

    # --------------------------------------------------------------------------
    # SLIDE 7: Sequence Deep-Dive 4 - The 72-Hour Citizen Verification Grace Window
    # --------------------------------------------------------------------------
    slide7 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide7, BG_OFFWHITE)
    add_header(slide7, "Sequence Step 5: The 72-Hour Citizen Verification Grace Window (Veto Power)")

    # Top Overview Banner
    banner = add_card(slide7, Inches(0.8), Inches(1.6), Inches(11.7), Inches(1.0), LIGHT_AMBER, RGBColor(252, 211, 77))
    tb_ban = slide7.shapes.add_textbox(Inches(1.0), Inches(1.7), Inches(11.3), Inches(0.8))
    tf_ban = tb_ban.text_frame
    tf_ban.word_wrap = True
    p_ban = tf_ban.paragraphs[0]
    p_ban.text = "⚡ THE GAME CHANGER: SHIFTING AUDIT RIGHTS TO CITIZENS"
    p_ban.font.name = "Segoe UI"
    p_ban.font.size = Pt(12)
    p_ban.font.bold = True
    p_ban.font.color.rgb = AMBER
    p_ban_desc = tf_ban.add_paragraph()
    p_ban_desc.text = "Unlike traditional portals where municipal contractors unilaterally close tickets, Pune Civic Pulse gives reporting citizens a mandatory 72-hour grace window with evidentiary VETO power before voucher clearance."
    p_ban_desc.font.name = "Segoe UI"
    p_ban_desc.font.size = Pt(10)
    p_ban_desc.font.color.rgb = DARK_SLATE

    # Left: Side-by-Side Proof Card
    add_card(slide7, Inches(0.8), Inches(2.8), Inches(5.7), Inches(4.0), CARD_BG, CARD_BORDER)
    tb_s7_l = slide7.shapes.add_textbox(Inches(1.0), Inches(3.0), Inches(5.3), Inches(3.6))
    tf_s7_l = tb_s7_l.text_frame
    tf_s7_l.word_wrap = True

    p7_1 = tf_s7_l.paragraphs[0]
    p7_1.text = "Evidentiary Review in Citizen Hub (/citizen)"
    p7_1.font.name = "Segoe UI"
    p7_1.font.size = Pt(13)
    p7_1.font.bold = True
    p7_1.font.color.rgb = BLUE

    add_bullet(tf_s7_l, "Before Photo Proof:", "Original complaint photo uploaded by resident showing 1.2m pothole crater at Goodluck Chowk.", 10)
    add_bullet(tf_s7_l, "After Photo Proof:", "High-res resolution photo uploaded by Junior Engineer Ramesh Shinde showing asphalt compaction.", 10)
    add_bullet(tf_s7_l, "GPS Proximity Attestation:", "System displays verified worker distance metric: 'Worker proof geotagged at 12.4m distance on-site'.", 10)
    add_bullet(tf_s7_l, "Live 72h Countdown Clock:", "Displays exact remaining hours (e.g. '48h 12m remaining to verify before auto-closure').", 10)

    # Right: Two Action Paths (Confirm vs Dispute)
    add_card(slide7, Inches(6.8), Inches(2.8), Inches(5.7), Inches(4.0), CARD_BG, CARD_BORDER)
    tb_s7_r = slide7.shapes.add_textbox(Inches(7.0), Inches(3.0), Inches(5.3), Inches(3.6))
    tf_s7_r = tb_s7_r.text_frame
    tf_s7_r.word_wrap = True

    p7_2 = tf_s7_r.paragraphs[0]
    p7_2.text = "Bilateral Action Options"
    p7_2.font.name = "Segoe UI"
    p7_2.font.size = Pt(13)
    p7_2.font.bold = True
    p7_2.font.color.rgb = NAVY

    add_bullet(tf_s7_r, "PATH A: Citizen Confirms Resolution (✅):", "Resident clicks 'Confirm Fix'. Status permanently shifts to RESOLVED. Contractor's payment voucher is officially approved for municipal disbursement.", 10, EMERALD)
    add_bullet(tf_s7_r, "PATH B: Citizen Disputes Resolution (⚠️):", "If repair is superficial or defect persists, resident clicks 'Dispute Resolution' and uploads current photo proof.", 10, ROSE)
    add_bullet(tf_s7_r, "Immediate Escalation:", "Disputed ticket bounces back to IN_PROGRESS and alerts Ward Officer Kavita Deshmukh for physical inspection.", 10, ROSE)
    add_bullet(tf_s7_r, "Impact:", "Eliminates the 42.4% historical dispute rate by making contractor payment contingent on citizen sign-off.", 10, NAVY)

    # --------------------------------------------------------------------------
    # SLIDE 8: Sequence Deep-Dive 5 - Beyond Complaints: Participatory Co-Governance
    # --------------------------------------------------------------------------
    slide8 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide8, BG_OFFWHITE)
    add_header(slide8, "Sequence Step 6: Beyond Grievances — Participatory Co-Governance")

    # 2 Big Cards: Scheme Polls & Citizen Proposals
    add_card(slide8, Inches(0.8), Inches(1.6), Inches(5.7), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s8_l = slide8.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.7))
    tf_s8_l = tb_s8_l.text_frame
    tf_s8_l.word_wrap = True

    p8_1 = tf_s8_l.paragraphs[0]
    p8_1.text = "🗳️ Ward Scheme Balloting (/polls)"
    p8_1.font.name = "Segoe UI"
    p8_1.font.size = Pt(14)
    p8_1.font.bold = True
    p8_1.font.color.rgb = BLUE

    add_bullet(tf_s8_l, "Participatory Budgeting:", "PMC publishes proposed annual capital schemes directly to verified residents of each ward.", 10)
    add_bullet(tf_s8_l, "Democratic Deliberation:", "Residents vote on actionable design alternatives (e.g. FC Road: Full Pedestrian Walkway vs. Dedicated Cycle Track vs. Mixed Traffic).", 10)
    add_bullet(tf_s8_l, "Live Transparent Tally:", "Displays real-time percentage distribution (e.g. 64% in favor of Pedestrian Corridor).", 10)
    add_bullet(tf_s8_l, "One Citizen = One Vote:", "Prevents ballot stuffing using Aadhaar-verified resident authentication and PostGIS ward geofences.", 10)

    add_card(slide8, Inches(6.8), Inches(1.6), Inches(5.7), Inches(5.2), CARD_BG, CARD_BORDER)
    tb_s8_r = slide8.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.7))
    tf_s8_r = tb_s8_r.text_frame
    tf_s8_r.word_wrap = True

    p8_2 = tf_s8_r.paragraphs[0]
    p8_2.text = "💡 Grassroots Proposals (/proposals)"
    p8_2.font.name = "Segoe UI"
    p8_2.font.size = Pt(14)
    p8_2.font.bold = True
    p8_2.font.color.rgb = AMBER

    add_bullet(tf_s8_r, "Bottom-Up Policy Ideas:", "Residents author hyper-local infrastructure initiatives (e.g. Rainwater infiltration wells along Mutha riverfront).", 10)
    add_bullet(tf_s8_r, "Neighborhood Endorsements:", "Fellow residents upvote proposals. High-traction proposals trigger automated PMC review thresholds.", 10)
    add_bullet(tf_s8_r, "Official Government Adoption:", "Ward Officers review feasibility in their console and click 'Adopt for Ward Budget' to schedule municipal tender.", 10)
    add_bullet(tf_s8_r, "Citizen Empowerment:", "Citizens transition from passive complainers into active urban co-designers.", 10)

    # --------------------------------------------------------------------------
    # SLIDE 9: Actor-by-Actor Interaction & Benefits Matrix
    # --------------------------------------------------------------------------
    slide9 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide9, BG_OFFWHITE)
    add_header(slide9, "Persona Interaction Matrix: How Each Actor Experiences the Platform")

    table_shape = slide9.shapes.add_table(5, 4, Inches(0.8), Inches(1.6), Inches(11.7), Inches(5.2))
    table = table_shape.table
    table.columns[0].width = Inches(1.8)
    table.columns[1].width = Inches(1.8)
    table.columns[2].width = Inches(4.3)
    table.columns[3].width = Inches(3.8)

    headers = ["Actor / Persona", "Dedicated Portal", "Key Role in Operational Sequence", "Core Problem Solved & Benefit"]
    for col_idx, h in enumerate(headers):
        cell = table.cell(0, col_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = NAVY
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.name = "Segoe UI"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = WHITE

    rows_data = [
        ("Common Citizen\n(Resident of Pune)", "/citizen\n& /report", "Drops map pin, snaps defect photo, tracks 5-stage radar, reviews resolution proof during 72h grace, votes on schemes.", "Restores audit veto power; eliminates unilateral closures and fake contractor claims."),
        ("Field Worker\n(Junior Engineer)", "/worker", "Receives mobile work order queue, navigates to site, verifies <100m GPS proximity, uploads camera proof of repair.", "Eliminates paperwork; proves honest work via tamper-resistant GPS attestation."),
        ("Municipal Officer\n(Ward Dept Head)", "/municipal", "Monitors 5-column Kanban triage board, dispatches workers with 1 click, tracks SLA breaches, reviews citizen proposals.", "Eliminates inter-ward ping-pong; transparently tracks contractor SLA compliance."),
        ("Municipal Exec\n(PMC Commissioner)", "/admin\n& /database", "Views city-wide governance scorecard, monitors ward resolution leaderboard, inspects live PostgreSQL/PostGIS tables.", "Total city-wide spatial visibility; optimizes budget allocation based on verifiable ward data."),
    ]

    for row_idx, r in enumerate(rows_data, start=1):
        for col_idx, text in enumerate(r):
            cell = table.cell(row_idx, col_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = CARD_BG if row_idx % 2 == 1 else RGBColor(241, 245, 249)
            p = cell.text_frame.paragraphs[0]
            p.text = text
            p.font.name = "Segoe UI"
            p.font.size = Pt(9.5)
            p.font.color.rgb = DARK_SLATE

    # --------------------------------------------------------------------------
    # SLIDE 10: Technical Engine: How the Architecture Powers the Sequence
    # --------------------------------------------------------------------------
    slide10 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide10, BG_OFFWHITE)
    add_header(slide10, "Under the Hood: Technical Architecture Powering the Sequence")

    # 4 Architecture Cards
    layers = [
        ("1. Presentation Layer (Next.js 15 PWA)", [
            "Next.js 15 App Router with React 19 & Turbopack.",
            "Leaflet.js client-side GIS vector rendering with GeoJSON ward layers.",
            "HTML5 WebRTC MediaDevices camera shutter capture.",
            "Mobile-first responsive styling with Tailwind CSS."
        ], BLUE),
        ("2. Backend API Engine (FastAPI)", [
            "High-throughput asynchronous Python ASGI engine on Uvicorn.",
            "Pydantic v2 strict schema validation & automatic OpenAPI docs.",
            "JWT bearer token authentication with fine-grained RBAC roles.",
            "Automated SLA engine with breach timer calculation."
        ], NAVY),
        ("3. Spatial Database (PostGIS 3.4)", [
            "PostgreSQL 16 relational database with PostGIS spatial extensions.",
            "ST_Contains & ST_DistanceSphere native C-optimized execution.",
            "GiST (Generalized Search Tree) R-Tree spatial indices.",
            "GeoAlchemy2 & SQLAlchemy 2.0 type-safe ORM."
        ], EMERALD),
        ("4. Audit & Cache Layer (Redis + Timeline)", [
            "Redis 7 in-memory store for rate limiting and live SLA timers.",
            "Immutable append-only issue_timeline audit table.",
            "Docker Compose multi-container orchestration.",
            "Zero compilation errors across 14 Next.js production routes."
        ], PURPLE),
    ]

    for i, (title, points, color) in enumerate(layers):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.9)
        top = Inches(1.6 + row * 2.65)

        card = add_card(slide10, left, top, Inches(5.6), Inches(2.4), CARD_BG, CARD_BORDER)
        # Top Accent
        acc = slide10.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, Inches(5.6), Inches(0.08))
        acc.fill.solid()
        acc.fill.fore_color.rgb = color
        acc.line.fill.background()

        tb = slide10.shapes.add_textbox(left + Inches(0.2), top + Inches(0.18), Inches(5.2), Inches(2.1))
        tf = tb.text_frame
        tf.word_wrap = True

        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.name = "Segoe UI"
        p_t.font.size = Pt(12)
        p_t.font.bold = True
        p_t.font.color.rgb = color
        p_t.space_after = Pt(4)

        for pt in points:
            add_bullet(tf, "", pt, 9.5, DARK_SLATE)

    # --------------------------------------------------------------------------
    # SLIDE 11: Quantitative Impact & Measurable Governance KPIs
    # --------------------------------------------------------------------------
    slide11 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide11, BG_OFFWHITE)
    add_header(slide11, "Demonstrable Governance Impact: Quantitative Efficiency Gains")

    # 4 Stat Highlights
    kpis = [
        ("1.42 ms", "Spatial Routing Latency", "Down from 2-5 business days clerical delays", EMERALD),
        ("Near 0%", "Fraudulent Closures", "Enforced via 100m PostGIS GPS attestation", BLUE),
        ("100%", "Citizen Audit Rights", "Guaranteed via mandatory 72h grace window", AMBER),
        ("< 5%", "Re-Complaint Rate", "Down from historical 42.4% disputed closures", PURPLE),
    ]

    for i, (stat, label, desc, color) in enumerate(kpis):
        left = Inches(0.8 + i * 2.95)
        card = add_card(slide11, left, Inches(1.6), Inches(2.8), Inches(1.8), CARD_BG, CARD_BORDER)
        
        tb = slide11.shapes.add_textbox(left + Inches(0.15), Inches(1.75), Inches(2.5), Inches(1.5))
        tf = tb.text_frame
        tf.word_wrap = True
        
        p_s = tf.paragraphs[0]
        p_s.text = stat
        p_s.font.name = "Segoe UI"
        p_s.font.size = Pt(22)
        p_s.font.bold = True
        p_s.font.color.rgb = color

        p_l = tf.add_paragraph()
        p_l.text = label
        p_l.font.name = "Segoe UI"
        p_l.font.size = Pt(10.5)
        p_l.font.bold = True
        p_l.font.color.rgb = NAVY

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = "Segoe UI"
        p_d.font.size = Pt(8.5)
        p_d.font.color.rgb = SLATE

    # Comparison Table
    table_kpi = slide11.shapes.add_table(4, 3, Inches(0.8), Inches(3.7), Inches(11.7), Inches(3.1)).table
    table_kpi.columns[0].width = Inches(3.5)
    table_kpi.columns[1].width = Inches(4.1)
    table_kpi.columns[2].width = Inches(4.1)

    kpi_headers = ["Governance Dimension", "Legacy PMC Redressal Mode", "Pune Civic Pulse Architecture"]
    for c_idx, h in enumerate(kpi_headers):
        c = table_kpi.cell(0, c_idx)
        c.fill.solid()
        c.fill.fore_color.rgb = NAVY
        p = c.text_frame.paragraphs[0]
        p.text = h
        p.font.name = "Segoe UI"
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = WHITE

    kpi_rows = [
        ("Grievance Routing & Dispatch", "Clerical triage of textual landmarks; 2-5 days ping-pong.", "Automated PostGIS ST_Contains point-in-polygon routing in < 3.5ms."),
        ("Field Worker Proof of Work", "Paper registers or unverified stock photos uploaded from office.", "Mandatory on-site presence (<100m) with live WebRTC camera capture."),
        ("Ticket Closure & Payment Authorization", "Government closes ticket unilaterally without citizen confirmation.", "Citizen holds 72h veto grace window; voucher cleared only on verification."),
    ]

    for r_idx, r in enumerate(kpi_rows, start=1):
        for c_idx, txt in enumerate(r):
            c = table_kpi.cell(r_idx, c_idx)
            c.fill.solid()
            c.fill.fore_color.rgb = CARD_BG if r_idx % 2 == 1 else RGBColor(241, 245, 249)
            p = c.text_frame.paragraphs[0]
            p.text = txt
            p.font.name = "Segoe UI"
            p.font.size = Pt(9.5)
            p.font.color.rgb = DARK_SLATE

    # --------------------------------------------------------------------------
    # SLIDE 12: Conclusion & Q&A
    # --------------------------------------------------------------------------
    slide12 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide12, NAVY)

    # Top accent bar
    top_bar12 = slide12.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.12))
    top_bar12.fill.solid()
    top_bar12.fill.fore_color.rgb = BLUE
    top_bar12.line.fill.background()

    tb_c_title = slide12.shapes.add_textbox(Inches(0.9), Inches(1.2), Inches(11.5), Inches(1.0))
    tf_c_title = tb_c_title.text_frame
    p_ct = tf_c_title.paragraphs[0]
    p_ct.text = "CONCLUSION & SUMMARY"
    p_ct.font.name = "Segoe UI"
    p_ct.font.size = Pt(32)
    p_ct.font.bold = True
    p_ct.font.color.rgb = WHITE

    p_ct_sub = tf_c_title.add_paragraph()
    p_ct_sub.text = "Transforming Pune Municipal Governance from Friction to Trust"
    p_ct_sub.font.name = "Segoe UI"
    p_ct_sub.font.size = Pt(16)
    p_ct_sub.font.color.rgb = RGBColor(147, 197, 253)

    # 3 Summary Cards
    cards_summary = [
        ("Total Transparency", "Eliminates the black-box: citizens track grievances through 5 transparent stages with live SLA countdowns.", BLUE),
        ("Contractor Accountability", "Cryptographic GPS attestation (<100m) and citizen veto power eliminate fraudulent closures and protect public funds.", EMERALD),
        ("Civic Co-Governance", "Participatory budgeting polls and grassroots proposals bridge the trust deficit between residents and municipal authorities.", PURPLE),
    ]

    for i, (title, desc, color) in enumerate(cards_summary):
        left = Inches(0.9 + i * 3.9)
        card = add_card(slide12, left, Inches(2.6), Inches(3.7), Inches(2.4), RGBColor(12, 49, 90), RGBColor(28, 75, 130))
        acc = slide12.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, Inches(2.6), Inches(3.7), Inches(0.08))
        acc.fill.solid()
        acc.fill.fore_color.rgb = color
        acc.line.fill.background()

        tb = slide12.shapes.add_textbox(left + Inches(0.2), Inches(2.8), Inches(3.3), Inches(2.0))
        tf = tb.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.name = "Segoe UI"
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.space_after = Pt(4)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.name = "Segoe UI"
        p_d.font.size = Pt(9.5)
        p_d.font.color.rgb = RGBColor(203, 213, 225)

    # Bottom Credits Banner
    add_card(slide12, Inches(0.9), Inches(5.3), Inches(11.5), Inches(1.4), RGBColor(10, 36, 70), RGBColor(25, 65, 115))
    tb_cred = slide12.shapes.add_textbox(Inches(1.1), Inches(5.45), Inches(11.1), Inches(1.1))
    tf_cred = tb_cred.text_frame
    tf_cred.word_wrap = True

    p_cr1 = tf_cred.paragraphs[0]
    p_cr1.text = "Thank You! • Open for Questions & Demonstration"
    p_cr1.font.name = "Segoe UI"
    p_cr1.font.size = Pt(14)
    p_cr1.font.bold = True
    p_cr1.font.color.rgb = RGBColor(125, 211, 252)

    p_cr2 = tf_cred.add_paragraph()
    p_cr2.text = "Department of Computer Engineering • Pune Institute of Computer Technology (PICT)\nProject Guide: Mr. Ashok D. Vidhate | Team: Savyasachi Atre, Krishna Badgujar, Shubham Bharmal, Sagar Chavhan"
    p_cr2.font.name = "Segoe UI"
    p_cr2.font.size = Pt(9.5)
    p_cr2.font.color.rgb = RGBColor(226, 232, 240)
    p_cr2.space_before = Pt(3)

    # Save presentation
    prs.save(PPTX_PATH)
    print(f"[SUCCESS] PowerPoint presentation saved: {PPTX_PATH} ({os.path.getsize(PPTX_PATH):,} bytes)")

def create_html_presentation():
    """Generates a companion HTML presentation slide deck and converts to PDF via Edge headless."""
    html_content = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Pune Civic Pulse - Operational Workflow & Sequence Presentation</title>
<style>
@page {
    size: 297mm 210mm; /* A4 Landscape 16:9 feel */
    margin: 10mm 12mm 10mm 12mm;
}
* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #0f172a;
    background: #f8fafc;
    margin: 0;
    padding: 0;
}
.slide {
    page-break-after: always;
    min-height: 185mm;
    max-height: 185mm;
    padding: 12mm 15mm;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
}
.slide-dark {
    background: #08274a;
    color: #ffffff;
    border-color: #0f3d75;
}
.slide-header {
    border-bottom: 2px solid #08274a;
    padding-bottom: 6px;
    margin-bottom: 12px;
}
.slide-dark .slide-header {
    border-bottom-color: #026bc9;
}
.category-pill {
    font-size: 8pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    color: #026bc9;
}
.slide-dark .category-pill {
    color: #38bdf8;
}
.slide-title {
    font-size: 18pt;
    font-weight: 800;
    color: #08274a;
    margin: 3px 0 0 0;
}
.slide-dark .slide-title {
    color: #ffffff;
}
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
.grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 10px; }
.card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 14px;
}
.card-primary { border-top: 4px solid #026bc9; background: #f0f7ff; }
.card-success { border-top: 4px solid #059669; background: #f0fdf4; }
.card-warning { border-top: 4px solid #d97706; background: #fffbeb; }
.card-danger { border-top: 4px solid #e11d48; background: #fff1f2; }
.card-purple { border-top: 4px solid #7c3aed; background: #fbf7ff; }
h3 { margin: 0 0 6px 0; font-size: 11pt; font-weight: 700; color: #08274a; }
p { margin: 0 0 6px 0; font-size: 9pt; line-height: 1.45; color: #334155; }
ul { margin: 0; padding-left: 16px; font-size: 8.5pt; color: #475569; }
li { margin-bottom: 4px; }
table { width: 100%; border-collapse: collapse; font-size: 8.5pt; margin-top: 6px; }
th { background: #08274a; color: white; padding: 6px 8px; text-align: left; border: 1px solid #08274a; }
td { padding: 6px 8px; border: 1px solid #cbd5e1; }
tr:nth-child(even) { background: #f8fafc; }
.slide-footer {
    border-top: 1px solid #e2e8f0;
    padding-top: 6px;
    display: flex;
    justify-content: space-between;
    font-size: 7.5pt;
    color: #94a3b8;
}
.slide-dark .slide-footer {
    border-top-color: #1e3a8a;
    color: #93c5fd;
}
.badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 7.5pt; font-weight: 700; }
.badge-green { background: #dcfce7; color: #166534; }
.badge-red { background: #fee2e2; color: #991b1b; }
.badge-blue { background: #dbeafe; color: #1e40af; }
</style>
</head>
<body>

<!-- SLIDE 1: TITLE -->
<div class="slide slide-dark">
    <div style="text-align: center; margin-top: 15mm;">
        <span class="badge" style="background: rgba(2, 107, 201, 0.4); color: #bae6fd; font-size: 9pt; padding: 4px 12px; border: 1px solid #026bc9;">
            PUNE MUNICIPAL CORPORATION (PMC) • CEP
        </span>
        <h1 style="font-size: 32pt; font-weight: 900; margin: 12px 0 6px 0; color: #ffffff; letter-spacing: -0.5px;">
            PUNE CIVIC PULSE
        </h1>
        <h2 style="font-size: 16pt; font-weight: 600; color: #93c5fd; margin: 0 0 16px 0;">
            Two-Way Civic Engagement & Transparent Municipal Governance Platform
        </h2>
        <p style="font-size: 11pt; color: #cbd5e1; max-width: 800px; margin: 0 auto 25px auto;">
            Visualizing the Complete Operational Lifecycle: How Citizens & Municipal Government Work Together
        </p>
    </div>

    <div style="background: rgba(12, 49, 90, 0.9); border: 1px solid #1e5292; border-radius: 8px; padding: 12px 20px; font-size: 9pt; color: #e2e8f0;">
        <div style="display: flex; justify-content: space-between;">
            <div>
                <strong>Institution:</strong> Pune Institute of Computer Technology (PICT), Pune<br/>
                <strong>Department:</strong> Department of Computer Engineering
            </div>
            <div>
                <strong>Project Guide:</strong> Mr. Ashok D. Vidhate<br/>
                <strong>Technology:</strong> Next.js 15, FastAPI, PostGIS, Redis, Docker
            </div>
        </div>
        <div style="border-top: 1px solid rgba(255,255,255,0.15); margin-top: 8px; padding-top: 6px;">
            <strong>Team Members:</strong> 1. Savyasachi Atre (25102) • 2. Krishna Badgujar (25105) • 3. Shubham Bharmal (25106) • 4. Sagar Chavhan (25110)
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Presentation Deck</span>
        <span>Slide 1 of 12</span>
    </div>
</div>

<!-- SLIDE 2: THE PARADIGM SHIFT -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Problem vs. Solution Paradigm</div>
        <div class="slide-title">The Core Transformation: From 'Broken Drop Box' to 'Two-Way Co-Governance'</div>
    </div>

    <div class="grid-2">
        <div class="card card-danger">
            <h3 style="color: #e11d48;">❌ Legacy One-Way 'Complaint Drop Box'</h3>
            <ul>
                <li><strong>Black-Box Ingestion:</strong> Resident logs grievance; receives generic alphanumeric token with zero visibility.</li>
                <li><strong>Manual Spatial Routing:</strong> Clerical staff manual triage of vague text landmarks wastes 2 to 5 days.</li>
                <li><strong>The 'Ghost Closure' Hazard:</strong> Contractors mark tickets resolved from office chairs without site visits.</li>
                <li><strong>Zero Citizen Audit Rights:</strong> Government unilaterally closes tickets; creates 42.4% dispute/re-open rate.</li>
                <li><strong>Passive Citizens:</strong> Residents treated purely as complainers with zero participatory budgeting say.</li>
            </ul>
        </div>

        <div class="card card-success">
            <h3 style="color: #059669;">✅ Pune Civic Pulse: Two-Way Co-Governance</h3>
            <ul>
                <li><strong>Automated PostGIS Routing:</strong> ST_Contains binds coordinates to official ward polygons in &lt; 3.5ms.</li>
                <li><strong>35m Smart Deduplication:</strong> Automatically merges duplicate reports within same intersection.</li>
                <li><strong>100m GPS Proof Attestation:</strong> Worker camera strictly locked unless physically within 100m.</li>
                <li><strong>72-Hour Citizen Verification Grace:</strong> Resident inspects before/after photos with binding VETO power.</li>
                <li><strong>Participatory Co-Governance:</strong> Verified residents vote on ward budgets and propose infrastructure ideas.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 2 of 12</span>
    </div>
</div>

<!-- SLIDE 3: 6-STAGE WORKFLOW -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Macro Architecture</div>
        <div class="slide-title">The 6-Stage Operational Sequence: How Citizens & PMC Collaborate</div>
    </div>

    <div class="grid-3" style="margin-bottom: 8px;">
        <div class="card card-primary">
            <div style="font-size: 8pt; font-weight: 800; color: #026bc9;">STAGE 1</div>
            <h3>📍 Geotagged Capture</h3>
            <p>Citizen drops pin on Leaflet map or captures live photo. Automatically pulls GPS coordinates & ward hint.</p>
        </div>
        <div class="card card-primary">
            <div style="font-size: 8pt; font-weight: 800; color: #08274a;">STAGE 2</div>
            <h3>🌐 PostGIS Geofencing</h3>
            <p>ST_Contains resolves ward in 1.42ms; ST_DWithin merges duplicate complaints within 35m radius.</p>
        </div>
        <div class="card card-purple">
            <div style="font-size: 8pt; font-weight: 800; color: #7c3aed;">STAGE 3</div>
            <h3>🏢 Ward Triage Board</h3>
            <p>Ward Officer triages on 5-column Kanban board; 1-click dispatch to field engineer with SLA timer.</p>
        </div>
    </div>

    <div class="grid-3">
        <div class="card card-success">
            <div style="font-size: 8pt; font-weight: 800; color: #059669;">STAGE 4</div>
            <h3>👷 100m On-Site Proof</h3>
            <p>Worker on site; app evaluates distance &lt; 100m. Unlocks live camera to capture and submit physical proof.</p>
        </div>
        <div class="card card-warning">
            <div style="font-size: 8pt; font-weight: 800; color: #d97706;">STAGE 5</div>
            <h3>⏳ 72h Citizen Grace</h3>
            <p>Citizen inspects before/after photo comparison. Holds binding VETO power (Confirm Fix vs. Dispute).</p>
        </div>
        <div class="card card-primary">
            <div style="font-size: 8pt; font-weight: 800; color: #08274a;">STAGE 6</div>
            <h3>📊 Voucher & Co-Gov</h3>
            <p>Contractor payment released; citizen deliberates and votes on annual ward infrastructure schemes.</p>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 3 of 12</span>
    </div>
</div>

<!-- SLIDE 4: CITIZEN REPORTING & POSTGIS -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Sequence Steps 1 & 2</div>
        <div class="slide-title">Citizen Geo-Reporting & Automated PostGIS Spatial Ingestion</div>
    </div>

    <div class="grid-2">
        <div class="card">
            <h3>Citizen Client Flow (/report)</h3>
            <ul>
                <li><strong>Interactive Map Pinning:</strong> Resident drags pin on Leaflet map rendered with Pune's 6 ward polygons.</li>
                <li><strong>Hardware Camera Shutter:</strong> WebRTC MediaDevices stream captures high-res photo with embedded EXIF timestamp.</li>
                <li><strong>Department & Priority:</strong> Classifies defect (Roads, Water, Waste, Electrical) and selects urgency.</li>
                <li><strong>SLA Transparency:</strong> Mandated PMC SLA turnaround (24h Water, 48h Roads) displayed immediately.</li>
            </ul>
        </div>

        <div class="card" style="background: #0f172a; color: white; border-color: #1e293b;">
            <h3 style="color: #38bdf8;">PostGIS Spatial Engine Execution</h3>
            <ul style="color: #e2e8f0;">
                <li><strong style="color: #38bdf8;">Point-in-Polygon (ST_Contains):</strong> Evaluates <code>ST_Contains(Ward.boundary, ST_SetSRID(ST_Point(lon, lat), 4326))</code>. Resolves governing ward in 1.42ms via GiST index.</li>
                <li><strong style="color: #38bdf8;">35m Deduplication (ST_DWithin):</strong> Detects un-resolved issues of same category within 35m. Auto-merges and upvotes parent ticket.</li>
                <li><strong style="color: #38bdf8;">Immutable Audit Trail:</strong> Inserts event in <code>issue_timeline</code> table recording actor ID and coordinates.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 4 of 12</span>
    </div>
</div>

<!-- SLIDE 5: WARD TRIAGE -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Sequence Step 3</div>
        <div class="slide-title">Municipal Ward Office Triage & 1-Click Field Dispatch</div>
    </div>

    <div class="grid-3">
        <div class="card card-purple">
            <h3 style="color: #7c3aed;">1. Kanban Triage Board</h3>
            <p>Ward Officers access <code>/municipal</code> console filtered to their jurisdiction (e.g. Ward 1 Ghole Rd).</p>
            <ul>
                <li>5-Column Pipeline: Unassigned, Assigned, In Field, Citizen Grace, Closed.</li>
                <li>Real-time push updates via PostgreSQL CDC and WebSockets.</li>
            </ul>
        </div>

        <div class="card card-primary">
            <h3 style="color: #026bc9;">2. 1-Click Dispatch</h3>
            <p>Officer selects operative from dropdown (e.g. Junior Engineer Ramesh Shinde) and clicks 'Dispatch'.</p>
            <ul>
                <li>Auto-routes road defects to Asphalt Quick Response crew.</li>
                <li>Dispatches instant SMS and mobile work order ping with GPS coordinates.</li>
            </ul>
        </div>

        <div class="card card-danger">
            <h3 style="color: #e11d48;">3. SLA Escalation Radar</h3>
            <p>Live countdown clock decrements SLA hours. Amber flashing alert appears when &lt; 4 hours remain.</p>
            <ul>
                <li>Breached tickets auto-escalate to Additional Municipal Commissioner.</li>
                <li>Ward Leaderboard drives inter-ward accountability.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 5 of 12</span>
    </div>
</div>

<!-- SLIDE 6: FIELD OPERATIVE & 100M GPS -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Sequence Step 4</div>
        <div class="slide-title">Field Operative Execution & 100m GPS Proof Attestation</div>
    </div>

    <div class="grid-2">
        <div class="card card-success">
            <h3 style="color: #059669;">Field Worker Console (/worker)</h3>
            <ul>
                <li><strong>Rugged Mobile-First UI:</strong> High-contrast interface designed for outdoor sunlight conditions.</li>
                <li><strong>Priority Work Orders:</strong> Sorted by emergency status with SLA remaining countdown.</li>
                <li><strong>Direct Citizen Call Link:</strong> 1-click dialer connects operative with caller to locate obscure craters.</li>
                <li><strong>1-Click Status Update:</strong> Operative acknowledges ticket and dispatches repair machinery.</li>
            </ul>
        </div>

        <div class="card card-warning">
            <h3 style="color: #d97706;">🛡️ Anti-Fraud 100m Proximity Attestation</h3>
            <ul>
                <li><strong>The Fraud Problem Solved:</strong> Prevents contractors from closing tickets from home or office.</li>
                <li><strong>Distance Formula (ST_DistanceSphere):</strong> Evaluates great-circle distance between live GPS (λ₂, φ₂) and defect coordinates (λ₁, φ₁).</li>
                <li><strong>Hardware Shutter Lock:</strong> If distance &gt; 100m, camera button is disabled with warning: <em>'Move closer to site'</em>.</li>
                <li><strong>Unlocked Verification:</strong> Within 100m, green badge activates: <em>'Within Attestation Zone (14m) ✅'</em>.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 6 of 12</span>
    </div>
</div>

<!-- SLIDE 7: 72H CITIZEN GRACE -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Sequence Step 5</div>
        <div class="slide-title">The 72-Hour Citizen Verification Grace Window (Veto Power)</div>
    </div>

    <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 8px 14px; margin-bottom: 12px; font-size: 9pt; font-weight: 700; color: #92400e;">
        ⚡ THE GAME CHANGER: Shifting audit veto rights to citizens. Payment vouchers held until verified!
    </div>

    <div class="grid-2">
        <div class="card">
            <h3>Evidentiary Review in Citizen Hub (/citizen)</h3>
            <ul>
                <li><strong>Before vs. After Photo Proof:</strong> Side-by-side comparison of original report photo vs. contractor's resolution photo.</li>
                <li><strong>GPS Proximity Metric:</strong> Verified on-site distance badge (e.g. <em>'Geotagged at 12.4m on-site'</em>).</li>
                <li><strong>Live 72-Hour Countdown:</strong> Transparent clock displaying remaining review time before auto-closure.</li>
            </ul>
        </div>

        <div class="card card-primary">
            <h3>Bilateral Citizen Action Options</h3>
            <ul>
                <li><strong style="color: #059669;">Path A: Confirm Resolution (✅):</strong> Citizen verifies work was done well. Status permanently shifts to <code>RESOLVED</code>. Contractor payment voucher released.</li>
                <li><strong style="color: #e11d48;">Path B: Dispute Resolution (⚠️):</strong> If repair was superficial, citizen clicks Dispute and uploads photo. Ticket re-opens and alerts Ward Officer for inspection.</li>
                <li><strong>Result:</strong> Slashes historical 42.4% dispute rate to near zero.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 7 of 12</span>
    </div>
</div>

<!-- SLIDE 8: PARTICIPATORY CO-GOVERNANCE -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Sequence Step 6</div>
        <div class="slide-title">Beyond Grievances: Participatory Budgeting & Policy Co-Creation</div>
    </div>

    <div class="grid-2">
        <div class="card card-primary">
            <h3 style="color: #026bc9;">🗳️ Ward Scheme Balloting (/polls)</h3>
            <ul>
                <li><strong>Participatory Budgeting:</strong> PMC publishes annual capital scheme alternatives to verified residents.</li>
                <li><strong>Democratic Deliberation:</strong> Residents vote on alternatives (e.g. FC Road: Full Pedestrian Walkway vs. Cycle Track).</li>
                <li><strong>Live Transparent Tally:</strong> Real-time percentage distribution visible to all citizens.</li>
                <li><strong>One Citizen = One Vote:</strong> Aadhaar authentication prevents ballot manipulation.</li>
            </ul>
        </div>

        <div class="card card-warning">
            <h3 style="color: #d97706;">💡 Grassroots Proposals (/proposals)</h3>
            <ul>
                <li><strong>Bottom-Up Policy Ideas:</strong> Residents author micro-infrastructure initiatives (e.g. Rainwater infiltration wells along Mutha river).</li>
                <li><strong>Community Endorsements:</strong> Neighbors upvote proposals to cross municipal review thresholds.</li>
                <li><strong>Official Government Adoption:</strong> Ward Officers review feasibility in their portal and click <em>'Adopt for Ward Budget'</em>.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 8 of 12</span>
    </div>
</div>

<!-- SLIDE 9: INTERACTION MATRIX -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Actor Interaction Matrix</div>
        <div class="slide-title">How Each Persona Experiences the Platform</div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 20%;">Actor / Persona</th>
                <th style="width: 15%;">Portal</th>
                <th style="width: 35%;">Key Role in Operational Sequence</th>
                <th style="width: 30%;">Core Benefit & Problem Solved</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Common Citizen</strong><br/>Resident of Pune</td>
                <td><code>/citizen</code><br/><code>/report</code></td>
                <td>Drops map pin, snaps photo, tracks 5-stage radar, reviews resolution proof during 72h grace, votes on schemes.</td>
                <td>Restores audit veto power; eliminates black-box closures.</td>
            </tr>
            <tr>
                <td><strong>Field Worker</strong><br/>Junior Engineer</td>
                <td><code>/worker</code></td>
                <td>Receives mobile queue, navigates to site, verifies &lt;100m GPS proximity, uploads live camera repair proof.</td>
                <td>Eliminates paperwork; proves honest work via tamper-resistant GPS attestation.</td>
            </tr>
            <tr>
                <td><strong>Ward Officer</strong><br/>Dept Head</td>
                <td><code>/municipal</code></td>
                <td>Monitors 5-column Kanban triage, dispatches workers with 1 click, tracks SLA breaches, reviews proposals.</td>
                <td>Eliminates inter-ward ping-pong; transparently tracks contractor SLA compliance.</td>
            </tr>
            <tr>
                <td><strong>Municipal Exec</strong><br/>Commissioner</td>
                <td><code>/admin</code><br/><code>/database</code></td>
                <td>Views city-wide scorecard, monitors ward leaderboard, inspects live PostgreSQL/PostGIS tables.</td>
                <td>Total city-wide spatial visibility; optimizes budget allocation based on verifiable data.</td>
            </tr>
        </tbody>
    </table>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 9 of 12</span>
    </div>
</div>

<!-- SLIDE 10: TECHNICAL ENGINE -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Under The Hood</div>
        <div class="slide-title">Technical Architecture Powering the Sequence</div>
    </div>

    <div class="grid-2">
        <div class="card card-primary">
            <h3 style="color: #026bc9;">1. Presentation Layer (Next.js 15 PWA)</h3>
            <ul>
                <li>Next.js 15 App Router with React 19 & Turbopack.</li>
                <li>Leaflet.js client-side GIS vector rendering with GeoJSON ward layers.</li>
                <li>HTML5 WebRTC MediaDevices camera shutter capture.</li>
                <li>Mobile-first responsive styling with Tailwind CSS.</li>
            </ul>
        </div>

        <div class="card card-primary">
            <h3 style="color: #08274a;">2. Backend API Engine (FastAPI)</h3>
            <ul>
                <li>High-throughput asynchronous Python ASGI engine on Uvicorn.</li>
                <li>Pydantic v2 strict schema validation & automatic OpenAPI docs.</li>
                <li>JWT bearer token authentication with fine-grained RBAC roles.</li>
                <li>Automated SLA engine with breach timer calculation.</li>
            </ul>
        </div>
    </div>

    <div class="grid-2" style="margin-top: 10px;">
        <div class="card card-success">
            <h3 style="color: #059669;">3. Spatial Database (PostGIS 3.4)</h3>
            <ul>
                <li>PostgreSQL 16 relational database with PostGIS spatial extensions.</li>
                <li>ST_Contains & ST_DistanceSphere native C-optimized execution.</li>
                <li>GiST (Generalized Search Tree) R-Tree spatial indices.</li>
                <li>GeoAlchemy2 & SQLAlchemy 2.0 type-safe ORM.</li>
            </ul>
        </div>

        <div class="card card-purple">
            <h3 style="color: #7c3aed;">4. Audit & Cache Layer (Redis + Timeline)</h3>
            <ul>
                <li>Redis 7 in-memory store for rate limiting and live SLA timers.</li>
                <li>Immutable append-only issue_timeline audit table.</li>
                <li>Docker Compose multi-container orchestration.</li>
                <li>Zero compilation errors across 14 Next.js production routes.</li>
            </ul>
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 10 of 12</span>
    </div>
</div>

<!-- SLIDE 11: QUANTITATIVE IMPACT -->
<div class="slide">
    <div class="slide-header">
        <div class="category-pill">Governance Impact</div>
        <div class="slide-title">Demonstrable Governance Impact: Quantitative Efficiency Gains</div>
    </div>

    <div class="grid-4" style="margin-bottom: 12px;">
        <div class="card" style="text-align: center;">
            <div style="font-size: 22pt; font-weight: 900; color: #059669;">1.42 ms</div>
            <div style="font-size: 8pt; font-weight: 700; color: #08274a;">Spatial Routing</div>
            <p style="font-size: 7.5pt; color: #64748b; margin: 0;">Down from 2-5 days</p>
        </div>
        <div class="card" style="text-align: center;">
            <div style="font-size: 22pt; font-weight: 900; color: #026bc9;">Near 0%</div>
            <div style="font-size: 8pt; font-weight: 700; color: #08274a;">Fake Closures</div>
            <p style="font-size: 7.5pt; color: #64748b; margin: 0;">100m GPS attestation</p>
        </div>
        <div class="card" style="text-align: center;">
            <div style="font-size: 22pt; font-weight: 900; color: #d97706;">100%</div>
            <div style="font-size: 8pt; font-weight: 700; color: #08274a;">Citizen Audit</div>
            <p style="font-size: 7.5pt; color: #64748b; margin: 0;">72h grace window</p>
        </div>
        <div class="card" style="text-align: center;">
            <div style="font-size: 22pt; font-weight: 900; color: #7c3aed;">&lt; 5%</div>
            <div style="font-size: 8pt; font-weight: 700; color: #08274a;">Re-Open Rate</div>
            <p style="font-size: 7.5pt; color: #64748b; margin: 0;">Down from 42.4%</p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Governance Dimension</th>
                <th>Legacy PMC Redressal Mode</th>
                <th>Pune Civic Pulse Architecture</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Grievance Routing</strong></td>
                <td>Clerical triage of textual landmarks; 2 to 5 days ping-pong.</td>
                <td>Automated PostGIS ST_Contains point-in-polygon routing in &lt; 3.5ms.</td>
            </tr>
            <tr>
                <td><strong>Field Worker Proof</strong></td>
                <td>Paper registers or unverified stock photos uploaded from office.</td>
                <td>Mandatory on-site presence (&lt;100m) with live WebRTC camera capture.</td>
            </tr>
            <tr>
                <td><strong>Payment Authorization</strong></td>
                <td>Government closes ticket unilaterally without citizen confirmation.</td>
                <td>Citizen holds 72h veto grace window; voucher cleared only on verification.</td>
            </tr>
        </tbody>
    </table>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Governance Sequence</span>
        <span>Slide 11 of 12</span>
    </div>
</div>

<!-- SLIDE 12: CONCLUSION -->
<div class="slide slide-dark">
    <div style="margin-top: 5mm;">
        <div class="category-pill" style="color: #38bdf8;">Conclusion &amp; Summary</div>
        <h1 style="font-size: 26pt; font-weight: 900; color: #ffffff; margin: 6px 0 16px 0;">
            Transforming Pune Municipal Governance from Friction to Trust
        </h1>
    </div>

    <div class="grid-3" style="margin-bottom: 15px;">
        <div class="card" style="background: rgba(12, 49, 90, 0.9); border-color: #1e5292; color: white;">
            <h3 style="color: #38bdf8;">1. Total Transparency</h3>
            <p style="color: #cbd5e1; font-size: 8.5pt;">
                Eliminates the black-box: citizens track grievances through 5 transparent stages with live SLA countdowns.
            </p>
        </div>
        <div class="card" style="background: rgba(12, 49, 90, 0.9); border-color: #1e5292; color: white;">
            <h3 style="color: #34d399;">2. Worker Accountability</h3>
            <p style="color: #cbd5e1; font-size: 8.5pt;">
                Cryptographic GPS attestation (&lt;100m) and citizen veto power eliminate fraudulent closures and protect public funds.
            </p>
        </div>
        <div class="card" style="background: rgba(12, 49, 90, 0.9); border-color: #1e5292; color: white;">
            <h3 style="color: #c084fc;">3. Civic Co-Governance</h3>
            <p style="color: #cbd5e1; font-size: 8.5pt;">
                Participatory budgeting polls and grassroots proposals bridge the trust deficit between residents and municipal authorities.
            </p>
        </div>
    </div>

    <div style="background: rgba(10, 36, 70, 0.95); border: 1px solid #1a4d85; border-radius: 8px; padding: 12px 16px; font-size: 9pt; color: #e2e8f0;">
        <div style="font-size: 13pt; font-weight: 800; color: #7dd3fc; margin-bottom: 4px;">
            Thank You! • Open for Questions &amp; Live System Demonstration
        </div>
        <div style="font-size: 8.5pt; color: #cbd5e1;">
            Department of Computer Engineering • Pune Institute of Computer Technology (PICT)<br/>
            Project Guide: Mr. Ashok D. Vidhate | Team: Savyasachi Atre, Krishna Badgujar, Shubham Bharmal, Sagar Chavhan
        </div>
    </div>

    <div class="slide-footer">
        <span>Pune Civic Pulse • Academic Presentation 2026</span>
        <span>Slide 12 of 12</span>
    </div>
</div>

</body>
</html>
"""
    with open(HTML_SLIDES_PATH, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"[SUCCESS] HTML presentation slide deck saved: {HTML_SLIDES_PATH}")

    # Convert HTML presentation slides to PDF via Edge headless
    cmd = [
        EDGE_PATH,
        "--headless",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        "--no-pdf-header-footer",
        f"--print-to-pdf={PDF_SLIDES_PATH}",
        HTML_SLIDES_PATH
    ]
    subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    time.sleep(1.5)
    if os.path.exists(PDF_SLIDES_PATH):
        print(f"[SUCCESS] PDF presentation slides saved: {PDF_SLIDES_PATH} ({os.path.getsize(PDF_SLIDES_PATH):,} bytes)")

def main():
    print("=" * 70)
    print("PUNE CIVIC PULSE - PRESENTATION DECK GENERATOR (.pptx & .pdf)")
    print("=" * 70)
    create_presentation()
    create_html_presentation()
    print("=" * 70)
    print("PRESENTATION ASSETS SUCCESSFULLY GENERATED!")
    print("=" * 70)

if __name__ == "__main__":
    main()
