
import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import BugTicketGenerator from "./BugTicketGenerator";
import JiraTicketReviewer from "./JiraTicketReviewer";

const API_URL = "http://localhost:8080/api/test-cases";

function App() {

  // ==========================================
  // GENERAL APPLICATION STATES
  // ==========================================

  const [activeModule, setActiveModule] = useState("test-cases");

  const [requirement, setRequirement] = useState("");
  const [testCases, setTestCases] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedRows, setExpandedRows] = useState({});


  // ==========================================
  // DOCUMENT UPLOAD STATES
  // ==========================================

  const [inputMode, setInputMode] = useState("text");

  const [selectedFile, setSelectedFile] = useState(null);

  const fileInputRef = useRef(null);

    // ==========================================
  // FRIENDLY API ERROR HANDLER
  // ==========================================

  const getFriendlyError = async (response) => {

    let data = null;

    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (response.status === 400) {
      return (
        data?.message ||
        data?.detail ||
        "Invalid requirement. Please check your input and try again."
      );
    }

    if (response.status === 413) {
      return "The uploaded document is too large. Please upload a smaller file.";
    }

    if (response.status === 429) {
      return "The AI service is receiving too many requests. Please wait and try again.";
    }

    if (response.status === 503) {
      return "The AI service is temporarily unavailable. Please try again later.";
    }

    if (response.status >= 500) {
      return "Unable to generate test cases due to a server or AI processing error. Please try again.";
    }

    return (
      data?.message ||
      data?.detail ||
      "Something went wrong. Please try again."
    );
  };


  // ==========================================
  // LOAD SAVED TEST CASES
  // ==========================================

  useEffect(() => {

    const loadTestCases = async () => {

      try {

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load saved test cases.");
        }

        const data = await response.json();

        setTestCases(Array.isArray(data) ? data : []);

      } catch (err) {

        console.error("Loading test cases failed:", err);

      }

    };

    loadTestCases();

  }, []);


  // ==========================================
  // GENERATE TEST CASES FROM TEXT REQUIREMENT
  // ==========================================

  const generateTestCases = async () => {

    if (!requirement.trim()) {

      setError(
        "Enter a requirement or user story to generate test cases."
      );

      return;
    }

    setLoading(true);
    setError("");
    setTestCases([]);
    setExpandedRows({});

    try {

      const response = await fetch(
        `${API_URL}/generate`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            requirement: requirement,
          }),
        }
      );

      if (!response.ok) {

        const message = await getFriendlyError(response);

        throw new Error(message);

      }

      const data = await response.json();

      if (!Array.isArray(data)) {

        throw new Error(
          "Unexpected response format received from the server."
        );

      }

      const updatedTestCases = data.map((testCase) => ({
        ...testCase,
        reviewStatus: testCase.reviewStatus || "PENDING",
      }));

      setTestCases(updatedTestCases);

      setStatusFilter("ALL");
      setSearchTerm("");
      setRequirement("");

    } catch (err) {

      console.error("Generation error:", err);

      setError(
        err.message ||
        "Test case generation failed. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // VALIDATE SELECTED PDF OR DOCX DOCUMENT
  // ==========================================

  const handleFileSelection = (file) => {

    if (!file) {
      return;
    }

    const fileName = file.name.toLowerCase();

    if (
      !fileName.endsWith(".pdf") &&
      !fileName.endsWith(".docx")
    ) {

      setSelectedFile(null);

      setError(
        "Invalid file format. Please upload a PDF or DOCX document."
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (file.size === 0) {

      setSelectedFile(null);

      setError("The selected document is empty.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setSelectedFile(file);
    setError("");

  };


  // ==========================================
  // REMOVE SELECTED DOCUMENT
  // ==========================================

  const removeSelectedFile = () => {

    setSelectedFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

  };


  // ==========================================
  // GENERATE TEST CASES FROM PDF OR DOCX
  // ==========================================

  const generateFromDocument = async () => {

    if (!selectedFile) {

      setError("Please select a PDF or DOCX document.");

      return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);

    setLoading(true);
    setError("");
    setTestCases([]);
    setExpandedRows({});

    try {

      const response = await fetch(
        `${API_URL}/generate-from-document`,
        {
          method: "POST",
          body: formData,
        }
      );

      // const responseText = await response.text();

      // let data = null;

      // try {

      //   data = responseText
      //     ? JSON.parse(responseText)
      //     : null;

      // } catch {

      //   data = null;

      // }

      // if (!response.ok) {

      //   throw new Error(
      //     data?.message ||
      //     data?.detail ||
      //     data?.error ||
      //     responseText ||
      //     `Request failed with status ${response.status}.`
      //   );

      // }

      // if (!Array.isArray(data)) {

      //   throw new Error(
      //     "Unexpected response format received from the server."
      //   );

      // }

            const data = await response.json().catch(() => null);

      if (!response.ok) {

        const message = await getFriendlyError(
          new Response(JSON.stringify(data || {}), {
            status: response.status,
            headers: {
              "Content-Type": "application/json",
            },
          })
        );

        throw new Error(message);

      }

      if (!Array.isArray(data)) {

        throw new Error(
          "Unexpected response received from the server. Please try again."
        );

      }




      const updatedTestCases = data.map((testCase) => ({
        ...testCase,
        reviewStatus: testCase.reviewStatus || "PENDING",
      }));

      setTestCases(updatedTestCases);

      setStatusFilter("ALL");
      setSearchTerm("");

      // Clear selected document after successful generation
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {

      console.error("Document generation error:", err);

      setError(
        err.message ||
        "Document-based test case generation failed."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================
  // APPROVE OR REJECT TEST CASE
  // ==========================================

  const handleReview = async (index, status) => {

    const testCase = testCases[index];

    if (!testCase || !testCase.testCaseId) {

      setError(
        "Unable to update review status: test case ID is missing."
      );

      return;
    }

    try {

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(
          testCase.testCaseId
        )}/review`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: status,
          }),
        }
      );

      if (!response.ok) {

        const message = await response.text();

        throw new Error(
          message || "Unable to update review status."
        );

      }

      const updatedTestCase = await response.json();

      setTestCases((previousTestCases) =>
        previousTestCases.map((item, currentIndex) =>
          currentIndex === index
            ? updatedTestCase
            : item
        )
      );

      setError("");

    } catch (err) {

      console.error("Review update failed:", err);

      setError(
        err.message ||
        "Unable to update review status."
      );

    }

  };


  // ==========================================
  // EXPORT APPROVED TEST CASES TO EXCEL
  // ==========================================

  const handleExport = async () => {

    try {

      const response = await fetch(
        `${API_URL}/export`
      );

      if (!response.ok) {

        throw new Error("Excel export failed.");

      }

      const blob = await response.blob();

      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = "approved-test-cases.xlsx";

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(fileUrl);

    } catch (error) {

      console.error("Excel export error:", error);

      alert("Export failed. Please try again.");

    }

  };


  // ==========================================
  // EXPAND OR COLLAPSE TEST CASE DETAILS
  // ==========================================

  const toggleDetails = (index) => {

    setExpandedRows((previous) => ({
      ...previous,
      [index]: !previous[index],
    }));

  };


  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const totalCount = testCases.length;

  const approvedCount = testCases.filter(
    (testCase) => testCase.reviewStatus === "APPROVED"
  ).length;

  const rejectedCount = testCases.filter(
    (testCase) => testCase.reviewStatus === "REJECTED"
  ).length;

  const pendingCount = testCases.filter(
    (testCase) => testCase.reviewStatus === "PENDING"
  ).length;


  // ==========================================
  // SEARCH AND FILTER TEST CASES
  // ==========================================

  const filteredTestCases = testCases

    .map((testCase, index) => ({
      testCase,
      index,
    }))

    .filter(({ testCase }) => {

      const searchText = searchTerm.toLowerCase();

      const searchableFields = [
        testCase.testCaseId,
        testCase.scenario,
        testCase.testType,
        testCase.precondition,
        testCase.expectedResult,
      ];

      const matchesSearch = searchableFields
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        testCase.reviewStatus === statusFilter;

      return matchesSearch && matchesStatus;

    });


  // ==========================================
  // DISPLAY TEST DATA
  // ==========================================

  const renderTestData = (testData) => {

    if (
      !testData ||
      typeof testData !== "object"
    ) {

      return (
        <p>
          {testData || "No test data specified."}
        </p>
      );

    }

    const entries = Object.entries(testData);

    if (entries.length === 0) {

      return (
        <p>No test data specified.</p>
      );

    }

    return (

      <div className="test-data-list">

        {entries.map(([key, value]) => (

          <div
            className="test-data-item"
            key={key}
          >

            <span>{key}</span>

            <strong>{String(value)}</strong>

          </div>

        ))}

      </div>

    );

  };


  // ==========================================
  // APPLICATION UI
  // ==========================================

  return (

    <div className="app-shell">


      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-logo">
            Q
          </div>

          <div>

            <h2>QA Pilot</h2>

            <span>AI-powered QA assistant </span>

          </div>

        </div>


        <div className="sidebar-label">
          Workspace
        </div>


        <nav className="sidebar-nav">


          {/* TEST CASE GENERATOR */}

          <div
            className={`nav-item ${
              activeModule === "test-cases"
                ? "active"
                : ""
            }`}
            onClick={() => setActiveModule("test-cases")}
            style={{ cursor: "pointer" }}
          >

            <span className="nav-icon">▦</span>

            <span>Test Case Generator</span>

            {activeModule === "test-cases" && (
              <span className="nav-arrow">›</span>
            )}

          </div>


          {/* BUG REPORT GENERATOR */}

          <div
            className={`nav-item ${
              activeModule === "bug-tickets"
                ? "active"
                : ""
            }`}
            onClick={() => setActiveModule("bug-tickets")}
            style={{ cursor: "pointer" }}
          >

            <span className="nav-icon">⌘</span>

            <span>Bug Report Generator</span>

            {activeModule === "bug-tickets" && (
              <span className="nav-arrow">›</span>
            )}

          </div>


          {/* JIRA TICKET REVIEWER */}

          <div
            className={`nav-item ${
              activeModule === "jira-reviewer"
                ? "active"
                : ""
            }`}
            onClick={() => setActiveModule("jira-reviewer")}
            style={{ cursor: "pointer" }}
          >

            <span className="nav-icon">▤</span>

            <span>Ticket Quality Review</span>

            {activeModule === "jira-reviewer" && (
              <span className="nav-arrow">›</span>
            )}

          </div>


        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="engine-card">

            <div className="engine-status">

              <span className="online-dot"></span>

              AI Engine

            </div>

            <h4>Powered by Groq LLM</h4>

            <p>LLM-assisted test design</p>

          </div>


          <div className="sidebar-version">

            <span>AI QA Assistant</span>

            <span>v1.0</span>

          </div>

        </div>

      </aside>


      {/* ======================================
          MAIN WORKSPACE
      ====================================== */}

      <main className="main-content">


        {/* TOP NAVIGATION */}

        <header className="topbar">

          <div className="breadcrumb">

            Workspace <span>/</span>{" "}

            {activeModule === "bug-tickets"
              ? "Jira Bug Generator"
              : activeModule === "jira-reviewer"
              ? "Jira Ticket Reviewer"
              : "Test Case Generator"}

          </div>


          <div className="topbar-right">

            <div className="ai-indicator">

              <span>✧</span>

              AI-assisted

            </div>


            <div className="user-profile">

              <div className="user-avatar">
                QA
              </div>

              <div className="user-info">

                <strong>QA Workspace</strong>

                <span>Test Management</span>

              </div>

            </div>

          </div>

        </header>


        {/* ======================================
            OTHER MODULES
        ====================================== */}

        {activeModule === "bug-tickets" ? (

          <BugTicketGenerator />

        ) : activeModule === "jira-reviewer" ? (

          <JiraTicketReviewer />

        ) : (

          <>


            {/* ==================================
                PAGE HEADING
            ================================== */}

            <section className="page-heading">

              <div>

                <div className="page-eyebrow">
                  AI-assisted test design
                </div>

                <h1>Test Case Generator</h1>

                <p>
                  Convert requirements and user stories into structured,
                  review-ready test cases with preconditions, steps,
                  test data and expected results.
                </p>

              </div>


              <div className="page-tag">

                <span className="page-tag-dot"></span>

                Powered by Groq

              </div>

            </section>


            {/* ==================================
                REQUIREMENT INPUT CARD
            ================================== */}

            <section className="generator-card">


              {/* CARD HEADING */}

              <div className="generator-heading">

                <div className="generator-title">

                  <div className="section-icon">
                    ✧
                  </div>

                  <div>

                    <h2>Generate Test Cases</h2>

                    <p>
                      Provide a requirement or upload a user story document.
                    </p>

                  </div>

                </div>


                <span className="step-label">
                  Step 1
                </span>

              </div>


              {/* ==================================
                  INPUT MODE SWITCH
              ================================== */}

              <div className="input-mode-switch">

                <button
                  type="button"
                  className={`input-mode-tab ${
                    inputMode === "text"
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setInputMode("text");
                    setError("");
                  }}
                  disabled={loading}
                >

                  <span>✎</span>

                  Write Requirement

                </button>


                <button
                  type="button"
                  className={`input-mode-tab ${
                    inputMode === "document"
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setInputMode("document");
                    setError("");
                  }}
                  disabled={loading}
                >

                  <span>↥</span>

                  Upload Document

                </button>

              </div>


              {/* ==================================
                  TEXT REQUIREMENT MODE
              ================================== */}

              {inputMode === "text" ? (

                <>

                  <label htmlFor="requirement">
                    Requirement or user story
                  </label>


                  <textarea
                    id="requirement"
                    value={requirement}
                    onChange={(event) =>
                      setRequirement(event.target.value)
                    }
                    placeholder="Example: As a registered user, I can log in with a valid email and password. On invalid credentials, the system displays an error message and does not create a session. The account is locked after 5 consecutive failed attempts."
                    rows="4"
                  />


                  <div className="generator-footer">

                    <div className="input-hint">

                      <span>ⓘ</span>

                      Include acceptance criteria, business rules, and expected results.

                    </div>


                    <button
                      type="button"
                      className="generate-btn"
                      onClick={generateTestCases}
                      disabled={loading}
                    >

                      {loading ? (

                        <>
                          <span className="loading-spinner"></span>
                          Generating…
                        </>

                      ) : (

                        <>
                          <span>✧</span>
                          Generate Test Cases
                          <span className="button-arrow">→</span>
                        </>

                      )}

                    </button>


                    <button
                      type="button"
                      className="generate-btn"
                      onClick={handleExport}
                      disabled={!testCases.some(
                        testCase =>
                          testCase.reviewStatus === "APPROVED"
                      )}
                    >

                      Export Approved Test Cases

                    </button>

                  </div>

                </>

              ) : (


                /* ==================================
                   DOCUMENT UPLOAD MODE
                ================================== */

                <>

                  <div className="document-upload-panel">


                    {/* FILE INPUT */}

                    <input
                      ref={fileInputRef}
                      type="file"
                      id="requirementFile"
                      className="document-file-input"
                      accept=".pdf,.docx"
                      onChange={(event) =>
                        handleFileSelection(
                          event.target.files?.[0]
                        )
                      }
                    />


                    {/* UPLOAD AREA */}

                    <label
                      htmlFor="requirementFile"
                      className="document-upload-dropzone"
                    >

                      <span className="document-upload-icon">
                        ↑
                      </span>


                      <strong>
                        Upload Requirement Document
                      </strong>


                      <span className="document-upload-description">
                        Click here to browse your document
                      </span>


                      <span className="document-upload-formats">
                        Supported formats: PDF and DOCX
                      </span>


                      <span className="document-browse-button">
                        Browse Files
                      </span>

                    </label>


                    {/* SELECTED DOCUMENT */}

                    {selectedFile && (

                      <div className="selected-document">


                        <div className="selected-document-info">

                          <span className="selected-document-icon">
                            ▤
                          </span>


                          <div>

                            <strong>
                              {selectedFile.name}
                            </strong>

                            <span>
                              {(selectedFile.size / 1024).toFixed(2)} KB
                            </span>

                          </div>

                        </div>


                        <button
                          type="button"
                          className="remove-document-btn"
                          onClick={removeSelectedFile}
                        >

                          Remove

                        </button>

                      </div>

                    )}

                  </div>


                  {/* DOCUMENT GENERATION FOOTER */}

                  <div className="generator-footer">

                    <div className="input-hint">

                      <span>ⓘ</span>

                      Upload a requirement or user story document.

                    </div>


                    <button
                      type="button"
                      className="generate-btn"
                      onClick={generateFromDocument}
                      disabled={loading || !selectedFile}
                    >

                      {loading ? (

                        <>
                          <span className="loading-spinner"></span>
                          Generating…
                        </>

                      ) : (

                        <>
                          <span>✧</span>
                          Generate Test Cases
                          <span className="button-arrow">→</span>
                        </>

                      )}

                    </button>


                    <button
                      type="button"
                      className="generate-btn"
                      onClick={handleExport}
                      disabled={!testCases.some(
                        testCase =>
                          testCase.reviewStatus === "APPROVED"
                      )}
                    >

                      Export Approved Test Cases

                    </button>

                  </div>

                </>

              )}


              {/* ERROR MESSAGE */}

              {error && (

                <div className="error-message">

                  <strong>Error:</strong> {error}

                </div>

              )}

            </section>


            {/* ==================================
                DASHBOARD STATISTICS
            ================================== */}

            <section className="stats-grid">


              {/* TOTAL */}

              <div className="stat-card">

                <div className="stat-top">

                  <span className="stat-label">
                    Total test cases
                  </span>

                  <span className="stat-icon total-icon">
                    ▦
                  </span>

                </div>

                <h2>{totalCount}</h2>

                <p>In the current suite</p>

              </div>


              {/* APPROVED */}

              <div className="stat-card">

                <div className="stat-top">

                  <span className="stat-label">
                    Approved
                  </span>

                  <span className="stat-icon approved-icon">
                    ✓
                  </span>

                </div>

                <h2>{approvedCount}</h2>

                <p>Ready for execution</p>

              </div>


              {/* REJECTED */}

              <div className="stat-card">

                <div className="stat-top">

                  <span className="stat-label">
                    Rejected
                  </span>

                  <span className="stat-icon rejected-icon">
                    ×
                  </span>

                </div>

                <h2>{rejectedCount}</h2>

                <p>Excluded from the suite</p>

              </div>


              {/* PENDING */}

              <div className="stat-card">

                <div className="stat-top">

                  <span className="stat-label">
                    Pending review
                  </span>

                  <span className="stat-icon pending-icon">
                    ◷
                  </span>

                </div>

                <h2>{pendingCount}</h2>

                <p>Awaiting review</p>

              </div>

            </section>


            {/* ==================================
                TEST CASE REPOSITORY
            ================================== */}

            <section className="results-card">


              {/* RESULTS HEADING */}

              <div className="results-heading">

                <div>

                  <h2>Test Case Repository</h2>

                  <p>
                    Review AI-generated test cases, then approve or reject them before export.
                  </p>

                </div>


                <div className="results-count">

                  {filteredTestCases.length} of {totalCount} test cases

                </div>

              </div>


              {/* ==================================
                  SEARCH AND FILTER
              ================================== */}

              <div className="table-toolbar">


                <div className="search-box">

                  <span>⌕</span>

                  <input
                    type="text"
                    placeholder="Search by ID, scenario, type or expected result"
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                  />

                </div>


                <select
                  className="status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  aria-label="Filter test cases by review status"
                >

                  <option value="ALL">
                    All statuses
                  </option>

                  <option value="PENDING">
                    Pending
                  </option>

                  <option value="APPROVED">
                    Approved
                  </option>

                  <option value="REJECTED">
                    Rejected
                  </option>

                </select>

              </div>


              {/* ==================================
                  LOADING STATE
              ================================== */}

              {loading && (

                <div className="empty-state">

                  <div className="large-spinner"></div>

                  <h3>Generating test cases</h3>

                  <p>
                    Analyzing the requirement and designing test scenarios.
                  </p>

                </div>

              )}


              {/* ==================================
                  INITIAL EMPTY STATE
              ================================== */}

              {!loading && testCases.length === 0 && (

                <div className="empty-state">

                  <div className="empty-icon">
                    ✧
                  </div>

                  <h3>No test cases yet</h3>

                  <p>
                    Enter a requirement or upload a document above
                    and select Generate Test Cases to create your first suite.
                  </p>

                </div>

              )}


              {/* ==================================
                  NO SEARCH RESULTS
              ================================== */}

              {!loading &&
                testCases.length > 0 &&
                filteredTestCases.length === 0 && (

                  <div className="empty-state compact-empty">

                    <h3>No matching test cases</h3>

                    <p>
                      Adjust the search term or the status filter.
                    </p>

                  </div>

                )}


              {/* ==================================
                  TEST CASE TABLE
              ================================== */}

              {!loading && filteredTestCases.length > 0 && (

                <div className="table-wrapper">

                  <table className="test-case-table">


                    {/* TABLE HEADER */}

                    <thead>

                      <tr>

                        <th>Test case</th>

                        <th>Type</th>

                        <th>Priority</th>

                        <th>Review status</th>

                        <th>Actions</th>

                      </tr>

                    </thead>


                    {/* TABLE BODY */}

                    <tbody>

                      {filteredTestCases.map(({ testCase, index }) => (

                        <React.Fragment
                          key={`${testCase.testCaseId || "tc"}-${index}`}
                        >


                          {/* MAIN TABLE ROW */}

                          <tr className="main-table-row">


                            {/* TEST CASE DETAILS */}

                            <td className="test-case-cell">

                              <div className="test-case-id">
                                {testCase.testCaseId || `TC-${index + 1}`}
                              </div>

                              <div className="test-case-title">
                                {testCase.scenario || "Untitled scenario"}
                              </div>

                              <button
                                type="button"
                                className="details-toggle"
                                onClick={() => toggleDetails(index)}
                              >

                                {expandedRows[index]
                                  ? "Hide details ↑"
                                  : "View details ↓"}

                              </button>

                            </td>


                            {/* TEST TYPE */}

                            <td>

                              <span className="type-label">
                                {testCase.testType || "-"}
                              </span>

                            </td>


                            {/* PRIORITY */}

                            <td>

                              <span
                                className={`priority-label ${String(
                                  testCase.priority || "medium"
                                ).toLowerCase()}`}
                              >

                                <span className="priority-dot"></span>

                                {testCase.priority || "N/A"}

                              </span>

                            </td>


                            {/* REVIEW STATUS */}

                            <td>

                              <span
                                className={`status-badge ${(
                                  testCase.reviewStatus || "PENDING"
                                ).toLowerCase()}`}
                              >

                                <span className="status-dot"></span>

                                {testCase.reviewStatus || "PENDING"}

                              </span>

                            </td>


                            {/* ACTIONS */}

                            <td>

                              {testCase.reviewStatus === "PENDING" ? (

                                <div className="review-actions">


                                  {/* APPROVE */}

                                  <button
                                    type="button"
                                    className="action-approve"
                                    onClick={() =>
                                      handleReview(index, "APPROVED")
                                    }
                                    title="Approve test case"
                                  >

                                    ✓

                                  </button>


                                  {/* REJECT */}

                                  <button
                                    type="button"
                                    className="action-reject"
                                    onClick={() =>
                                      handleReview(index, "REJECTED")
                                    }
                                    title="Reject test case"
                                  >

                                    ×

                                  </button>

                                </div>

                              ) : (

                                <span className="review-completed">
                                  Reviewed
                                </span>

                              )}

                            </td>

                          </tr>


                          {/* ==================================
                              EXPANDABLE TEST CASE DETAILS
                          ================================== */}

                          {expandedRows[index] && (

                            <tr className="details-row">

                              <td colSpan="5">

                                <div className="details-grid">


                                  {/* PRECONDITION */}

                                  <div className="detail-box">

                                    <h4>Precondition</h4>

                                    <p>
                                      {testCase.precondition ||
                                        "No precondition specified."}
                                    </p>

                                  </div>


                                  {/* EXPECTED RESULT */}

                                  <div className="detail-box">

                                    <h4>Expected result</h4>

                                    <p>
                                      {testCase.expectedResult ||
                                        "No expected result specified."}
                                    </p>

                                  </div>


                                  {/* TEST STEPS */}

                                  <div className="detail-box">

                                    <h4>Test steps</h4>

                                    {Array.isArray(testCase.testSteps) ? (

                                      <ol className="steps-list">

                                        {testCase.testSteps.map(
                                          (step, stepIndex) => (

                                            <li key={stepIndex}>
                                              {step}
                                            </li>

                                          )
                                        )}

                                      </ol>

                                    ) : (

                                      <p>
                                        {testCase.testSteps ||
                                          "No test steps specified."}
                                      </p>

                                    )}

                                  </div>


                                  {/* TEST DATA */}

                                  <div className="detail-box">

                                    <h4>Test data</h4>

                                    {renderTestData(testCase.testData)}

                                  </div>


                                </div>

                              </td>

                            </tr>

                          )}


                        </React.Fragment>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}


              {/* ==================================
                  TABLE FOOTER
              ================================== */}

              {!loading && testCases.length > 0 && (

                <div className="table-footer">

                  <span>
                    Showing {filteredTestCases.length} test cases
                  </span>

                  <span>
                    {pendingCount} pending review
                  </span>

                </div>

              )}

            </section>


            {/* ==================================
                PAGE FOOTER
            ================================== */}

            <footer className="page-footer">

              <span>AI QA Assistant</span>

              <span>
                AI-assisted test design for QA teams
              </span>

            </footer>


          </>

        )}

      </main>

    </div>

  );

}

export default App;
