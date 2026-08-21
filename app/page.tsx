"use client";

import { useState } from "react";

type Tab = "overview" | "updates" | "workflow";
type Risk = {
  id: string; severity: "Critical" | "High" | "Medium"; signal: "Worsening" | "New" | "Watching";
  title: string; type: string; owner: string; milestone: string; impact: string; evidence: string; action: string;
};

const risks: Risk[] = [
  {
    id: "R-017", severity: "Critical", signal: "Worsening", title: "Identity API delivery is unconfirmed", type: "Dependency",
    owner: "Maya Chen · Platform Lead", milestone: "Pilot launch · 12 Sep", impact: "5–7 day launch delay",
    evidence: "Last week: vendor committed to 28 Aug. This week: integration is still in QA and no revised date is confirmed.",
    action: "Escalate today. Ask the vendor for a dated recovery plan and prepare the existing v1 endpoint as a fallback by 30 Aug.",
  },
  {
    id: "R-021", severity: "High", signal: "New", title: "Compliance review has no assigned approver", type: "Blocker",
    owner: "Omar Rahman · Compliance", milestone: "Go-live approval · 18 Sep", impact: "Approval window at risk",
    evidence: "Current steering notes say the regional approver moved teams. No replacement owner is named; review SLA is five working days.",
    action: "Confirm a replacement approver before the 29 Aug steering call and pre-book the review slot for 11 Sep.",
  },
  {
    id: "R-019", severity: "Medium", signal: "Worsening", title: "Arabic copy is three days behind plan", type: "Schedule",
    owner: "Nadia Ali · Content Lead", milestone: "UAT start · 8 Sep", impact: "Reduced UAT coverage",
    evidence: "Completion moved from 80% to 72% after 18 strings were reopened. Reviewer capacity remains at 50% through Friday.",
    action: "Split must-have and follow-on copy, add a second reviewer for two days, and protect critical UAT journeys first.",
  },
  {
    id: "R-014", severity: "Medium", signal: "Watching", title: "Support readiness depends on final runbook", type: "Dependency",
    owner: "Leila Haddad · Ops Lead", milestone: "Support training · 10 Sep", impact: "Training may shift 2 days",
    evidence: "Runbook structure is approved, but the incident escalation path cannot be finalized until the vendor SLA is signed.",
    action: "Proceed with product training and isolate the SLA section for a late update. Recheck on 2 Sep.",
  },
];

const updates = [
  { source: "Vendor update", owner: "Maya Chen", tag: "Worsening", prior: "Identity API v2 remains on track for QA handoff by 28 Aug.", current: "API v2 is still in vendor QA. Two defects are open and a revised handoff date is not confirmed.", finding: "Commitment changed from dated to unconfirmed; pilot has no buffer." },
  { source: "Steering notes", owner: "Omar Rahman", tag: "New", prior: "Regional compliance review planned for week of 9 Sep.", current: "Current approver moved teams. Replacement owner not yet assigned; standard SLA is five working days.", finding: "New owner gap threatens the approval window." },
  { source: "Content tracker", owner: "Nadia Ali", tag: "Worsening", prior: "Arabic localization at 80%; final review due 30 Aug.", current: "Arabic localization at 72% after 18 reopened strings. Reviewer available at 50% capacity.", finding: "Progress reversed while review capacity fell." },
  { source: "Operations sync", owner: "Leila Haddad", tag: "Watching", prior: "Support runbook draft started; training booked for 10 Sep.", current: "Runbook approved except escalation path, which depends on unsigned vendor SLA.", finding: "Dependency is visible, but the milestone remains recoverable." },
];

const actions = [
  ["Today · 16:00", "Maya Chen", "Secure a dated Identity API recovery plan and fallback decision."],
  ["Before steering", "Omar Rahman", "Assign a compliance approver and hold the review slot."],
  ["Within 48 hours", "Nadia Ali", "Re-scope Arabic copy and add temporary review capacity."],
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("overview");
  const [selected, setSelected] = useState<Risk>(risks[0]);
  const [running, setRunning] = useState(false);
  const [fresh, setFresh] = useState(false);

  const runAnalysis = () => {
    if (running) return;
    setRunning(true); setFresh(false);
    window.setTimeout(() => { setRunning(false); setFresh(true); }, 1200);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Risk Radar home"><span className="brand-mark">R</span><span>Risk Radar</span><span className="prototype">AI-assisted delivery intelligence</span></a>
        <div className="top-actions"><span className="dummy"><i /> Dummy data only</span><button className="run-button" onClick={runAnalysis} disabled={running}><span>{running ? "◌" : "↗"}</span>{running ? "Analysing updates…" : fresh ? "Analysis refreshed" : "Run analysis"}</button></div>
      </header>

      <section className="project-bar" id="top">
        <div><p className="eyebrow">ACTIVE PROGRAMME</p><h1>Orion Wallet Migration</h1></div>
        <div className="project-meta"><span><small>Reporting period</small>Week 6 of 12</span><span><small>Last analysed</small>{fresh ? "Just now" : "28 Aug · 09:42"}</span><span><small>Sources compared</small>4 updates</span></div>
      </section>

      <nav className="tabs" aria-label="Risk Radar views">
        {(["overview", "updates", "workflow"] as Tab[]).map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "overview" ? "Executive overview" : item === "updates" ? "Update comparison" : "How it works"}</button>)}
      </nav>

      {tab === "overview" && <Overview selected={selected} setSelected={setSelected} />}
      {tab === "updates" && <UpdateComparison />}
      {tab === "workflow" && <Workflow />}

      <footer><span>Decision support, not autonomous decision-making.</span><span>Prototype for Careem · Program Manager challenge · All names and data are fictional</span></footer>
    </main>
  );
}

function Overview({ selected, setSelected }: { selected: Risk; setSelected: (risk: Risk) => void }) {
  return <div className="view overview-view">
    <section className="summary-grid">
      <article className="health-card">
        <div className="health-top"><div><p className="kicker light">PROJECT HEALTH</p><h2>Amber</h2></div><span className="health-score">68<small>/100</small></span></div>
        <div className="meter"><span /></div><p className="health-change"><b>↓ 8 points</b> since last week · driven by API and approval uncertainty</p>
        <div className="metric-row"><span><b>4</b> active risks</span><span><b>1</b> blocker</span><span><b>2</b> worsening</span><span><b>3</b> actions</span></div>
      </article>
      <article className="actions-card card">
        <div className="card-title"><div><p className="kicker">NEXT 48 HOURS</p><h2>Immediate actions</h2></div><span className="badge neutral">3 owners</span></div>
        <ol className="action-list">{actions.map(([time, owner, text], index) => <li key={text}><span className="action-num">0{index + 1}</span><div><p>{text}</p><small>{time} · {owner}</small></div></li>)}</ol>
      </article>
    </section>

    <section className="risk-workbench card">
      <div className="card-title workbench-title"><div><p className="kicker">PRIORITY VIEW</p><h2>Risks requiring attention</h2></div><div className="legend"><span><i className="dot critical-dot" />Critical</span><span><i className="dot high-dot" />High</span><span><i className="dot medium-dot" />Medium</span></div></div>
      <div className="workbench-grid">
        <div className="risk-list">
          {risks.map((risk) => <button key={risk.id} className={`risk-row ${selected.id === risk.id ? "selected" : ""}`} onClick={() => setSelected(risk)} aria-pressed={selected.id === risk.id}>
            <span className={`severity ${risk.severity.toLowerCase()}`}>{risk.severity}</span><span className="risk-main"><small>{risk.signal} · {risk.type}</small><b>{risk.title}</b><em>{risk.owner}<i />{risk.milestone}</em></span><span className="chevron">›</span>
          </button>)}
        </div>
        <article className="risk-detail" aria-live="polite">
          <div className="detail-head"><div><span className={`severity ${selected.severity.toLowerCase()}`}>{selected.severity}</span><span className="risk-id">{selected.id}</span></div><span className="signal-chip">{selected.signal}</span></div>
          <h3>{selected.title}</h3>
          <div className="detail-meta"><span><small>Owner</small>{selected.owner}</span><span><small>Impacted milestone</small>{selected.milestone}</span><span><small>Likely impact</small>{selected.impact}</span></div>
          <div className="evidence"><p className="kicker">EVIDENCE FROM UPDATES</p><blockquote>“{selected.evidence}”</blockquote></div>
          <div className="recommendation"><span>↗</span><div><p className="kicker">RECOMMENDED ACTION</p><p>{selected.action}</p></div></div>
        </article>
      </div>
    </section>

    <section className="milestones card">
      <div className="card-title"><div><p className="kicker">FORWARD VIEW</p><h2>Impacted milestones</h2></div><span className="badge neutral">Next 21 days</span></div>
      <div className="timeline"><div className="timeline-line" /><Milestone date="08 Sep" title="UAT start" status="At risk" tone="medium" /><Milestone date="10 Sep" title="Support training" status="Watching" tone="watch" /><Milestone date="12 Sep" title="Pilot launch" status="Critical" tone="critical" /><Milestone date="18 Sep" title="Go-live approval" status="At risk" tone="high" /></div>
    </section>
  </div>;
}

function Milestone({ date, title, status, tone }: { date: string; title: string; status: string; tone: string }) {
  return <div className={`milestone ${tone}`}><span className="milestone-dot" /><small>{date}</small><b>{title}</b><em>{status}</em></div>;
}

function UpdateComparison() {
  const [filter, setFilter] = useState("All signals");
  const visible = filter === "All signals" ? updates : updates.filter((u) => u.tag === filter);
  return <div className="view updates-view">
    <section className="view-intro"><div><p className="kicker">CHANGE DETECTION</p><h2>What changed since last week?</h2><p>Four fictional source updates are compared side by side. Risk Radar highlights delivery-relevant changes; a programme owner validates every output.</p></div><div className="filters">{["All signals", "New", "Worsening", "Watching"].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "active" : ""}>{item}</button>)}</div></section>
    <div className="comparison-header"><span>Source</span><span>Previous update · 21 Aug</span><span>Current update · 28 Aug</span><span>Detected signal</span></div>
    <div className="comparison-list">{visible.map((update) => <article className="comparison-row" key={update.source}>
      <div className="source-cell"><span className="source-icon">{update.source.charAt(0)}</span><b>{update.source}</b><small>Owner · {update.owner}</small></div>
      <p className="update-copy prior">{update.prior}</p><p className="update-copy current">{update.current}</p>
      <div className="finding"><span className={`signal-chip ${update.tag.toLowerCase()}`}>{update.tag}</span><p>{update.finding}</p></div>
    </article>)}</div>
    <aside className="human-note"><span>✓</span><div><b>Human-in-the-loop by design</b><p>The workflow proposes risks and actions. A programme owner confirms severity, ownership and escalation before anything enters the RAID log.</p></div></aside>
  </div>;
}

function Workflow() {
  return <div className="view workflow-view">
    <section className="view-intro"><div><p className="kicker">LIGHTWEIGHT BY DESIGN</p><h2>From scattered updates to focused action</h2><p>This prototype uses deterministic dummy outputs to demonstrate an LLM-ready workflow. No confidential data, live integrations, or API key is required.</p></div><span className="workflow-time">Designed for a weekly PM cadence</span></section>
    <div className="workflow-steps">
      <WorkflowStep n="01" title="Collect" label="Input" text="Bring Jira-like updates, meeting notes, dependency dates and owner comments into one review set." tags={["4 sources", "Dummy JSON"]} />
      <WorkflowStep n="02" title="Compare" label="Change detection" text="Match each item to its previous update and isolate changed dates, confidence, ownership and status." tags={["Prior vs current", "Evidence retained"]} />
      <WorkflowStep n="03" title="Reason" label="AI assist" text="Classify new or worsening risks, infer milestone impact and draft a proportionate response." tags={["Structured prompt", "JSON output"]} />
      <WorkflowStep n="04" title="Validate" label="PM decision" text="A programme owner reviews every signal before publishing health, actions or RAID updates." tags={["Human approval", "Audit trail"]} />
    </div>
    <section className="method-grid">
      <article className="card method-card"><p className="kicker">OUTPUT CONTRACT</p><h3>Every signal must be actionable</h3><div className="schema"><span>type</span><span>severity</span><span>owner</span><span>milestone</span><span>evidence</span><span>recommended_action</span></div><p className="method-copy">The prompt requires evidence from the source text, rejects unsupported assumptions, and marks missing owners instead of inventing them.</p></article>
      <article className="card prompt-card"><p className="kicker">CORE INSTRUCTION</p><h3>Reason conservatively</h3><blockquote>Compare current updates against prior updates. Flag only material changes that could affect delivery. For each signal, cite evidence, name the owner only when stated, identify the milestone, and recommend the smallest useful next action. If evidence is insufficient, return “needs review”.</blockquote><div className="guardrails"><span>✓ No confidential data</span><span>✓ No autonomous escalation</span><span>✓ PM validates output</span></div></article>
    </section>
  </div>;
}

function WorkflowStep({ n, title, label, text, tags }: { n: string; title: string; label: string; text: string; tags: string[] }) {
  return <article className="workflow-step"><div className="step-number">{n}</div><p className="kicker">{label}</p><h3>{title}</h3><p>{text}</p><div>{tags.map((tag) => <span key={tag}>{tag}</span>)}</div></article>;
}
