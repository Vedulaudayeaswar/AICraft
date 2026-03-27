# AICraft Architecture Document (Human-Readable)

This document explains how AICraft works in plain language.
It is intended for reviewers who want both clarity and technical evidence.

## 1. What the system does

AICraft helps artisans and farmers make better selling decisions.
Given an image and some metadata, the system can:

- Identify the product type
- Estimate a fair price range
- Simulate negotiation outcomes
- Recommend a final action (accept, wait, reject)
- Explain the recommendation
- Log compliance evidence for audit

## 2. Simple architecture view

```mermaid
flowchart LR
    User[User from Web UI] --> API[Flask API app.py]
    API --> Guardrails[Compliance Guardrails]
    Guardrails --> Orchestrator[Agent Workflow Orchestrator]

    Orchestrator --> Perception[Perception Agent]
    Orchestrator --> Pricing[Pricing Agent]
    Orchestrator --> Market[Market Agent]
    Orchestrator --> Negotiation[Negotiation Agent]
    Orchestrator --> Decision[Decision Agent]
    Orchestrator --> Explain[Explainability Agent]

    Perception --> Models1[Craft and Crop Models]
    Pricing --> Models2[Price Model + Ollama]
    Negotiation --> Models3[Negotiation Model]
    Explain --> Models4[XAI Model]

    Guardrails --> Audit[Hash-Chained Audit Log]
    API --> Response[JSON Response + compliance_report]
```

## 3. Agent roles in plain English

### Perception Agent

- Reads the uploaded image.
- Predicts craft/produce type and confidence.
- If confidence is too low, warns user to re-upload.

### Pricing Agent

- Uses product details like complexity, days, and material quality.
- Produces min, recommended, and max prices.
- Applies market adjustment signal when available.

### Market Agent

- Adds demand context (high/medium/low).
- Uses API/model output when available.
- Falls back to deterministic local logic if needed.

### Negotiation Agent

- Simulates offers and counter-offers.
- Filters out failed negotiation attempts.
- Keeps only valid offers for decisioning.

### Decision Agent

- Uses fair threshold logic.
- Returns one action: accept, wait, or reject.
- Forces re-upload path on low-confidence perception.

### Explainability Agent

- Converts technical decision into user-readable explanation.
- Adds step logs to help reviewers audit reasoning.

## 4. How components communicate

AICraft uses a shared state object across agents.
Each agent reads what it needs and writes its output back.

Flow:

1. Request enters Flask endpoint.
2. Compliance checks run first.
3. Agent workflow executes step by step.
4. Response is returned with decision + explanation + compliance_report.
5. Audit entry is written with hash linkage.

## 5. Tools and model integrations

### ML models

- Craft classification model
- Crop classification model
- Price estimation model
- Negotiation model
- Explainability model

### External tools/services

- Ollama for market reasoning signal
- Farmer integration module for market/weather/voice hooks
- Flask test client for internal workflow endpoint calls

## 6. Error-handling strategy

AICraft is built to keep working even when one part fails.

### Defensive controls

- try/except at endpoint level
- Timeout decorator for heavy routes
- Input checks for missing or invalid data
- Fallback outputs for model/API outages

### Fallback examples

- Classifier down -> return safe craft default
- Market service down -> use deterministic trend logic
- Negotiation failure -> ignore bad offers, continue
- Low confidence perception -> ask for re-upload

## 7. Compliance guardrails (important section)

AICraft includes runtime governance controls.

- Access checks by role header
- Optional API key requirement in strict mode
- Payload policy validation
- PII-aware audit sanitization
- Hash-chained audit records
- compliance_report in guarded responses

Strict mode settings:

- COMPLIANCE_STRICT_MODE=true
- COMPLIANCE_API_KEY=<secret>

## 8. Auditability and reviewer visibility

Reviewers can verify governance using:

- POST /api/compliance/report
- GET /api/compliance/audit?limit=20

These endpoints show:

- Which rules were checked
- Pass/warn/fail outcome
- Warnings and violations
- Linked audit trail metadata

## 9. Why this is understandable and production-oriented

- Uses clear role separation across agents
- Gives deterministic fallback behavior
- Adds explicit compliance checks before sensitive actions
- Produces transparent logs and explainable outputs
- Supports both demo mode and strict governance mode

## 10. File map for reviewers

- app.py: API routes and orchestration entry points
- agent_workflow.py: agent steps and state transitions
- compliance_guardrails.py: policy, access, audit logic
- farmer_integrations.py: external domain connectors
- README.md: setup, demo, and deployment guide
