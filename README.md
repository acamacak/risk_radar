# Risk Radar

A lightweight, AI-assisted project delivery prototype created for Careem's Program Manager application challenge.

Risk Radar compares current project updates with the prior reporting period, detects material delivery changes, and turns those signals into a concise programme view: overall health, new or worsening risks, blockers, dependencies, owners, impacted milestones, evidence, and recommended actions.

## What the prototype demonstrates

- An executive overview with health score, top risks, immediate actions, and impacted milestones
- A side-by-side comparison of fictional prior and current updates
- Structured extraction of severity, owner, milestone, likely impact, evidence, and next action
- A transparent four-step workflow: collect, compare, reason, validate
- Human-in-the-loop controls and conservative AI guardrails

All project names, people, dates, and updates are fictional. The interface uses deterministic sample outputs to demonstrate an LLM-ready workflow without requiring an API key or exposing confidential data.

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
