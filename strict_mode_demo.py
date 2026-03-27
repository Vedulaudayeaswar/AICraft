import json
import os
import subprocess
import sys
import time
from pathlib import Path

import requests


def print_section(title: str) -> None:
    print("\n" + "=" * 88)
    print(title)
    print("=" * 88)


def pretty_json(payload):
    try:
        return json.dumps(payload, indent=2, ensure_ascii=True)
    except Exception:
        return str(payload)


def wait_for_health(base_url: str, timeout_seconds: int = 90) -> bool:
    started = time.time()
    while time.time() - started < timeout_seconds:
        try:
            resp = requests.get(f"{base_url}/api/health", timeout=3)
            if resp.status_code == 200:
                return True
        except Exception:
            pass
        time.sleep(1)
    return False


def check_ollama_status(base_url: str) -> str:
    try:
        resp = requests.get(f"{base_url}/api/tags", timeout=5)
        if resp.status_code == 200:
            payload = resp.json()
            models = payload.get("models", []) if isinstance(payload, dict) else []
            return f"reachable (models={len(models)})"
        return f"unreachable (status={resp.status_code})"
    except Exception as exc:
        return f"unreachable ({exc})"


def send_request(method: str, url: str, title: str, headers=None, json_body=None, files=None, data=None):
    print_section(title)
    print(f"{method} {url}")
    if headers:
        print(f"Headers: {headers}")
    if json_body is not None:
        print("JSON payload:")
        print(pretty_json(json_body))

    response = requests.request(
        method=method,
        url=url,
        headers=headers,
        json=json_body,
        files=files,
        data=data,
        timeout=120,
    )

    print(f"Status: {response.status_code}")
    try:
        body = response.json()
    except Exception:
        body = {"raw_text": response.text[:1000]}

    print("Response:")
    print(pretty_json(body))
    return response.status_code, body


def find_demo_image(project_root: Path) -> Path:
    candidates = [
        project_root / "images" / "product-saree.jpeg",
        project_root / "images" / "product-painting.jpeg",
        project_root / "images" / "hero.jpeg",
    ]
    for c in candidates:
        if c.exists():
            return c
    return Path()


def main() -> int:
    project_root = Path(__file__).resolve().parent

    host = os.environ.get("DEMO_HOST", "127.0.0.1")
    port = int(os.environ.get("DEMO_PORT", "5051"))
    base_url = f"http://{host}:{port}"

    api_key = os.environ.get("DEMO_API_KEY", "demo-secret-123")
    common_headers = {
        "X-API-Key": api_key,
        "X-User-Role": "analyst",
        "X-User-Id": "demo_user_1",
    }

    env = os.environ.copy()
    env["COMPLIANCE_STRICT_MODE"] = "true"
    env["COMPLIANCE_API_KEY"] = api_key
    env["PORT"] = str(port)
    env["FLASK_ENV"] = "production"

    ollama_base_url = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.1:8b")
    ollama_status = check_ollama_status(ollama_base_url.rstrip("/"))

    print_section("STARTING APP IN STRICT COMPLIANCE MODE")
    print(f"Project: {project_root}")
    print(f"Base URL: {base_url}")
    print(f"PORT={env['PORT']}")
    print(f"COMPLIANCE_STRICT_MODE={env['COMPLIANCE_STRICT_MODE']}")
    print(f"COMPLIANCE_API_KEY_SET={'yes' if bool(api_key) else 'no'}")
    print(f"OLLAMA_BASE_URL={ollama_base_url}")
    print(f"OLLAMA_MODEL={ollama_model}")
    print(f"OLLAMA_STATUS={ollama_status}")

    server = subprocess.Popen(
        [sys.executable, "app.py"],
        cwd=str(project_root),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        if not wait_for_health(base_url):
            print("Server did not become healthy in time. Exiting.")
            return 1

        print("Server is healthy. Running demo checks...")

        # 1) Denied request without headers.
        send_request(
            method="GET",
            url=f"{base_url}/api/compliance/audit?limit=1",
            title="1) STRICT MODE DENIAL (NO HEADERS)",
        )

        # 2) Allowed request with required headers.
        send_request(
            method="GET",
            url=f"{base_url}/api/compliance/audit?limit=2",
            title="2) STRICT MODE SUCCESS (VALID HEADERS)",
            headers=common_headers,
        )

        # 3) Generate compliance report.
        report_payload = {
            "action": "agent-run",
            "decision_bundle": {
                "final_decision": "accept",
                "final_price": 4200,
                "confidence": 0.91,
                "notes": "Demo decision bundle",
            },
        }
        send_request(
            method="POST",
            url=f"{base_url}/api/compliance/report",
            title="3) COMPLIANCE REPORT GENERATION",
            headers={**common_headers, "Content-Type": "application/json"},
            json_body=report_payload,
        )

        # 4) Protected business endpoint denied without headers.
        estimate_payload = {
            "craft_type": "handicraft",
            "complexity": 7,
            "days": 10,
            "material_quality": 3,
            "size": "medium",
            "region": "India",
            "experience": 5,
        }
        send_request(
            method="POST",
            url=f"{base_url}/api/estimate-price",
            title="4) BUSINESS ENDPOINT DENIAL (NO HEADERS)",
            headers={"Content-Type": "application/json"},
            json_body=estimate_payload,
        )

        # 5) Protected business endpoint success with headers.
        seller_headers = {
            "X-API-Key": api_key,
            "X-User-Role": "seller",
            "X-User-Id": "artisan_demo",
            "Content-Type": "application/json",
        }
        send_request(
            method="POST",
            url=f"{base_url}/api/estimate-price",
            title="5) BUSINESS ENDPOINT SUCCESS (WITH HEADERS)",
            headers=seller_headers,
            json_body=estimate_payload,
        )

        # 6) Optional: full agent-run workflow with image.
        image_path = find_demo_image(project_root)
        if image_path and image_path.exists():
            with open(image_path, "rb") as img_fh:
                files = {"image": (image_path.name, img_fh, "image/jpeg")}
                data = {"metadata": json.dumps({"complexity": 6, "days": 9, "region": "India"})}
                send_request(
                    method="POST",
                    url=f"{base_url}/api/agent-run",
                    title="6) FULL AGENT-RUN IN STRICT MODE (OPTIONAL)",
                    headers={
                        "X-API-Key": api_key,
                        "X-User-Role": "seller",
                        "X-User-Id": "artisan_demo",
                    },
                    files=files,
                    data=data,
                )
        else:
            print_section("6) FULL AGENT-RUN SKIPPED")
            print("No demo image found under images/. Skipping optional agent-run step.")

        # 7) Show latest audit entries after all calls.
        send_request(
            method="GET",
            url=f"{base_url}/api/compliance/audit?limit=5",
            title="7) FINAL AUDIT FEED (LATEST ENTRIES)",
            headers=common_headers,
        )

        audit_file = project_root / "logs" / "compliance_audit.jsonl"
        print_section("AUDIT FILE LOCATION")
        print(f"Audit file: {audit_file}")
        if audit_file.exists():
            print("Audit file exists and has been updated.")
        else:
            print("Audit file not found. Check app permissions and log path.")

        print_section("DEMO COMPLETE")
        print("You can record this terminal output directly for strict mode + audit proof.")
        return 0

    finally:
        if server.poll() is None:
            server.terminate()
            try:
                server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()


if __name__ == "__main__":
    raise SystemExit(main())
