import React, { useEffect, useState } from "react";
import "./BugTicketGenerator.css";

const API_URL = "http://localhost:8080/api/bug-tickets";

// Lightweight inline SVG icons (no extra dependency required)
const ICONS = {
    bug: ["M8 2l1.88 1.88", "M14.12 3.88L16 2", "M9 7.13v-1a3.003 3.003 0 1 1 6 0v1", "M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6", "M12 20v-9", "M6.53 9C4.6 8.8 3 7.1 3 5", "M6 13H2", "M3 21c0-2.1 1.7-3.9 3.8-4", "M20.97 5c0 2.1-1.6 3.8-3.5 4", "M22 13h-4", "M17.2 17c2.1.1 3.8 1.9 3.8 4"],
    file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"],
    clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 6v6l4 2"],
    checkCircle: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4L12 14.01l-3-3"],
    xCircle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M15 9l-6 6", "M9 9l6 6"],
    check: ["M20 6L9 17l-5-5"],
    x: ["M18 6L6 18", "M6 6l12 12"],
    chevronDown: ["M6 9l6 6 6-6"],
    chevronUp: ["M18 15l-6-6-6 6"],
    refresh: ["M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", "M21 3v5h-5", "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", "M8 16H3v5"],
    edit: ["M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z", "M15 5l4 4"],
    alert: ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z", "M12 9v4", "M12 17h.01"],
    flag: ["M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z", "M4 22v-7"],
    monitor: ["M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z", "M8 21h8", "M12 17v4"],
    list: ["M10 6h11", "M10 12h11", "M10 18h11", "M4 6h1v4", "M4 10h2", "M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"],
    align: ["M17 10H3", "M21 6H3", "M21 14H3", "M17 18H3"],
    external: ["M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", "M15 3h6v6", "M10 14L21 3"],
    plus: ["M12 5v14", "M5 12h14"],
    sparkles: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z", "M19 16v4", "M17 18h4"]
};

function Icon({ name, size = 16 }) {
    return (
        <svg
            className="bug-icon"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {(ICONS[name] || []).map((d, index) => (
                <path key={index} d={d} />
            ))}
        </svg>
    );
}

const STATUS_ICONS = {
    PENDING: "clock",
    APPROVED: "checkCircle",
    REJECTED: "xCircle"
};

// Converts values such as "High" or "Very High" into a CSS-safe class suffix
const levelClass = (value) =>
    String(value || "none").toLowerCase().trim().replace(/\s+/g, "-");

function BugTicketGenerator() {
    const [bugTitle, setBugTitle] = useState("");
    const [bugTickets, setBugTickets] = useState([]);
    const [generating, setGenerating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingTicketId, setEditingTicketId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [savingEdit, setSavingEdit] = useState(false);
    const [expandedTickets, setExpandedTickets] = useState({});
    const [statusFilter, setStatusFilter] = useState("ALL");

    // Load previously generated bug tickets
    useEffect(() => {
        fetchBugTickets();
    }, []);

    const fetchBugTickets = async () => {
        try {
            setLoading(true);

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Unable to load bug reports.");
            }

            const data = await response.json();
            setBugTickets(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Generate a bug ticket using Groq AI
    const handleGenerate = async (event) => {
        event.preventDefault();

        if (!bugTitle.trim()) {
            setError("Enter a bug title to generate a report.");
            return;
        }

        try {
            setGenerating(true);
            setError("");
            setMessage("");

            const response = await fetch(`${API_URL}/generate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    bugTitle: bugTitle.trim()
                })
            });

            if (!response.ok) {
                throw new Error("Bug report generation failed.");
            }

            const newTicket = await response.json();

            setBugTickets((previous) => [
                newTicket,
                ...previous
            ]);

            setBugTitle("");
            setMessage("Bug report generated and saved.");

        } catch (err) {
            setError(err.message);
        } finally {
            setGenerating(false);
        }
    };

    // Approve or reject a bug ticket
    const handleReview = async (id, status) => {
        try {
            setUpdatingId(id);
            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/${id}/review`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status })
                }
            );

            if (!response.ok) {
                throw new Error("Unable to update review status.");
            }

            const updatedTicket = await response.json();

            setBugTickets((previous) =>
                previous.map((ticket) =>
                    ticket.id === id ? updatedTicket : ticket
                )
            );

            setMessage(`Bug report ${status.toLowerCase()} successfully.`);

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };


    const handleCreateJira = async (id) => {
        try {
            setUpdatingId(id);
            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/${id}/create-jira`,
                {
                    method: "POST"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to create the Jira issue."
                );
            }

            setBugTickets((previous) =>
                previous.map((ticket) =>
                    ticket.id === id ? data : ticket
                )
            );

            setMessage(
                `Jira issue ${data.jiraIssueKey} created successfully.`
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };


    // Start editing a pending bug ticket
    const startEditing = (ticket) => {
        setEditingTicketId(ticket.id);

        setEditForm({
            bugTitle: ticket.bugTitle || "",
            summary: ticket.summary || "",
            description: ticket.description || "",
            stepsToReproduce: ticket.stepsToReproduce || "",
            expectedResult: ticket.expectedResult || "",
            actualResult: ticket.actualResult || "",
            severity: ticket.severity || "",
            priority: ticket.priority || "",
            environment: ticket.environment || ""
        });

        setError("");
        setMessage("");
    };

    // Handle changes in the edit form
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save edited ticket to Spring Boot and MySQL
    const handleSaveEdit = async (id) => {
        try {
            if (!editForm.bugTitle.trim()) {
                setError("Bug title cannot be empty.");
                return;
            }

            setSavingEdit(true);
            setError("");
            setMessage("");

            const response = await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editForm)
            });

            if (!response.ok) {
                throw new Error("Unable to save the edited bug report.");
            }

            const updatedTicket = await response.json();

            setBugTickets((previous) =>
                previous.map((ticket) =>
                    ticket.id === id ? updatedTicket : ticket
                )
            );

            setEditingTicketId(null);
            setMessage("Bug report updated successfully.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingEdit(false);
        }
    };

    // Expand or collapse bug report details
    const toggleTicketDetails = (id) => {
        setExpandedTickets((previous) => ({
            ...previous,
            [id]: !previous[id]
        }));
    };

    const pendingCount = bugTickets.filter(
        (ticket) => ticket.reviewStatus === "PENDING"
    ).length;

    const approvedCount = bugTickets.filter(
        (ticket) => ticket.reviewStatus === "APPROVED"
    ).length;

    const rejectedCount = bugTickets.filter(
        (ticket) => ticket.reviewStatus === "REJECTED"
    ).length;

    // Filter tickets by review status or Jira creation state
    const filteredBugTickets = bugTickets.filter((ticket) => {
        if (statusFilter === "ALL") return true;
        if (statusFilter === "JIRA_CREATED") return Boolean(ticket.jiraIssueKey);
        return String(ticket.reviewStatus || "PENDING").toUpperCase() === statusFilter;
    });

    return (
        <div className="bug-ticket-page">

            <div className="bug-page-header">
                <div>
                    <h1>Bug Report Generator</h1>
                    <p>
                        Turn a one-line bug title into a structured defect
                        report with steps to reproduce and expected and actual
                        results. Review and approve it before creating a Jira
                        issue.
                    </p>
                </div>
            </div>


            {/* Bug title input form */}
            <div className="bug-generator-card">

                <h2>Bug Details</h2>

                <p>
                    Describe the defect in one line and the AI will draft the
                    full report for your review.
                </p>

                <form onSubmit={handleGenerate}>

                    <label htmlFor="bugTitle">
                        Bug title
                    </label>

                    <textarea
                        id="bugTitle"
                        value={bugTitle}
                        onChange={(event) =>
                            setBugTitle(event.target.value)
                        }
                        placeholder="Example: Login button remains disabled after entering valid credentials on Chrome"
                        rows="3"
                        required
                    />

                    <button
                        type="submit"
                        className="bug-generate-btn"
                        disabled={generating}
                    >
                        <Icon name="sparkles" size={16} />
                        {generating
                            ? "Generating…"
                            : "Generate Bug Report"}
                    </button>

                </form>

            </div>


            {/* Success and error messages */}
            {message && (
                <div className="bug-success-message" role="status">
                    <Icon name="checkCircle" size={18} />
                    <span>{message}</span>
                </div>
            )}

            {error && (
                <div className="bug-error-message" role="alert">
                    <Icon name="alert" size={18} />
                    <span>{error}</span>
                </div>
            )}


            {/* Dashboard statistics */}
            <div className="bug-stats-grid">

                <div className="bug-stat-card">
                    <div className="bug-stat-top">
                        <span className="bug-stat-label">Total reports</span>
                        <span className="bug-stat-icon total"><Icon name="file" size={18} /></span>
                    </div>
                    <h2>{bugTickets.length}</h2>
                    <p>Saved in QA Pilot</p>
                </div>

                <div className="bug-stat-card">
                    <div className="bug-stat-top">
                        <span className="bug-stat-label">Pending review</span>
                        <span className="bug-stat-icon pending"><Icon name="clock" size={18} /></span>
                    </div>
                    <h2>{pendingCount}</h2>
                    <p>Awaiting review</p>
                </div>

                <div className="bug-stat-card">
                    <div className="bug-stat-top">
                        <span className="bug-stat-label">Approved</span>
                        <span className="bug-stat-icon approved"><Icon name="check" size={18} /></span>
                    </div>
                    <h2>{approvedCount}</h2>
                    <p>Ready for Jira</p>
                </div>

                <div className="bug-stat-card">
                    <div className="bug-stat-top">
                        <span className="bug-stat-label">Rejected</span>
                        <span className="bug-stat-icon rejected"><Icon name="x" size={18} /></span>
                    </div>
                    <h2>{rejectedCount}</h2>
                    <p>Not sent to Jira</p>
                </div>

            </div>

            {/* Generated bug tickets */}
            <div className="bug-ticket-list">

                <div className="bug-list-header">
                    <h2>Bug Reports</h2>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <label htmlFor="bug-status-filter" style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
                            Filter:
                        </label>
                        <select
                            id="bug-status-filter"
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            aria-label="Filter bug reports by status"
                            style={{
                                minWidth: "160px",
                                padding: "9px 12px",
                                border: "1px solid #dbe2ea",
                                borderRadius: "8px",
                                background: "#ffffff",
                                color: "#334155",
                                fontSize: "13px",
                                cursor: "pointer"
                            }}
                        >
                            <option value="ALL">All Tickets ({bugTickets.length})</option>
                            <option value="PENDING">Pending ({pendingCount})</option>
                            <option value="APPROVED">Approved ({approvedCount})</option>
                            <option value="REJECTED">Rejected ({rejectedCount})</option>
                            <option value="JIRA_CREATED">Created in Jira ({bugTickets.filter((ticket) => Boolean(ticket.jiraIssueKey)).length})</option>
                        </select>

                        <button
                            type="button"
                            onClick={fetchBugTickets}
                            className="bug-refresh-btn"
                            disabled={loading}
                        >
                            <Icon name="refresh" size={15} />
                            {loading ? "Refreshing…" : "Refresh"}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="bug-loading" role="status">
                        <span className="bug-spinner"></span>
                        Loading bug reports…
                    </div>
                ) : bugTickets.length === 0 ? (
                    <div className="bug-empty-state">
                        <span className="bug-empty-icon"><Icon name="bug" size={26} /></span>
                        <strong>No bug reports yet</strong>
                        <span>Enter a bug title above to create your first bug report.</span>
                    </div>
                ) : filteredBugTickets.length === 0 ? (
                    <div className="bug-empty-state">
                        <span className="bug-empty-icon"><Icon name="file" size={26} /></span>
                        <strong>No matching bug reports</strong>
                        <span>There are no tickets in the selected filter.</span>
                        <button
                            type="button"
                            className="bug-refresh-btn"
                            onClick={() => setStatusFilter("ALL")}
                            style={{ marginTop: "12px" }}
                        >
                            Show all tickets
                        </button>
                    </div>
                ) : (

                    filteredBugTickets.map((ticket) => {

                        const isEditing = editingTicketId === ticket.id;
                        const isOpen = Boolean(expandedTickets[ticket.id]) || isEditing;

                        return (

                        <div
                            className="bug-ticket-card"
                            key={ticket.id}
                        >

                            <div className="bug-ticket-heading">

                                <div>
                                    <span className="bug-ticket-id">
                                        <Icon name="bug" size={13} />
                                        BUG-{ticket.id}
                                    </span>

                                    <h3>{ticket.bugTitle}</h3>
                                </div>

                                <span
                                    className={`bug-status ${ticket.reviewStatus.toLowerCase()}`}
                                >
                                    <Icon name={STATUS_ICONS[ticket.reviewStatus] || "clock"} size={14} />
                                    {ticket.reviewStatus}
                                </span>

                            </div>

                            {/* Quick facts and expand control */}
                            {!isEditing && (
                                <div className="bug-ticket-meta">

                                    <div className="bug-chip-row">
                                        <span className={`bug-chip severity-${levelClass(ticket.severity)}`}>
                                            <Icon name="alert" size={13} />
                                            Severity: {ticket.severity || "N/A"}
                                        </span>

                                        <span className={`bug-chip priority-${levelClass(ticket.priority)}`}>
                                            <Icon name="flag" size={13} />
                                            Priority: {ticket.priority || "N/A"}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        className="bug-details-toggle"
                                        aria-expanded={isOpen}
                                        onClick={() => toggleTicketDetails(ticket.id)}
                                    >
                                        {isOpen ? "Hide details" : "View details"}
                                        <Icon name={isOpen ? "chevronUp" : "chevronDown"} size={15} />
                                    </button>

                                </div>
                            )}

                            {!isOpen && !isEditing && ticket.summary && (
                                <p className="bug-summary-preview">
                                    {ticket.summary}
                                </p>
                            )}

                            {isEditing ? (

                                // EDIT MODE
                                <div className="bug-edit-form">

                                    <div className="bug-edit-field">
                                        <label htmlFor={`edit-bugTitle-${ticket.id}`}>Bug title</label>
                                        <textarea
                                            id={`edit-bugTitle-${ticket.id}`}
                                            name="bugTitle"
                                            value={editForm.bugTitle}
                                            onChange={handleEditChange}
                                            rows="2"
                                        />
                                    </div>

                                    <div className="bug-edit-field">
                                        <label htmlFor={`edit-summary-${ticket.id}`}>Summary</label>
                                        <textarea
                                            id={`edit-summary-${ticket.id}`}
                                            name="summary"
                                            value={editForm.summary}
                                            onChange={handleEditChange}
                                            rows="2"
                                        />
                                    </div>

                                    <div className="bug-edit-field">
                                        <label htmlFor={`edit-description-${ticket.id}`}>Description</label>
                                        <textarea
                                            id={`edit-description-${ticket.id}`}
                                            name="description"
                                            value={editForm.description}
                                            onChange={handleEditChange}
                                            rows="3"
                                        />
                                    </div>

                                    <div className="bug-edit-field">
                                        <label htmlFor={`edit-steps-${ticket.id}`}>Steps to reproduce</label>
                                        <textarea
                                            id={`edit-steps-${ticket.id}`}
                                            name="stepsToReproduce"
                                            value={editForm.stepsToReproduce}
                                            onChange={handleEditChange}
                                            rows="4"
                                        />
                                    </div>

                                    <div className="bug-edit-grid">

                                        <div className="bug-edit-field">
                                            <label htmlFor={`edit-expected-${ticket.id}`}>Expected result</label>
                                            <textarea
                                                id={`edit-expected-${ticket.id}`}
                                                name="expectedResult"
                                                value={editForm.expectedResult}
                                                onChange={handleEditChange}
                                                rows="3"
                                            />
                                        </div>

                                        <div className="bug-edit-field">
                                            <label htmlFor={`edit-actual-${ticket.id}`}>Actual result</label>
                                            <textarea
                                                id={`edit-actual-${ticket.id}`}
                                                name="actualResult"
                                                value={editForm.actualResult}
                                                onChange={handleEditChange}
                                                rows="3"
                                            />
                                        </div>

                                        <div className="bug-edit-field">
                                            <label htmlFor={`edit-severity-${ticket.id}`}>Severity</label>

                                            <select
                                                id={`edit-severity-${ticket.id}`}
                                                name="severity"
                                                value={editForm.severity || ""}
                                                onChange={handleEditChange}
                                            >
                                                <option value="" disabled>Select severity</option>
                                                {editForm.severity &&
                                                 !["Critical", "High", "Medium", "Low"].includes(editForm.severity) && (
                                                    <option value={editForm.severity}>
                                                        {editForm.severity}
                                                    </option>
                                                )}
                                                <option value="Critical">Critical</option>
                                                <option value="High">High</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Low">Low</option>
                                            </select>
                                        </div>

                                        <div className="bug-edit-field">
                                            <label htmlFor={`edit-priority-${ticket.id}`}>Priority</label>

                                            <select
                                                id={`edit-priority-${ticket.id}`}
                                                name="priority"
                                                value={editForm.priority || ""}
                                                onChange={handleEditChange}
                                            >
                                                <option value="" disabled>Select priority</option>
                                                {editForm.priority &&
                                                 !["Highest", "High", "Medium", "Low", "Lowest"].includes(editForm.priority) && (
                                                    <option value={editForm.priority}>
                                                        {editForm.priority}
                                                    </option>
                                                )}
                                                <option value="Highest">Highest</option>
                                                <option value="High">High</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Low">Low</option>
                                                <option value="Lowest">Lowest</option>
                                            </select>
                                        </div>

                                    </div>

                                    <div className="bug-edit-field">
                                        <label htmlFor={`edit-environment-${ticket.id}`}>Environment</label>

                                        <select
                                            id={`edit-environment-${ticket.id}`}
                                            name="environment"
                                            value={editForm.environment || ""}
                                            onChange={handleEditChange}
                                        >
                                            <option value="" disabled>Select environment</option>
                                            {editForm.environment &&
                                             !["Production", "Staging", "QA", "UAT", "Development", "Pre-Production", "Other"].includes(editForm.environment) && (
                                                <option value={editForm.environment}>
                                                    {editForm.environment}
                                                </option>
                                            )}
                                            <option value="Production">Production</option>
                                            <option value="Staging">Staging</option>
                                            <option value="QA">QA</option>
                                            <option value="UAT">UAT</option>
                                            <option value="Development">Development</option>
                                            <option value="Pre-Production">Pre-Production</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="bug-edit-actions">

                                        <button
                                            type="button"
                                            className="bug-edit-save-btn"
                                            disabled={savingEdit}
                                            onClick={() => handleSaveEdit(ticket.id)}
                                        >
                                            <Icon name="check" size={15} />
                                            {savingEdit ? "Saving…" : "Save changes"}
                                        </button>

                                        <button
                                            type="button"
                                            className="bug-edit-cancel-btn"
                                            disabled={savingEdit}
                                            onClick={() => setEditingTicketId(null)}
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </div>

                            ) : isOpen ? (

                                // NORMAL VIEW MODE (expanded)
                                <div className="bug-ticket-details">

                                    <div className="bug-detail-box wide">
                                        <strong><Icon name="file" size={15} />Summary</strong>
                                        <p>{ticket.summary || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box wide">
                                        <strong><Icon name="align" size={15} />Description</strong>
                                        <p>{ticket.description || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box wide">
                                        <strong><Icon name="list" size={15} />Steps to reproduce</strong>
                                        <p className="bug-preformatted">
                                            {ticket.stepsToReproduce || "Not provided"}
                                        </p>
                                    </div>

                                    <div className="bug-detail-box">
                                        <strong className="expected"><Icon name="checkCircle" size={15} />Expected result</strong>
                                        <p>{ticket.expectedResult || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box">
                                        <strong className="actual"><Icon name="xCircle" size={15} />Actual result</strong>
                                        <p>{ticket.actualResult || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box">
                                        <strong><Icon name="alert" size={15} />Severity</strong>
                                        <p>{ticket.severity || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box">
                                        <strong><Icon name="flag" size={15} />Priority</strong>
                                        <p>{ticket.priority || "Not provided"}</p>
                                    </div>

                                    <div className="bug-detail-box wide">
                                        <strong><Icon name="monitor" size={15} />Environment</strong>
                                        <p>{ticket.environment || "Not provided"}</p>
                                    </div>

                                    {ticket.jiraIssueKey && (
                                        <div className="bug-detail-box wide">
                                            <strong><Icon name="external" size={15} />Jira issue</strong>
                                            <p>{ticket.jiraIssueKey}</p>
                                        </div>
                                    )}

                                </div>

                            ) : null}

                            {ticket.reviewStatus === "PENDING" &&
                                !isEditing && (

                                    <div className="bug-review-actions">
                                        <button
                                            type="button"
                                            className="bug-edit-btn"
                                            onClick={() => startEditing(ticket)}
                                        >
                                            <Icon name="edit" size={15} />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="bug-approve-btn"
                                            disabled={updatingId === ticket.id}
                                            onClick={() =>
                                                handleReview(ticket.id, "APPROVED")
                                            }
                                        >
                                            <Icon name="check" size={15} />
                                            Approve
                                        </button>

                                        <button
                                            type="button"
                                            className="bug-reject-btn"
                                            disabled={updatingId === ticket.id}
                                            onClick={() =>
                                                handleReview(ticket.id, "REJECTED")
                                            }
                                        >
                                            <Icon name="x" size={15} />
                                            Reject
                                        </button>

                                    </div>

                                )}

                            {ticket.reviewStatus === "APPROVED" && (
                                <div className="jira-create-section">

                                    {ticket.jiraIssueKey ? (
                                        <a
                                            className="jira-issue-link"
                                            href={`https://hybridqa1.atlassian.net/browse/${ticket.jiraIssueKey}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Icon name="external" size={15} />
                                            Open Jira issue: {ticket.jiraIssueKey}
                                        </a>
                                    ) : (
                                        <button
                                            type="button"
                                            className="jira-create-btn"
                                            disabled={updatingId === ticket.id}
                                            onClick={() => handleCreateJira(ticket.id)}
                                        >
                                            <Icon name="external" size={15} />
                                            {updatingId === ticket.id
                                                ? "Creating Jira issue…"
                                                : "Create Jira Issue"}
                                        </button>
                                    )}

                                </div>
                            )}

                        </div>

                        );

                    })

                )}

            </div>

        </div>
    );
}

export default BugTicketGenerator;