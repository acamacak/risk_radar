# Risk Radar

A lightweight, AI-assisted project delivery prototype created for Careem's Program Manager application challenge.

Risk Radar is a guided workflow that monitors delivery issue updates against their previous state, flags potential risks, dependencies, and blockers early, and keeps a programme manager in control of what enters the RAID log.

## What the prototype demonstrates

- A RAID workspace with separate Issues, Risks, Assumptions, and Decisions registers
- A visible monitoring sequence that applies four fictional issue updates and reveals each material change
- AI proposals for new or worsening risks, dependencies, and blockers, grounded in the changed issue text
- Structured extraction of severity, owner, impacted milestone, evidence, likely impact, and recommended action
- A human review step where every AI proposal must be accepted or rejected
- Controlled write-back: only accepted proposals update Risks, while every Accept/Reject outcome is preserved in Decisions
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

This is intentionally a focused prototype, not a production monitoring platform. A production version would connect to approved delivery tools, persist register history, run scheduled or event-driven comparisons, and call an AI model through a constrained structured-output API. A RAG layer would retrieve relevant project rules, prior proposals, reviewer edits, and Accept/Reject decisions for each new analysis. Those outcomes would also support evaluation and prompt improvement; RAG itself would not automatically retrain the model.
