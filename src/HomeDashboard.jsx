import { useEffect, useMemo, useState } from "react";
import "./HomeDashboard.css";

const BUG_TICKETS_API = "http://localhost:8080/api/bug-tickets";

const ICON_PATHS = {
  sparkles: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z", "M19 16v4", "M17 18h4"],
  fileCheck: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "m9 15 2 2 4-4"],
  bug: ["M8 2l1.88 1.88", "M14.12 3.88 16 2", "M9 7.13v-1a3 3 0 0 1 6 0v1", "M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z", "M12 20v-9", "M6.5 9H3", "M6 13H2", "M17.5 9H21", "M18 13h4"],
  checkCircle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "m8 12 2.5 2.5L16 9"],
  xCircle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "m9 9 6 6", "m15 9-6 6"],
  clipboardCheck: ["M9 5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2", "M9 3h6v4H9z", "m9 14 2 2 4-4"],
  fileText: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M8 13h8", "M8 17h8", "M8 9h2"],
  fileSpreadsheet: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M8 13h8", "M8 17h8", "M12 11v8"],
  plug: ["M12 22v-5", "M9 8V2", "M15 8V2", "M4 8h16", "M6 8v4a6 6 0 0 0 12 0V8"],
  clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 6v6l4 2"],
  activity: ["M22 12h-4l-3 9L9 3l-3 9H2"],
  arrow: ["M5 12h14", "m12 5 7 7-7 7"],
  history: ["M3 12a9 9 0 1 0 2.6-6.4L3 8", "M3 3v5h5", "M12 7v5l3 2"],
  settings: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.5 2.6-.2-.1a1.7 1.7 0 0 0-1.9.3l-.1.1h-3l-.1-.2a1.7 1.7 0 0 0-1.5-1 1.7 1.7 0 0 0-1.5 1l-.1.2h-3l-.1-.2a1.7 1.7 0 0 0-1.9-.3l-.2.1-1.5-2.6.1-.1A1.7 1.7 0 0 0 3.6 15l-.1-.2v-3l.2-.1a1.7 1.7 0 0 0 1-1.5 1.7 1.7 0 0 0-1-1.5l-.2-.1v-3l.2-.1a1.7 1.7 0 0 0 .3-1.9l-.1-.2 2.6-1.5.1.1a1.7 1.7 0 0 0 1.9.3l.2-.1h3l.1.2a1.7 1.7 0 0 0 1.5 1 1.7 1.7 0 0 0 1.5-1l.1-.2h3l.1.2a1.7 1.7 0 0 0 1.9.3l.2-.1 1.5 2.6-.1.1a1.7 1.7 0 0 0-.3 1.9l.1.2v3l-.2.1a1.7 1.7 0 0 0-1 1.5 1.7 1.7 0 0 0 1 1.5l.2.1v3z"],
};

function DashboardIcon({ name, size = 20, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {(ICON_PATHS[name] || []).map((path, index) => (
        <path key={`${name}-${index}`} d={path} />
      ))}
    </svg>
  );
}

function getRecordTimestamp(record) {
  const rawValue =
    record?.createdAt ??
    record?.createdOn ??
    record?.createdDate ??
    record?.timestamp ??
    null;

  if (rawValue === null || rawValue === "") return null;

  let dateValue = rawValue;
  if (typeof rawValue === "number" && rawValue > 0 && rawValue < 1_000_000_000_000) {
    dateValue = rawValue * 1000;
  }

  const parsed = new Date(dateValue);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatRecordDate(date) {
  if (!date) return "Date not provided by API";
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function MetricCard({ icon, label, value, description, tone = "blue" }) {
  return (
    <article className="home-metric-card">
      <div className="home-metric-top">
        <span className="home-metric-label">{label}</span>
        <span className={`home-metric-icon ${tone}`}>
          <DashboardIcon name={icon} size={19} />
        </span>
      </div>
      <div className={`home-metric-value ${tone}`}>{value}</div>
      <p className="home-metric-description">{description}</p>
    </article>
  );
}

function ToolCard({ icon, title, description, action, onClick, tone }) {
  return (
    <button type="button" className="home-tool-card" onClick={onClick}>
      <span className={`home-tool-icon ${tone}`}>
        <DashboardIcon name={icon} size={22} />
      </span>
      <span className="home-tool-title">{title}</span>
      <span className="home-tool-description">{description}</span>
      <span className="home-tool-action">
        {action}
        <DashboardIcon name="arrow" size={16} />
      </span>
    </button>
  );
}

function HomeDashboard({
  testCases = [],
  testCasesLoading = false,
  testCasesError = "",
  onNavigate,
  view = "home",
}) {
  const [bugTickets, setBugTickets] = useState([]);
  const [bugTicketsLoading, setBugTicketsLoading] = useState(true);
  const [bugTicketsError, setBugTicketsError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadBugTickets = async () => {
      try {
        setBugTicketsLoading(true);
        setBugTicketsError("");
        const response = await fetch(BUG_TICKETS_API, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`Unable to load saved bug reports (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Unexpected bug report response received from the server.");
        }
        setBugTickets(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setBugTicketsError(error.message || "Unable to load saved bug reports.");
        }
      } finally {
        if (!controller.signal.aborted) setBugTicketsLoading(false);
      }
    };

    loadBugTickets();
    return () => controller.abort();
  }, []);

  const activities = useMemo(() => {
    const testCaseItems = testCases.map((item, index) => ({
      id: `test-${item.id ?? item.testCaseId ?? index}`,
      kind: "Test case",
      title: item.scenario || item.testCaseId || `Test case ${index + 1}`,
      status: item.reviewStatus || "PENDING",
      date: getRecordTimestamp(item),
      icon: "fileCheck",
      originalIndex: index,
    }));

    const bugItems = bugTickets.map((item, index) => ({
      id: `bug-${item.id ?? index}`,
      kind: "Bug report",
      title: item.bugTitle || `Bug report ${item.id ?? index + 1}`,
      status: item.reviewStatus || "PENDING",
      date: getRecordTimestamp(item),
      icon: "bug",
      originalIndex: index,
    }));

    const combined = [...testCaseItems, ...bugItems];

    // Prefer a true chronological order whenever the backend provides dates.
    if (combined.some((item) => item.date)) {
      return combined.sort(
        (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0)
      );
    }

    // If neither API provides timestamps, alternate the record types so the
    // dashboard preview represents both saved workflows instead of showing
    // only the first API's records.
    const mixed = [];
    const itemCount = Math.max(testCaseItems.length, bugItems.length);

    for (let index = 0; index < itemCount; index += 1) {
      if (testCaseItems[index]) mixed.push(testCaseItems[index]);
      if (bugItems[index]) mixed.push(bugItems[index]);
    }

    return mixed;
  }, [testCases, bugTickets]);

  const isHistory = view === "history";
  const hasTestCaseError = Boolean(testCasesError);
  const hasBugTicketError = Boolean(bugTicketsError);

  // Derive review totals from the same saved test-case records used by the app.
  const approvedTestCaseCount = useMemo(
    () =>
      testCases.filter(
        (testCase) =>
          String(testCase.reviewStatus || "PENDING").toUpperCase() === "APPROVED"
      ).length,
    [testCases]
  );

  const rejectedTestCaseCount = useMemo(
    () =>
      testCases.filter(
        (testCase) =>
          String(testCase.reviewStatus || "PENDING").toUpperCase() === "REJECTED"
      ).length,
    [testCases]
  );
  const hasAnyActivitySourceError = hasTestCaseError || hasBugTicketError;

  return (
    <div className={`home-dashboard ${isHistory ? "history-view" : ""}`}>
      {isHistory ? (
        <section className="home-welcome home-history-heading">
          <div>
            <div className="home-eyebrow">Workspace activity</div>
            <h1>History</h1>
            <p>A complete list of saved test cases and bug reports.</p>
          </div>
          <button type="button" className="home-secondary-button" onClick={() => onNavigate("home")}>
            Back to Home
          </button>
        </section>
      ) : (
        <section className="home-welcome">
          <div className="home-welcome-copy">
            <div className="home-eyebrow">AI-powered QA workspace</div>
            <h1>Welcome to QA Pilot</h1>
            <p>Generate test cases, draft bug reports and review Jira ticket quality in one AI-assisted workspace.</p>
          </div>
          <button type="button" className="home-primary-button" onClick={() => onNavigate("test-cases")}>
            Generate Test Cases
            <DashboardIcon name="arrow" size={17} />
          </button>
        </section>
      )}

      {!isHistory && (
        <>
          <section className="home-section home-actions-section">
            <div className="home-section-heading">
              <div>
                <h2>Tools</h2>
                <p>Select a tool to continue your QA workflow.</p>
              </div>
            </div>
            <div className="home-tools-grid">
              <ToolCard
                icon="fileCheck"
                title="Test Case Generator"
                description="Generate comprehensive test cases from requirements and user stories."
                action="Open Test Case Generator"
                tone="blue"
                onClick={() => onNavigate("test-cases")}
              />
              <ToolCard
                icon="bug"
                title="Bug Report Generator"
                description="Create structured, review-ready bug reports from a short description."
                action="Open Bug Report Generator"
                tone="orange"
                onClick={() => onNavigate("bug-tickets")}
              />
              <ToolCard
                icon="clipboardCheck"
                title="Ticket Quality Review"
                description="Evaluate Jira tickets for completeness and clarity, with recommended improvements."
                action="Start Review"
                tone="violet"
                onClick={() => onNavigate("jira-reviewer")}
              />
            </div>
          </section>

          <section className="home-section">
            <div className="home-section-heading">
              <div>
                <h2>Workspace Overview</h2>
                <p>Totals based on the records saved in QA Pilot.</p>
              </div>
            </div>
            <div className="home-metrics-grid">
              <MetricCard
                icon="fileCheck"
                label="Test Cases"
                value={testCasesLoading ? "…" : hasTestCaseError ? "—" : testCases.length}
                description={hasTestCaseError ? "Test case data unavailable" : "Across all saved suites"}
                tone="blue"
              />
              <MetricCard
                icon="bug"
                label="Bug Reports"
                value={bugTicketsLoading ? "…" : hasBugTicketError ? "—" : bugTickets.length}
                description={hasBugTicketError ? "Bug report data unavailable" : "Created so far"}
                tone="orange"
              />
              <MetricCard
                icon="checkCircle"
                label="Approved Test Cases"
                value={testCasesLoading ? "…" : hasTestCaseError ? "—" : approvedTestCaseCount}
                description={hasTestCaseError ? "Test case data unavailable" : "Ready for execution"}
                tone="green"
              />
              <MetricCard
                icon="xCircle"
                label="Rejected Test Cases"
                value={testCasesLoading ? "…" : hasTestCaseError ? "—" : rejectedTestCaseCount}
                description={hasTestCaseError ? "Test case data unavailable" : "Excluded after review"}
                tone="red"
              />
            </div>
            {hasAnyActivitySourceError && (
              <div className="home-data-notice" role="status">
                Some totals could not be loaded. Please check your connection to the server and refresh the page.
              </div>
            )}
          </section>
        </>
      )}

      <div className="home-main-grid">
        <section className="home-section home-activity-section">
          <div className="home-section-heading">
            <div>
              <h2>{isHistory ? "Saved Activity" : "Recent Activity"}</h2>
              <p>Saved test cases and bug reports.</p>
            </div>
            {!isHistory && (
              <button type="button" className="home-text-button" onClick={() => onNavigate("history")}>
                View history
                <DashboardIcon name="arrow" size={15} />
              </button>
            )}
          </div>

          {(testCasesLoading || bugTicketsLoading) ? (
            <div className="home-activity-list" aria-busy="true">
              <span className="home-sr-only" role="status">Loading activity. Fetching saved records.</span>
              {[0, 1, 2, 3].map((row) => (
                <div className="home-skeleton-row" key={row} aria-hidden="true">
                  <span className="home-skeleton home-skeleton-icon" />
                  <span className="home-skeleton-lines">
                    <span className="home-skeleton home-skeleton-line short" />
                    <span className="home-skeleton home-skeleton-line" />
                  </span>
                  <span className="home-skeleton home-skeleton-chip" />
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="home-empty-state">
              <span className="home-empty-icon"><DashboardIcon name="activity" size={23} /></span>
              <strong>{hasAnyActivitySourceError ? "Activity could not be loaded" : "No activity yet"}</strong>
              <span className="home-empty-text">
                {hasAnyActivitySourceError
                  ? "Please check your connection and refresh the page."
                  : "Generated test cases and bug reports will appear here."}
              </span>
            </div>
          ) : (
            <div className="home-activity-list">
              {(isHistory ? activities : activities.slice(0, 5)).map((activity) => (
                <article className="home-activity-item" key={activity.id}>
                  <span className={`home-activity-icon ${activity.icon === "bug" ? "orange" : "blue"}`}>
                    <DashboardIcon name={activity.icon} size={17} />
                  </span>
                  <div className="home-activity-main">
                    <span className="home-activity-kind">{activity.kind}</span>
                    <strong title={activity.title}>{activity.title}</strong>
                    {activity.date && (
                      <span className="home-activity-date">{formatRecordDate(activity.date)}</span>
                    )}
                  </div>
                  <span className={`home-status-badge ${String(activity.status).toLowerCase()}`}>
                    {activity.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

        {!isHistory && (
          <aside className="home-aside">
            <section className="home-engine-card">
              <span className="home-engine-icon"><DashboardIcon name="sparkles" size={22} /></span>
              <div className="home-engine-copy">
                <span className="home-engine-eyebrow">AI provider</span>
                <h2>Groq LLM</h2>
                <p>Used for test cases, bug reports and ticket reviews.</p>
              </div>
              
            </section>

            <section className="home-aside-card">
              <div className="home-aside-heading">
                <h2>Key Features</h2>
                <p>What QA Pilot supports.</p>
              </div>
              <div className="home-capabilities-list">
                <article className="home-capability-card">
                  <span className="home-capability-icon blue"><DashboardIcon name="sparkles" size={18} /></span>
                  <div>
                    <strong>3 AI Workflows</strong>
                    <p>Test generation, bug reporting and ticket quality review.</p>
                  </div>
                </article>
                <article className="home-capability-card">
                  <span className="home-capability-icon violet"><DashboardIcon name="fileText" size={18} /></span>
                  <div>
                    <strong>3 Input Formats</strong>
                    <p>Supports plain text, PDF and DOCX requirement documents.</p>
                  </div>
                </article>
                <article className="home-capability-card">
                  <span className="home-capability-icon green"><DashboardIcon name="fileSpreadsheet" size={18} /></span>
                  <div>
                    <strong>Excel Export</strong>
                    <p>Export approved test cases to Excel for documentation and sharing.</p>
                  </div>
                </article>
                <article className="home-capability-card">
                  <span className="home-capability-icon orange"><DashboardIcon name="plug" size={18} /></span>
                  <div>
                    <strong>Jira Integration</strong>
                    <p>Create Jira issues and review existing tickets with AI assistance.</p>
                  </div>
                </article>
              </div>
            </section>
          </aside>
        )}
      </div>
    </div>
  );
}

export default HomeDashboard;