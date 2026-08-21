# Risk Radar

A lightweight, AI-assisted project delivery prototype created for Careem's Program Manager application challenge.

Risk Radar is a guided workflow that monitors delivery issue updates against their previous state, flags potential risks, dependencies, and blockers early, and keeps a programme manager in control of what enters the RAID log.

## What the prototype demonstrates

- A working programme workspace with existing Issues, Risks, and a consolidated RAID log
- A visible monitoring sequence that applies four fictional issue updates and reveals each material change
- AI proposals for new or worsening risks, dependencies, and blockers, grounded in the changed issue text
- Structured extraction of severity, owner, impacted milestone, evidence, likely impact, and recommended action
- A human review step where every AI proposal must be accepted or rejected
- Controlled write-back: only accepted proposals update the Risk register and RAID log
- A full reset that restores the original issues and risks for repeatable evaluation

All project names, people, dates, and updates are fictional. The interface uses deterministic, precomputed sample outputs to demonstrate an LLM-ready workflow without exposing confidential data. **Update 4 issues** simulates new status data arriving. **Run AI analysis** opens a review queue of grounded proposals. The reviewer accepts or rejects each proposal before applying approved changes. No interaction calls a live AI model.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

Import the GitHub repository into Vercel and accept the detected Next.js defaults. No environment variables, external services, or API keys are required.

## Implementation

- Next.js App Router
- React and TypeScript
- Responsive CSS
- Static fictional dataset

This is intentionally a focused prototype, not a production monitoring platform. A production version would connect to approved delivery tools, persist issue and RAID history, run scheduled or event-driven comparisons, use an AI model through a constrained structured-output API, monitor model quality and reliability, and preserve every human decision in an audit trail.
