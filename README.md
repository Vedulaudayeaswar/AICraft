# AICraft: Domain-Specialized AI Agents with Compliance Guardrails

AICraft is an end-to-end AI system for artisan and farmer workflows.
It combines product understanding, pricing intelligence, negotiation support, explainability, and runtime compliance controls in one production-style pipeline.

This README is intentionally detailed for judges and reviewers.
By reading this file alone, you should understand what was built, how it works, how to run it, and how compliance is enforced.

## 1. Project Summary

### 1.1 Challenge Alignment

AICraft is aligned with the problem category:

- Domain-specialized AI agents
- Multi-step workflow execution
- Edge-case handling with safe fallback paths
- Compliance guardrails and auditable outputs

### 1.2 What This System Can Do

- Classify craft images into domain classes
- Detect produce category in mixed-use scenarios
- Estimate price ranges with market-aware adjustment
- Simulate negotiation and produce counter-offers
- Generate human-readable decision explanation
- Emit compliance report metadata in guarded endpoints
- Store hash-chained compliance audit records

## 2. Architecture at a Glance

### 2.1 System Architecture Diagram

```mermaid
flowchart LR
    U[User / Judge / API Client] --> W[Web UI html css js]
    U --> A[Flask API app.py]
    W --> A

    A --> C[Compliance Guardrails]
    C --> O[Agent Orchestrator agent_workflow.py]

    O --> P1[Perception Agent]
    O --> P2[Pricing Agent]
    O --> P3[Market Agent]
    O --> P4[Negotiation Agent]
    O --> P5[Decision Agent]
    O --> P6[Explainability Agent]

    P1 --> M1[Craft Classifier + Subtype Models]
    P1 --> M2[Crop Model h5]
    P2 --> M3[Price Model]
    P2 --> M4[Ollama Market Reasoning]
    P4 --> M5[Negotiation Endpoint/Logic]
    P6 --> M6[XAI/Explanation Layer]

    A --> F[Farmer Integrations weather market voice]
    C --> L[Compliance Audit Log JSONL hash-chained]
    A --> R[API Response + compliance_report]
```

### 2.2 Request-Execution Sequence

```mermaid
sequenceDiagram
    participant Client
    participant API as Flask API
    participant Guard as Compliance Layer
    participant Flow as Agent Workflow
    participant Models as Models/Tools
    participant Audit as Audit Log

    Client->>API: Request
    API->>Guard: Access + Policy Validation
    Guard-->>API: pass / fail + checks

    alt validation fail
        API-->>Client: error + compliance_report
        API->>Audit: write denied entry
    else validation pass
        API->>Flow: Execute multi-agent flow
        Flow->>Models: classify/price/negotiate/explain
        Models-->>Flow: outputs
        Flow-->>API: decision bundle + logs
        API->>Audit: write success entry
        API-->>Client: response + compliance_report
    end
```

## 3. Core Components

### 3.1 Backend

- app.py: central API server and route orchestration
- agent_workflow.py: multi-agent business workflow
- compliance_guardrails.py: access, policy, PII redaction, audit chain
- farmer_integrations.py: weather/market/voice connector layer

### 3.2 Models and Assets

Runtime models are stored under 127179066 after download:

- checkpoints/level1/best.pth
- checkpoints/painting/...
- checkpoints/handicraft/...
- checkpoints/sculpture/...
- checkpoints/sarees/...
- price and embedding model files
- crop_model.h5
- class_labels.json

### 3.3 Frontend

- html pages for user flows
- js integration for API calls
- css and images for UI

## 4. Agent Workflow: How It Works

The agent pipeline executes stages in order:

1. Perception Agent

- Reads image and predicts class/confidence.
- Adds low-confidence warning and re-upload signal when needed.

2. Pricing Agent

- Computes min/recommended/max price from features.
- Integrates market adjustment signal.
- Falls back to safe baseline if model/service fails.

3. Market Agent

- Builds demand context (score and label).
- Uses available market signal or deterministic fallback logic.

4. Negotiation Agent

- Simulates buyer offers and counter logic.
- Filters invalid/error bids.

5. Decision Agent

- Chooses accept, wait, or reject using threshold policy.
- Forces re-upload path when confidence is unsafe.

6. Explainability Agent

- Produces human-readable rationale and workflow logs.

## 5. Compliance and Guardrails

### 5.1 Enforced Controls

- Role-aware access checks through request headers
- Optional strict API key enforcement
- Payload-level policy validation
- PII-aware request/response sanitization in audit logs
- Hash-chained audit entries for tamper-evident traceability
- compliance_report object on guarded endpoint responses

### 5.2 Strict Mode Variables

- COMPLIANCE_STRICT_MODE=false by default
- COMPLIANCE_API_KEY required when strict mode is true

### 5.3 Open-Source API Policy (Ollama)

AICraft uses Ollama for local open-source market reasoning.

Variables:

- OLLAMA_BASE_URL default http://localhost:11434
- OLLAMA_MODEL default llama3.1:8b
- OLLAMA_TIMEOUT_SECONDS default 20

Quick setup:

```bash
ollama serve
ollama pull llama3.1:8b
curl http://localhost:11434/api/tags
```

If Ollama is unavailable, market fallback logic keeps the workflow operational.

## 6. API Surface

### 6.1 Main Workflow Endpoints

- GET /api/health
- POST /api/classify
- POST /api/generate-description
- POST /api/estimate-price
- POST /api/negotiate
- POST /api/upload
- POST /api/agent-run

### 6.2 Market and Profile Endpoints

- GET /api/market/trends
- GET /api/market/demand
- POST /api/market/feedback
- GET /api/artisan/dashboard/<user_id>
- GET /api/artisan/recommendations/<user_id>
- POST /api/profile/update
- GET /api/profile/<user_id>

### 6.3 Compliance Endpoints

- POST /api/compliance/report
- GET /api/compliance/audit?limit=20

## 7. GitHub + Google Drive Strategy

To keep the repository lightweight for GitHub:

- code/docs are in GitHub
- full model folder 127179066 is hosted on Google Drive

### 7.1 What to Upload to Drive

Drive folder link for model assets:

- https://drive.google.com/drive/folders/1OhbtuvVa0DAkdyo_SNwpkovD04j7_3zX?usp=sharing

Contents in Drive:

- full 127179066 folder (all model/runtime artifacts)

Important:

- link must be shareable as anyone with link can view
- after download, folder name must remain exactly 127179066

### 7.2 Judge Setup Steps

1. Clone repository
2. Open Drive link above
3. Download folder 127179066 (Drive may download as zip)
4. Extract into project root so final path is ./127179066
5. Install dependencies
6. Start app

Commands:

```bash
pip install -r requirements.txt
python app.py
```

Optional automated method (if you use a direct zip link):

```bash
python download_assets.py
python download_assets.py --check
```

## 8. Local Run Guide

### 8.1 Windows

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python app.py
```

### 8.2 Linux/macOS

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

Open:

- http://localhost:5000/html/index.html

Health check:

```bash
curl http://localhost:5000/api/health
```

### 8.3 Default Ports

- app.py default port: 5000
- strict_mode_demo.py default port: 5051

Override demo port:

```bash
set DEMO_PORT=5052
python strict_mode_demo.py
```

## 9. Judge Demo Plan (3 Minutes)

### 9.1 Product Flow (about 2 min)

- Upload one sample image
- Run full agent pipeline
- Show classification, price range, demand, decision, explanation, logs

### 9.2 Compliance Proof (about 1 min)

- Run strict mode demo
- Show denied request without headers
- Show allowed request with API key + role
- Show compliance report output
- Show audit feed output

Command:

```bash
python strict_mode_demo.py
```

## 10. Deployment from GitHub

### 10.1 Push

```bash
git add .
git commit -m "Submission-ready architecture and compliance docs"
git push origin main
```

### 10.2 Render

Build command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
gunicorn -w 4 -b 0.0.0.0:$PORT app:app --timeout 120
```

Recommended env vars:

- SECRET_KEY=<secure-random-value>
- FLASK_ENV=production
- COMPLIANCE_STRICT_MODE=true
- COMPLIANCE_API_KEY=<secret>
- OLLAMA_BASE_URL=http://localhost:11434
- OLLAMA_MODEL=llama3.1:8b

## 11. Evaluation Mapping

Checklist against challenge intent:

- Domain-specific workflow: implemented
- Multi-agent orchestration: implemented
- Edge-case handling: implemented with fallback paths
- Compliance controls: implemented
- Auditability: implemented
- Explainability: implemented

## 12. Current Limitations

- Some external domain integrations are placeholder-grade for hackathon speed.
- Runtime depends on downloaded model assets under 127179066.
- Strict mode requires correct headers from clients.

## 13. Supporting Docs

- ARCHITECTURE_DOCUMENT.md
- VIDEO_DEMO_SCRIPT.md
- DRIVE_UPLOAD_CHECKLIST.md
- download_assets.py
- strict_mode_demo.py
- DEPLOYMENT.md
- PRODUCTION_CHECKLIST.md

## 14. License

made by vedula uday easwar and santhosh sarabu
