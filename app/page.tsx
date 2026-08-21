"use client";

import { useState } from "react";

type View = "overview" | "updates" | "results";
type UpdateSignal = "Worsening" | "New" | "Watching";
type Update = {
  source: string;
  owner: string;
  signal: UpdateSignal;
  category: string;
  prior: string;
  current: string;
  finding: string;
};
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

const updates: Update[] = [
  {
    source: "Vendor update",
    owner: "Maya Chen · Platform Lead",
    signal: "Worsening",
    category: "Date & dependency",
    prior: "Identity API v2 remains on track for QA handoff by 28 Aug.",
    current: "API v2 is still in vendor QA. Two defects are open and a revised handoff date is not confirmed.",
    finding: "A dated commitment became unconfirmed, leaving the pilot without schedule buffer.",
  },
  {
    source: "Steering notes",
    owner: "Omar Rahman · Compliance",
    signal: "New",
    category: "Ownership",
    prior: "Regional compliance review planned for the week of 9 Sep.",
    current: "The approver moved teams. A replacement owner is not assigned; the review SLA is five working days.",
    finding: "A new ownership gap puts the approval window at risk.",
  },
  {
    source: "Content tracker",
    owner: "Nadia Ali · Content Lead",
    signal: "Worsening",
    category: "Progress & capacity",
    prior: "Arabic localization is 80% complete; final review is due 30 Aug.",
    current: "Completion fell to 72% after 18 strings reopened. Reviewer capacity is limited to 50%.",
    finding: "Progress reversed while review capacity decreased.",
  },
  {
    source: "Operations sync",
    owner: "Leila Haddad · Ops Lead",
    signal: "Watching",
    category: "Dependency",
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

const steps: Array<{ id: View; number: string; title: string; detail: string }> = [
  { id: "overview", number: "1", title: "Review setup", detail: "Project and sources" },
  { id: "updates", number: "2", title: "Update data", detail: "Detect changes" },
  { id: "results", number: "3", title: "Risk brief", detail: "Review actions" },
];

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [processedCount, setProcessedCount] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [analysed, setAnalysed] = useState(false);
  const [openRisk, setOpenRisk] = useState(risks[0].id);

  const goTo = (nextView: View) => {
    if (nextView === "results" && !analysed) return;
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateData = () => {
    if (updating) return;
    setView("updates");
    setProcessedCount(0);
    setUpdated(false);
    setAnalysed(false);
    setUpdating(true);

    updates.forEach((_, index) => {
      window.setTimeout(() => {
        setProcessedCount(index + 1);
        if (index === updates.length - 1) {
          setUpdating(false);
          setUpdated(true);
        }
      }, 450 * (index + 1));
    });
  };

  const runAnalysis = () => {
    if (!updated || analysing) return;
    setAnalysing(true);
    window.setTimeout(() => {
      setAnalysing(false);
      setAnalysed(true);
      setView("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 900);
  };

  const resetDemo = () => {
    setView("overview");
    setProcessedCount(0);
    setUpdating(false);
    setUpdated(false);
    setAnalysing(false);
    setAnalysed(false);
    setOpenRisk(risks[0].id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="app-frame">
      <aside className="sidebar">
        <button className="brand" onClick={() => goTo("overview")} aria-label="Open Risk Radar overview">
          <span className="brand-mark">RR</span>
          <span><b>Risk Radar</b><small>Delivery workspace</small></span>
        </button>

        <nav className="step-nav" aria-label="Demo workflow">
          {steps.map((step, index) => {
            const active = view === step.id;
            const complete = (step.id === "overview" && view !== "overview") || (step.id === "updates" && updated) || (step.id === "results" && analysed);
            const disabled = step.id === "results" && !analysed;
            return (
              <button
                key={step.id}
                className={`${active ? "active" : ""} ${complete ? "complete" : ""}`}
                onClick={() => goTo(step.id)}
                disabled={disabled}
                aria-current={active ? "step" : undefined}
              >
                <span className="step-number">{complete && !active ? "✓" : step.number}</span>
                <span><b>{step.title}</b><small>{step.detail}</small></span>
                {index < steps.length - 1 ? <i aria-hidden="true" /> : null}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-note">
          <span className="status-dot" />
          <div><b>Demo dataset</b><small>All names and data are fictional</small></div>
        </div>
      </aside>

      <section className="workspace">
        <header className="workspace-header">
          <div className="project-context">
            <span className="project-icon">OW</span>
            <div><b>Orion Wallet Migration</b><small>Week 6 of 12 · Reporting period ending 28 Aug</small></div>
          </div>
          <span className="workspace-state"><i /> Demo workspace</span>
        </header>

        <div className="workspace-content">
          {view === "overview" ? <Overview goToUpdates={() => goTo("updates")} /> : null}
          {view === "updates" ? (
            <DataUpdates
              processedCount={processedCount}
              updating={updating}
              updated={updated}
              analysing={analysing}
              updateData={updateData}
              runAnalysis={runAnalysis}
            />
          ) : null}
          {view === "results" ? <Results openRisk={openRisk} setOpenRisk={setOpenRisk} resetDemo={resetDemo} /> : null}
        </div>
      </section>
    </main>
  );
}

function Overview({ goToUpdates }: { goToUpdates: () => void }) {
  return (
    <div className="screen overview-screen">
      <ScreenHeader
        eyebrow="Weekly delivery review"
        title="Four project updates are ready to process"
        text="Review the source set, update the reporting period, then generate an evidence-backed risk brief."
        action={<button className="primary-button" onClick={goToUpdates}>Review source updates <span>→</span></button>}
      />

      <section className="overview-grid">
        <article className="panel source-panel">
          <div className="panel-heading">
            <div><h2>Source readiness</h2><p>Current reporting period · 28 Aug</p></div>
            <span className="ready-count">4 / 4 ready</span>
          </div>
          <div className="source-list">
            {updates.map((update, index) => (
              <div className="source-row" key={update.source}>
                <span className="source-avatar">{index + 1}</span>
                <div><b>{update.source}</b><small>{update.owner}</small></div>
                <span className="ready-label"><i /> Ready</span>
              </div>
            ))}
          </div>
        </article>

        <aside className="panel run-panel">
          <div><p className="panel-label">THIS REVIEW</p><h2>What will happen</h2></div>
          <ol>
            <li><span>1</span><div><b>Update the source records</b><p>Load the four current notes into the review set.</p></div></li>
            <li><span>2</span><div><b>Detect material changes</b><p>Compare dates, ownership, progress and dependencies.</p></div></li>
            <li><span>3</span><div><b>Review the risk brief</b><p>Validate evidence and proposed next actions.</p></div></li>
          </ol>
        </aside>
      </section>

      <section className="context-strip" aria-label="Review context">
        <div><small>Previous snapshot</small><b>21 Aug</b></div>
        <div><small>Current snapshot</small><b>28 Aug</b></div>
        <div><small>Milestones in scope</small><b>3</b></div>
        <div><small>Decision owner</small><b>Programme Manager</b></div>
      </section>
    </div>
  );
}

function DataUpdates({ processedCount, updating, updated, analysing, updateData, runAnalysis }: {
  processedCount: number;
  updating: boolean;
  updated: boolean;
  analysing: boolean;
  updateData: () => void;
  runAnalysis: () => void;
}) {
  const progress = (processedCount / updates.length) * 100;
  const headerAction = updated ? (
    <button className="primary-button" onClick={runAnalysis} disabled={analysing}>
      {analysing ? "Preparing risk brief…" : "Run demo analysis"}<span>→</span>
    </button>
  ) : (
    <button className="primary-button" onClick={updateData} disabled={updating}>
      {updating ? `Updating ${processedCount} of ${updates.length}…` : "Update data"}<span>{updating ? "↻" : "↓"}</span>
    </button>
  );

  return (
    <div className="screen updates-screen">
      <ScreenHeader
        eyebrow="Data update"
        title={updated ? "Project data updated" : "Load the latest reporting-period updates"}
        text={updated ? "Four inputs were compared with the previous snapshot. Detected changes are now ready for analysis." : "The current notes are visible below. Update the dataset to reveal what changed since 21 Aug."}
        action={headerAction}
      />

      <section className={`update-progress ${updated ? "complete" : ""}`} aria-live="polite">
        <div><span>{updated ? "Update complete" : updating ? "Updating source records" : "Ready to update"}</span><b>{processedCount} / {updates.length} processed</b></div>
        <div className="progress-track"><i style={{ width: `${progress}%` }} /></div>
        {updated ? <p>3 material delivery signals detected · 1 dependency remains on watch</p> : null}
      </section>

      <div className="update-list">
        {updates.map((update, index) => {
          const processed = index < processedCount;
          const active = updating && index === processedCount;
          return (
            <article className={`update-record ${processed ? "processed" : ""} ${active ? "processing" : ""}`} key={update.source}>
              <div className="record-header">
                <span className="source-avatar">{index + 1}</span>
                <div className="record-title"><h2>{update.source}</h2><p>{update.owner}</p></div>
                {processed ? <span className={`signal ${update.signal.toLowerCase()}`}>{update.signal}</span> : <span className="pending-label">{active ? "Processing…" : "Ready"}</span>}
              </div>
              <div className="record-comparison">
                <div><small>PREVIOUS · 21 AUG</small><p>{update.prior}</p></div>
                <span className="compare-arrow">→</span>
                <div><small>CURRENT · 28 AUG</small><p>{update.current}</p></div>
              </div>
              {processed ? (
                <div className="change-result">
                  <span><i /> Detected change</span>
                  <div><small>{update.category}</small><p>{update.finding}</p></div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

    </div>
  );
}

function Results({ openRisk, setOpenRisk, resetDemo }: { openRisk: string; setOpenRisk: (id: string) => void; resetDemo: () => void }) {
  return (
    <div className="screen results-screen">
      <ScreenHeader
        eyebrow="Risk brief · Generated 09:42"
        title="Three risks require programme attention"
        text="Review the evidence and proposed response before approving any RAID update or escalation."
        action={<button className="secondary-button" onClick={resetDemo}>Reset demo</button>}
      />

      <section className="summary-grid" aria-label="Project summary">
        <article className="metric-card health-card"><span>Overall health</span><strong>Amber</strong><p>68 / 100 · down 8 points</p></article>
        <article className="metric-card"><span>Priority risks</span><strong>3</strong><p>1 critical · 1 high · 1 medium</p></article>
        <article className="metric-card"><span>New blocker</span><strong>1</strong><p>Compliance owner required</p></article>
        <article className="metric-card"><span>Actions due</span><strong>3</strong><p>Within the next 48 hours</p></article>
      </section>

      <section className="results-layout">
        <div className="risk-column">
          <div className="section-title"><div><h2>Prioritised risks</h2><p>Select a risk to inspect its evidence and proposed action.</p></div><span>3 items</span></div>
          <div className="risk-list">
            {risks.map((risk) => {
              const isOpen = risk.id === openRisk;
              return (
                <article className={`risk-record ${isOpen ? "open" : ""}`} key={risk.id}>
                  <button className="risk-trigger" onClick={() => setOpenRisk(isOpen ? "" : risk.id)} aria-expanded={isOpen}>
                    <span className={`severity ${risk.severity.toLowerCase()}`}>{risk.severity}</span>
                    <span className="risk-copy"><small>{risk.id} · {risk.signal} · {risk.type}</small><b>{risk.title}</b><em>{risk.owner} · {risk.milestone}</em></span>
                    <span className="expand-icon">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen ? (
                    <div className="risk-detail">
                      <div className="detail-grid"><div><small>LIKELY IMPACT</small><p>{risk.impact}</p></div><div><small>EVIDENCE</small><p>{risk.evidence}</p></div></div>
                      <div className="recommended-action"><span>→</span><div><small>PROPOSED ACTION</small><p>{risk.action}</p></div></div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="action-panel">
          <div className="section-title"><div><h2>Immediate actions</h2><p>Suggested sequence for the next 48 hours.</p></div></div>
          <ol>
            {actions.map((action, index) => (
              <li key={action.text}><span>{index + 1}</span><div><b>{action.text}</b><p>{action.timing} · {action.owner}</p></div></li>
            ))}
          </ol>
          <div className="review-note"><span>PM</span><div><b>Human review required</b><p>Confirm severity, owners and escalation before publishing.</p></div></div>
        </aside>
      </section>
    </div>
  );
}

function ScreenHeader({ eyebrow, title, text, action }: { eyebrow: string; title: string; text: string; action: React.ReactNode }) {
  return (
    <header className="screen-header">
      <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="screen-description">{text}</p></div>
      <div className="screen-action">{action}</div>
    </header>
  );
}
