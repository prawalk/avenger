import subprocess
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg
from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
OUT_MP3 = ROOT / "public" / "audio" / "avengers-theme.mp3"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()


def main():
    OUT_MP3.parent.mkdir(parents=True, exist_ok=True)
    if OUT_MP3.exists() and OUT_MP3.stat().st_size > 200_000:
        print(f"Already exists: {OUT_MP3} ({OUT_MP3.stat().st_size / 1024:.1f} KB)")
        return

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        ydl_opts = {
            "format": "bestaudio/best",
            "outtmpl": str(tmp_dir / "theme.%(ext)s"),
            "quiet": False,
            "noplaylist": True,
            "default_search": "ytsearch1",
        }

        queries = [
            "Alan Silvestri The Avengers Main Theme Official Audio",
            "Avengers Endgame Portals Main Theme Orchestral",
        ]

        raw_audio = None
        for q in queries:
            try:
                with YoutubeDL(ydl_opts) as ydl:
                    ydl.download([q])
                candidates = list(tmp_dir.glob("theme.*"))
                if candidates:
                    raw_audio = candidates[0]
                    break
            except Exception as e:
                print(f"Query failed ({q}): {e}")

        if not raw_audio or not raw_audio.exists():
            print("Failed to download Avengers theme.")
            sys.exit(1)

        # Trim to clean 60-second orchestral loop starting at 0:18 (heroic brass build)
        cmd = [
            FFMPEG_EXE,
            "-y",
            "-ss",
            "18",
            "-t",
            "60",
            "-i",
            str(raw_audio),
            "-vn",
            "-af",
            "afade=t=in:st=0:d=2.0,afade=t=out:st=57.5:d=2.5,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "160k",
            str(OUT_MP3),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0 or not OUT_MP3.exists():
            cmd_fb = [
                FFMPEG_EXE,
                "-y",
                "-t",
                "60",
                "-i",
                str(raw_audio),
                "-vn",
                "-af",
                "afade=t=in:st=0:d=2.0,afade=t=out:st=57.5:d=2.5",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "160k",
                str(OUT_MP3),
            ]
            subprocess.run(cmd_fb, check=True)

    size_kb = OUT_MP3.stat().st_size / 1024
    print(f"Saved Avengers Main Theme: {OUT_MP3} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
