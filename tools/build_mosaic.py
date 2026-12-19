"""Build the homepage loop from local replays (Python 3, PyAV, Pillow, Node)."""
import json
import subprocess
from pathlib import Path

import av
from PIL import Image

DOCS = Path(__file__).resolve().parents[1] / "docs"
OUT = DOCS / "assets/mosaic"
FPS, FRAMES = 25, 80
# The two double-size slots come first, then the small slots in reading order.
# Industrial entries specify camera and first frame. Everyday uses the curated
# wall takes, in order, so a second appearance features a different robot.
GROUPS = [
    [
        "keycap", "yellow-leaf",
        "mac-usb", "gauge-first left 16", "rj45 head 28", "seal left 12", "zipper", "wire-pull head 46",
        "m3-insert right 43", "din-rail right 45", "cabinet", "ffc head 8",
        "slide-extract head 0", "m2 left 46", "usb-a head 31", "terminal left 54", "bearing-seat left 31", "stapler",
    ], [
        "bearing-lock head 120", "slide-cycle head 68",
        "shirt-button", "remote", "lens", "m3-drive head 1", "chest", "pods",
        "bottle", "icsp left 38", "jotter-change", "x230",
        "earbuds", "lens-seat left 17", "binder", "lint-filter", "zip-bag", "terminal-release right 146",
    ], [
        "door-key", "gauge-inspect head 180",
        "seal-offset right 118", "m3-cycle head 5", "p52", "wire-clips left 50", "mac-mag", "jotter",
        "laptop-usbc", "usb-c right 49", "chest-stocked", "slide-guide left 95",
        "circlip left 145", "lockbox", "lens-preload head 110", "ear-tip", "m3-return right 169", "refill",
    ], [
        "wire-ordered head 52", "zipper",
        "cabinet-stocked", "seal-transfer left 25", "laptop-power", "slide-seat right 120", "change-refill", "rj45 left 72",
        "gauge-lift left 0", "pods", "m3-loosen head 175", "keycap",
        "lens", "gauge-seat head 66", "shirt-button", "ffc right 30", "yellow-leaf", "usb-c head 5",
    ],
]
CAMERAS = {"head": (0, 0, 640, 480), "left": (640, 0, 960, 240), "right": (640, 240, 960, 480)}
SLOTS = [(1, 0, 2), (5, 1, 2)]
SLOTS += [(x, y, 1) for y in range(3) for x in range(8)
          if not any(a <= x < a + size and b <= y < b + size for a, b, size in SLOTS)]


def paste_clip(frames, slot, path, box, start):
    x, y, size = slot
    with av.open(str(path)) as source:
        video = source.streams.video[0]
        video.thread_count = 1
        rate = video.average_rate
        # Resample the two shorter recordings over the full shot.
        span = min(round(FRAMES * rate / FPS), video.frames - start)
        if span < 2:
            raise ValueError(f"No clip available at {path}:{start}")
        source.seek(int(start / rate / video.time_base), stream=video)
        decoded = iter(source.decode(video))
        frame = next(decoded)
        for i, image in enumerate(frames):
            target = start + round(i * (span - 1) / (FRAMES - 1))
            while round(frame.pts * frame.time_base * rate) < target:
                frame = next(decoded)
            tile = frame.to_image().crop(box).resize((240 * size, 180 * size), Image.Resampling.LANCZOS)
            image.paste(tile, (240 * x, 180 * y))


def build():
    catalog = json.loads(subprocess.check_output(["node", "-e", """
      global.window = {};
      require('./everyday/library/catalog.js');
      require('./data/replays.js');
      process.stdout.write(JSON.stringify([window.MILLI_LIBRARY, window.MILLI_REPLAYS]));
    """], cwd=DOCS))
    everyday, industrial = catalog
    choices = {k: [] for k in everyday["scenes"]}
    for key, arm, close, first in everyday["wall"]:
        choices[key].append((arm, close, first))
    (OUT / "cuts").mkdir(parents=True, exist_ok=True)
    groups = []
    with av.open(str(OUT / "wall.mp4"), "w", options={"movflags": "+faststart"}) as movie:
        stream = movie.add_stream("libx264", rate=FPS)
        stream.width, stream.height = 1920, 540
        stream.pix_fmt, stream.thread_count, stream.gop_size = "yuv420p", 4, FRAMES
        stream.options = {"crf": "20", "preset": "medium", "sc_threshold": "0"}
        for index, group in enumerate(GROUPS):
            assert len(group) == len(SLOTS) == len(set(s.split()[0] for s in group))
            frames = [Image.new("RGB", (1920, 540)) for _ in range(FRAMES)]
            links, area = [], 0
            for slot, spec in zip(SLOTS, group):
                key, *params = spec.split()
                if key in industrial:
                    view, first = params
                    arm, box = "ac", CAMERAS[view]
                    path = DOCS / "assets/replays" / key / "ac.mp4"
                    area += slot[2] ** 2
                else:
                    arm, close, first = choices[key].pop(0)
                    box = (704 * close, 0, 704 * (close + 1), 528)
                    path = DOCS / "everyday/library/clips" / key / f"{arm}.mp4"
                paste_clip(frames, slot, path, box, int(first))
                links.append([key, arm])
            assert area == 12, "Each domain should fill half the mosaic"
            groups.append(links)
            frames[2].save(OUT / (f"cuts/{index}.webp" if index else "wall.webp"), quality=84)
            for image in frames:
                for packet in stream.encode(av.VideoFrame.from_image(image)):
                    movie.mux(packet)
            print(f"Encoded group {index + 1}", flush=True)
        for packet in stream.encode():
            movie.mux(packet)
    assert {key for group in groups for key, _ in group} == set(choices) | set(industrial)
    data = {"fps": FPS, "frames": FRAMES, "groups": groups}
    (DOCS / "data/mosaic.js").write_text("window.MILLI_MOSAIC = " + json.dumps(data) + ";\n")


if __name__ == "__main__":
    build()
