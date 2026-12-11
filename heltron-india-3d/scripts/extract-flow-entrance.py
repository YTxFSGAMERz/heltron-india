"""Sample a complete Flow take, including its first and last frames, for scroll playback."""
import argparse
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument("video", type=Path)
parser.add_argument("destination", type=Path)
args = parser.parse_args()
width, height = 960, 600
with TemporaryDirectory() as directory:
    raw = Path(directory)
    # Both input reference frames were fitted to 16:9. Restore the entrance camera's 8:5 view.
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(args.video), "-map", "0:v:0",
                    "-vf", f"scale={width}:{height}:flags=lanczos,setsar=1", "-fps_mode", "passthrough",
                    str(raw / "%05d.png")], check=True)
    frames = sorted(raw.glob("*.png"))
    if len(frames) < 2:
        raise ValueError("The input must contain at least two frames.")
    count = min(64, len(frames))
    args.destination.mkdir(parents=True, exist_ok=True)
    for base in range(0, count, 4):
        atlas = Image.new("RGB", (width * 2, height * 2))
        for offset in range(min(4, count - base)):
            source = round((base + offset) * (len(frames) - 1) / (count - 1))
            with Image.open(frames[source]) as image:
                atlas.paste(image, ((offset % 2) * width, (offset // 2) * height))
        atlas.save(args.destination / f"take-{base // 4}.webp", quality=85, method=4)
    manifest = {"frames": count, "width": width, "height": height, "framesPerSheet": 4}
    (args.destination / "take.json").write_text(json.dumps(manifest) + "\n")
    print(f"Sampled {count} frames from {len(frames)} decoded video frames.")
