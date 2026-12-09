# The Agent Trio — Multi-Agent AI Event Planner

**Three AI agents. One collaborative planning system. Better decisions through debate, execution, and verification.**

The Agent Trio is a full-stack, multi-agent AI-powered event planning application designed to transform event requirements into structured, practical, and verifiable plans.

Instead of relying on a single planning agent, the system uses three specialized agents — **Mastermind, Workhorse, and Devil's Advocate** — that collaborate through a structured audit-and-revision process.

The system produces three key outputs:

- **Event Schedule:** A structured event timeline.
- **Budget Split:** A mathematically verified allocation of the available budget.
- **Actionable Checklist:** A practical list of tasks required to execute the event.

---

## 1. The Problem

Planning an event involves coordinating multiple activities, managing limited resources, allocating budgets, and ensuring that everything happens within the available time.

Traditional planning approaches can overlook constraints, produce unrealistic schedules, or allocate budgets incorrectly.

A single AI-generated plan may also contain inconsistencies that go unnoticed.

**The Agent Trio addresses this challenge through collaborative multi-agent planning, independent evaluation, and mathematical verification.**

## 2. Our Solution: Three Specialized Agents

The application follows a structured three-agent architecture.

### 🧠 Mastermind — The Strategic Planner

Responsible for understanding the event requirements and creating the initial planning strategy.

Its responsibilities include:
- Understanding the planning objectives.
- Developing the overall event strategy.
- Establishing the proposed schedule and resource requirements.
- Coordinating the planning process.

### ⚙️ Workhorse — The Execution Specialist

Responsible for transforming the proposed strategy into an actionable plan.

Its responsibilities include:
- Organizing event activities.
- Structuring the schedule.
- Allocating available resources.
- Developing the actionable checklist.
- Working within the specified planning constraints.

### ⚖️ Devil's Advocate — The Critical Evaluator

Responsible for challenging and auditing the proposed plan.

Its responsibilities include:
- Identifying potential planning inconsistencies.
- Reviewing schedule feasibility.
- Challenging budget allocations.
- Highlighting overlooked constraints.
- Recommending necessary revisions.

### Collaborative Workflow

The three agents operate through a structured audit-and-revision loop:

1. **Mastermind** develops the initial strategy.
2. **Workhorse** converts the strategy into an executable plan.
3. **Devil's Advocate** evaluates the proposed plan and identifies weaknesses.
4. The planning process incorporates the evaluation and revisions.
5. The system produces the final planning outputs.

This approach introduces multiple perspectives into the planning process instead of relying on a single generated response.

---

## 3. Key Features

| Feature | Description |
|---|---|
| Multi-Agent Architecture | Three specialized agents collaborate on event planning. |
| Structured Planning | Converts event requirements into organized planning outputs. |
| Schedule Generation | Produces an event schedule. |
| Budget Allocation | Provides a budget split with mathematical verification. |
| Actionable Checklist | Organizes the tasks required for event execution. |
| Critical Evaluation | Uses Devil's Advocate to identify potential weaknesses. |
| Audit-and-Revision Loop | Supports reviewing and improving the proposed plan. |
| Offline Frontend Engine | Provides a standalone mode without external API keys. |
| FastAPI Backend | Provides an optional Python REST API. |
| Responsive Interface | Uses a frontend designed with HTML, CSS, and JavaScript. |

---

## 4. System Architecture

The project follows a decoupled frontend-backend architecture.

```text
                 USER
                   |
                   v
          FRONTEND INTERFACE
           HTML + CSS + JS
                   |
                   v
             APP CONTROLLER
                app.js
                   |
          +--------+--------+
          |                 |
          v                 v
    STATIC ENGINE      FASTAPI SERVER
     engine.js           main.py
          |                 |
          |                 v
          |          PLANNER AGENTS
          |          planner_agents.py
          |                 |
          |          +------+------+
          |          |      |      |
          |          v      v      v
          |       MASTER WORKHORSE DEVIL'S
          |       MIND             ADVOCATE
          |          |      |      |
          |          +------+------+
          |                 |
          +--------+--------+
                   |
                   v
           PLANNING OUTPUTS
                   |
          +--------+--------+
          |        |        |
          v        v        v
       SCHEDULE  BUDGET  CHECKLIST
```

The frontend controller connects the interface to the FastAPI backend when available and falls back to the standalone JavaScript engine when the backend is not running.

### Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, FastAPI |
| API Server | Uvicorn |
| Multi-Agent Logic | Python-based agent orchestration |
| Standalone Engine | JavaScript |
| API Communication | REST API |

---

## 5. Repository Structure

```text
agent-trio-event-planner/
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── engine.js
│   └── app.js
│
├── backend/
│   ├── main.py
│   ├── planner_agents.py
│   └── requirements.txt
│
├── docs/
│   └── AGENT_PROMPTS.md
│
└── README.md
```

### Important Files

- `frontend/index.html` — Main application interface.
- `frontend/styles.css` — Styling, theme variables, typography, and responsive layouts.
- `frontend/engine.js` — Standalone JavaScript planning engine.
- `frontend/app.js` — Frontend controller connecting the interface to the backend or standalone engine.
- `backend/main.py` — FastAPI application and REST API endpoints.
- `backend/planner_agents.py` — Python multi-agent orchestration logic.
- `backend/requirements.txt` — Python dependencies.
- `docs/AGENT_PROMPTS.md` — Agent system prompts and evaluation rubric alignment.

---

## 6. Installation and Execution

The application supports two execution modes.

### Option A: Standalone Mode (No Backend Required)

This mode allows the frontend to run without installing Python dependencies or configuring external API keys.

**Steps:**

1. Clone or download the repository.

```bash
git clone YOUR_REPOSITORY_URL
```

2. Open the project folder.
3. Navigate to `frontend/`.
4. Open `index.html` in your browser.

Alternatively, serve the frontend using a static hosting service such as GitHub Pages, Netlify, or Vercel.

When the backend is unavailable, the frontend controller automatically falls back to `engine.js`.

### Option B: Full-Stack Mode (FastAPI Backend)

**Prerequisites:**
- Python installed.
- pip package manager.
- A modern web browser.

**Step 1: Clone the repository**

```bash
git clone (https://github.com/SamruddhiKoparde/The-Agent-Trio)
cd agent-trio-event-planner
```

**Step 2: Navigate to the backend**

```bash
cd backend
```

**Step 3: Install dependencies**

```bash
pip install -r requirements.txt
```

**Step 4: Start the FastAPI server**

```bash
uvicorn main:app --reload --port 8000
```

**Step 5: Launch the frontend**

Open `frontend/index.html` in your browser.

When the backend connection is successful, the application status indicator switches to:

`Engine: FastAPI Backend Connected`

---

## 7. API Endpoints

The FastAPI backend exposes the following endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Root endpoint |
| GET | `/health` | Backend health check |
| POST | `/api/plan` | Event planning endpoint |

The API supports communication between the frontend and the Python-based planning system.

---

## 8. UI and Logic Separation

The project follows a strict separation between interface design and application logic.

Frontend interactions are connected using semantic HTML attributes, including:

- `data-hook`
- `data-input`
- `data-action`
- `data-constraint`
- `data-preset`
- `data-whatif`
- `data-filter`

This allows changes to the visual interface, including colors, fonts, spacing, and layouts, without requiring modifications to the underlying planning engine or backend logic.

---

## 9. Innovation and Differentiation

The key idea behind The Agent Trio is **collaborative planning through specialized agent responsibilities**.

Rather than treating AI as a single answer-generation system, the application separates strategic planning, execution, and critical evaluation.

Its distinguishing characteristics include:

1. **Specialized Agent Responsibilities:** Each agent has a clearly defined role.
2. **Collaborative Decision-Making:** Planning involves multiple perspectives.
3. **Critical Evaluation:** The proposed plan is challenged instead of being accepted blindly.
4. **Mathematical Verification:** Budget allocation is designed to be mathematically verified.
5. **Execution-Oriented Results:** The output focuses on a schedule, budget split, and actionable checklist.
6. **Flexible Deployment:** The application supports both standalone and full-stack execution.

---

## 10. Future Scope

Potential future enhancements include:

- Integration with calendar and scheduling services.
- Real-time venue and resource availability.
- More advanced budget optimization.
- Additional specialized agents for logistics, catering, and risk management.
- Collaborative planning for multiple users.
- Exportable event schedules, budgets, and checklists.
- Integration with external event management platforms.

---

## 11. Hackathon Submission

**Project:** The Agent Trio — Multi-Agent AI Event Planner

**Category:** AI / Multi-Agent Systems

**Core Concept:** Collaborative event planning through three specialized agents operating in a structured audit-and-revision workflow.

**Primary Deliverables:**
- Event Schedule
- Mathematically Verified Budget Split
- Actionable Checklist

**Repository:** YOUR_GITHUB_REPOSITORY_URL

**Demo:** YOUR_LIVE_DEMO_URL

---

## 12. Conclusion

The Agent Trio explores a collaborative approach to AI-powered event planning.

By combining strategic planning, practical execution, and critical evaluation, the system aims to produce plans that are more structured, consistent, and actionable.

**Three agents. Three perspectives. One coordinated event plan.**

