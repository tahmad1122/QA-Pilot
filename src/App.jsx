import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import BugTicketGenerator from "./BugTicketGenerator";
import JiraTicketReviewer from "./JiraTicketReviewer";
import HomeDashboard from "./HomeDashboard";

const API_URL = "http://localhost:8080/api/test-cases";

// ==========================================
// ICONS (inline SVG, same style as the dashboard)
// ==========================================

const ICON_PATHS = {
  home: ["M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8", "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
  testCases: ["m3 17 2 2 4-4", "m3 7 2 2 4-4", "M13 6h8", "M13 12h8", "M13 18h8"],
  bug: ["M8 2l1.88 1.88", "M14.12 3.88 16 2", "M9 7.13v-1a3 3 0 0 1 6 0v1", "M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z", "M12 20v-9", "M6.5 9H3", "M6 13H2", "M17.5 9H21", "M18 13h4"],
  clipboardCheck: ["M9 5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2", "M9 3h6v4H9z", "m9 14 2 2 4-4"],
  history: ["M3 12a9 9 0 1 0 2.6-6.4L3 8", "M3 3v5h5", "M12 7v5l3 2"],
  settings: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.5 2.6-.2-.1a1.7 1.7 0 0 0-1.9.3l-.1.1h-3l-.1-.2a1.7 1.7 0 0 0-1.5-1 1.7 1.7 0 0 0-1.5 1l-.1.2h-3l-.1-.2a1.7 1.7 0 0 0-1.9-.3l-.2.1-1.5-2.6.1-.1A1.7 1.7 0 0 0 3.6 15l-.1-.2v-3l.2-.1a1.7 1.7 0 0 0 1-1.5 1.7 1.7 0 0 0-1-1.5l-.2-.1v-3l.2-.1a1.7 1.7 0 0 0 .3-1.9l-.1-.2 2.6-1.5.1.1a1.7 1.7 0 0 0 1.9.3l.2-.1h3l.1.2a1.7 1.7 0 0 0 1.5 1 1.7 1.7 0 0 0 1.5-1l.1-.2h3l.1.2a1.7 1.7 0 0 0 1.9.3l.2-.1 1.5 2.6-.1.1a1.7 1.7 0 0 0-.3 1.9l.1.2v3l-.2.1a1.7 1.7 0 0 0-1 1.5 1.7 1.7 0 0 0 1 1.5l.2.1v3z"],
  sparkles: ["M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z", "M19 16v4", "M17 18h4"],
  pencil: ["M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z", "m15 5 4 4"],
  upload: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m17 8-5-5-5 5", "M12 3v12"],
  download: ["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5", "M12 15V3"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  info: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 16v-4", "M12 8h.01"],
  check: ["M20 6 9 17l-5-5"],
  x: ["M18 6 6 18", "m6 6 12 12"],
  eraser: ["m7 21 14-14a2.828 2.828 0 0 0-4-4L3 17a2.828 2.828 0 0 0 0 4l2 2h12", "m9 15 6 6"],
  clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 6v6l4 2"],
  fileText: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M8 13h8", "M8 17h8", "M8 9h2"],
  chevronDown: ["m6 9 6 6 6-6"],
  chevronRight: ["m9 18 6-6-6-6"],
  arrowRight: ["M5 12h14", "m12 5 7 7-7 7"],
};

function Icon({ name, size = 18, className = "" }) {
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
      focusable="false"
    >
      {(ICON_PATHS[name] || []).map((path, index) => (
        <path key={`${name}-${index}`} d={path} />
      ))}
    </svg>
  );
}

function App() {

  // ==========================================
  // GENERAL APPLICATION STATES
  // ==========================================

  const [activeModule, setActiveModule] = useState("home");

  const [requirement, setRequirement] = useState("");
  // All saved records (used by Home and History)
  const [testCases, setTestCases] = useState([]);
  // Only the currently selected generation batch (used by this screen)
  const [currentBatchCases, setCurrentBatchCases] = useState([]);
  const [currentBatchId, setCurrentBatchId] = useState("");
  const [testCasesLoading, setTestCasesLoading] = useState(true);
  const [testCasesError, setTestCasesError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedRows, setExpandedRows] = useState({});
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");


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

    let data;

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

  // Automatically dismiss success messages after a few seconds.
  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSuccessMessage("");
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);


  useEffect(() => {

    const loadTestCases = async () => {

      try {

        setTestCasesLoading(true);
        setTestCasesError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load saved test cases.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected test case response received from the server.");
        }

        // Keep all saved records available for Home and History.
        setTestCases(data);

        // Restore the current generation batch after a page refresh.
        const savedBatchId = window.localStorage.getItem(
          "qaPilotCurrentBatchId"
        );

        if (savedBatchId) {
          try {
            const batchResponse = await fetch(
              `${API_URL}/batch/${encodeURIComponent(savedBatchId)}`
            );

            if (!batchResponse.ok) {
              throw new Error("Unable to restore the previous batch.");
            }

            const batchData = await batchResponse.json();

            if (!Array.isArray(batchData) || batchData.length === 0) {
              throw new Error("The saved batch was not found.");
            }

            const matchingBatch = batchData.filter(
              (item) => item.batchId === savedBatchId
            );

            if (matchingBatch.length === 0) {
              throw new Error("The saved batch contains no matching records.");
            }

            setCurrentBatchId(savedBatchId);
            setCurrentBatchCases(matchingBatch);
          } catch (batchError) {
            console.warn("Restoring current batch failed:", batchError);
            window.localStorage.removeItem("qaPilotCurrentBatchId");
            setCurrentBatchId("");
            setCurrentBatchCases([]);
          }
        }

      } catch (err) {

        console.error("Loading test cases failed:", err);
        setTestCasesError(err.message || "Unable to load saved test cases.");

      } finally {

        setTestCasesLoading(false);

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

      const newBatchId = updatedTestCases[0]?.batchId;

      if (
        !newBatchId ||
        updatedTestCases.some((testCase) => testCase.batchId !== newBatchId)
      ) {
        throw new Error(
          "The server did not return a valid generation batch. Please check the backend batch configuration."
        );
      }

      setCurrentBatchId(newBatchId);
      window.localStorage.setItem("qaPilotCurrentBatchId", newBatchId);
      setCurrentBatchCases(updatedTestCases);

      // Add the new batch to the all-records list without removing older records.
      setTestCases((previousTestCases) => {
        const recordsById = new Map(
          previousTestCases.map((item) => [item.testCaseId, item])
        );

        updatedTestCases.forEach((item) => {
          recordsById.set(item.testCaseId, item);
        });

        return Array.from(recordsById.values());
      });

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

      const newBatchId = updatedTestCases[0]?.batchId;

      if (
        !newBatchId ||
        updatedTestCases.some((testCase) => testCase.batchId !== newBatchId)
      ) {
        throw new Error(
          "The server did not return a valid generation batch. Please check the backend batch configuration."
        );
      }

      setCurrentBatchId(newBatchId);
      window.localStorage.setItem("qaPilotCurrentBatchId", newBatchId);
      setCurrentBatchCases(updatedTestCases);

      // Add the new batch to the all-records list without removing older records.
      setTestCases((previousTestCases) => {
        const recordsById = new Map(
          previousTestCases.map((item) => [item.testCaseId, item])
        );

        updatedTestCases.forEach((item) => {
          recordsById.set(item.testCaseId, item);
        });

        return Array.from(recordsById.values());
      });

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

    const testCase = currentBatchCases[index];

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

      // Update the current batch and the all-records list.
      setCurrentBatchCases((previousCases) =>
        previousCases.map((item) =>
          item.testCaseId === updatedTestCase.testCaseId
            ? updatedTestCase
            : item
        )
      );

      setTestCases((previousTestCases) =>
        previousTestCases.map((item) =>
          item.testCaseId === updatedTestCase.testCaseId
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

    if (!currentBatchId) {
      alert("No current generation batch is selected.");
      return;
    }

    try {

      const response = await fetch(
        `${API_URL}/export/${encodeURIComponent(currentBatchId)}`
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
  // CLEAR CURRENT RESULTS (DATABASE RECORDS ARE PRESERVED)
  // ==========================================

  const handleClearCurrentResults = () => {

    if (!currentBatchId && currentBatchCases.length === 0) {
      return;
    }

    // Open the in-app confirmation dialog instead of a browser alert/confirm.
    setShowClearConfirm(true);
  };

  const confirmClearCurrentResults = () => {

    // This only resets the frontend selection. No delete API is called.
    setCurrentBatchCases([]);
    setCurrentBatchId("");
    window.localStorage.removeItem("qaPilotCurrentBatchId");
    setSearchTerm("");
    setStatusFilter("ALL");
    setExpandedRows({});
    setError("");
    setShowClearConfirm(false);
    setSuccessMessage("Current results cleared successfully. Your saved test cases are safe.");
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

  const totalCount = currentBatchCases.length;

  const approvedCount = currentBatchCases.filter(
    (testCase) => testCase.reviewStatus === "APPROVED"
  ).length;

  const rejectedCount = currentBatchCases.filter(
    (testCase) => testCase.reviewStatus === "REJECTED"
  ).length;

  const pendingCount = currentBatchCases.filter(
    (testCase) => testCase.reviewStatus === "PENDING"
  ).length;


  // ==========================================
  // SEARCH AND FILTER TEST CASES
  // ==========================================

  const filteredTestCases = currentBatchCases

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

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-logo">Q</div>

          <div>
            <h2>QA Pilot</h2>
            <span>AI-powered QA assistant</span>
          </div>

        </div>

        <div className="sidebar-label">Workspace</div>

        <nav className="sidebar-nav" aria-label="Main navigation">

          <button
            type="button"
            className={`nav-item ${activeModule === "home" ? "active" : ""}`}
            onClick={() => setActiveModule("home")}
            aria-current={activeModule === "home" ? "page" : undefined}
            aria-label="Home"
            title="Home"
          >
            <span className="nav-icon"><Icon name="home" size={19} /></span>
            <span>Home</span>
            {activeModule === "home" && <span className="nav-arrow"><Icon name="chevronRight" size={16} /></span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeModule === "test-cases" ? "active" : ""}`}
            onClick={() => setActiveModule("test-cases")}
            aria-current={activeModule === "test-cases" ? "page" : undefined}
            aria-label="Test Case Generator"
            title="Test Case Generator"
          >
            <span className="nav-icon"><Icon name="testCases" size={19} /></span>
            <span>Test Case Generator</span>
            {activeModule === "test-cases" && <span className="nav-arrow"><Icon name="chevronRight" size={16} /></span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeModule === "bug-tickets" ? "active" : ""}`}
            onClick={() => setActiveModule("bug-tickets")}
            aria-current={activeModule === "bug-tickets" ? "page" : undefined}
            aria-label="Bug Report Generator"
            title="Bug Report Generator"
          >
            <span className="nav-icon"><Icon name="bug" size={19} /></span>
            <span>Bug Report Generator</span>
            {activeModule === "bug-tickets" && <span className="nav-arrow"><Icon name="chevronRight" size={16} /></span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeModule === "jira-reviewer" ? "active" : ""}`}
            onClick={() => setActiveModule("jira-reviewer")}
            aria-current={activeModule === "jira-reviewer" ? "page" : undefined}
            aria-label="Ticket Quality Review"
            title="Ticket Quality Review"
          >
            <span className="nav-icon"><Icon name="clipboardCheck" size={19} /></span>
            <span>Ticket Quality Review</span>
            {activeModule === "jira-reviewer" && <span className="nav-arrow"><Icon name="chevronRight" size={16} /></span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeModule === "history" ? "active" : ""}`}
            onClick={() => setActiveModule("history")}
            aria-current={activeModule === "history" ? "page" : undefined}
            aria-label="History"
            title="History"
          >
            <span className="nav-icon"><Icon name="history" size={19} /></span>
            <span>History</span>
            {activeModule === "history" && <span className="nav-arrow"><Icon name="chevronRight" size={16} /></span>}
          </button>

          <button type="button" className="nav-item disabled" disabled title="Settings are not available yet" aria-label="Settings (not available yet)">
            <span className="nav-icon"><Icon name="settings" size={19} /></span>
            <span>Settings</span>
            <span className="coming-soon">Coming soon</span>
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="engine-card">
            <div className="engine-status">
               <span className="online-dot"></span>
              AI PROVIDER
            </div>
            <h4>Groq LLM</h4>
            <p>Powers test cases, bug reports and ticket reviews.</p>
          </div>

          <div className="sidebar-version">
            <span>QA Pilot</span>
            <span>v1.0</span>
          </div>

        </div>

      </aside>


      {/* MAIN WORKSPACE */}

      <main className="main-content">

        <header className="topbar">

          <div className="breadcrumb">

            Workspace <span>/</span>{" "}

            {activeModule === "home"
              ? "Home"
              : activeModule === "history"
              ? "History"
              : activeModule === "bug-tickets"
              ? "Bug Report Generator"
              : activeModule === "jira-reviewer"
              ? "Ticket Quality Review"
              : "Test Case Generator"}

          </div>

          <div className="topbar-right">

            <div className="ai-indicator">
              <Icon name="sparkles" size={14} />
              AI-assisted
            </div>

            <div className="user-profile">

              <div className="user-avatar">QA</div>

              <div className="user-info">
                <strong>QA Workspace</strong>
                <span>Test Management</span>
              </div>

            </div>

          </div>

        </header>


        {activeModule === "home" ? (

          <HomeDashboard
            testCases={testCases}
            testCasesLoading={testCasesLoading}
            testCasesError={testCasesError}
            onNavigate={setActiveModule}
          />

        ) : activeModule === "history" ? (

          <HomeDashboard
            view="history"
            testCases={testCases}
            testCasesLoading={testCasesLoading}
            testCasesError={testCasesError}
            onNavigate={setActiveModule}
          />

        ) : activeModule === "bug-tickets" ? (

          <BugTicketGenerator />

        ) : activeModule === "jira-reviewer" ? (

          <JiraTicketReviewer />

        ) : (

          <>

            {/* PAGE HEADING */}

            <section className="page-heading">

              <div>
                <h1>Test Case Generator</h1>
                <p>
                  Convert requirements and user stories into structured test
                  cases with preconditions, steps, test data and expected results.
                </p>
              </div>

              <div className="page-tag">
                <span className="page-tag-dot"></span>
                Powered by Groq
              </div>

            </section>


            {/* REQUIREMENT INPUT CARD */}

            <section className="generator-card">

              <div className="generator-heading">

                <div className="generator-title">

                  <div className="section-icon">
                    <Icon name="sparkles" size={20} />
                  </div>

                  <div>
                    <h2>Requirement Input</h2>
                    <p>Enter a requirement or upload a document (PDF or DOCX).</p>
                  </div>

                </div>

              </div>


              {/* INPUT MODE SWITCH */}

              <div className="input-mode-switch" role="group" aria-label="Input method">

                <button
                  type="button"
                  className={`input-mode-tab ${inputMode === "text" ? "active" : ""}`}
                  onClick={() => {
                    setInputMode("text");
                    setError("");
                  }}
                  disabled={loading}
                  aria-pressed={inputMode === "text"}
                >
                  <Icon name="pencil" size={15} />
                  Write Requirement
                </button>

                <button
                  type="button"
                  className={`input-mode-tab ${inputMode === "document" ? "active" : ""}`}
                  onClick={() => {
                    setInputMode("document");
                    setError("");
                  }}
                  disabled={loading}
                  aria-pressed={inputMode === "document"}
                >
                  <Icon name="upload" size={15} />
                  Upload Document
                </button>

              </div>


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
                      <Icon name="info" size={15} />
                      Tip: include acceptance criteria, business rules and expected results.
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
                          <Icon name="sparkles" size={16} />
                          Generate Test Cases
                          <Icon name="arrowRight" size={16} />
                        </>

                      )}

                    </button>

                  </div>

                </>

              ) : (

                <>

                  <div className="document-upload-panel">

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

                    <label
                      htmlFor="requirementFile"
                      className="document-upload-dropzone"
                    >

                      <span className="document-upload-icon">
                        <Icon name="upload" size={24} />
                      </span>

                      <strong>Upload requirement document</strong>

                      <span className="document-upload-description">
                        Click to browse your files
                      </span>

                      <span className="document-upload-formats">
                        Supported formats: PDF and DOCX
                      </span>

                      <span className="document-browse-button">
                        Browse Files
                      </span>

                    </label>

                    {selectedFile && (

                      <div className="selected-document">

                        <div className="selected-document-info">

                          <span className="selected-document-icon">
                            <Icon name="fileText" size={22} />
                          </span>

                          <div>
                            <strong>{selectedFile.name}</strong>
                            <span>{(selectedFile.size / 1024).toFixed(2)} KB</span>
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

                  <div className="generator-footer">

                    <div className="input-hint">
                      <Icon name="info" size={15} />
                      Tip: upload a requirement document that includes acceptance criteria.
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
                          <Icon name="sparkles" size={16} />
                          Generate Test Cases
                          <Icon name="arrowRight" size={16} />
                        </>

                      )}

                    </button>

                  </div>

                </>

              )}

              {error && (

                <div className="error-message" role="alert">
                  <strong>Error:</strong> {error}
                </div>

              )}

            </section>


            {/* STATISTICS */}

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-label">Total test cases</span>
                  <span className="stat-icon total-icon"><Icon name="testCases" size={18} /></span>
                </div>
                <h2>{totalCount}</h2>
                <p>In the current suite</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-label">Approved</span>
                  <span className="stat-icon approved-icon"><Icon name="check" size={18} /></span>
                </div>
                <h2>{approvedCount}</h2>
                <p>Ready for execution</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-label">Rejected</span>
                  <span className="stat-icon rejected-icon"><Icon name="x" size={18} /></span>
                </div>
                <h2>{rejectedCount}</h2>
                <p>Excluded from the suite</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span className="stat-label">Pending review</span>
                  <span className="stat-icon pending-icon"><Icon name="clock" size={18} /></span>
                </div>
                <h2>{pendingCount}</h2>
                <p>Awaiting review</p>
              </div>

            </section>


            {/* TEST CASE REPOSITORY */}

            <section className="results-card">

              <div className="results-heading">

                <div>
                  <h2>Test Case Repository</h2>
                  <p>Review, approve or reject AI-generated test cases before export.</p>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <div className="results-count">
                    {totalCount} in this suite
                  </div>

                  <button
                    type="button"
                    onClick={handleExport}
                    disabled={!currentBatchId || approvedCount === 0}
                    title="Exports approved test cases from this batch only"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "9px 13px",
                      border: "1px solid var(--border-color, #d1d5db)",
                      borderRadius: "9px",
                      background: "var(--surface, #ffffff)",
                      color: "var(--text-primary, #1f2937)",
                      fontSize: "13px",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      opacity: (!currentBatchId || approvedCount === 0) ? 0.5 : 1,
                    }}
                  >
                    <Icon name="download" size={15} />
                    Export to Excel ({approvedCount} approved)
                  </button>

                  <button
                    type="button"
                    onClick={handleClearCurrentResults}
                    disabled={!currentBatchId && currentBatchCases.length === 0}
                    title="Clears the screen only. Your saved test cases are kept."
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "9px 13px",
                      border: "1px solid var(--border-color, #d1d5db)",
                      borderRadius: "9px",
                      background: "var(--surface, #ffffff)",
                      color: "var(--text-primary, #374151)",
                      fontSize: "13px",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      opacity: (!currentBatchId && currentBatchCases.length === 0) ? 0.5 : 1,
                    }}
                  >
                    <span style={{ color: "#b45353", display: "inline-flex" }}>
                      <Icon name="eraser" size={15} />
                    </span>
                    <span style={{ color: "#b45353" }}>Clear view</span>
                  </button>
                </div>

              </div>


              <div className="table-toolbar">

                <div className="search-box">

                  <Icon name="search" size={17} />

                  <input
                    type="text"
                    placeholder="Search test cases..."
                    aria-label="Search test cases"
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
                  <option value="ALL">All statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>

              </div>


              {loading && (

                <div className="empty-state" role="status">
                  <div className="large-spinner"></div>
                  <h3>Generating test cases</h3>
                  <p>Analyzing the requirement and drafting test scenarios.</p>
                </div>

              )}


              {!loading && currentBatchCases.length === 0 && (

                <div className="empty-state">

                  <div className="empty-icon">
                    <Icon name="testCases" size={26} />
                  </div>

                  <h3>No test cases yet</h3>

                  <p>
                    Add a requirement or upload a document, then select
                    Generate Test Cases to create your first test suite.
                  </p>

                </div>

              )}


              {!loading &&
                currentBatchCases.length > 0 &&
                filteredTestCases.length === 0 && (

                  <div className="empty-state compact-empty">
                    <h3>No matching test cases</h3>
                    <p>Adjust the search term or the status filter.</p>
                  </div>

                )}


              {!loading && filteredTestCases.length > 0 && (

                <div className="table-wrapper">

                  <table className="test-case-table">

                    <thead>
                      <tr>
                        <th>Test case</th>
                        <th>Type</th>
                        <th>Priority</th>
                        <th>Review status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredTestCases.map(({ testCase, index }) => (

                        <React.Fragment
                          key={`${testCase.testCaseId || "tc"}-${index}`}
                        >

                          <tr className="main-table-row">

                            <td className="test-case-cell">

                              <div className="test-case-id">
                                {testCase.testCaseId || `TC-${index + 1}`}
                              </div>

                              <div className="test-case-title">
                                {testCase.scenario || "Untitled scenario"}
                              </div>

                              <button
                                type="button"
                                className={`details-toggle ${expandedRows[index] ? "expanded" : ""}`}
                                onClick={() => toggleDetails(index)}
                                aria-expanded={Boolean(expandedRows[index])}
                              >
                                {expandedRows[index]
                                  ? "Hide details"
                                  : "View details"}
                                <Icon name="chevronDown" size={14} />
                              </button>

                            </td>

                            <td>
                              <span className="type-label">
                                {testCase.testType || "-"}
                              </span>
                            </td>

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

                            <td>

                              {testCase.reviewStatus === "PENDING" ? (

                                <div className="review-actions">

                                  <button
                                    type="button"
                                    className="action-approve"
                                    onClick={() =>
                                      handleReview(index, "APPROVED")
                                    }
                                    title="Approve test case"
                                    aria-label="Approve test case"
                                  >
                                    <Icon name="check" size={17} />
                                  </button>

                                  <button
                                    type="button"
                                    className="action-reject"
                                    onClick={() =>
                                      handleReview(index, "REJECTED")
                                    }
                                    title="Reject test case"
                                    aria-label="Reject test case"
                                  >
                                    <Icon name="x" size={17} />
                                  </button>

                                </div>

                              ) : (

                                <span className="review-completed">
                                  Reviewed
                                </span>

                              )}

                            </td>

                          </tr>


                          {expandedRows[index] && (

                            <tr className="details-row">

                              <td colSpan="5">

                                <div className="details-grid">

                                  <div className="detail-box">
                                    <h4>Precondition</h4>
                                    <p>
                                      {testCase.precondition ||
                                        "No precondition specified."}
                                    </p>
                                  </div>

                                  <div className="detail-box">
                                    <h4>Expected result</h4>
                                    <p>
                                      {testCase.expectedResult ||
                                        "No expected result specified."}
                                    </p>
                                  </div>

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


              {!loading && currentBatchCases.length > 0 && (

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


            {/* PAGE FOOTER */}

            <footer className="page-footer">
              <span>QA Pilot</span>
              <span>AI-assisted QA workspace</span>
            </footer>

          </>

        )}

      </main>

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 2100,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            maxWidth: "min(420px, calc(100vw - 32px))",
            padding: "14px 16px",
            border: "1px solid #86efac",
            borderRadius: "12px",
            background: "#f0fdf4",
            color: "#166534",
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.16)",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: "24px",
              height: "24px",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              background: "#dcfce7",
            }}
          >
            <Icon name="check" size={16} />
          </span>
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
            style={{
              marginLeft: "auto",
              padding: "2px",
              border: 0,
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
              fontSize: "18px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
      )}

      {showClearConfirm && (
        <div
          role="presentation"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(3px)",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-results-title"
            aria-describedby="clear-results-description"
            style={{
              width: "100%",
              maxWidth: "420px",
              padding: "24px",
              borderRadius: "16px",
              background: "var(--card-bg, #ffffff)",
              color: "var(--text-primary, #172033)",
              boxShadow: "0 24px 70px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                marginBottom: "16px",
                display: "grid",
                placeItems: "center",
                borderRadius: "12px",
                background: "#fff1f2",
                color: "#e11d48",
              }}
            >
              <Icon name="info" size={22} />
            </div>

            <h2
              id="clear-results-title"
              style={{ margin: "0 0 8px", fontSize: "20px" }}
            >
              Clear current results?
            </h2>

            <p
              id="clear-results-description"
              style={{
                margin: "0 0 24px",
                color: "var(--text-secondary, #64748b)",
                fontSize: "14px",
                lineHeight: 1.6,
              }}
            >
              This will clear the current results from this screen. Your saved
              test cases will remain in the database and History.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                style={{
                  minWidth: "88px",
                  padding: "10px 18px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "9px",
                  background: "transparent",
                  color: "inherit",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                No
              </button>

              <button
                type="button"
                onClick={confirmClearCurrentResults}
                style={{
                  minWidth: "88px",
                  padding: "10px 18px",
                  border: "1px solid #e11d48",
                  borderRadius: "9px",
                  background: "#e11d48",
                  color: "#ffffff",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>

  );

}

export default App;