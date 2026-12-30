#!/usr/bin/env python3
"""Cloud batch entry point: fetch images -> voice + captions -> Remotion render.

Runs on GitHub Actions Ubuntu runner (public repo = unlimited free minutes).
No local CPU, no WorkBuddy model credits.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
NODE = "node"
IMAGE_URLS = {
    "drive-family.png": "https://www.hedydrives.com/assets/img/hedyi/drive-family.png",
    "dckv-cabinet.jpg": "https://www.aicooks-dckv.com/assets/images/dckv-control-cabinet.jpg",
    "mini-pc-ai-host.jpg": "https://www.hedycomputer.com/assets/img/prod/mini-pc-ai-host.jpg",
}


def fetch_images():
    pub = ROOT / "public"
    pub.mkdir(exist_ok=True)
    for name, url in IMAGE_URLS.items():
        target = pub / name
        if target.exists() and target.stat().st_size > 1024:
            continue
        for _ in range(4):
            try:
                r = requests.get(url, timeout=30, headers={"User-Agent": "Mozilla/5.0"})
                if r.ok and len(r.content) > 1024:
                    target.write_bytes(r.content)
                    print(f"IMAGE_OK {name} {len(r.content)}B", flush=True)
                    break
            except requests.RequestException:
                pass
        else:
            print(f"IMAGE_WARN unavailable {name}", flush=True)


def run(cmd, cwd=ROOT):
    print("RUN", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--products", nargs="*")
    ap.add_argument("--langs", nargs="*")
    ap.add_argument("--aspect", default="both", choices=["both", "vertical", "horizontal"])
    ap.add_argument("--concurrency", default="2")
    args = ap.parse_args()

    fetch_images()
    voice_cmd = [sys.executable, "make_voice_batch.py"]
    if args.products:
        voice_cmd += ["--products", *args.products]
    if args.langs:
        voice_cmd += ["--langs", *args.langs]
    run(voice_cmd)

    render_cmd = [NODE, "render.mjs", "--aspect", args.aspect, "--concurrency", args.concurrency]
    if args.products:
        render_cmd += ["--products", ",".join(args.products)]
    if args.langs:
        render_cmd += ["--langs", ",".join(args.langs)]
    run(render_cmd)
    manifest = ROOT / "out" / "render_manifest.json"
    if manifest.exists():
        print(f"BATCH_DONE videos={len(json.loads(manifest.read_text(encoding='utf-8')))}", flush=True)


if __name__ == "__main__":
    main()
