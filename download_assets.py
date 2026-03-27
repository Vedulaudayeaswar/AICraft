import argparse
import json
import os
import re
import sys
import tempfile
import zipfile
from pathlib import Path

import requests


def _normalize_drive_url(url: str) -> str:
    """Convert common Google Drive sharing links into direct download URLs."""
    url = (url or "").strip()
    if not url:
        return url

    file_d_match = re.search(r"drive\.google\.com/file/d/([^/]+)", url)
    if file_d_match:
        file_id = file_d_match.group(1)
        return f"https://drive.google.com/uc?export=download&id={file_id}"

    open_id_match = re.search(r"[?&]id=([^&]+)", url)
    if "drive.google.com/open" in url and open_id_match:
        return f"https://drive.google.com/uc?export=download&id={open_id_match.group(1)}"

    return url


def _resolve_confirmed_drive_response(session: requests.Session, response: requests.Response, url: str) -> requests.Response:
    """Handle Google Drive large-file confirmation flow if needed."""
    content_type = response.headers.get("content-type", "")
    if "text/html" not in content_type.lower():
        return response

    text = response.text or ""
    confirm_match = re.search(r"confirm=([0-9A-Za-z_]+)", text)
    if not confirm_match:
        return response

    token = confirm_match.group(1)
    joiner = "&" if "?" in url else "?"
    confirm_url = f"{url}{joiner}confirm={token}"
    return session.get(confirm_url, stream=True, timeout=120)


def _download_file(url: str, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    normalized = _normalize_drive_url(url)

    with requests.Session() as session:
        response = session.get(normalized, stream=True, timeout=120)
        response = _resolve_confirmed_drive_response(session, response, normalized)

        if response.status_code != 200:
            raise RuntimeError(f"Download failed: HTTP {response.status_code} for {url}")

        with open(destination, "wb") as fh:
            for chunk in response.iter_content(chunk_size=1024 * 512):
                if chunk:
                    fh.write(chunk)


def _load_manifest(manifest_path: Path) -> dict:
    if not manifest_path.exists():
        raise FileNotFoundError(
            f"Manifest not found: {manifest_path}. "
            f"Copy assets_manifest.example.json to assets_manifest.json and fill links."
        )

    with open(manifest_path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def _download_bundle(manifest: dict, root: Path, force: bool) -> bool:
    bundle_url = str(manifest.get("asset_bundle_url", "")).strip()
    if not bundle_url or "PASTE_" in bundle_url:
        return False

    bundle_name = str(manifest.get("asset_bundle_name", "aicraft_runtime_assets.zip")).strip() or "aicraft_runtime_assets.zip"

    print("[bundle] Downloading runtime asset bundle...")
    with tempfile.TemporaryDirectory(prefix="aicraft_assets_") as tmpdir:
        archive_path = Path(tmpdir) / bundle_name

        if archive_path.exists() and not force:
            print(f"[bundle] Using existing temp bundle: {archive_path}")
        else:
            _download_file(bundle_url, archive_path)

        print(f"[bundle] Extracting: {archive_path}")
        with zipfile.ZipFile(archive_path, "r") as zf:
            zf.extractall(root)

    print("[bundle] Runtime assets extracted successfully.")
    return True


def _download_asset_list(manifest: dict, root: Path, force: bool) -> None:
    assets = manifest.get("assets", [])
    if not isinstance(assets, list) or not assets:
        raise ValueError("Manifest 'assets' is empty. Provide bundle URL or per-file links.")

    downloaded = 0
    skipped = 0
    failed = 0

    for item in assets:
        path = str(item.get("path", "")).strip()
        url = str(item.get("url", "")).strip()
        required = bool(item.get("required", True))

        if not path:
            print("[warn] Skipping entry with empty path")
            continue

        destination = root / path

        if destination.exists() and not force:
            print(f"[skip] {path} already exists")
            skipped += 1
            continue

        if not url or "PASTE_" in url:
            msg = f"[warn] Missing URL for {path}"
            if required:
                print(msg + " (required)")
                failed += 1
            else:
                print(msg + " (optional)")
            continue

        try:
            print(f"[down] {path}")
            _download_file(url, destination)
            downloaded += 1
        except Exception as exc:
            print(f"[fail] {path}: {exc}")
            if required:
                failed += 1

    print("\nDownload summary")
    print(f"- downloaded: {downloaded}")
    print(f"- skipped: {skipped}")
    print(f"- failed required: {failed}")

    if failed > 0:
        raise RuntimeError("One or more required assets failed to download.")


def _check_required_paths(manifest: dict, root: Path) -> int:
    expected_root = str(manifest.get("bundle_expected_root", "")).strip()
    if expected_root:
        expected_dir = root / expected_root
        if expected_dir.exists() and expected_dir.is_dir():
            print(f"Bundle root exists: {expected_root}")
            return 0
        print(f"[missing] expected bundle root directory: {expected_root}")
        return 1

    missing = 0
    for item in manifest.get("assets", []):
        if not bool(item.get("required", True)):
            continue
        path = str(item.get("path", "")).strip()
        if not path:
            continue
        if not (root / path).exists():
            print(f"[missing] {path}")
            missing += 1

    if missing == 0:
        print("All required runtime assets are present.")
    else:
        print(f"Missing required assets: {missing}")
    return missing


def main() -> int:
    parser = argparse.ArgumentParser(description="Download runtime model assets from Google Drive links.")
    parser.add_argument("--manifest", default="assets_manifest.json", help="Path to asset manifest JSON")
    parser.add_argument("--force", action="store_true", help="Re-download even if target files exist")
    parser.add_argument("--check", action="store_true", help="Only verify required files exist")

    args = parser.parse_args()

    root = Path(__file__).resolve().parent
    manifest_path = (root / args.manifest).resolve()

    try:
        manifest = _load_manifest(manifest_path)

        if args.check:
            return 1 if _check_required_paths(manifest, root) > 0 else 0

        used_bundle = _download_bundle(manifest, root, args.force)
        if not used_bundle:
            _download_asset_list(manifest, root, args.force)

        return 1 if _check_required_paths(manifest, root) > 0 else 0

    except Exception as exc:
        print(f"Error: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
