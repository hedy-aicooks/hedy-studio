#!/usr/bin/env python3
"""Batch neural voiceover + word-aligned captions for every product x language.

Zero model credits: uses free edge-tts (Microsoft Edge neural voices) with
gTTS / silent-track fallbacks so GitHub Actions cloud runners never hard-fail
when Microsoft rate-limits datacenter IPs.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import subprocess
from pathlib import Path

import edge_tts
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
CONFIG = json.loads((ROOT / "products.json").read_text(encoding="utf-8"))
PUNCT = set(".,!?;:。！？，；：")
GTTS_LANG = {"en": "en", "ru": "ru", "vi": "vi", "zh": "zh-CN"}


def mp3_duration(path: Path) -> float:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    p = subprocess.run([ffmpeg, "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", p.stderr)
    if not m:
        return 0.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def to_srt(groups: list[dict]) -> str:
    def ts(sec: float) -> str:
        ms = int(round(sec * 1000))
        h, rem = divmod(ms, 3600000)
        m, rem = divmod(rem, 60000)
        s, ms = divmod(rem, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    return "\n".join(
        f"{i}\n{ts(g['start'])} --> {ts(g['end'])}\n{g['text']}\n"
        for i, g in enumerate(groups, 1)
    )


def group_words(words: list[tuple[str, int]], lang: str) -> list[dict]:
    """Split WordBoundary events into short readable caption chunks."""
    cjk = lang.startswith("zh")
    max_words = 7 if not cjk else 14
    groups, cur = [], []
    start = words[0][1] if words else 0
    for word, offset in words:
        cur.append(word)
        joined = "".join(cur) if cjk else " ".join(cur)
        ends = any(ch in word for ch in ".!?。！？") or word.strip() in PUNCT
        if ends or len(cur) >= max_words or (cjk and len(joined) >= 16):
            groups.append({
                "start": round(start / 1e7, 2),
                "end": round((offset + 450000) / 1e7, 2),
                "text": joined.strip(),
            })
            cur, start = [], offset + 450000
    if cur:
        joined = "".join(cur) if cjk else " ".join(cur)
        groups.append({
            "start": round(start / 1e7, 2),
            "end": round((words[-1][1] + 1200000) / 1e7, 2),
            "text": joined.strip(),
        })
    return groups


def proportional_captions(script: str, duration: float, lang: str) -> list[dict]:
    """Evenly distribute caption chunks across the audio when no word offsets exist."""
    tokens = list(re.sub(r"\s+", "", script)) if lang.startswith("zh") else script.split()
    size = 14 if lang.startswith("zh") else 7
    joiner = "" if lang.startswith("zh") else " "
    chunks = [joiner.join(tokens[i:i + size]) for i in range(0, len(tokens), size)]
    chunks = [c.strip() for c in chunks if c.strip()]
    if not chunks:
        return []
    step = max(duration, 4.0) / len(chunks)
    return [
        {"start": round(i * step, 2), "end": round((i + 1) * step, 2), "text": c}
        for i, c in enumerate(chunks)
    ]


async def try_edge_tts(script: str, voice: str, rate: str, out: Path) -> list[tuple[str, int]] | None:
    """Attempt edge-tts with retries and alternate voices; return WordBoundary words."""
    voices = [voice, "en-US-AriaNeural", "en-US-GuyNeural"]
    for attempt in range(3):
        v = voices[min(attempt, len(voices) - 1)]
        try:
            comm = edge_tts.Communicate(script, voice=v, rate=rate, boundary="WordBoundary")
            words, audio = [], bytearray()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append((chunk["text"], chunk["offset"]))
            if len(audio) < 2048:
                raise RuntimeError("empty audio payload")
            out.write_bytes(audio)
            return words
        except Exception as exc:
            print(f"  EDGE_TTS_RETRY attempt={attempt + 1} voice={v} err={type(exc).__name__}", flush=True)
            await asyncio.sleep(1.5 * (attempt + 1))
    return None


def fallback_gtts(script: str, lang: str, out: Path) -> bool:
    try:
        from gtts import gTTS
        gTTS(text=script, lang=GTTS_LANG.get(lang, "en")).save(str(out))
        return out.exists() and out.stat().st_size > 2048
    except Exception as exc:
        print(f"  GTTS_UNAVAILABLE {type(exc).__name__}", flush=True)
        return False


def fallback_silent(script: str, out: Path) -> None:
    seconds = max(10.0, min(45.0, len(script.split()) / 2.4))
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [ffmpeg, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
         "-t", f"{seconds:.1f}", "-c:a", "libmp3lame", "-q:a", "9", str(out)],
        check=True, capture_output=True,
    )


async def render_one(product: dict, lang: str, cfg: dict) -> dict:
    voice_cfg = cfg["languages"][lang]
    script = product["scripts"][lang]
    out = ROOT / "public" / product["id"] / lang
    out.mkdir(parents=True, exist_ok=True)
    mp3 = out / "voice.mp3"
    source = "edge-tts"

    words = await try_edge_tts(script, voice_cfg["voice"], voice_cfg["rate"], mp3)
    if words is None:
        if fallback_gtts(script, lang, mp3):
            source = "gtts"
        else:
            fallback_silent(script, mp3)
            source = "silent-captions"
        groups = proportional_captions(script, mp3_duration(mp3), lang)
    else:
        groups = group_words(words, lang)

    duration = round(mp3_duration(mp3), 2)
    (out / "captions.json").write_text(json.dumps(groups, ensure_ascii=False, indent=2), encoding="utf-8")
    (out / "captions.srt").write_text(to_srt(groups), encoding="utf-8")
    print(f"VOICE_OK {product['id']}/{lang} source={source} captions={len(groups)} audio={duration}s", flush=True)
    return {
        "id": product["id"], "lang": lang, "voice": f"{product['id']}/{lang}/voice.mp3",
        "captions": f"{product['id']}/{lang}/captions.json",
        "srt": f"{product['id']}/{lang}/captions.srt",
        "script": script, "duration": duration, "source": source,
        "url": product["url"], "domain": product["domain"],
        "hashtags": product["hashtags"],
    }


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--products", nargs="*", help="product ids to render (default: all)")
    ap.add_argument("--langs", nargs="*", help="language codes (default: all)")
    args = ap.parse_args()
    ids = set(args.products or [])
    langs = set(args.langs or [])
    manifest = []
    for product in CONFIG["products"]:
        if ids and product["id"] not in ids:
            continue
        for lang in CONFIG["languages"]:
            if langs and lang not in langs:
                continue
            manifest.append(await render_one(product, lang, CONFIG))
    (ROOT / "public" / "voice_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"VOICE_BATCH_OK total={len(manifest)}", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
