# Risk Radar

A lightweight, AI-assisted project delivery prototype created for Careem's Program Manager application challenge.

Risk Radar is a guided demo that compares current project updates with the prior reporting period, detects material delivery changes, and turns those signals into a concise programme brief: overall health, new or worsening risks, owners, impacted milestones, evidence, and recommended actions.

## What the prototype demonstrates

- A clear three-step story: read the updates, detect meaningful change, prepare a PM-validated risk brief
- A readable card comparison of fictional prior and current updates
- A focused brief with project health, top three risks, evidence, and immediate actions
- Structured extraction of severity, owner, milestone, likely impact, evidence, and next action
- A transparent four-step workflow: collect, compare, reason, validate
- Human-in-the-loop controls and conservative AI guardrails

All project names, people, dates, and updates are fictional. The interface uses deterministic, precomputed sample outputs to demonstrate an LLM-ready workflow without requiring an API key or exposing confidential data. The **Run demo analysis** interaction demonstrates the experience; it does not call a live AI model.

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
