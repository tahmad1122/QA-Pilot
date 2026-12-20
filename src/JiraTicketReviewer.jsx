import React, { useState } from "react";
import "./JiraTicketReviewer.css";

const API_URL = "http://localhost:8080/api/jira/reviews";

// Lightweight inline SVG icons (no extra dependency required)
const ICONS = {
    shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", "M9 12l2 2 4-4"],
    search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M21 21l-4.35-4.35"],
    sparkles: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z", "M19 16v4", "M17 18h4"],
    checkCircle: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4L12 14.01l-3-3"],
    check: ["M20 6L9 17l-5-5"],
    alert: ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z", "M12 9v4", "M12 17h.01"],
    xCircle: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M15 9l-6 6", "M9 9l6 6"],
    bulb: ["M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5", "M9 18h6", "M10 22h4"],
    help: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", "M12 17h.01"],
    file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"],
    edit: ["M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z", "M15 5l4 4"],
    chevronDown: ["M6 9l6 6 6-6"]
};

function Icon({ name, size = 16 }) {
    return (
        <svg
            className="review-icon"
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

function JiraTicketReviewer() {
    const [issueKey, setIssueKey] = useState("");
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [approving, setApproving] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isApproved, setIsApproved] = useState(false);

const handleReview = async () => {
    if (!issueKey.trim()) {
        setError("Please enter a Jira issue key.");
        return;
    }

    try {
        setLoading(true);
        setError("");
        setSuccessMessage("");
        setReview(null);
        setIsApproved(false);

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(issueKey.trim())}`,
            { method: "POST" }
        );

        const responseText = await response.text();

        let data = {};

        try {
            data = responseText ? JSON.parse(responseText) : {};
        } catch {
            data = { message: responseText };
        }

        const backendMessage = [
            data.message,
            data.error,
            data.detail,
            data.title,
            responseText
        ]
            .filter(Boolean)
            .join(" ");

        // Jira issue not found or inaccessible
        const isJiraNotFound =
            response.status === 404 ||
            /HTTP status:\s*404|Issue does not exist or you do not have permission/i
                .test(backendMessage);

        if (isJiraNotFound) {
            throw new Error(
                `Jira issue "${issueKey.trim()}" was not found or your Jira account does not have permission to access it. Check the issue key and permissions.`
            );
        }

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                "Jira authentication failed or access was denied. Check your Jira credentials and permissions."
            );
        }

        if (!response.ok) {
            throw new Error(
                data.message ||
                data.error ||
                `Unable to review Jira ticket. Server returned HTTP ${response.status}.`
            );
        }

        setReview(data);

    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
};

    // Approve recommendations and update Jira
    const handleApproveChanges = async () => {
        if (!review?.recommendedSummary?.trim()) {
            setError("Recommended summary cannot be empty.");
            return;
        }

        if (!review?.recommendedDescription?.trim()) {
            setError("Recommended description cannot be empty.");
            return;
        }

        try {
            setApproving(true);
            setError("");
            setSuccessMessage("");

            const response = await fetch(
                `${API_URL}/${encodeURIComponent(review.issueKey)}/approve`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        summary: review.recommendedSummary,
                        description: review.recommendedDescription
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update the Jira ticket."
                );
            }

            setSuccessMessage(
                `Jira ticket ${data.issueKey} updated successfully.`
            );

            setIsApproved(true);

        } catch (err) {
            setError(err.message);
        } finally {
            setApproving(false);
        }
    };

    const handleRecommendationChange = (field, value) => {
        setReview((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    const getScoreClass = (score) => {
        if (score >= 80) return "review-score-good";
        if (score >= 50) return "review-score-average";
        return "review-score-low";
    };

    const strengths = review?.strengths || [];
    const missingInformation = review?.missingInformation || [];
    const issuesFound = review?.issuesFound || [];
    const suggestions = review?.improvementSuggestions || [];

    // Visual only: width of the score bar (0 to 100)
    const scoreWidth = Math.min(
        100,
        Math.max(0, Number(review?.qualityScore) || 0)
    );

    return (
        <div className="jira-reviewer-page">

            {/* Page Header */}
            <div className="jira-reviewer-header">
                <div>
                    <h1>Ticket Quality Review</h1>
                    <p>
                        Evaluate a Jira issue for completeness and clarity,
                        then apply AI-recommended improvements to its summary
                        and description.
                    </p>
                </div>
            </div>

            {/* Jira Search */}
            <div className="jira-review-input-card">
                <label htmlFor="jiraIssueKey">
                    Jira issue key
                </label>

                <div className="jira-review-input-row">
                    <div className="review-input-wrap">
                        <Icon name="search" size={17} />
                        <input
                            id="jiraIssueKey"
                            type="text"
                            placeholder="Example: SCRUM-13"
                            value={issueKey}
                            onChange={(e) => setIssueKey(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleReview();
                                }
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleReview}
                        disabled={loading || approving}
                    >
                        <Icon name="sparkles" size={16} />
                        {loading ? "Analyzing…" : "Review Ticket"}
                    </button>
                </div>

                <small>
                    The AI reviews the summary and description of an existing
                    Jira issue. Nothing is changed in Jira until you approve.
                </small>
            </div>

            {/* Error Message */}
            {error && (
                <div className="jira-review-error" role="alert">
                    <Icon name="alert" size={18} />
                    <span>{error}</span>
                </div>
            )}

            {/* Success Message */}
            {successMessage && (
                <div className="jira-review-success" role="status">
                    <Icon name="checkCircle" size={18} />
                    {successMessage}
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="jira-review-loading" role="status">
                    <div className="review-spinner"></div>
                    <span>Analyzing ticket quality…</span>
                </div>
            )}

            {/* Review Results */}
            {review && !loading && (
                <div className="jira-review-results">

                    {/* Ticket Overview */}
                    <div className="jira-review-overview">

                        <div className="jira-review-ticket-info">
                            <span className="review-label">
                                Jira issue
                            </span>

                            <h2>{review.issueKey}</h2>

                            <span className="review-subtitle">
                                AI quality analysis
                            </span>
                        </div>

                        <div className="review-score-container">
                            <span className="review-label">
                                Quality score
                            </span>

                            <div
                                className={`review-score ${getScoreClass(
                                    review.qualityScore
                                )}`}
                            >
                                {review.qualityScore}/100
                            </div>

                            <div
                                className="review-score-bar"
                                role="progressbar"
                                aria-label="Quality score"
                                aria-valuemin="0"
                                aria-valuemax="100"
                                aria-valuenow={scoreWidth}
                            >
                                <span
                                    className={getScoreClass(review.qualityScore)}
                                    style={{ width: `${scoreWidth}%` }}
                                ></span>
                            </div>
                        </div>

                    </div>

                    {/* Overall Assessment */}
                    <div className="jira-review-assessment">
                        <div>
                            <span className="review-section-eyebrow">
                                <Icon name="sparkles" size={14} />
                                AI assessment
                            </span>
                            <h3>Overall assessment</h3>
                        </div>

                        <p>{review.overallAssessment}</p>
                    </div>

                    {/* Compact Statistics */}
                    <div className="jira-review-stats">

                        <div className="jira-review-stat-card">
                            <div className="review-stat-top">
                                <span className="stat-title">Strengths</span>
                                <span className="stat-icon-tile tile-green">
                                    <Icon name="checkCircle" size={18} />
                                </span>
                            </div>
                            <span className="stat-number">
                                {strengths.length}
                            </span>
                            <span className="stat-desc">What the ticket does well</span>
                        </div>

                        <div className="jira-review-stat-card">
                            <div className="review-stat-top">
                                <span className="stat-title">Missing information</span>
                                <span className="stat-icon-tile tile-orange">
                                    <Icon name="help" size={18} />
                                </span>
                            </div>
                            <span className="stat-number">
                                {missingInformation.length}
                            </span>
                            <span className="stat-desc">Details to add</span>
                        </div>

                        <div className="jira-review-stat-card">
                            <div className="review-stat-top">
                                <span className="stat-title">Issues found</span>
                                <span className="stat-icon-tile tile-red">
                                    <Icon name="alert" size={18} />
                                </span>
                            </div>
                            <span className="stat-number">
                                {issuesFound.length}
                            </span>
                            <span className="stat-desc">Problems detected</span>
                        </div>

                        <div className="jira-review-stat-card">
                            <div className="review-stat-top">
                                <span className="stat-title">Suggestions</span>
                                <span className="stat-icon-tile tile-blue">
                                    <Icon name="bulb" size={18} />
                                </span>
                            </div>
                            <span className="stat-number">
                                {suggestions.length}
                            </span>
                            <span className="stat-desc">Recommended improvements</span>
                        </div>

                    </div>

                    {/* Collapsible Review Details */}
                    <div className="jira-review-details">

                        <div className="review-details-heading">
                            <div>
                                <h3>Review details</h3>
                                <p>
                                    Expand a section to view the AI findings.
                                </p>
                            </div>
                        </div>

                        <details className="review-detail-item">
                            <summary>
                                <span className="detail-title">
                                    <span className="detail-icon icon-green"><Icon name="checkCircle" size={16} /></span>
                                    Strengths
                                </span>
                                <span className="detail-count count-green">
                                    {strengths.length}
                                </span>
                                <Icon name="chevronDown" size={16} />
                            </summary>

                            <ul>
                                {strengths.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                                {strengths.length === 0 && (
                                    <li className="review-empty-item">None identified.</li>
                                )}
                            </ul>
                        </details>

                        <details className="review-detail-item">
                            <summary>
                                <span className="detail-title">
                                    <span className="detail-icon icon-orange"><Icon name="help" size={16} /></span>
                                    Missing information
                                </span>
                                <span className="detail-count count-orange">
                                    {missingInformation.length}
                                </span>
                                <Icon name="chevronDown" size={16} />
                            </summary>

                            <ul>
                                {missingInformation.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                                {missingInformation.length === 0 && (
                                    <li className="review-empty-item">None identified.</li>
                                )}
                            </ul>
                        </details>

                        <details className="review-detail-item">
                            <summary>
                                <span className="detail-title">
                                    <span className="detail-icon icon-red"><Icon name="alert" size={16} /></span>
                                    Issues found
                                </span>
                                <span className="detail-count count-red">
                                    {issuesFound.length}
                                </span>
                                <Icon name="chevronDown" size={16} />
                            </summary>

                            <ul>
                                {issuesFound.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                                {issuesFound.length === 0 && (
                                    <li className="review-empty-item">None identified.</li>
                                )}
                            </ul>
                        </details>

                        <details className="review-detail-item">
                            <summary>
                                <span className="detail-title">
                                    <span className="detail-icon icon-blue"><Icon name="bulb" size={16} /></span>
                                    Improvement suggestions
                                </span>
                                <span className="detail-count count-blue">
                                    {suggestions.length}
                                </span>
                                <Icon name="chevronDown" size={16} />
                            </summary>

                            <ul>
                                {suggestions.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                                {suggestions.length === 0 && (
                                    <li className="review-empty-item">None identified.</li>
                                )}
                            </ul>
                        </details>

                    </div>

                    {/* Recommendations */}
                    <div className="jira-review-recommendations">

                        <div className="recommendations-heading">
                            <div>
                                <h3>Recommended changes</h3>
                                <p>
                                    {isApproved
                                        ? "The Jira issue was updated with the approved content."
                                        : "Review and edit the recommendations before updating the Jira issue."
                                    }
                                </p>
                            </div>

                            {isApproved && (
                                <span className="approved-status">
                                    <Icon name="check" size={14} />
                                    Updated
                                </span>
                            )}
                        </div>

                        {/* Recommended Summary */}
                        <div className="recommendation-field">
                            <label htmlFor="recommendedSummary">
                                <Icon name="edit" size={14} />
                                Recommended summary
                            </label>

                            {isApproved ? (
                                <div className="recommended-content">
                                    {review.recommendedSummary}
                                </div>
                            ) : (
                                <textarea
                                    id="recommendedSummary"
                                    className="review-edit-textarea"
                                    value={review.recommendedSummary || ""}
                                    onChange={(e) =>
                                        handleRecommendationChange(
                                            "recommendedSummary",
                                            e.target.value
                                        )
                                    }
                                    rows="2"
                                />
                            )}
                        </div>

                        {/* Recommended Description */}
                        <div className="recommendation-field">
                            <label htmlFor="recommendedDescription">
                                <Icon name="file" size={14} />
                                Recommended description
                            </label>

                            {isApproved ? (
                                <div className="recommended-content recommended-description">
                                    {review.recommendedDescription}
                                </div>
                            ) : (
                                <textarea
                                    id="recommendedDescription"
                                    className="review-edit-textarea recommended-description"
                                    value={review.recommendedDescription || ""}
                                    onChange={(e) =>
                                        handleRecommendationChange(
                                            "recommendedDescription",
                                            e.target.value
                                        )
                                    }
                                    rows="8"
                                />
                            )}
                        </div>

                        {/* Approval Button */}
                        {!isApproved && (
                            <div className="jira-approval-actions">
                                <button
                                    type="button"
                                    className="jira-approve-update-btn"
                                    onClick={handleApproveChanges}
                                    disabled={approving}
                                >
                                    <Icon name="check" size={16} />
                                    {approving
                                        ? "Updating Jira…"
                                        : "Approve & Update Jira"
                                    }
                                </button>
                            </div>
                        )}

                    </div>

                </div>
            )}

        </div>
    );
}

export default JiraTicketReviewer;