// All site content lives here. Edit text, links or order without touching the effects.
export const profile = {
  name: 'Pranav Gupta',
  role: 'CS (AI & ML) @ SRMIST · builds AI tools for real industrial problems',
  email: 'pranapt25@gmail.com',
  github: 'https://github.com/Pranav-422',
  linkedin: 'https://www.linkedin.com/in/pranav-gupta-957093330',
  resume: '/Pranav_Gupta_Resume.pdf',
  location: 'Gurugram, India',
  site: 'https://pranavgupta-dev.vercel.app', // canonical URL used in meta tags, sitemap and OG images
};

export const about = [
  "I'm a Computer Science (AI & ML) undergrad at SRM Institute of Science and Technology, Chennai, with a 9.42 CGPA.",
  'I like building AI tools that solve real industrial and operational problems, and proving they work with tests. My HMI Copilot won 1st rank at the Schneider Electric HMI Smart Innovation Marathon 2026.',
  'Looking for Software Engineering / AI-ML internships for Summer 2027.',
];

export const stats = [
  { n: '9.42', l: 'CGPA, B.Tech CSE (AI & ML)' },
  { n: '1st', l: 'Rank, Schneider Electric HMI Marathon' },
  { n: '869', l: 'Automated tests in HMI Copilot' },
  { n: '11', l: 'Projects built' },
];

// Only what the resume backs: a 2-month proof of concept during the marathon, not a job or internship.
export const experience = [
  {
    when: '2026 · 2 months',
    what: 'Industry proof of concept, HMI Copilot',
    org: 'Schneider Electric × SRMIST · HMI Smart Innovation Marathon 2026',
    points: [
      'Built HMI Copilot during a 2-month proof of concept with Schneider Electric.',
      'Turns a PLC tag export and one sentence into an EcoStruxure Operator Terminal Expert 4.4 project.',
      'Finished 1st rank in the marathon.',
    ],
    slug: 'hmi-copilot',
  },
];

export const skills = {
  Languages: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C++', 'C', 'SQL'],
  'Frameworks': ['FastAPI', 'Next.js', 'React', 'Flask', 'Tailwind CSS', 'LangChain', 'LangGraph'],
  'AI / ML': ['scikit-learn', 'XGBoost', 'SHAP', 'Isolation Forest', 'Gemini & Claude APIs', 'Prompt Engineering'],
  'Tools': ['PostgreSQL', 'MySQL', 'SQLite', 'pytest', 'Vitest', 'Git', 'Vercel', 'Supabase'],
};

export const awards = [
  { t: '1st Rank', d: 'HMI Smart Innovation Marathon 2026, organized by Schneider Electric', note: 'After a 2-month proof of concept with Schneider Electric' },
  { t: 'Winner', d: 'Hackback Hackathon 2026' },
  { t: 'Special Recognition', d: 'Horizon Hopper, from SRMIST faculty and industry evaluators' },
  { t: 'Participant', d: 'Smart India Hackathon 2026, ISRO problem statement' },
];

export const certs = [
  'NPTEL · Data Base Management System, IIT Kharagpur (2026)',
  'NPTEL · Design and Analysis of Algorithms, IIT Madras (2026)',
  'NPTEL Elite · Fundamentals of OOP, IIT Roorkee (2025)',
];

const gh = (r) => `https://github.com/Pranav-422/${r}`;

// live: a working deployed URL. Projects with `live` get the LIVE stamp and a "Visit" note in the sketchbook.
export const projects = [
  {
    slug: 'hmi-copilot', title: 'HMI Copilot', year: '2026', hue: 350,
    tagline: 'One sentence and a PLC tag list in, a complete HMI project out.',
    award: '1st Rank · Schneider Electric HMI Smart Innovation Marathon 2026',
    tags: ['Next.js', 'TypeScript', 'Python', 'LLM APIs'],
    summary: 'Turns a PLC tag export and one plain-English sentence into a complete EcoStruxure Operator Terminal Expert 4.4 project: screens, typed tags, alarms and tag bindings, approved by the engineer before export.',
    points: [
      'Reverse-engineered the .eote project format; packagers in Python and TypeScript.',
      'Generated projects open in OTE 4.4 with no object placed by hand.',
      'Works offline by inferring equipment from tag names; uses Gemini or Claude when a key is set.',
      'The preview can only show what the packager emits, enforced by the type checker.',
    ],
    numbers: [['869', 'automated tests'], ['2 mo', 'PoC with Schneider']],
  },
  {
    slug: 'astrolab', title: 'ASTROLAB', year: '2026', hue: 220,
    tagline: 'ML screening for space-grade electronics.',
    award: 'Participant · Smart India Hackathon 2026 (ISRO problem statement)',
    tags: ['Python', 'FastAPI', 'XGBoost', 'SHAP', 'scikit-learn'],
    live: 'https://burnin-anomaly-detection-lemon.vercel.app', repo: gh('Burnin-Anomaly-Detection'), shot: '/shots/astrolab.webp',
    summary: 'Spacecraft parts cannot be fixed in orbit. ASTROLAB replaces static datasheet limits with lot-relative outlier detection and forecasts 168-hour burn-in readings from early data.',
    points: [
      'Outlier detection with robust Z-score, directional IQR and Isolation Forest.',
      'XGBoost forecasts 168h endpoints from 0h/24h readings.',
      'SHAP explanation in plain language for every flagged part.',
      'FastAPI backend and operator console; upload your own Excel/CSV to screen it.',
    ],
    numbers: [['~85%', 'less chamber time'], ['40/40', 'pytest incl. leakage checks']],
  },
  {
    slug: 'worthywaste', title: 'WorthyWaste', year: '2026', hue: 140,
    tagline: 'Verified scrap sales become a waste picker\'s credit score.',
    context: 'Built for SANKALP Round 1',
    tags: ['FastAPI', 'Next.js', 'PostgreSQL', 'Tailwind', 'Gemini API'],
    live: 'https://worthywaste.vercel.app', repo: gh('WorthyWaste'), shot: '/shots/worthywaste.webp',
    summary: 'Collectors, dealers and a lender on one platform: every weighed and paid scrap sale builds a credit history that a lender can underwrite.',
    points: [
      'Role-based access on every API endpoint for collector, dealer and lender.',
      'Concurrency-safe payments: conditional updates, 409 on conflict.',
      'Fraud checks: perceptual-hash duplicate photos, circular payments, weight mismatches.',
      'Gemini photo check with timeouts, retries and fallback; Neon Postgres on Vercel.',
    ],
    numbers: [['3', 'roles'], ['409', 'on double-pay']],
  },
  {
    slug: 'inkfight', title: 'InkFight', year: '2026', hue: 20,
    tagline: 'Draw a stick figure on paper. Fight with it.',
    tags: ['Next.js', 'TypeScript', 'WebRTC', 'Prisma', 'Claude API'],
    live: 'https://inkfight.vercel.app', repo: gh('InkFight'), shot: '/shots/inkfight.webp',
    summary: 'Photograph your doodle and it becomes your fighter. What you drew (weapon, size, pose, colors) sets its power. Play live against a friend on their own device.',
    points: [
      'Claude analyses the drawing; an offline generator takes over without a key.',
      'Server only does matchmaking; players connect directly over WebRTC data channels.',
      'Host browser runs the authoritative 60 Hz simulation.',
      'Shared leaderboard on Neon Postgres, uploads on Vercel Blob.',
    ],
    numbers: [['60 Hz', 'peer-to-peer sim'], ['0', 'game servers']],
  },
  {
    slug: 'changewise', title: 'ChangeWise AI', year: '2026', hue: 195,
    tagline: 'The engine decides. The AI explains. The planner approves.',
    context: 'TECHgium 10th Edition · Team TG10',
    tags: ['Next.js', 'FastAPI', 'PostgreSQL', 'Supabase', 'Gemini'],
    live: 'https://changewise-ai.vercel.app', repo: gh('ChangeWiseAI'), shot: '/shots/changewise.webp',
    summary: 'Engineering change intelligence for phase-in / phase-out planning: BOM impact, weekly inventory simulation and plan optimisation, with AI only explaining the numbers.',
    points: [
      'Candidate plans checked against seven hard rules, then lexicographic optimisation.',
      'ECN extraction and what-if parsing with verified explanations.',
      'Supabase Postgres with versioned migrations and RLS; guest view-only mode.',
      'Template fallback when no Gemini key is set.',
    ],
    numbers: [['7', 'hard planning rules'], ['2', 'Vercel services']],
  },
  {
    slug: 'paise-perfect', title: 'Paise-Perfect', year: '2026', hue: 45,
    tagline: 'Usage billing that never double-bills and explains every rupee.',
    tags: ['Python', 'FastAPI', 'SQLite', 'Claude API'],
    live: 'https://paise-perfect.vercel.app', repo: gh('Reverse-Flexprice'), shot: '/shots/paise.webp',
    summary: 'A usage-based billing engine for Indian AI API startups, clean-room rebuilt from docs alone: idempotent ingestion, meters, slab and volume tiers, mid-cycle proration, sealed invoices.',
    points: [
      'Every amount is an integer: paise for money, micro-paise for unit rates.',
      'Injectable clock: a 30-day cycle simulates in milliseconds.',
      'Whole test suite runs in about two seconds.',
      'Claude explains invoices; a deterministic template when no key is set.',
    ],
    numbers: [['0', 'floats near money'], ['~2s', 'full test run']],
  },
  {
    slug: 'algoverse', title: 'AlgoVerse', year: '2026', hue: 38,
    tagline: 'DSA taught four ways from one knowledge file.',
    context: 'Course project · Applied Generative AI, SRM',
    tags: ['Next.js', 'TypeScript', 'Gemini', 'SQLite'],
    live: 'https://algoverse-virid.vercel.app', repo: gh('AlgoVerse'), shot: '/shots/algoverse.webp',
    summary: 'Each DSA topic as a brief, a comic, a video and a step-by-step visualizer, all generated from one knowledge file per topic.',
    points: [
      'Predict mode: guess the next step before the visualizer shows it.',
      'Same three questions before and after, graded on the server.',
      'Every quiz option explains the misconception it traps.',
      'Falls back along a Gemini model chain, then to a rule-based picker.',
    ],
    numbers: [['4', 'formats per topic'], ['C + Py', 'pseudocode line by line']],
  },
  {
    slug: 'recovery-console', title: 'Recovery Console', year: '2026', hue: 210,
    tagline: 'One engine for three revenue leaks.',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'Resend'],
    repo: gh('Recovery-Console'), shot: '/shots/recovery.webp',
    summary: 'An autonomous revenue recovery engine for Razorpay merchants covering abandoned checkouts, failed subscriptions and overdue B2B invoices in one pipeline.',
    points: [
      'Classify, score, route, act, capture, audit: every decision explainable.',
      'Real emails sent; every score and formula visible on the audit page.',
      'Benchmarked on a curated 60-account dataset.',
    ],
    numbers: [['89.8%', 'recovered in benchmark'], ['3', 'leak types']],
  },
  {
    slug: 'horizon-hopper', title: 'Horizon Hopper', year: '2026', hue: 260,
    tagline: 'A multi-agent travel planner for Tamil Nadu.',
    award: 'Special recognition · SRMIST faculty and industry evaluators',
    tags: ['Next.js', 'FastAPI', 'LangGraph', 'Groq', 'JWT'],
    repo: gh('Horizon-Hopper'),
    summary: 'Six specialised agents (intent, location, commute, stay, attraction, itinerary) build a full travel plan in one request across 18+ Tamil Nadu cities.',
    points: [
      'Real train schedules, Chennai metro routes and hotel data from CSV datasets.',
      'Refine one section and only that part regenerates.',
      'Agents fall back to rules when the LLM is down.',
      'FastAPI with Pydantic and JWT/bcrypt; 500+ lines of tests.',
    ],
    numbers: [['6', 'agents'], ['18+', 'cities']],
  },
  {
    slug: 'safebite', title: 'SafeBite AI', year: '2026', hue: 100,
    tagline: 'Scan a food label, see your allergy risk.',
    tags: ['Next.js', 'TypeScript', 'Flask', 'MySQL', 'Tesseract OCR'],
    repo: gh('SafebiteAi'),
    summary: 'Upload a photo of a food label or type the ingredients; OCR reads it and a safety engine scores the allergy risk against your profile.',
    points: [
      'Tesseract OCR on label photos.',
      'Safety score card and per-ingredient report.',
      'Scan history on a personal dashboard.',
    ],
    numbers: [['OCR', 'label to text'], ['1', 'safety score']],
  },
  {
    slug: 'opsdesk', title: 'OpsDesk', hue: 0,
    tagline: 'IT operations ticketing and incident management.',
    tags: ['Next.js', 'TypeScript', 'SQLite', 'Node.js'],
    summary: 'An ITSM-style ops desk that routes tickets by region, priority, agent availability and load, tracks SLAs and links incidents to every affected booking.',
    points: [
      'Escalation and an append-only audit log.',
      'SLA at-risk and breached alerts.',
      'Naive Bayes ticket classifier; spike detection auto-drafts bug reports.',
    ],
    numbers: [['60K', 'tickets exported in ~1s'], ['NB', 'ticket classifier']],
  },
];
