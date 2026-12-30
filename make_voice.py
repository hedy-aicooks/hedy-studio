#!/usr/bin/env python3
"""生成配音与精确时间轴字幕（edge-tts，免费神经语音，供 Remotion 使用）。"""
import asyncio
import json
from pathlib import Path

import edge_tts

SCRIPT = (
    "HEDY builds drives around your machine. "
    "HD700 vector control covers zero point four to four hundred kilowatts, "
    "with zero point five hertz, one hundred percent starting torque. "
    "AICOOKS demand-controlled kitchen ventilation cuts fan electricity by fifty to eighty percent, "
    "with measured savings and twelve to twenty-four month payback. "
    "OEM engineering and global support. HEDY."
)
PUNCT = {".", ",", "!", "?", ";", ":", "。", "，", "！", "？"}


async def main():
    out = Path(__file__).resolve().parent / "public"
    out.mkdir(exist_ok=True)
    comm = edge_tts.Communicate(SCRIPT, voice="en-US-AndrewNeural", rate="+8%",
                                boundary="WordBoundary")
    words = []
    with (out / "voice.mp3").open("wb") as fp:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                fp.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append((chunk["text"], chunk["offset"]))
    # 按标点或每 7 个词切分，保证字幕长度适合短视频阅读
    groups = []
    cur = []
    start = words[0][1] if words else 0
    for word, offset in words:
        cur.append(word)
        ends_sentence = any(ch in word for ch in ".!?。！？") or word.strip() in PUNCT
        if ends_sentence or len(cur) >= 7:
            end = offset + 450000
            groups.append({"start": round(start / 1e7, 2), "end": round(end / 1e7, 2),
                           "text": " ".join(cur).strip()})
            cur, start = [], offset + 450000
    if cur:
        groups.append({"start": round(start / 1e7, 2), "end": round((words[-1][1] + 1200000) / 1e7, 2),
                       "text": " ".join(cur).strip()})
    (out / "captions.json").write_text(json.dumps(groups, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"VOICE_OK captions={len(groups)} duration={groups[-1]['end'] if groups else 0}s")


asyncio.run(main())
