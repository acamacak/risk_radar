# Risk Radar

A lightweight, AI-assisted project delivery prototype created for Careem's Program Manager application challenge.

Risk Radar is a guided demo that compares current project updates with the prior reporting period, detects material delivery changes, and turns those signals into a concise programme brief: overall health, new or worsening risks, owners, impacted milestones, evidence, and recommended actions.

## What the prototype demonstrates

- A clear three-step workflow: review setup, update data, and inspect the generated risk brief
- A visible update sequence that compares four fictional prior/current records and reveals each detected change
- A focused brief with project health, top three risks, evidence, and immediate actions
- Structured extraction of severity, owner, milestone, likely impact, evidence, and next action
- A transparent cause-and-effect chain from source change to proposed PM action
- Human-in-the-loop controls and conservative AI guardrails

All project names, people, dates, and updates are fictional. The interface uses deterministic, precomputed sample outputs to demonstrate an LLM-ready workflow without exposing confidential data. **Update data** reveals the detected changes; **Run demo analysis** converts them into a prioritised brief. Neither interaction calls a live AI model.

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

This is intentionally a focused prototype, not a production monitoring platform. A production version would connect to approved sources, apply access controls and retention rules, log model decisions, and require programme-owner validation before updating the RAID log.
