# QA Pilot

**AI-powered QA assistant for test case generation, bug reporting, and Jira ticket review.**

QA Pilot helps QA engineers reduce repetitive documentation work. It turns software requirements into structured test cases, converts a one-line bug title into a detailed bug report, and reviews Jira tickets for quality.

AI-generated content remains a draft until a human reviews and approves it. The application does not export test cases or create/update Jira issues without the required approval.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.x-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1)

---

## Table of Contents

- [Features](#features)
- [Modules](#modules)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Frontend Project Structure](#frontend-project-structure)
- [Getting Started](#getting-started)
- [Backend Configuration](#backend-configuration)
- [API Reference](#api-reference)
- [Design Decisions](#design-decisions)
- [Known Limitations and Roadmap](#known-limitations-and-roadmap)
- [Author](#author)

---

## Features

- AI-powered test case generation from text requirements.
- PDF and DOCX requirement uploads.
- Requirement input validation.
- Test case review and approval workflow.
- Excel export for approved test cases.
- AI-powered bug report generation.
- Editable bug tickets with severity and priority fields.
- Jira issue creation after approval.
- AI-based Jira ticket quality assessment.
- Human approval before updating Jira tickets.
- Persistent storage using MySQL.

## Modules

### 1. Test Case Generator

Generates structured test cases from software requirements.

**How it works:**

1. **Input:** Enter a software requirement manually or upload a PDF/DOCX document.
2. **Validation:** The backend checks whether the requirement is empty, too short, too long, or contains invalid input.
3. **AI Generation:** The Groq AI model generates positive, negative, boundary, mandatory-field, input-validation, error-handling, and business-logic scenarios.
4. **Parsing:** The backend processes the AI response and converts its JSON output into structured test case objects.
5. **Storage:** Generated test cases are saved in MySQL with `PENDING` review status.
6. **Review:** Users can review and approve or reject individual test cases.
7. **Export:** Only approved test cases can be exported to an Excel file.

The Excel export includes test case ID, scenario, test type, precondition, test steps, test data, expected result, priority, and review status.

### 2. Bug Report Generator

Converts a short bug title into a structured bug report.

**Example input:**

`Login button unresponsive after entering valid credentials`

**How it works:**

1. Enter a bug title.
2. Groq AI generates a structured bug report.
3. The report includes summary, description, steps to reproduce, expected result, actual result, severity, priority, and environment.
4. The generated ticket is stored in MySQL with `PENDING` status.
5. Users can edit the generated details before approval.
6. Users can approve or reject the ticket.
7. Only approved tickets can be sent to Jira.
8. The created Jira issue key is saved and displayed in the application.

**Important:** AI-generated bug details must be checked against the actual application behaviour before creating a real Jira issue.

### 3. Ticket Quality Review

Reviews existing Jira tickets and suggests improvements.

**How it works:**

1. Enter a Jira issue key, such as `SCRUM-12`.
2. The backend fetches the issue using Jira Cloud REST API v3.
3. Groq AI analyses the ticket for clarity, completeness, missing information, ambiguity, steps to reproduce, and expected/actual results.
4. The application displays a quality score, strengths, missing information, issues, and improvement suggestions.
5. AI provides a recommended summary and description.
6. The user reviews the recommendations.
7. Jira is updated only after the user approves the changes.

---

## Architecture

```text
┌─────────────────────────────┐
│       React 19 + Vite       │
│                             │
│     Test Case Generator     │
│     Bug Report Generator    │
│     Ticket Quality Review   │
└──────────────┬──────────────┘
               │
               │ REST API / JSON
               ▼
┌─────────────────────────────┐
│       Spring Boot API       │
│                             │
│        Controllers         │
│             │               │
│         Services           │
│          /     \            │
│    GroqClient  JiraClient   │
│             │               │
│       JPA Repositories      │
└──────────────┬──────────────┘
               │
       ┌───────┼────────┐
       ▼       ▼        ▼
    Groq AI  Jira     MySQL
             Cloud
```

**Application responsibilities:**

| Component | Responsibility |
|---|---|
| React frontend | User interface, forms, review workflows, and API communication |
| Spring Boot backend | REST APIs and business logic |
| Groq AI | Test case generation, bug report generation, and ticket analysis |
| Jira Cloud | Issue creation, retrieval, and updates |
| MySQL | Persistent storage of test cases and bug tickets |
| Apache POI | Excel generation and DOCX processing |
| Apache PDFBox | PDF text extraction |

The backend source code is maintained in a separate private GitHub repository.

---

## Technology Stack

**Frontend**
- React 19
- Vite
- JavaScript
- HTML and CSS
- Fetch API

**Backend**
- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Maven

**Database**
- MySQL 8

**AI**
- Groq API
- Default model: `openai/gpt-oss-20b`

**Integrations and Libraries**
- Jira Cloud REST API v3
- Apache POI
- Apache PDFBox
- Jackson
- Java HTTP Client

---

## Frontend Project Structure

```text
ai-qa-assistant-frontend/
│
├── public/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── BugTicketGenerator.jsx
│   ├── BugTicketGenerator.css
│   ├── JiraTicketReviewer.jsx
│   └── ...
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

### Main React Components

| File | Responsibility |
|---|---|
| `App.jsx` | Main application shell and Test Case Generator interface |
| `BugTicketGenerator.jsx` | Bug ticket generation, editing, approval, and Jira creation |
| `JiraTicketReviewer.jsx` | Jira ticket review and approval interface |
| CSS files | Component styling and layout |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Java 17+
- MySQL 8
- Groq API key
- Jira Cloud account and API token (required for Jira features)

### 1. Clone the frontend repository

```bash
git clone YOUR_PUBLIC_FRONTEND_REPOSITORY_URL
```

Navigate into the project:

```bash
cd ai-qa-assistant-frontend
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Start the backend

The backend is maintained separately in a private repository.

Configure its database and API credentials, then start Spring Boot:

```bash
./mvnw spring-boot:run
```

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8080`

Check backend health:

`http://localhost:8080/api/health`

### 4. Start the frontend

```bash
npm run dev
```

Open:

`http://localhost:5173`

---

## Backend Configuration

Configure these environment variables in the backend runtime. Never place API credentials in the public frontend repository.

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes | Groq API key |
| `GROQ_MODEL` | No | Groq model; defaults to `openai/gpt-oss-20b` |
| `JIRA_BASE_URL` | Jira features | Jira Cloud site URL |
| `JIRA_EMAIL` | Jira features | Atlassian account email |
| `JIRA_API_TOKEN` | Jira features | Atlassian API token |
| `JIRA_PROJECT_KEY` | Jira creation | Jira project key |
| `JIRA_ISSUE_TYPE` | Jira creation | Issue type, for example `Bug` |
| `JIRA_SET_PRIORITY` | No | Set to `true` to send Jira priority |

MySQL connection settings are configured in the backend's `application.properties`.

Never commit passwords, API keys, or tokens.

---

## API Reference

Base URL: `http://localhost:8080`

### Health and Jira Connection

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/jira/connection` | Verify Jira connection |

### Test Cases

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/test-cases/generate` | Generate test cases from text |
| POST | `/api/test-cases/generate-from-document` | Generate test cases from PDF/DOCX |
| POST | `/api/test-cases/extract-requirement` | Extract document text |
| GET | `/api/test-cases` | Retrieve saved test cases |
| PATCH | `/api/test-cases/{id}/review` | Approve or reject a test case |
| GET | `/api/test-cases/export` | Export approved test cases to Excel |

### Bug Tickets

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bug-tickets/generate` | Generate a bug ticket |
| GET | `/api/bug-tickets` | Retrieve bug tickets |
| PUT | `/api/bug-tickets/{id}` | Edit a pending ticket |
| PATCH | `/api/bug-tickets/{id}/review` | Approve or reject a ticket |
| POST | `/api/bug-tickets/{id}/create-jira` | Create an approved Jira issue |

### Jira Ticket Review

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/jira/reviews/{issueKey}` | Generate an AI quality review |
| PUT | `/api/jira/reviews/{issueKey}/approve` | Apply approved Jira changes |

---

## Design Decisions

### Human in the Loop

AI-generated content is never treated as automatically approved.

- Test cases require approval before Excel export.
- Bug tickets require approval before Jira creation.
- Jira ticket recommendations require approval before updating Jira.

### Validate Before AI Calls

Basic requirement validation happens before calling Groq. This avoids unnecessary API requests for clearly invalid input.

### Structured AI Responses

The backend parses AI-generated JSON into structured Java objects before saving or displaying the results.

### Error and Rate-Limit Handling

The Groq integration handles HTTP 429 rate limits, retries eligible requests, and detects empty or truncated responses.

### Secure Credential Management

Groq and Jira credentials are configured through backend environment variables. They are not exposed in the React frontend.

---

## Known Limitations and Roadmap

- [ ] Automated unit and integration tests.
- [ ] Authentication and authorization.
- [ ] Preserve test cases from multiple generation batches.
- [ ] Configurable frontend API URL and CORS origins.
- [ ] Docker Compose setup for backend, frontend, and MySQL.
- [ ] Improved Jira description formatting for lists and line breaks.
- [ ] OCR support for scanned PDF documents.
- [ ] Deployment to a public hosting environment.

---

## Author

**Tauseef Ahmad**

QA Automation Engineer | SDET

Java | Selenium | REST Assured | React | Spring Boot | AI Testing