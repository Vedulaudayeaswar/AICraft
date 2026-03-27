"""
Compliance guardrails for AICraft APIs.

This module keeps runtime behavior backward compatible by default (strict mode off),
while adding:
- Policy validation for critical endpoints
- Optional API key + role-based access controls
- PII-aware request/response sanitization
- Hash-chained audit logging for traceability
"""

import hashlib
import json
import os
import re
import threading
from datetime import datetime
from typing import Any, Dict, List, Optional


def _to_bool(value: Any) -> bool:
    return str(value).strip().lower() in {"1", "true", "yes", "on"}


class ComplianceManager:
    """Central compliance helper used by Flask endpoints."""

    PII_PATTERNS = [
        re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
        re.compile(r"\b\d{10}\b"),
        re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b"),
    ]

    REDACT_KEYS = {
        "password",
        "token",
        "api_key",
        "secret",
        "authorization",
        "cookie",
        "session",
        "transcript",
        "voice_transcript",
        "email",
        "phone",
    }

    ALLOWED_SIZES = {"small", "medium", "large", "extra-large"}
    FEEDBACK_DECISIONS = {"accept", "reject", "wait"}
    PROFILE_ACTIONS = {"sold", "purchased"}

    def __init__(self, base_dir: str):
        self.base_dir = base_dir
        self.strict_mode = _to_bool(os.environ.get("COMPLIANCE_STRICT_MODE", "false"))
        self.required_api_key = os.environ.get("COMPLIANCE_API_KEY", "")
        self.audit_dir = os.path.join(base_dir, "logs")
        self.audit_path = os.path.join(self.audit_dir, "compliance_audit.jsonl")
        self._lock = threading.Lock()

        os.makedirs(self.audit_dir, exist_ok=True)
        self._last_hash = self._load_last_hash()

    def _load_last_hash(self) -> str:
        if not os.path.exists(self.audit_path):
            return ""

        try:
            with open(self.audit_path, "r", encoding="utf-8") as fh:
                lines = fh.readlines()
            for raw in reversed(lines):
                raw = raw.strip()
                if not raw:
                    continue
                payload = json.loads(raw)
                if payload.get("entry_hash"):
                    return str(payload["entry_hash"])
        except Exception:
            return ""

        return ""

    def evaluate_access(self, req: Any, action: str, allowed_roles: Optional[List[str]] = None) -> Dict[str, Any]:
        """Evaluate API key + role checks. Strict mode enforces hard denies."""
        allowed_roles = allowed_roles or ["viewer", "seller", "analyst", "admin"]
        allowed_roles_set = {str(r).strip().lower() for r in allowed_roles}

        actor_id = (
            req.headers.get("X-User-Id")
            or req.args.get("user_id")
            or "anonymous"
        )
        role = str(req.headers.get("X-User-Role", "viewer")).strip().lower()
        provided_key = req.headers.get("X-API-Key", "")

        checks: List[Dict[str, str]] = []
        warnings: List[str] = []
        allowed = True
        reason = ""

        if self.strict_mode and self.required_api_key:
            ok = provided_key == self.required_api_key
            checks.append({"rule": "api_key_required", "status": "pass" if ok else "fail"})
            if not ok:
                allowed = False
                reason = "Missing or invalid API key"
        else:
            checks.append({"rule": "api_key_required", "status": "warn", "details": "Strict mode disabled"})

        role_ok = role in allowed_roles_set
        role_status = "pass" if role_ok else ("fail" if self.strict_mode else "warn")
        checks.append({"rule": "role_authorization", "status": role_status})
        if not role_ok:
            if self.strict_mode:
                allowed = False
                reason = reason or f"Role '{role}' not permitted for this action"
            else:
                warnings.append(f"Role '{role}' is outside preferred roles for '{action}'")

        return {
            "allowed": allowed,
            "reason": reason,
            "actor_id": str(actor_id),
            "role": role,
            "checks": checks,
            "warnings": warnings,
            "strict_mode": self.strict_mode,
        }

    def validate_payload(self, action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Validate endpoint payload against lightweight policy rules."""
        payload = payload or {}
        checks: List[Dict[str, str]] = []
        violations: List[str] = []
        warnings: List[str] = []

        serialized = ""
        try:
            serialized = json.dumps(payload, default=str)
        except Exception:
            serialized = str(payload)

        # Keep policy payload bounded to avoid abuse.
        if len(serialized.encode("utf-8", errors="ignore")) > 200_000:
            violations.append("Payload exceeds max compliance size (200KB)")
            checks.append({"rule": "payload_size", "status": "fail"})
        else:
            checks.append({"rule": "payload_size", "status": "pass"})

        pii_hits = self._detect_pii(serialized)
        if pii_hits:
            checks.append({"rule": "pii_detection", "status": "warn"})
            warnings.append("Potential PII detected in payload and redacted in audit logs")
        else:
            checks.append({"rule": "pii_detection", "status": "pass"})

        if action == "estimate-price":
            self._check_range(payload, "complexity", 0, 10, checks, violations, optional=True)
            self._check_range(payload, "days", 0, 3650, checks, violations, optional=True)
            self._check_range(payload, "material_quality", 0, 5, checks, violations, optional=True)
            self._check_range(payload, "experience", 0, 60, checks, violations, optional=True)
            size = str(payload.get("size", "medium")).strip().lower()
            if size not in self.ALLOWED_SIZES:
                violations.append("size must be one of: small, medium, large, extra-large")
                checks.append({"rule": "size_allowed", "status": "fail"})
            else:
                checks.append({"rule": "size_allowed", "status": "pass"})

        elif action == "negotiate":
            self._check_range(payload, "seller_price", 0, 10_000_000, checks, violations)
            self._check_range(payload, "buyer_offer", 0, 10_000_000, checks, violations)
            self._check_range(payload, "min_acceptable", 0, 10_000_000, checks, violations, optional=True)

        elif action == "market-feedback":
            decision = str(payload.get("decision", "")).strip().lower()
            if decision not in self.FEEDBACK_DECISIONS:
                violations.append("decision must be one of: accept, reject, wait")
                checks.append({"rule": "feedback_decision", "status": "fail"})
            else:
                checks.append({"rule": "feedback_decision", "status": "pass"})
            self._check_range(payload, "final_price", 0, 10_000_000, checks, violations, optional=True)

        elif action == "profile-update":
            profile_action = str(payload.get("action", "")).strip().lower()
            if profile_action not in self.PROFILE_ACTIONS:
                violations.append("action must be one of: sold, purchased")
                checks.append({"rule": "profile_action", "status": "fail"})
            else:
                checks.append({"rule": "profile_action", "status": "pass"})
            self._check_range(payload, "amount", 0, 10_000_000, checks, violations)

        elif action == "agent-run":
            # Agent metadata constraints keep orchestration stable.
            self._check_range(payload, "complexity", 0, 10, checks, violations, optional=True)
            self._check_range(payload, "days", 0, 3650, checks, violations, optional=True)
            self._check_range(payload, "material_quality", 0, 5, checks, violations, optional=True)

        status = "pass"
        if violations:
            status = "fail"
        elif warnings:
            status = "warn"

        return {
            "status": status,
            "checks": checks,
            "violations": violations,
            "warnings": warnings,
        }

    def build_report(
        self,
        action: str,
        access_result: Dict[str, Any],
        policy_result: Dict[str, Any],
        http_status: int,
    ) -> Dict[str, Any]:
        checks = []
        checks.extend(access_result.get("checks", []))
        checks.extend(policy_result.get("checks", []))

        status = "pass"
        if (not access_result.get("allowed", True)) or policy_result.get("status") == "fail":
            status = "fail"
        elif access_result.get("warnings") or policy_result.get("warnings") or policy_result.get("status") == "warn":
            status = "warn"

        return {
            "report_id": hashlib.sha256(
                f"{action}:{datetime.utcnow().isoformat()}".encode("utf-8")
            ).hexdigest()[:16],
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "action": action,
            "strict_mode": self.strict_mode,
            "status": status,
            "http_status": http_status,
            "actor": {
                "user_id": access_result.get("actor_id", "anonymous"),
                "role": access_result.get("role", "viewer"),
            },
            "checked_rules": checks,
            "violations": policy_result.get("violations", []),
            "warnings": access_result.get("warnings", []) + policy_result.get("warnings", []),
            "denial_reason": access_result.get("reason", ""),
        }

    def append_audit(
        self,
        action: str,
        access_result: Dict[str, Any],
        policy_result: Dict[str, Any],
        request_payload: Dict[str, Any],
        response_payload: Dict[str, Any],
        http_status: int,
    ) -> None:
        entry = {
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "action": action,
            "actor_id": access_result.get("actor_id", "anonymous"),
            "role": access_result.get("role", "viewer"),
            "allowed": access_result.get("allowed", True),
            "policy_status": policy_result.get("status", "pass"),
            "http_status": int(http_status),
            "request": self._sanitize(request_payload),
            "response": self._sanitize(response_payload),
            "violations": policy_result.get("violations", []),
            "warnings": access_result.get("warnings", []) + policy_result.get("warnings", []),
        }

        serialized = json.dumps(entry, sort_keys=True, ensure_ascii=True, default=str)
        with self._lock:
            prev_hash = self._last_hash
            entry_hash = hashlib.sha256((prev_hash + serialized).encode("utf-8")).hexdigest()
            entry["prev_hash"] = prev_hash
            entry["entry_hash"] = entry_hash
            self._last_hash = entry_hash

            with open(self.audit_path, "a", encoding="utf-8") as fh:
                fh.write(json.dumps(entry, ensure_ascii=True, default=str) + "\n")

    def get_recent_audits(self, limit: int = 20) -> List[Dict[str, Any]]:
        if not os.path.exists(self.audit_path):
            return []

        try:
            with open(self.audit_path, "r", encoding="utf-8") as fh:
                lines = [ln.strip() for ln in fh.readlines() if ln.strip()]
            selected = lines[-max(1, min(limit, 200)) :]
            return [json.loads(ln) for ln in selected]
        except Exception:
            return []

    def compliance_ready_report(
        self,
        action: str,
        decision_bundle: Dict[str, Any],
        policy_result: Dict[str, Any],
        access_result: Dict[str, Any],
    ) -> Dict[str, Any]:
        summary = {
            "action": action,
            "decision": decision_bundle.get("final_decision") or decision_bundle.get("decision") or "unknown",
            "final_price": decision_bundle.get("final_price") or decision_bundle.get("recommended_price") or 0,
            "confidence": decision_bundle.get("confidence", None),
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }
        return {
            "summary": summary,
            "policy_status": policy_result.get("status", "pass"),
            "violations": policy_result.get("violations", []),
            "warnings": access_result.get("warnings", []) + policy_result.get("warnings", []),
            "controls_applied": [c.get("rule") for c in (access_result.get("checks", []) + policy_result.get("checks", []))],
            "audit_trail": {
                "storage": self.audit_path,
                "hash_chained": True,
                "strict_mode": self.strict_mode,
            },
        }

    def _check_range(
        self,
        payload: Dict[str, Any],
        key: str,
        low: float,
        high: float,
        checks: List[Dict[str, str]],
        violations: List[str],
        optional: bool = False,
    ) -> None:
        if key not in payload:
            if optional:
                checks.append({"rule": f"{key}_range", "status": "pass", "details": "optional"})
                return
            violations.append(f"{key} is required")
            checks.append({"rule": f"{key}_range", "status": "fail"})
            return

        try:
            value = float(payload.get(key))
        except Exception:
            violations.append(f"{key} must be numeric")
            checks.append({"rule": f"{key}_range", "status": "fail"})
            return

        if value < low or value > high:
            violations.append(f"{key} must be between {low} and {high}")
            checks.append({"rule": f"{key}_range", "status": "fail"})
            return

        checks.append({"rule": f"{key}_range", "status": "pass"})

    def _detect_pii(self, text: str) -> bool:
        for pattern in self.PII_PATTERNS:
            if pattern.search(text or ""):
                return True
        return False

    def _sanitize(self, value: Any, parent_key: str = "") -> Any:
        if isinstance(value, dict):
            cleaned = {}
            for k, v in value.items():
                key_l = str(k).strip().lower()
                if key_l in self.REDACT_KEYS:
                    cleaned[k] = "***redacted***"
                elif key_l in {"image", "image_bytes", "audio", "audio_bytes", "file"}:
                    cleaned[k] = "***binary_redacted***"
                else:
                    cleaned[k] = self._sanitize(v, key_l)
            return cleaned

        if isinstance(value, list):
            return [self._sanitize(item, parent_key) for item in value[:50]]

        if isinstance(value, str):
            text = value
            for pattern in self.PII_PATTERNS:
                text = pattern.sub("***redacted***", text)
            if len(text) > 240:
                return text[:240] + "..."
            return text

        return value
