"""Read-only delivery checks. Requires ffmpeg on PATH or imageio-ffmpeg."""
import argparse
import re
import shutil
import subprocess
import sys
from fractions import Fraction

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--compat", action="store_true")
    ap.add_argument("--size", default="1080x1920")
    ap.add_argument("--cuda", action="store_true")
    args = ap.parse_args()
    exe = shutil.which("ffmpeg")
    if not exe:
        from imageio_ffmpeg import get_ffmpeg_exe
        exe = get_ffmpeg_exe()
    opt = ["-hwaccel", "cuda"] if args.cuda else []
    cmd = [exe, "-hide_banner", "-nostats", "-xerror", *opt, "-i", args.file,
           "-map", "0:v:0", "-map", "0:a:0", "-vf", "showinfo=checksum=0",
           "-af", "ebur128=peak=true:framelog=verbose", "-fps_mode", "passthrough",
           "-f", "null", "-"]
    n = misses = 0
    pcm = subprocess.check_output([exe, "-v", "error", "-xerror", "-i", args.file,
                                   "-map", "0:a:0", "-ac", "1", "-ar", "8000",
                                   "-f", "s16le", "-"])
    audio_end = len(pcm)/16000
    tb = first = stream = peak = None
    proc = subprocess.Popen(cmd, stderr=subprocess.PIPE, text=True, errors="replace")
    for line in proc.stderr:
        if "Video:" in line and "Stream #" in line and stream is None:
            stream = line.strip()
            print(stream, flush=True)
        m = re.search(r"config in time_base:\s*(\d+/\d+)", line)
        if m:
            tb = Fraction(m[1])
        m = re.search(r"\bn:\s*(\d+)\s+pts:\s*(-?\d+)", line)
        if m and "Parsed_showinfo_" in line:
            if first is None:
                first = int(m[2])
            if not tb or abs((int(m[2])-first)*tb - Fraction(n,60)) > tb/2:
                misses += 1
                if misses < 6:
                    print("PTS mismatch at frame", n)
            n += 1
        m = re.search(r"Peak:\s*(-?[0-9.]+) dBFS", line)
        if m:
            peak = float(m[1])
        if "LUFS" in line or "Error" in line or "Invalid" in line:
            print(line.strip())
    status = proc.wait()
    print(f"audio_end={audio_end:.4f} frames={n} seconds={n/60:.3f} pts_errors={misses} true_peak={peak} dBTP decode={status}")
    required = [args.size] if args.compat else [args.size, "Main 10", "bt709"]
    valid = stream and all(item in stream for item in required)
    if not args.compat:
        valid = valid and ("p010" in stream or "420p10" in stream)
    return 0 if valid and abs(audio_end - n/60) <= 0.05 and status == 0 and n and not misses and peak is not None and peak <= -1 else 1

if __name__ == "__main__":
    sys.exit(main())
