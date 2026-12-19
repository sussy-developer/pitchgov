<div align="center">

```text
  ____  _ _       _      ____
 |  _ \(_) |_ ___| |__  / ___| _____   __
 | |_) | | __/ __| '_ \| |  _ / _ \ \ / /
 |  __/| | || (__| | | | |_| | (_) \ V /
 |_|   |_|\__\___|_| |_|\____|\___/ \_/

    GOVERNMENT NEEDS  //  STARTUP SOLUTIONS
```

<h3>AI-Powered GovTech Procurement &amp; Innovation Matchmaking Platform</h3>

<p>
  <a href="https://pitchgov.amplify.app/"><img src="https://img.shields.io/badge/Live_Demo-pitchgov.amplify.app-277D36?style=flat-square" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/React-19.2-BC4F4F?style=flat-square" alt="React 19.2" />
  <img src="https://img.shields.io/badge/Vite-8.2-E98B50?style=flat-square" alt="Vite 8.2" />
  <img src="https://img.shields.io/badge/GSAP-3.15-1A1A2E?style=flat-square" alt="GSAP 3.15" />
  <img src="https://img.shields.io/badge/Lenis-1.3-4A328E?style=flat-square" alt="Lenis 1.3" />
  <img src="https://img.shields.io/badge/Architecture-Dual_Portal-BC4F4F?style=flat-square" alt="Dual Portal Architecture" />
</p>

<p>
  <em>Governments have the problems. Startups have the fixes. PitchGov is the AI bridge between them.</em>
</p>

<p>
  <strong>Live Deployment:</strong> <a href="https://pitchgov.amplify.app/">https://pitchgov.amplify.app/</a>
</p>

</div>

---

```text
  "...and that is how a public problem turns into a funded pilot.

   Governments have urgent challenges -- smart waste, rural water,
   crop protection, district healthcare. Startups already have the
   code, sensors, and AI to solve them. Yet slow, keyword-only
   tenders keep both sides locked apart.

   PitchGov connects them through a dual-portal platform powered by
   explainable AI capability matching, upfront gap diagnostics, and
   milestone-backed grant tracking -- cutting through red tape,
   backing real builders..."
```

---

## Overview

**PitchGov** is an interactive web platform designed to bridge the public-procurement gap between government departments and agile technology startups. Instead of forcing early-stage innovators to sift through fragmented PDF tenders while agencies struggle to vet technical capabilities manually, PitchGov brings both sides into a unified, transparent workflow.

The application features an animated storytelling landing experience coupled with a seamless **Dual-Portal Switcher** ([`DashboardApp.jsx`](src/pitchgov/DashboardApp.jsx)):
- **Startup Dashboard** (`/`) -- Challenge discovery, AI compatibility breakdowns, one-click application modals, live 6-stage pipeline tracking, and pilot impact KPIs.
- **Government Command Center** (`/government`) -- Civic problem publishing, multi-candidate AI evaluation flow, proposal review queues, and grant tranche milestone governance.

---

<div align="center">
  <img src="docs/screenshots/01-hero-landing.png" alt="PitchGov Landing Hero" width="100%" />
  <p><sub><strong>Landing Experience</strong> -- Full-viewport hero showcase with responsive adaptive navigation and GSAP ScrollTrigger choreography.</sub></p>
</div>

---

## How PitchGov Works

```text
+-------------------------------------------------------------------+
|                     PITCHGOV MATCHMAKING LOOP                     |
+-------------------------------------------------------------------+

  +-----------------------+               +-----------------------+
  |   GOVERNMENT AGENCY   |               |    VETTED STARTUP     |
  |  Posts Civic Problem  |               |  Brings MVP & Stack   |
  +-----------+-----------+               +-----------+-----------+
              |                                       |
              +-------------------+-------------------+
                                  |
                                  v
              +---------------------------------------+
              |         EXPLAINABLE AI ENGINE         |
              |  [Problem] [Tech] [Stage] [History]   |
              |   Scores Fit %  +  Surfaces Gaps      |
              +-------------------+-------------------+
                                  |
                                  v
     +---------------------------------------------------------+
     |   6-STAGE LIVE PIPELINE & MILESTONE GRANT GOVERNANCE    |
     | Submitted -> AI Screen -> Review -> Shortlist -> Funded |
     |          Prototype  ->  Pilot  ->  Deployment           |
     +----------------------------+----------------------------+
                                  |
                                  +---> Real-World Civic Impact
                                         (loops back to next challenge)
```

---

## Visual Tour

### 1. Narrative Landing & Matchmaking Flow

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/02-problem-flow.png" alt="Problem Statement and Flow Diagram" width="100%" /><br />
      <sub><strong>The Procurement Gap</strong> -- Interactive flow mapping how departments and startups intersect via AI matching.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/03-how-it-works.png" alt="How It Works 4-Step Pipeline" width="100%" /><br />
      <sub><strong>Four-Step Pipeline</strong> -- Challenge posting, AI discovery, departmental evaluation, and funded pilot rollout.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/04-ai-matching.png" alt="AI Capability Matching Engine" width="100%" /><br />
      <sub><strong>Capability Alignment</strong> -- Requirement-to-startup node flow comparing technical stack, domain fit, and MVP readiness.</sub>
    </td>
  </tr>
</table>

### 2. Startup Intelligence Portal

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/05-startup-dashboard.png" alt="Startup Dashboard Overview" width="100%" /><br />
      <sub><strong>Startup Command View</strong> -- Real-time KPI strip for AI matches, active proposals, shortlists, and awarded grants.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/06-startup-ai-fit.png" alt="Startup Deep AI Alignment Engine" width="100%" /><br />
      <sub><strong>Explainable Fit &amp; Gap Diagnostics</strong> -- 4-factor scoring breakdown paired with "Why You Match" vs. "Potential Gap" checks.</sub>
    </td>
  </tr>
</table>

### 3. Government Command Center

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/07-government-command.png" alt="Government Command Center" width="100%" /><br />
      <sub><strong>Ministry Overview</strong> -- Track active civic challenges, incoming applications, AI matches, and pilot budget allocation.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/08-government-ai-match.png" alt="Government AI Evaluation Centerpiece" width="100%" /><br />
      <sub><strong>AI Evaluation Centerpiece</strong> -- Vector capability alignment linking departmental specs directly to top-ranked startup solvers.</sub>
    </td>
  </tr>
</table>

---

## Key Capabilities

| Module | What It Delivers | Source Reference |
|---|---|---|
| **Adaptive Motion System** | `gsap.matchMedia()` splits heavy desktop scroll-pinning and morph reveals from clean mobile fade-ins across viewports | [`Hero.jsx`](src/components/Herosection/Hero.jsx), [`SolutionSection.jsx`](src/components/SolutionSection/SolutionSection.jsx) |
| **Roll-Text Navigation** | Character-split GSAP hover stagger component for links and CTA buttons | [`RollText.jsx`](src/components/common/RollText.jsx) |
| **Dual Portal Switcher** | Instant toggle bar switching between Startup Dashboard (`/`) and Government Command Center (`/government`) | [`DashboardApp.jsx`](src/pitchgov/DashboardApp.jsx) |
| **Explainable AI Scoring** | Multi-factor scoring across Problem Fit, Technology Fit, Startup Stage, and Experience with explicit gap callouts | [`AIMatchingSection.jsx`](src/pitchgov/components/sections/AIMatchingSection.jsx), [`GovAIMatchCenterpiece.jsx`](src/pitchgov/components/government/sections/GovAIMatchCenterpiece.jsx) |
| **6-Stage Proposal Tracker** | Visual pipeline from `Submitted` -> `AI Screening` -> `Government Review` -> `Shortlisted` -> `Selected` -> `Funded` | [`ApplicationTimelineSection.jsx`](src/pitchgov/components/sections/ApplicationTimelineSection.jsx) |
| **Milestone & Alert Tools** | Grant disbursement progress bars (`Prototype -> Pilot -> Deployment`), interactive opportunity drawer, and notification center | [`ActiveProjectSection.jsx`](src/pitchgov/components/sections/ActiveProjectSection.jsx), [`OpportunityModal.jsx`](src/pitchgov/components/ui/OpportunityModal.jsx) |

> **Prototype Note:** All dashboard metrics, tenders, and AI match scores currently run against structured sample datasets in [`startupData.js`](src/pitchgov/data/startupData.js) and [`governmentData.js`](src/pitchgov/data/governmentData.js) spanning municipal waste, rural water telemetry, agritech crop diagnostics, and district healthcare workflows.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **UI Framework** | React &amp; React DOM | `^19.2.8` |
| **Bundler / Dev Server** | Vite | `^8.2.2` |
| **Animations** | GSAP (`ScrollTrigger`, `ScrollToPlugin`, `matchMedia`) | `^3.15.0` |
| **Smooth Scrolling** | Lenis (`lenis/react`) | `^1.3.26` |
| **Styling &amp; Icons** | Modular CSS, Styled Components (`^6.5.3`), Lucide React | `^1.43.0` |
| **Linting** | Oxlint | `^1.79.0` |

---

## Project Structure

```text
pitchtank/
├── docs/screenshots/              # Captured landing & portal previews
├── public/                        # Static favicon & emblem assets
├── src/
│   ├── assets/
│   │   ├── fonts/                 # Public Sans typography family
│   │   └── videos/                # Hero, workflow, AI match & impact media
│   ├── components/
│   │   ├── Preloader/             # Initial slicing preloader sequence
│   │   ├── navbar/                # Sticky adaptive header + RollText links
│   │   ├── Herosection/           # Full-bleed video hero & scroll badge
│   │   ├── ProblemSection/        # Procurement gap narrative & flow diagram
│   │   ├── SolutionSection/       # Dome reveal, 4-step workflow & marquee
│   │   ├── AIMatchingSection/     # Laser-drawn AI match diagram
│   │   ├── SectorsSection/        # Government vs. Startup sector cards
│   │   ├── ImpactSection/         # Animated impact video & stat counters
│   │   ├── CustomCursor/          # Magnetic physics cursor (desktop)
│   │   └── Footer/                # Brand tagline, navigation & links
│   ├── pitchgov/
│   │   ├── DashboardApp.jsx       # Dual-portal shell & route switcher
│   │   ├── data/                  # Structured Startup & Gov datasets
│   │   ├── hooks/                 # IntersectionObserver scroll reveal hook
│   │   ├── theme/                 # Centralized color tokens & CSS vars
│   │   └── components/
│   │       ├── layout/            # Startup portal sidebar & topbar
│   │       ├── sections/          # Metrics, AI fit, timeline & active pilot
│   │       ├── government/        # Gov Command Center sidebar, views & KPIs
│   │       └── ui/                # PitchgovLogo SVG, modals & alerts
│   ├── App.jsx                    # Page transition overlay & root shell
│   └── main.jsx                   # React 19 entry point
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/sussy-developer/pitchgov.git
cd pitchgov

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

### Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite HMR development server (`http://localhost:5173`) |
| `npm run build` | Bundle production build into `dist/` |
| `npm run lint` | Run `oxlint` static checks across `src/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

<div align="center">

```text
+-------------------------------------------------------------------+
|   Built to connect real civic challenges with ready builders.     |
+-------------------------------------------------------------------+
```

</div>
