import json
import os
import subprocess
import sys
import tempfile
import wave
import numpy as np
from faster_whisper import WhisperModel

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
AUDIO_PATH = os.path.join(BASE_DIR, "public", "promo-voiceover.mp3")
OUT_PATH = os.path.join(BASE_DIR, "src", "voiceoverTimestamps.json")
FFMPEG_PATH = os.path.join(
    BASE_DIR, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"
)
FPS = 30


def load_audio_float32_16k(mp3_path: str) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = tmp.name
    try:
        subprocess.run(
            [
                FFMPEG_PATH,
                "-y",
                "-i",
                mp3_path,
                "-ac",
                "1",
                "-ar",
                "16000",
                "-sample_fmt",
                "s16",
                wav_path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        with wave.open(wav_path, "rb") as wf:
            frames = wf.readframes(wf.getnframes())
        audio = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
        return audio
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)


def main() -> None:
    if not os.path.exists(AUDIO_PATH):
        print(f"Audio file not found: {AUDIO_PATH}", file=sys.stderr)
        sys.exit(1)

    print("Decoding MP3 to 16kHz float32 via ffmpeg...")
    audio_np = load_audio_float32_16k(AUDIO_PATH)
    duration_sec = round(len(audio_np) / 16000.0, 3)

    print("Loading faster-whisper model (base.en, int8)...")
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segments_iter, _info = model.transcribe(
        audio_np,
        word_timestamps=True,
        beam_size=5,
        vad_filter=False,
    )

    segments = []
    for seg in segments_iter:
        words = []
        if seg.words:
            for w in seg.words:
                words.append(
                    {
                        "word": w.word.strip(),
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3),
                        "startFrame": int(round(float(w.start) * FPS)),
                        "endFrame": int(round(float(w.end) * FPS)),
                    }
                )
        s_obj = {
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "startFrame": int(round(float(seg.start) * FPS)),
            "endFrame": int(round(float(seg.end) * FPS)),
            "text": seg.text.strip(),
            "words": words,
        }
        segments.append(s_obj)
        print(
            f"[{s_obj['start']:7.3f}s -> {s_obj['end']:7.3f}s | "
            f"f{s_obj['startFrame']:5d} -> f{s_obj['endFrame']:5d}] {s_obj['text']}"
        )

    payload = {
        "durationSec": duration_sec,
        "totalFrames": int(round(duration_sec * FPS)),
        "fps": FPS,
        "segments": segments,
    }
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    print(f"\nSaved {len(segments)} segments to {OUT_PATH} (duration={duration_sec}s)")


if __name__ == "__main__":
    main()
