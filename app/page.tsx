"use client";

import { useState } from "react";

type View = "guide" | "sources" | "results";
type Risk = {
  id: string;
  severity: "Critical" | "High" | "Medium";
  signal: "Worsening" | "New";
  title: string;
  type: string;
  owner: string;
  milestone: string;
  impact: string;
  evidence: string;
  action: string;
};

const updates = [
  {
    source: "Vendor update",
    owner: "Maya Chen · Platform Lead",
    signal: "Worsening",
    prior: "Identity API v2 remains on track for QA handoff by 28 Aug.",
    current: "API v2 is still in vendor QA. Two defects are open and a revised handoff date is not confirmed.",
    finding: "A dated commitment became unconfirmed, leaving the pilot without schedule buffer.",
  },
  {
    source: "Steering notes",
    owner: "Omar Rahman · Compliance",
    signal: "New",
    prior: "Regional compliance review planned for the week of 9 Sep.",
    current: "The approver moved teams. A replacement owner is not assigned; the review SLA is five working days.",
    finding: "A new ownership gap puts the approval window at risk.",
  },
  {
    source: "Content tracker",
    owner: "Nadia Ali · Content Lead",
    signal: "Worsening",
    prior: "Arabic localization is 80% complete; final review is due 30 Aug.",
    current: "Completion fell to 72% after 18 strings reopened. Reviewer capacity is limited to 50%.",
    finding: "Progress reversed while review capacity decreased.",
  },
  {
    source: "Operations sync",
    owner: "Leila Haddad · Ops Lead",
    signal: "Watching",
    prior: "Support runbook started; training remains booked for 10 Sep.",
    current: "The runbook is approved except for the escalation path, which depends on the unsigned vendor SLA.",
    finding: "The dependency is visible, but the training milestone remains recoverable.",
  },
];

const risks: Risk[] = [
  {
    id: "R-017",
    severity: "Critical",
    signal: "Worsening",
    title: "Identity API delivery is unconfirmed",
    type: "Dependency",
    owner: "Maya Chen · Platform Lead",
    milestone: "Pilot launch · 12 Sep",
    impact: "Potential 5–7 day launch delay",
    evidence: "Last week the vendor committed to 28 Aug. This week the API is still in QA and no revised date is confirmed.",
    action: "Request a dated recovery plan today and prepare the existing v1 endpoint as a fallback by 30 Aug.",
  },
  {
    id: "R-021",
    severity: "High",
    signal: "New",
    title: "Compliance review has no assigned approver",
    type: "Blocker",
    owner: "Omar Rahman · Compliance",
    milestone: "Go-live approval · 18 Sep",
    impact: "Approval window at risk",
    evidence: "The regional approver moved teams. No replacement is named and the normal review SLA is five working days.",
    action: "Confirm a replacement approver before the next steering call and reserve the review slot for 11 Sep.",
  },
  {
    id: "R-019",
    severity: "Medium",
    signal: "Worsening",
    title: "Arabic copy is three days behind plan",
    type: "Schedule",
    owner: "Nadia Ali · Content Lead",
    milestone: "UAT start · 8 Sep",
    impact: "Reduced UAT coverage",
    evidence: "Completion moved from 80% to 72% after 18 strings reopened, while reviewer capacity remains at 50%.",
    action: "Protect critical UAT journeys first, split follow-on copy, and add a second reviewer for two days.",
  },
];

const actions = [
  { timing: "Today · 16:00", owner: "Maya Chen", text: "Secure an Identity API recovery plan and fallback decision." },
  { timing: "Before steering", owner: "Omar Rahman", text: "Assign a compliance approver and reserve the review slot." },
  { timing: "Within 48 hours", owner: "Nadia Ali", text: "Re-scope Arabic copy and add temporary review capacity." },
];

export default function Home() {
  const [view, setView] = useState<View>("guide");
  const [running, setRunning] = useState(false);
  const [analysed, setAnalysed] = useState(false);
  const [openRisk, setOpenRisk] = useState(risks[0].id);

  const runDemo = () => {
    if (running) return;
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      setAnalysed(true);
      setView("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1400);
  };

  return (
    <main className="site-shell">
      <header className="site-header">
        <button className="brand" onClick={() => setView("guide")} aria-label="Go to Risk Radar introduction">
          <span className="brand-mark">R</span>
          <span>Risk Radar</span>
        </button>
        <nav className="main-nav" aria-label="Demo sections">
          <NavButton active={view === "guide"} onClick={() => setView("guide")}>How it works</NavButton>
          <NavButton active={view === "sources"} onClick={() => setView("sources")}>Sample updates</NavButton>
          <NavButton active={view === "results"} onClick={() => setView("results")}>Risk brief</NavButton>
        </nav>
        <span className="demo-badge"><i /> Interactive demo · fictional data</span>
      </header>

      {view === "guide" && <Guide running={running} runDemo={runDemo} />}
      {view === "sources" && <Sources runDemo={runDemo} running={running} />}
      {view === "results" && (
        <Results
          analysed={analysed}
          running={running}
          runDemo={runDemo}
          openRisk={openRisk}
          setOpenRisk={setOpenRisk}
        />
      )}

      <footer className="site-footer">
        <span>Prototype for the Careem Program Manager challenge</span>
        <span>Decision support · PM validates every output</span>
      </footer>
    </main>
  );
}

function NavButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button className={active ? "active" : ""} onClick={onClick} aria-pressed={active}>{children}</button>;
}

function Guide({ running, runDemo }: { running: boolean; runDemo: () => void }) {
  return <div className="page guide-page">
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">AI-ASSISTED DELIVERY INTELLIGENCE</p>
        <h1>Turn weekly updates into an early-warning brief.</h1>
        <p className="hero-lede">Risk Radar compares this week&apos;s project updates with the previous reporting period, highlights material changes, and proposes focused actions for a programme manager to validate.</p>
        <div className="hero-actions">
          <button className="primary-button" onClick={runDemo} disabled={running}>
            <span>{running ? "◌" : "→"}</span>{running ? "Comparing four updates…" : "Run demo analysis"}
          </button>
          <span className="helper-text">Takes 2 seconds · no API key required</span>
        </div>
        <aside className="disclosure"><b>What is real in this prototype?</b><span>The interaction and decision workflow. The data and analysis results are precomputed and fictional.</span></aside>
      </div>

      <article className="process-card">
        <p className="section-label">WHAT HAPPENS AFTER YOU CLICK</p>
        <ol>
          <li><span>1</span><div><b>Read the updates</b><p>Four current notes are paired with their previous versions.</p></div></li>
          <li><span>2</span><div><b>Detect meaningful change</b><p>Dates, ownership, confidence and delivery impact are compared.</p></div></li>
          <li><span>3</span><div><b>Prepare a risk brief</b><p>AI proposes risks and actions; a PM reviews the evidence.</p></div></li>
        </ol>
      </article>
    </section>

    <section className="plain-section">
      <div className="section-heading">
        <div><p className="section-label">SIMPLE INPUT</p><h2>Four fictional project updates</h2></div>
        <span className="section-note">Orion Wallet Migration · Week 6 of 12</span>
      </div>
      <div className="source-preview-grid">
        {updates.map((update) => <article className="source-preview" key={update.source}>
          <div className="source-preview-head"><span>{update.source.charAt(0)}</span><small>{update.signal}</small></div>
          <h3>{update.source}</h3><p>{update.current}</p><em>{update.owner}</em>
        </article>)}
      </div>
    </section>

    <section className="value-strip">
      <div><span>01</span><b>Compare, not summarize</b><p>The workflow looks for changes between reporting periods.</p></div>
      <div><span>02</span><b>Keep the evidence</b><p>Every proposed risk points back to a source update.</p></div>
      <div><span>03</span><b>Leave decisions to the PM</b><p>Nothing is escalated or added to a RAID log automatically.</p></div>
    </section>
  </div>;
}

function Sources({ runDemo, running }: { runDemo: () => void; running: boolean }) {
  return <div className="page sources-page">
    <PageIntro
      label="STEP 1 · SAMPLE INPUT"
      title="See exactly what is being compared."
      text="Each card shows one fictional source update from the previous and current reporting period. The green panel explains the change Risk Radar would send to the reasoning step."
      action={<button className="primary-button compact" onClick={runDemo} disabled={running}>{running ? "Comparing…" : "Run demo analysis"}</button>}
    />
    <div className="update-stack">
      {updates.map((update, index) => <article className="update-card" key={update.source}>
        <div className="update-source">
          <span className="source-number">0{index + 1}</span>
          <div><h2>{update.source}</h2><p>{update.owner}</p></div>
          <span className={`signal ${update.signal.toLowerCase()}`}>{update.signal}</span>
        </div>
        <div className="comparison">
          <div><p className="section-label muted">PREVIOUS · 21 AUG</p><p>{update.prior}</p></div>
          <span className="comparison-arrow">→</span>
          <div><p className="section-label">CURRENT · 28 AUG</p><p>{update.current}</p></div>
        </div>
        <div className="detected-change"><span>Detected change</span><p>{update.finding}</p></div>
      </article>)}
    </div>
    <aside className="human-check"><span>✓</span><div><b>Human-in-the-loop by design</b><p>A programme manager confirms severity, ownership and escalation before a proposed signal becomes part of the RAID log.</p></div></aside>
  </div>;
}

function Results({ analysed, running, runDemo, openRisk, setOpenRisk }: { analysed: boolean; running: boolean; runDemo: () => void; openRisk: string; setOpenRisk: (id: string) => void }) {
  return <div className="page results-page">
    <PageIntro
      label={analysed ? "STEP 3 · ANALYSIS COMPLETE" : "PRECOMPUTED DEMO RESULT"}
      title="Early-warning brief for Orion Wallet Migration"
      text="The brief prioritizes what needs a decision now. Open any risk to review the source evidence, impacted milestone and recommended action."
      action={<button className="secondary-button" onClick={runDemo} disabled={running}>{running ? "Re-running…" : analysed ? "Run again" : "Run guided demo"}</button>}
    />

    <section className="summary-cards" aria-label="Project summary">
      <article className="summary-card health"><p>Overall health</p><strong>Amber</strong><span>68 / 100 · down 8 points</span></article>
      <article className="summary-card"><p>Priority signals</p><strong>3</strong><span>1 critical · 1 new blocker</span></article>
      <article className="summary-card"><p>Immediate actions</p><strong>3</strong><span>Across three accountable owners</span></article>
    </section>

    <section className="results-layout">
      <div className="risk-section">
        <div className="section-heading simple"><div><p className="section-label">TOP RISKS</p><h2>What needs attention</h2></div></div>
        <div className="risk-stack">
          {risks.map((risk) => {
            const isOpen = risk.id === openRisk;
            return <article className={`risk-card ${isOpen ? "open" : ""}`} key={risk.id}>
              <button className="risk-trigger" onClick={() => setOpenRisk(isOpen ? "" : risk.id)} aria-expanded={isOpen}>
                <span className={`severity ${risk.severity.toLowerCase()}`}>{risk.severity}</span>
                <span className="risk-title"><small>{risk.signal} · {risk.type}</small><b>{risk.title}</b><em>{risk.owner} · {risk.milestone}</em></span>
                <span className="expand-icon">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen ? <div className="risk-body">
                <dl><div><dt>Likely impact</dt><dd>{risk.impact}</dd></div><div><dt>Evidence</dt><dd>{risk.evidence}</dd></div></dl>
                <div className="recommended"><span>→</span><div><small>RECOMMENDED ACTION</small><p>{risk.action}</p></div></div>
              </div> : null}
            </article>;
          })}
        </div>
      </div>

      <aside className="action-panel">
        <p className="section-label light">NEXT 48 HOURS</p>
        <h2>Immediate actions</h2>
        <ol>{actions.map((action, index) => <li key={action.text}><span>0{index + 1}</span><div><b>{action.text}</b><p>{action.timing} · {action.owner}</p></div></li>)}</ol>
        <div className="pm-note"><b>PM decision point</b><p>Validate the evidence, confirm owners and decide which items enter the RAID log.</p></div>
      </aside>
    </section>
  </div>;
}

function PageIntro({ label, title, text, action }: { label: string; title: string; text: string; action: React.ReactNode }) {
  return <section className="page-intro"><div><p className="eyebrow">{label}</p><h1>{title}</h1><p>{text}</p></div>{action}</section>;
}
