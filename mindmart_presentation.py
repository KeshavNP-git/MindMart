from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph

W, H = A4

# ─────────────────────────────────────────────────────────
# COLOR PALETTE
# ─────────────────────────────────────────────────────────
BG_DARK = colors.HexColor("#0D1117")
BG_CARD = colors.HexColor("#161B22")

PURPLE = colors.HexColor("#7C3AED")
PURPLE_LT = colors.HexColor("#A78BFA")

TEAL = colors.HexColor("#059669")
TEAL_LT = colors.HexColor("#34D399")

AMBER = colors.HexColor("#D97706")
AMBER_LT = colors.HexColor("#FCD34D")

BLUE = colors.HexColor("#2563EB")
BLUE_LT = colors.HexColor("#93C5FD")

WHITE = colors.white
GRAY = colors.HexColor("#8B949E")
GRAY_LT = colors.HexColor("#C9D1D9")

# ─────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────
def bg(c):
    c.setFillColor(BG_DARK)
    c.rect(0, 0, W, H, fill=1, stroke=0)

def accent_bar(c, col):
    c.setFillColor(col)
    c.rect(0, H - 8, W, 8, fill=1, stroke=0)

def card(c, x, y, w, h, col=BG_CARD, radius=8):
    c.setFillColor(col)
    c.roundRect(x, y, w, h, radius, fill=1, stroke=0)

def txt(c, text, x, y, size=11, col=WHITE, bold=False, align="left"):
    face = "Helvetica-Bold" if bold else "Helvetica"
    c.setFont(face, size)
    c.setFillColor(col)

    if align == "center":
        c.drawCentredString(x, y, text)
    elif align == "right":
        c.drawRightString(x, y, text)
    else:
        c.drawString(x, y, text)

def divider(c, y):
    c.setStrokeColor(GRAY)
    c.setLineWidth(0.5)
    c.line(30, y, W - 30, y)

def slide_num(c, n, total=16):
    txt(c, f"{n} / {total}", W - 30, 15, size=8, col=GRAY, align="right")

def dot(c, x, y, col=TEAL_LT):
    c.setFillColor(col)
    c.circle(x, y, 3, fill=1, stroke=0)

def para(c, text, x, y, w,
         size=10,
         col=WHITE,
         leading=14,
         bold=False):

    style = ParagraphStyle(
        "style",
        fontName="Helvetica-Bold" if bold else "Helvetica",
        fontSize=size,
        leading=leading,
        textColor=col
    )

    p = Paragraph(text, style)
    p.wrap(w, 999)
    p.drawOn(c, x, y - p.height)

    return p.height

def badge(c, text, x, y, bg_col=PURPLE):
    c.setFont("Helvetica-Bold", 8)

    tw = c.stringWidth(text, "Helvetica-Bold", 8)

    bw = tw + 16
    bh = 16

    c.setFillColor(bg_col)
    c.roundRect(x, y, bw, bh, 4, fill=1, stroke=0)

    c.setFillColor(WHITE)
    c.drawCentredString(x + bw / 2, y + 5, text)

# ─────────────────────────────────────────────────────────
# CREATE PDF
# ─────────────────────────────────────────────────────────
c = canvas.Canvas(
    "MindMart_Presentation.pdf",
    pagesize=A4
)

# ========================================================
# SLIDE 1 — TITLE
# ========================================================
bg(c)

accent_bar(c, PURPLE)

card(c, 30, H/2 - 70, W - 60, 260)

c.setStrokeColor(PURPLE)
c.setLineWidth(1.5)
c.roundRect(30, H/2 - 70, W - 60, 260, 8, fill=0)

# Logo
c.setFillColor(PURPLE)
c.circle(W/2, H - 110, 35, fill=1, stroke=0)

txt(c, "M", W/2, H - 118,
    size=24,
    bold=True,
    align="center")

txt(
    c,
    "MindMart",
    W/2,
    H - 170,
    size=30,
    bold=True,
    align="center"
)

txt(
    c,
    "AI-Powered Mental Wellness & Sustainable Marketplace",
    W/2,
    H - 195,
    size=12,
    col=PURPLE_LT,
    align="center"
)

divider(c, H - 215)

# Tech tags
tags = [
    "AI/ML",
    "React Native",
    "Node.js",
    "Supabase",
    "Groq Llama 3"
]

x = 90

for t in tags:
    badge(c, t, x, H - 250)
    x += 85

# Bottom info
txt(c, "Project Domain", 70, H - 320, size=8, col=GRAY)
txt(c, "Full Stack + AI", 70, H - 335, size=10, bold=True)

txt(c, "Platform", 220, H - 320, size=8, col=GRAY)
txt(c, "Web & Mobile", 220, H - 335, size=10, bold=True)

txt(c, "Year", 380, H - 320, size=8, col=GRAY)
txt(c, "2025", 380, H - 335, size=10, bold=True)

slide_num(c, 1)
c.showPage()

# ========================================================
# SLIDE 2 — INTRODUCTION
# ========================================================
bg(c)

accent_bar(c, TEAL)

txt(c, "Introduction", 30, H - 40,
    size=22,
    bold=True)

txt(c, "What is MindMart?",
    30,
    H - 62,
    size=11,
    col=TEAL_LT)

divider(c, H - 72)

card(c, 30, H - 170, W - 60, 80)

para(
    c,
    """
    <b>MindMart</b> is an AI-powered ecosystem that combines
    mental wellness, gamification, and sustainable commerce
    into one unified platform.
    """,
    45,
    H - 105,
    W - 90,
    size=11,
    leading=16
)

pillars = [
    (
        PURPLE,
        "AI Wellness",
        "Personalized wellness tasks generated using AI."
    ),
    (
        TEAL,
        "Eco Marketplace",
        "Earn MindCoins and redeem sustainable products."
    ),
    (
        AMBER,
        "Safe Community",
        "Supportive toxic-free social environment."
    )
]

px = 30

for col, title, desc in pillars:

    card(c, px, H - 320, 165, 120)

    c.setFillColor(col)
    c.rect(px, H - 210, 165, 5, fill=1, stroke=0)

    txt(c, title, px + 10, H - 230,
        size=11,
        bold=True)

    para(
        c,
        desc,
        px + 10,
        H - 250,
        145,
        size=9,
        col=GRAY_LT
    )

    px += 180

slide_num(c, 2)
c.showPage()

# ========================================================
# SLIDE 3 — PROBLEM STATEMENT
# ========================================================
bg(c)

accent_bar(c, AMBER)

txt(c,
    "Problem Statement",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

problems = [
    "Mental health support is inaccessible for many users.",
    "Most wellness apps lack personalization.",
    "Users lose motivation due to lack of incentives.",
    "Traditional social media harms mental health.",
    "Sustainable local products lack proper reach."
]

y = H - 90

for i, p in enumerate(problems):

    card(c, 30, y - 40, W - 60, 38)

    c.setFillColor(AMBER)
    c.circle(50, y - 20, 10, fill=1, stroke=0)

    txt(c,
        str(i + 1),
        50,
        y - 24,
        size=8,
        bold=True,
        col=BG_DARK,
        align="center")

    txt(c,
        p,
        70,
        y - 22,
        size=10)

    y -= 50

slide_num(c, 3)
c.showPage()

# ========================================================
# SLIDE 4 — OBJECTIVES
# ========================================================
bg(c)

accent_bar(c, PURPLE)

txt(c, "Objectives",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

objectives = [
    "Personalized AI wellness journeys",
    "Gamified reward economy",
    "Safe supportive social layer",
    "Marketplace for sustainable products",
    "Real-time mood tracking",
    "Crisis detection system"
]

y = H - 90

for obj in objectives:

    card(c, 30, y - 38, W - 60, 34)

    c.setFillColor(PURPLE)
    c.circle(50, y - 20, 8, fill=1)

    txt(c, "✓",
        50,
        y - 23,
        size=8,
        bold=True,
        align="center")

    txt(c,
        obj,
        70,
        y - 22,
        size=10)

    y -= 45

slide_num(c, 4)
c.showPage()

# ========================================================
# SLIDE 5 — TECH STACK
# ========================================================
bg(c)

accent_bar(c, BLUE)

txt(c,
    "Technology Stack",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

tech = [
    (
        BLUE,
        "Frontend",
        [
            "React Native",
            "Expo",
            "Tailwind",
            "Zustand"
        ]
    ),

    (
        TEAL,
        "Backend",
        [
            "Node.js",
            "Express.js",
            "REST APIs",
            "TypeScript"
        ]
    ),

    (
        PURPLE,
        "AI / ML",
        [
            "Groq API",
            "Llama 3",
            "Mood Analysis",
            "Task Generation"
        ]
    ),

    (
        AMBER,
        "Database",
        [
            "Supabase",
            "PostgreSQL",
            "Realtime",
            "Authentication"
        ]
    )
]

x = 28

for col, title, items in tech:

    card(c, x, H - 320, 125, 220)

    c.setFillColor(col)
    c.rect(x, H - 110, 125, 5, fill=1, stroke=0)

    txt(c,
        title,
        x + 62,
        H - 130,
        size=10,
        bold=True,
        align="center")

    iy = H - 160

    for item in items:
        dot(c, x + 12, iy, col)
        txt(c,
            item,
            x + 24,
            iy - 3,
            size=8.5,
            col=GRAY_LT)

        iy -= 24

    x += 132

slide_num(c, 5)
c.showPage()

# ========================================================
# SLIDE 6 — SYSTEM ARCHITECTURE
# ========================================================
bg(c)

accent_bar(c, TEAL)

txt(c,
    "System Architecture",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

layers = [
    ("CLIENT LAYER", BLUE),
    ("BACKEND LAYER", PURPLE),
    ("AI ENGINE", TEAL),
    ("DATABASE", AMBER)
]

y = H - 100

for layer, col in layers:

    card(c, 80, y - 40, W - 160, 40)

    c.setFillColor(col)
    c.rect(80, y - 40, 6, 40, fill=1)

    txt(c,
        layer,
        100,
        y - 22,
        size=11,
        bold=True,
        col=col)

    y -= 65

slide_num(c, 6)
c.showPage()

# ========================================================
# SLIDE 7 — MODULES
# ========================================================
bg(c)

accent_bar(c, PURPLE)

txt(c,
    "Core Modules",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

modules = [
    "Authentication & Onboarding",
    "AI Wellness Engine",
    "Marketplace",
    "Social Feed",
    "Wallet System",
    "Admin Dashboard",
    "Mood Insights",
    "AI Chat Assistant"
]

y = H - 90

for i, m in enumerate(modules):

    card(c, 30, y - 40, W - 60, 36)

    c.setFillColor(PURPLE)
    c.circle(50, y - 20, 8, fill=1)

    txt(c,
        str(i + 1),
        50,
        y - 23,
        size=7,
        bold=True,
        align="center")

    txt(c,
        m,
        70,
        y - 22,
        size=10)

    y -= 45

slide_num(c, 7)
c.showPage()

# ========================================================
# SLIDE 8 — AI METHODOLOGY
# ========================================================
bg(c)

accent_bar(c, TEAL)

txt(c,
    "AI Methodology",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

card(c, 30, H - 170, W - 60, 100)

txt(c,
    "Groq + Llama 3",
    45,
    H - 100,
    size=16,
    bold=True,
    col=PURPLE_LT)

para(
    c,
    """
    Ultra-fast AI inference enables real-time
    mood analysis, personalized task generation,
    journaling prompts, and crisis detection.
    """,
    45,
    H - 120,
    W - 100,
    size=10,
    col=GRAY_LT
)

functions = [
    "Mood Analysis",
    "Task Recommendation",
    "Sentiment Detection",
    "Burnout Prediction",
    "Anti-Abuse Detection"
]

y = H - 240

for f in functions:

    card(c, 50, y - 35, W - 100, 32)

    c.setFillColor(TEAL)
    c.circle(70, y - 18, 7, fill=1)

    txt(c,
        f,
        90,
        y - 22,
        size=10)

    y -= 42

slide_num(c, 8)
c.showPage()

# ========================================================
# SLIDE 9 — WORKFLOW
# ========================================================
bg(c)

accent_bar(c, BLUE)

txt(c,
    "Workflow",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

steps = [
    "User Login",
    "Mood Check-In",
    "AI Analysis",
    "Task Assignment",
    "Task Completion",
    "Earn MindCoins",
    "Marketplace Redemption",
    "Weekly Insights"
]

y = H - 90

for i, step in enumerate(steps):

    card(c, 40, y - 40, W - 80, 36)

    c.setFillColor(BLUE)
    c.circle(60, y - 20, 10, fill=1)

    txt(c,
        str(i + 1),
        60,
        y - 24,
        size=8,
        bold=True,
        align="center")

    txt(c,
        step,
        80,
        y - 22,
        size=10)

    y -= 48

slide_num(c, 9)
c.showPage()

# ========================================================
# SLIDE 10 — RESULTS
# ========================================================
bg(c)

accent_bar(c, AMBER)

txt(c,
    "Results & Performance",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

metrics = [
    ("AI Response", "<1.2s", TEAL),
    ("Task Accuracy", "94%", PURPLE),
    ("Abuse Detection", "97%", AMBER),
    ("Cross Platform", "100%", BLUE)
]

x = 35

for label, value, col in metrics:

    card(c, x, H - 180, 120, 100)

    c.setFillColor(col)
    c.rect(x, H - 90, 120, 5, fill=1)

    txt(c,
        value,
        x + 60,
        H - 130,
        size=18,
        bold=True,
        col=col,
        align="center")

    txt(c,
        label,
        x + 60,
        H - 155,
        size=9,
        align="center")

    x += 130

slide_num(c, 10)
c.showPage()

# ========================================================
# SLIDE 11 — ADVANTAGES
# ========================================================
bg(c)

accent_bar(c, TEAL)

txt(c,
    "Advantages",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

advantages = [
    "Real-time AI personalization",
    "Gamified wellness rewards",
    "Cross-platform support",
    "Secure Supabase backend",
    "Safe social interactions",
    "Scalable architecture"
]

y = H - 90

for a in advantages:

    card(c, 30, y - 40, W - 60, 36)

    c.setFillColor(TEAL)
    c.circle(50, y - 20, 8, fill=1)

    txt(c,
        "✓",
        50,
        y - 23,
        size=8,
        bold=True,
        align="center")

    txt(c,
        a,
        70,
        y - 22,
        size=10)

    y -= 45

slide_num(c, 11)
c.showPage()

# ========================================================
# SLIDE 12 — LIMITATIONS
# ========================================================
bg(c)

accent_bar(c, AMBER)

txt(c,
    "Limitations",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

limitations = [
    "Dependent on Groq API availability",
    "Internet connection required",
    "No biometric integrations yet",
    "No offline functionality",
    "Economy balancing required at scale"
]

y = H - 100

for l in limitations:

    card(c, 30, y - 40, W - 60, 36)

    c.setFillColor(AMBER)
    c.circle(50, y - 20, 8, fill=1)

    txt(c,
        "!",
        50,
        y - 23,
        size=8,
        bold=True,
        align="center")

    txt(c,
        l,
        70,
        y - 22,
        size=10)

    y -= 48

slide_num(c, 12)
c.showPage()

# ========================================================
# SLIDE 13 — FUTURE SCOPE
# ========================================================
bg(c)

accent_bar(c, PURPLE)

txt(c,
    "Future Scope",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

future = [
    "Push notifications",
    "Wearable integration",
    "Cloud deployment",
    "Multi-language support",
    "QR-based redemption",
    "Predictive burnout AI"
]

y = H - 100

for f in future:

    card(c, 30, y - 40, W - 60, 36)

    c.setFillColor(PURPLE)
    c.circle(50, y - 20, 8, fill=1)

    txt(c,
        "→",
        50,
        y - 23,
        size=8,
        bold=True,
        align="center")

    txt(c,
        f,
        70,
        y - 22,
        size=10)

    y -= 48

slide_num(c, 13)
c.showPage()

# ========================================================
# SLIDE 14 — CONCLUSION
# ========================================================
bg(c)

accent_bar(c, TEAL)

txt(c,
    "Conclusion",
    30,
    H - 40,
    size=22,
    bold=True)

divider(c, H - 55)

card(c, 30, H - 220, W - 60, 140)

para(
    c,
    """
    <b>MindMart</b> successfully combines AI-driven
    wellness support, gamification, sustainable commerce,
    and community engagement into one scalable ecosystem.

    The platform demonstrates how technology can improve
    mental well-being while supporting sustainable economic behavior.
    """,
    45,
    H - 100,
    W - 90,
    size=11,
    leading=18
)

slide_num(c, 14)
c.showPage()

# ========================================================
# SLIDE 15 — THANK YOU
# ========================================================
bg(c)

accent_bar(c, PURPLE)

card(c, 60, H/2 - 100, W - 120, 220)

c.setStrokeColor(PURPLE)
c.setLineWidth(1.5)

c.roundRect(
    60,
    H/2 - 100,
    W - 120,
    220,
    10,
    fill=0
)

txt(c,
    "Thank You!",
    W/2,
    H/2 + 40,
    size=34,
    bold=True,
    align="center")

txt(c,
    "Questions & Answers",
    W/2,
    H/2 + 10,
    size=14,
    col=PURPLE_LT,
    align="center")

divider(c, H/2 - 10)

txt(
    c,
    "MindMart — AI Wellness × Sustainable Marketplace",
    W/2,
    H/2 - 40,
    size=11,
    col=TEAL_LT,
    align="center"
)

slide_num(c, 15)

c.showPage()

# ========================================================
# SAVE PDF
# ========================================================
c.save()

print("PDF created successfully!")
