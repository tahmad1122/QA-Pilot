# QA Pilot

**An AI-assisted QA workspace for generating test cases, drafting bug reports, and reviewing Jira tickets—with human approval kept in control.**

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
- **Batch-based test case management:** Keep test cases from separate requirement runs organized in their own batches.
- **Review workflow:** Approve or reject individual generated test cases and bug reports.
- **Excel export:** Export only approved test cases from the selected batch.
- **Clear View:** Clear the current Test Case Generator view without deleting test cases already saved in the database.
- **AI bug report generation:** Turn a short bug title into a structured, editable bug report.
- **Jira issue creation:** Create a Jira issue only after the bug report has been approved.
- **Jira ticket quality review:** Analyze existing Jira tickets and suggest improvements to their summaries and descriptions.
- **Human-approved Jira updates:** Apply recommended Jira ticket changes only after user approval.
- **Persistent storage:** Store generated test cases, review statuses, and bug tickets in MySQL.

### 1. Test Case Generator

Generate structured test cases from a requirement entered as text or uploaded as a PDF/DOCX document.

**Workflow:** Enter or upload a requirement → validate input → generate test cases with Groq → save the results in a separate batch as `PENDING` → review and approve/reject test cases → export approved test cases from that batch to Excel.

Each generation is stored as a separate batch, so a new requirement run does not need to overwrite previously saved test cases. The **Clear View** action clears the current screen or active view only; it does not delete persisted records.

### 2. Bug Report Generator

Turn a short bug title into a structured bug report that can be reviewed and edited before it is sent to Jira.

**Workflow:** Enter a bug title → generate a structured report → save it as `PENDING` → review and edit → approve → create the Jira issue → save and display the Jira issue key.

Generated details should be checked against the actual application behaviour before creating a Jira issue.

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

The frontend and backend are maintained in separate repositories. Clone the public frontend repository and access the backend from its separate private repository.

### Prerequisites

- Java 17 or the version configured in the backend project
- Maven, or the Maven Wrapper included in the backend repository
- Node.js and npm
- MySQL 8 or a compatible MySQL server
- Groq API key
- Jira Cloud account and API token for Jira-connected features

### 1. Create the MySQL database

Start MySQL and create the application database:

```sql
CREATE DATABASE ai_qa_assistant;
```

Configure the backend datasource to use `ai_qa_assistant`. The backend's JPA entity mappings and database configuration manage the application tables.

### 2. Run the backend from the backend repository

The backend source code is in a separate private repository. Clone or open that repository, configure its database connection and environment variables, and run the Spring Boot application from the backend project root.

macOS/Linux:

```bash
./mvnw spring-boot:run
```

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

If the Maven Wrapper is not included, use:

```bash
mvn spring-boot:run
```

The current local development setup uses `http://localhost:8080` for the backend.

### 3. Run the frontend from this repository

Clone the public frontend repository:

```bash
git clone YOUR_PUBLIC_FRONTEND_REPOSITORY_URL
cd ai-qa-assistant-frontend
```

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Make sure the frontend API URL points to the running backend. In the current project structure, the API URL may be configured in the relevant React component files.

---

## Backend Configuration

Configure credentials in the backend runtime using environment variables or a local configuration file that is excluded from source control. Do not place API credentials in the public React frontend.

| Variable | Required for | Description |
|---|---|---|
| `GROQ_API_KEY` | AI features | API key used to authenticate with Groq |
| `GROQ_MODEL` | Optional
| `JIRA_BASE_URL` | Jira features | Base URL of the Jira Cloud site |
| `JIRA_EMAIL` | Jira features | Atlassian account email used for API access |
| `JIRA_API_TOKEN` | Jira features | Atlassian API token |
| `JIRA_PROJECT_KEY` | Jira issue creation | Project key in which bug issues are created |
| `JIRA_ISSUE_TYPE` | Jira issue creation | Jira issue type, such as `Bug` |
| `JIRA_SET_PRIORITY` | Optional | Controls whether the configured Jira priority is sent when creating an issue |

MySQL connection settings are configured in the backend's `application.properties` or the corresponding environment-specific configuration. 
---

## API Reference

The following routes describe the application API used by the current project design. The backend source is maintained privately; confirm route names against its controllers when changing the frontend/backend contract.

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

AI-generated content is not automatically trusted. Test cases must be approved before Excel export, bug reports must be approved before Jira issue creation, and Jira ticket recommendations must be approved before Jira updates.

### Batch-based test case management

Each test-case generation is assigned its own batch identifier. Test cases from different requirement runs remain distinguishable, and review status is tracked on individual test cases. Generating a new batch should not delete previously saved test cases.

### Clear View does not delete saved records

Clear View resets the current Test Case Generator view or active selection. It is not a database deletion action; previously saved test cases remain stored.

### Validate input before making AI requests

The backend validates requirement input before sending it for AI processing. This helps prevent empty or clearly invalid input from generating unnecessary AI requests.

### Parse AI output into structured data

AI responses are parsed into application data structures before they are stored or displayed. Generated content should still be reviewed because an LLM can return incomplete, malformed, or unsupported information.

### Keep credentials on the backend

Groq and Jira credentials are configured on the backend. They should never be embedded in frontend source code or committed to the public repository.

---

## AI and Data Handling

QA Pilot uses the configured Groq model to generate test cases, draft bug reports, and analyze Jira ticket content. Text from submitted requirements and retrieved Jira tickets may be sent to Groq for the requested AI operation. Do not submit confidential, personal, or production-sensitive information unless you are authorized to share it with the configured AI service and your organization's policies allow it.

AI-generated content can be inaccurate, incomplete, or unsupported by the supplied information. Review generated test steps, expected results, bug details, and Jira recommendations before approving them. Human approval is part of the workflow; it does not guarantee that AI-generated content is correct.

---

## Roadmap

- [ ] Add automated unit and integration tests for backend services and frontend workflows.
- [ ] Add authentication and authorization with user management.
- [ ] Generate test cases directly from Jira stories or requirements.
- [ ] Improve error handling, validation feedback, and application observability.
- [ ] Add configurable frontend API URLs and environment-specific CORS settings.
- [ ] Add a Docker Compose setup for the application and MySQL.
- [ ] Explore OCR support for scanned PDF requirements.
- [ ] Deploy the application to a public hosting environment.

---

## Author

**Tauseef Ahmad** · QA Automation Engineer / SDET · Java | Selenium | REST Assured | API Testing

*QA Pilot is a personal learning and portfolio project; features and integrations may evolve.*
