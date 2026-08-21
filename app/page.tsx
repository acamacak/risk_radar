"use client";

import { useMemo, useState } from "react";

type Tab = "issues" | "risks" | "raid";
type Decision = "accepted" | "rejected";
type IssueSignal = "Worsening" | "New blocker" | "Watching";
type Issue = {
  id: string; title: string; owner: string; milestone: string;
  previousStatus: string; currentStatus: string; previous: string; current: string;
  signal: IssueSignal; change: string;
};
type Risk = {
  id: string; severity: "Critical" | "High" | "Medium"; title: string;
  owner: string; milestone: string; evidence: string; response: string;
  source?: string; aiAccepted?: boolean;
};

const issues: Issue[] = [
  { id: "I-042", title: "Identity API QA handoff", owner: "Maya Chen", milestone: "Pilot launch · 12 Sep", previousStatus: "In progress", currentStatus: "Blocked", previous: "Vendor QA on track for 28 Aug handoff.", current: "Two defects remain open; no revised handoff date is confirmed.", signal: "Worsening", change: "A dated commitment became unconfirmed and the pilot has no schedule buffer." },
  { id: "I-043", title: "Regional compliance review", owner: "Omar Rahman", milestone: "Go-live approval · 18 Sep", previousStatus: "Scheduled", currentStatus: "Owner missing", previous: "Review planned for the week of 9 Sep.", current: "The approver moved teams; a replacement owner has not been assigned.", signal: "New blocker", change: "A new ownership gap threatens the five-day approval window." },
  { id: "I-044", title: "Arabic localisation", owner: "Nadia Ali", milestone: "UAT start · 8 Sep", previousStatus: "80% complete", currentStatus: "72% complete", previous: "Final content review due 30 Aug.", current: "Eighteen strings reopened; reviewer capacity is now limited to 50%.", signal: "Worsening", change: "Progress reversed while review capacity decreased." },
  { id: "I-045", title: "Support runbook approval", owner: "Leila Haddad", milestone: "Training · 10 Sep", previousStatus: "In review", currentStatus: "Dependency open", previous: "Runbook draft started and training remained booked.", current: "The escalation path still depends on the unsigned vendor SLA.", signal: "Watching", change: "A dependency is visible, but the milestone remains recoverable." },
];

const baselineRisks: Risk[] = [
  { id: "R-012", severity: "Medium", title: "Pilot environment capacity may be constrained", owner: "Yusuf Khan", milestone: "Pilot readiness · 9 Sep", evidence: "Load test capacity is booked for only two of the three planned test windows.", response: "Reserve the third window or reduce the peak-volume test scope." },
  { id: "R-015", severity: "Medium", title: "Support readiness depends on final training attendance", owner: "Leila Haddad", milestone: "Support launch · 15 Sep", evidence: "Three regional agents have not confirmed the scheduled training session.", response: "Confirm attendance by 5 Sep and prepare a recorded fallback session." },
];

const proposedRisks: Risk[] = [
  { id: "R-017", severity: "Critical", title: "Identity API delivery is unconfirmed", owner: "Maya Chen", milestone: "Pilot launch · 12 Sep", evidence: "I-042 moved from a dated 28 Aug handoff to no confirmed delivery date while two defects remain open.", response: "Request a dated recovery plan today and prepare the existing v1 endpoint as a fallback.", source: "I-042" },
  { id: "R-021", severity: "High", title: "Compliance review has no assigned approver", owner: "Omar Rahman", milestone: "Go-live approval · 18 Sep", evidence: "I-043 has no replacement approver and the standard review SLA is five working days.", response: "Assign a replacement approver before steering and reserve the 11 Sep review slot.", source: "I-043" },
  { id: "R-019", severity: "Medium", title: "Arabic copy may reduce UAT coverage", owner: "Nadia Ali", milestone: "UAT start · 8 Sep", evidence: "I-044 fell from 80% to 72% complete while reviewer capacity dropped to 50%.", response: "Protect critical UAT journeys first and add temporary review capacity for two days.", source: "I-044" },
];

const staticRaidItems = [
  { type: "Assumption", id: "A-003", title: "Pilot scope remains limited to two markets", owner: "Programme team", status: "Validated" },
  { type: "Dependency", id: "D-009", title: "Vendor SLA must be signed before escalation-path approval", owner: "Procurement", status: "Open" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("issues");
  const [updatedCount, setUpdatedCount] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [acceptedRiskIds, setAcceptedRiskIds] = useState<string[]>([]);
  const [reviewApplied, setReviewApplied] = useState(false);
  const [expandedRisk, setExpandedRisk] = useState(baselineRisks[0].id);

  const issuesUpdated = updatedCount === issues.length;
  const allDecided = Object.keys(decisions).length === proposedRisks.length;
  const currentRisks = useMemo(() => [
    ...baselineRisks,
    ...proposedRisks.filter((risk) => acceptedRiskIds.includes(risk.id)).map((risk) => ({ ...risk, aiAccepted: true })),
  ], [acceptedRiskIds]);

  const updateIssues = () => {
    if (updating) return;
    setActiveTab("issues"); setUpdatedCount(0); setDecisions({}); setAcceptedRiskIds([]); setReviewApplied(false); setUpdating(true);
    issues.forEach((_, index) => window.setTimeout(() => {
      setUpdatedCount(index + 1);
      if (index === issues.length - 1) setUpdating(false);
    }, 520 * (index + 1)));
  };

  const runAnalysis = () => {
    if (!issuesUpdated) return;
    setDecisions({}); setAnalysisOpen(true); setAnalysing(true);
    window.setTimeout(() => setAnalysing(false), 1100);
  };

  const applyDecisions = () => {
    if (!allDecided) return;
    const accepted = proposedRisks.filter((risk) => decisions[risk.id] === "accepted").map((risk) => risk.id);
    setAcceptedRiskIds(accepted); setReviewApplied(true); setAnalysisOpen(false);
    setExpandedRisk(accepted[0] ?? baselineRisks[0].id); setActiveTab("risks");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetDemo = () => {
    setActiveTab("issues"); setUpdatedCount(0); setUpdating(false); setAnalysisOpen(false); setAnalysing(false);
    setDecisions({}); setAcceptedRiskIds([]); setReviewApplied(false); setExpandedRisk(baselineRisks[0].id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="app-shell">
      <aside className="app-sidebar">
        <div className="brand-block"><span>RR</span><div><b>Risk Radar</b><small>Programme workspace</small></div></div>
        <div className="project-switcher"><small>ACTIVE PROGRAMME</small><b>Orion Wallet Migration</b><span>Week 6 of 12</span></div>
        <section className="workflow-card">
          <small>MONITORING WORKFLOW</small>
          <ol>
            <li className={updatedCount > 0 ? "done" : "active"}><span>{updatedCount > 0 ? "✓" : "1"}</span><div><b>Monitor issue updates</b><small>Detect material change</small></div></li>
            <li className={reviewApplied ? "done" : issuesUpdated ? "active" : ""}><span>{reviewApplied ? "✓" : "2"}</span><div><b>Review AI signals</b><small>Accept or reject proposals</small></div></li>
            <li className={reviewApplied ? "active" : ""}><span>3</span><div><b>Update RAID records</b><small>Publish approved items only</small></div></li>
          </ol>
        </section>
        <div className="demo-note"><i /><div><b>Fictional workspace</b><small>No live systems or confidential data</small></div></div>
      </aside>

      <section className="app-main">
        <header className="topbar">
          <div><span className="project-avatar">OW</span><div><b>Orion Wallet Migration</b><small>Reporting period ending 28 Aug</small></div></div>
          <button className="ghost-button" onClick={resetDemo}>↻ Reset demo</button>
        </header>
        <nav className="workspace-tabs" aria-label="RAID workspace">
          <TabButton active={activeTab === "issues"} onClick={() => setActiveTab("issues")} label="Issues" count={issues.length} />
          <TabButton active={activeTab === "risks"} onClick={() => setActiveTab("risks")} label="Risks" count={currentRisks.length} />
          <TabButton active={activeTab === "raid"} onClick={() => setActiveTab("raid")} label="RAID log" count={issues.length + currentRisks.length + staticRaidItems.length} />
        </nav>
        <div className="page-content">
          {activeTab === "issues" ? <IssuesTab updatedCount={updatedCount} updating={updating} issuesUpdated={issuesUpdated} reviewApplied={reviewApplied} updateIssues={updateIssues} runAnalysis={runAnalysis} /> : null}
          {activeTab === "risks" ? <RisksTab risks={currentRisks} reviewApplied={reviewApplied} acceptedCount={acceptedRiskIds.length} rejectedCount={reviewApplied ? proposedRisks.length - acceptedRiskIds.length : 0} expandedRisk={expandedRisk} setExpandedRisk={setExpandedRisk} goToIssues={() => setActiveTab("issues")} /> : null}
          {activeTab === "raid" ? <RaidTab risks={currentRisks} updatedCount={updatedCount} /> : null}
        </div>
      </section>
      {analysisOpen ? <AnalysisModal analysing={analysing} decisions={decisions} setDecision={(id, decision) => setDecisions((current) => ({ ...current, [id]: decision }))} close={() => !analysing && setAnalysisOpen(false)} applyDecisions={applyDecisions} allDecided={allDecided} /> : null}
    </main>
  );
}

function TabButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return <button className={active ? "active" : ""} onClick={onClick} aria-current={active ? "page" : undefined}><span>{label}</span><b>{count}</b></button>;
}

function IssuesTab({ updatedCount, updating, issuesUpdated, reviewApplied, updateIssues, runAnalysis }: { updatedCount: number; updating: boolean; issuesUpdated: boolean; reviewApplied: boolean; updateIssues: () => void; runAnalysis: () => void }) {
  return (
    <div className="tab-page">
      <PageHeader eyebrow="ISSUE REGISTER · MONITORED INPUT" title="Monitor delivery issue updates" description={issuesUpdated ? "Four current owner updates were compared with the previous snapshot. Run analysis to review the risks, dependencies and blockers detected by AI." : "Start with the saved issue register from 21 Aug, then load the four current owner updates."} action={issuesUpdated ? <button className="primary-button" onClick={runAnalysis}>Run AI analysis <span>✦</span></button> : <button className="primary-button" onClick={updateIssues} disabled={updating}>{updating ? `Updating ${updatedCount} of ${issues.length}…` : "Update 4 issues"}<span>{updating ? "↻" : "↓"}</span></button>} />
      <div className="register-toolbar"><div><span className={issuesUpdated ? "sync-state complete" : "sync-state"}><i /> {issuesUpdated ? "Updates monitored" : "Saved snapshot · 21 Aug"}</span><b>{updatedCount} of {issues.length} changed</b></div><div className="progress-line"><i style={{ width: `${(updatedCount / issues.length) * 100}%` }} /></div></div>
      {reviewApplied ? <div className="inline-notice success"><span>✓</span><div><b>AI review completed</b><p>Accepted proposals are visible in Risks and the RAID log.</p></div></div> : null}
      <section className="register-panel">
        <div className="table-header issue-grid"><span>Issue</span><span>Status</span><span>Owner / milestone</span><span>Latest update</span></div>
        {issues.map((issue, index) => {
          const updated = index < updatedCount;
          const processing = updating && index === updatedCount;
          return <article className={`issue-row issue-grid ${updated ? "updated" : ""} ${processing ? "processing" : ""}`} key={issue.id}>
            <div className="issue-title"><small>{issue.id}</small><b>{issue.title}</b>{updated ? <span className={`signal ${signalClass(issue.signal)}`}>{issue.signal}</span> : null}</div>
            <div><span className={`status-pill ${updated ? statusClass(issue.currentStatus) : "neutral"}`}>{updated ? issue.currentStatus : issue.previousStatus}</span></div>
            <div className="owner-cell"><b>{issue.owner}</b><small>{issue.milestone}</small></div>
            <div className="update-cell"><p>{updated ? issue.current : issue.previous}</p>{updated ? <div className="detected-change"><span>Detected change</span><small>{issue.change}</small></div> : processing ? <span className="processing-label">Monitoring current note…</span> : <small>Last saved 21 Aug</small>}</div>
          </article>;
        })}
      </section>
    </div>
  );
}

function RisksTab({ risks, reviewApplied, acceptedCount, rejectedCount, expandedRisk, setExpandedRisk, goToIssues }: { risks: Risk[]; reviewApplied: boolean; acceptedCount: number; rejectedCount: number; expandedRisk: string; setExpandedRisk: (id: string) => void; goToIssues: () => void }) {
  return <div className="tab-page">
    <PageHeader eyebrow="RISK REGISTER · CONTROLLED OUTPUT" title={`${risks.length} active programme risks`} description="The register begins with two existing risks. Only AI proposals approved by the programme manager are added here." action={!reviewApplied ? <button className="secondary-button" onClick={goToIssues}>Go to issue updates →</button> : undefined} />
    {reviewApplied ? <div className="decision-summary"><div><span>✓</span><p><b>{acceptedCount} proposals accepted</b><small>Added to the risk register</small></p></div><div><span>×</span><p><b>{rejectedCount} proposals rejected</b><small>Retained in the audit trail only</small></p></div></div> : <div className="inline-notice"><span>i</span><div><b>No AI decisions applied yet</b><p>Update the Issues tab and review the detected signals to add new risks.</p></div></div>}
    <section className="risk-register"><div className="section-heading"><div><h2>Open risks</h2><p>Expand a row to review evidence and response.</p></div><span>{risks.length} items</span></div>
      {risks.map((risk) => { const open = expandedRisk === risk.id; return <article className={`risk-row ${open ? "open" : ""}`} key={risk.id}>
        <button onClick={() => setExpandedRisk(open ? "" : risk.id)} aria-expanded={open}><span className={`severity ${risk.severity.toLowerCase()}`}>{risk.severity}</span><span className="risk-main"><small>{risk.id}{risk.source ? ` · Source ${risk.source}` : " · Existing risk"}</small><b>{risk.title}</b><em>{risk.owner} · {risk.milestone}</em></span>{risk.aiAccepted ? <span className="accepted-badge">AI proposal accepted</span> : <span className="existing-badge">Existing</span>}<span className="expand">{open ? "−" : "+"}</span></button>
        {open ? <div className="risk-details"><div><small>EVIDENCE</small><p>{risk.evidence}</p></div><div><small>RESPONSE / MITIGATION</small><p>{risk.response}</p></div></div> : null}
      </article>; })}
    </section>
  </div>;
}

function RaidTab({ risks, updatedCount }: { risks: Risk[]; updatedCount: number }) {
  const issueRows = issues.map((issue, index) => ({ type: "Issue", id: issue.id, title: issue.title, owner: issue.owner, status: index < updatedCount ? issue.currentStatus : issue.previousStatus }));
  const riskRows = risks.map((risk) => ({ type: "Risk", id: risk.id, title: risk.title, owner: risk.owner, status: risk.severity }));
  const rows = [...riskRows, ...issueRows, ...staticRaidItems];
  return <div className="tab-page"><PageHeader eyebrow="PROGRAMME CONTROL" title="RAID log" description="A single controlled view of risks, assumptions, issues and dependencies. Risk Radar monitors updates and proposes changes; only approved decisions alter the register." />
    <section className="raid-metrics"><div><small>Risks</small><b>{risks.length}</b></div><div><small>Assumptions</small><b>1</b></div><div><small>Issues</small><b>4</b></div><div><small>Dependencies</small><b>1</b></div></section>
    <section className="register-panel raid-panel"><div className="table-header raid-grid"><span>Type</span><span>ID</span><span>Register item</span><span>Owner</span><span>Status</span></div>{rows.map((row) => <div className="raid-row raid-grid" key={`${row.type}-${row.id}`}><span className={`type-badge ${row.type.toLowerCase()}`}>{row.type}</span><b>{row.id}</b><span>{row.title}</span><span>{row.owner}</span><span className="raid-status">{row.status}</span></div>)}</section>
  </div>;
}

function AnalysisModal({ analysing, decisions, setDecision, close, applyDecisions, allDecided }: { analysing: boolean; decisions: Record<string, Decision>; setDecision: (id: string, decision: Decision) => void; close: () => void; applyDecisions: () => void; allDecided: boolean }) {
  const decidedCount = Object.keys(decisions).length;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}><section className="analysis-modal" role="dialog" aria-modal="true" aria-labelledby="analysis-title">
    {analysing ? <div className="analysis-loading"><span className="ai-orb">✦</span><h2 id="analysis-title">Monitoring four issue changes</h2><p>Comparing current updates with the previous snapshot and existing RAID items to flag risks, dependencies and blockers early.</p><div className="scan-bar"><i /></div><small>Checking dates · ownership · progress · dependencies</small></div> : <>
      <header className="modal-header"><div><p>AI REVIEW · HUMAN DECISION REQUIRED</p><h2 id="analysis-title">Review 3 proposed risks</h2><span>Accept or reject each proposal. Nothing is written to the risk register until you apply the decisions.</span></div><button onClick={close} aria-label="Close review">×</button></header>
      <div className="proposal-list">{proposedRisks.map((risk, index) => { const decision = decisions[risk.id]; return <article className={`proposal-card ${decision ?? ""}`} key={risk.id}><div className="proposal-index">{index + 1}</div><div className="proposal-content"><div className="proposal-meta"><span className={`severity ${risk.severity.toLowerCase()}`}>{risk.severity}</span><small>Proposed {risk.id} · from {risk.source}</small></div><h3>{risk.title}</h3><div className="proposal-evidence"><div><small>EVIDENCE</small><p>{risk.evidence}</p></div><div><small>RECOMMENDED RESPONSE</small><p>{risk.response}</p></div></div></div><div className="decision-buttons"><button className={decision === "rejected" ? "selected reject" : ""} onClick={() => setDecision(risk.id, "rejected")}>Reject</button><button className={decision === "accepted" ? "selected accept" : ""} onClick={() => setDecision(risk.id, "accepted")}>✓ Accept</button></div></article>; })}</div>
      <footer className="modal-footer"><div><b>{decidedCount} of {proposedRisks.length} reviewed</b><span>{allDecided ? "Ready to update the register" : "Decide on every proposal to continue"}</span></div><button className="primary-button" disabled={!allDecided} onClick={applyDecisions}>Apply decisions <span>→</span></button></footer>
    </>}
  </section></div>;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <header className="page-header"><div><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div>{action ? <div>{action}</div> : null}</header>;
}

function signalClass(signal: IssueSignal) { if (signal === "Worsening") return "worsening"; if (signal === "New blocker") return "blocker"; return "watching"; }
function statusClass(status: string) { if (status === "Blocked" || status === "Owner missing") return "danger"; if (status === "72% complete") return "warning"; return "watch"; }
