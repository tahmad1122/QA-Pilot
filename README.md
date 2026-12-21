# QA Pilot

**An AI-assisted QA workspace for generating test cases, drafting bug reports, and reviewing Jira tickets—with human approval at every critical step.**

> **Repository note:** This public repository contains the React frontend. The Spring Boot backend is maintained in a separate private GitHub repository and must be obtained separately.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.x-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1)

---

## Screenshots

### Home Dashboard

![QA Pilot Home Dashboard](docs/screenshots/home.png)

### AI Test Case Generator

![QA Pilot Test Case Generator](docs/screenshots/test-case-generator.png)

### AI Bug Report Generator

![QA Pilot Bug Report Generator](docs/screenshots/bug-report-generator.png)

### Jira Ticket Quality Reviewer

![QA Pilot Jira Ticket Quality Reviewer](docs/screenshots/jira-ticket-review.png)

---

## Features

- **AI test case generation:** Create structured test cases from requirement text or PDF/DOCX documents.
- **Review workflow:** Approve or reject individual generated test cases and bug reports.
- **Excel export:** Export only approved test cases from the selected batch.
- **Clear View:** Clear the current Test Case Generator view or active batch selection without deleting test cases saved in the database.
- **AI bug report generation:** Turn a short bug title into a structured, editable bug report.
- **Jira issue creation:** Create a Jira issue only after the bug report has been approved.
- **Jira ticket quality review:** Analyze existing Jira tickets and suggest improvements to their summaries and descriptions.
- **Human-approved Jira updates:** Apply recommended Jira ticket changes only after user approval.
- **Persistent storage:** Store generated test cases, review statuses, and bug tickets in MySQL.

### 1. Test Case Generator

Generate structured test cases from a requirement entered as text or uploaded as a PDF/DOCX document.

**Workflow:** Enter or upload a requirement → validate input → generate test cases with Groq → save the results in a separate batch with `PENDING` review status → review and approve/reject test cases → export approved test cases from that batch to Excel.

Each generation is stored as a separate batch, so a new requirement run does not overwrite previously saved test cases. The **Clear View** action clears the current screen or active view only; it does not delete persisted records.

### 2. Bug Report Generator

Turn a short bug title into a structured bug report that can be reviewed and edited before it is sent to Jira.

**Workflow:** Enter a bug title → generate a structured report → save it with `PENDING` status → review and edit → approve → create the Jira issue → save and display the Jira issue key.

### 3. Jira Ticket Quality Reviewer

Review an existing Jira ticket for clarity, completeness, and useful reproduction details.

**Workflow:** Enter a Jira issue key → retrieve the issue from Jira Cloud → analyze the ticket with Groq → review the quality score, missing information, and improvement suggestions → approve the recommended changes → update Jira.

---

## How It Works

The React frontend sends requests to the Spring Boot backend. The backend validates and processes the input, calls Groq for AI-assisted generation or analysis, stores application records in MySQL, and communicates with Jira Cloud when an approved Jira action is requested.

```mermaid
flowchart TD
    U[QA Engineer] --> FE[React Frontend]
    FE -->|REST API / JSON| BE[Spring Boot Backend]

    BE --> VAL[Input Validation and Application Logic]
    VAL --> AI[Groq API]
    AI --> PARSE[Parse and Structure AI Response]
    PARSE --> DB[(MySQL Database)]

    DB --> REVIEW[Human Review and Approval]
    REVIEW -->|Approved test cases| XLS[Excel Export]
    REVIEW -->|Approved bug report| JIRA[Jira Cloud REST API]

    BE -->|Fetch existing ticket| JIRA
    JIRA -->|Ticket details| BE
    REVIEW -->|Approved ticket improvements| JIRA
```

AI-generated content is treated as a draft. The QA engineer reviews the content and decides whether to approve an export or Jira action.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, HTML, CSS, Fetch API |
| Backend | Java 17, Spring Boot, Spring Web, Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| AI integration | Groq API; default model: `openai/gpt-oss-20b` |
| Jira integration | Jira Cloud REST API v3 |
| Document processing | Apache POI, Apache PDFBox |
| JSON processing | Jackson |
| Build and development | Maven, Node.js, npm, Git, GitHub |

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 18+
- npm
- Java 17+
- MySQL 8
- Groq API key
- Jira Cloud account and API token (required for Jira features)

### 1. Clone the Frontend Repository

Clone the public frontend repository:

```bash
git clone YOUR_PUBLIC_FRONTEND_REPOSITORY_URL
```

Navigate into the project:

```bash
cd ai-qa-assistant-frontend
```

### 2. Install Frontend Dependencies

Install the required npm packages:

```bash
npm install
```

### 3. Create the MySQL Database

Start MySQL and create the project database:

```sql
CREATE DATABASE ai_qa_assistant;
```

Configure the database connection in the backend's `application.properties` file.

### 4. Start the Backend

```bash
git clone YOUR_PRIVATE_BACKEND_REPOSITORY_URL
```

Navigate into the backend project directory:

```bash
cd YOUR_BACKEND_PROJECT_FOLDER
```

Configure the database connection and required API credentials as described in the [Backend Configuration](#backend-configuration) section.

Start the Spring Boot application from the backend project root.

**Linux / macOS:**

```bash
./mvnw spring-boot:run
```

**Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8080`

Backend health check (when the endpoint is configured):

`http://localhost:8080/api/health`

### 5. Start the Frontend

Return to the frontend project directory and open a terminal.

Start the Vite development server:

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

Keep the backend and frontend running in separate terminals while using the application.

---

## Backend Configuration

Configure credentials in the backend runtime using environment variables or a local configuration file that is excluded from source control. The variable names below must match the actual configuration in the backend repository.

| Variable | Required for | Description |
|---|---|---|
| `GROQ_API_KEY` | AI features | API key used to authenticate with Groq |
| `GROQ_MODEL` | Optional | Groq model name; defaults to `openai/gpt-oss-20b` if configured that way in the backend |
| `JIRA_BASE_URL` | Jira features | Base URL of the Jira Cloud site |
| `JIRA_EMAIL` | Jira features | Atlassian account email used for API access |
| `JIRA_API_TOKEN` | Jira features | Atlassian API token |
| `JIRA_PROJECT_KEY` | Jira issue creation | Project key in which bug issues are created |
| `JIRA_ISSUE_TYPE` | Jira issue creation | Jira issue type, such as `Bug` |
| `JIRA_SET_PRIORITY` | Optional | Controls whether the configured Jira priority is sent when creating an issue |

**MySQL connection settings:** These are configured in the backend's `application.properties` file.

---

## API Reference

The following routes describe the application API used by the project. 

**Base URL:** `http://localhost:8080`

### Health and Jira Connection

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check backend status |
| `GET` | `/api/jira/connection` | Check Jira connectivity/configuration |

### Test Cases

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/test-cases/generate` | Generate test cases from requirement text |
| `POST` | `/api/test-cases/generate-from-document` | Generate test cases from an uploaded PDF/DOCX document |
| `GET` | `/api/test-cases` | Retrieve saved test cases |
| `GET` | `/api/test-cases/batch/{batchId}` | Retrieve test cases belonging to a batch |
| `PATCH` | `/api/test-cases/{id}/review` | Approve or reject a test case |
| `GET` | `/api/test-cases/export/{batchId}` | Export approved test cases from a batch to Excel |

### Bug Tickets

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/bug-tickets/generate` | Generate a structured bug ticket |
| `GET` | `/api/bug-tickets` | Retrieve saved bug tickets |
| `PUT` | `/api/bug-tickets/{id}` | Edit a bug ticket |
| `PATCH` | `/api/bug-tickets/{id}/review` | Approve or reject a bug ticket |
| `POST` | `/api/bug-tickets/{id}/create-jira` | Create a Jira issue for an approved bug ticket |

### Jira Ticket Review

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/jira/reviews/{issueKey}` | Generate an AI quality review for a Jira issue |
| `PUT` | `/api/jira/reviews/{issueKey}/approve` | Apply user-approved Jira ticket improvements |

---

## Design Decisions

### Human-in-the-loop approval

AI-generated content is treated as a draft, not automatically trusted. Test cases require human approval before Excel export, bug reports require approval before Jira issue creation, and Jira ticket recommendations require approval before updates are applied.

### Clear View does not delete saved records

Clear View resets the current Test Case Generator view or active batch selection. It does not delete records from the database. Previously saved test cases remain preserved and available.

### Validate input before making AI requests

The backend validates requirement input before sending it for AI processing. This helps prevent empty or invalid input from generating unnecessary AI requests and consuming API limits.

---

## AI and Data Handling

- Requirement text and extracted PDF/DOCX content are sent to the Groq API for test case generation.
- Bug report details are sent to Groq for structured report generation.
- Jira ticket information is sent to Groq for quality analysis.
- AI-generated content must be reviewed by a human before approval or external actions.
- Groq and Jira credentials are configured on the backend and must never be committed to any Git repository.
- Avoid submitting passwords, API tokens, or confidential information as input.

AI-generated responses may contain inaccurate information and should always be reviewed before use.

---

## Roadmap

- [ ] Automated unit and integration tests.
- [ ] Authentication and authorization.
- [ ] Generate test cases directly from Jira stories.
- [ ] Improve AI response validation and error handling.
- [ ] Docker-based application setup.
- [ ] Public deployment.

---

## Author

**Tauseef Ahmad** · QA Automation Engineer / SDET · Java | Selenium | REST Assured | API Testing | AI-Assisted QA

*QA Pilot is a personal learning and portfolio project; features and integrations may evolve.*
