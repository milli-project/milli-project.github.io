"""Build the homepage loop from local replays (Python 3, PyAV, Pillow, Node)."""
import argparse
import csv
import json
import subprocess
from collections import Counter
from pathlib import Path

import av
from PIL import Image

DOCS = Path(__file__).resolve().parents[1] / "docs"
OUT = DOCS / "assets/mosaic"
FPS, FRAMES = 25, 80
# The two double-size slots come first, then the small slots in reading order.
# Industrial entries specify camera and first frame. Everyday uses the curated
# wall takes, in order, so a second appearance features a different robot.
# Scientific entries give the inclusive start and exclusive end frame of a
# continuous shot in the primary robot's clean recording (50 fps).
GROUPS = [
    [
        "s01 464 586", "keycap",
        "rj45 head 28", "s14 435 544", "seal left 12", "zipper", "wire-pull head 46", "s16 975 1093",
        "cabinet", "m3-insert right 43", "mac-usb", "din-rail right 45",
        "slide-extract head 0", "s19 505 579", "m2 left 46", "stapler", "s30 1042 1102", "bearing-seat left 31",
    ], [
        "bearing-lock head 120", "s05 1016 1176",
        "shirt-button", "gauge-first left 16", "remote", "s02 482 598", "lens", "ffc head 8",
        "s09 2563 2718", "chest", "s11 1218 1378", "pods",
        "bottle", "m3-drive head 1", "jotter-change", "s25 824 961", "icsp left 38", "x230",
    ], [
        "door-key", "gauge-inspect head 180",
        "s03 482 550", "earbuds", "s04 0 77", "usb-a head 31", "s08 612 718", "binder",
        "terminal left 54", "s12 318 390", "lens-seat left 17", "s17 310 355",
        "s22 231 302", "lint-filter", "s26 64 140", "terminal-release right 146", "zip-bag", "s27 612 681",
    ], [
        "s28 436 497", "slide-cycle head 68",
        "p52", "s06 294 392", "mac-mag", "seal-offset right 118", "jotter", "s10 623 746",
        "m3-cycle head 5", "laptop-usbc", "wire-clips left 50", "chest-stocked",
        "lockbox", "s13 237 316", "ear-tip", "usb-c right 49", "s18 167 244", "refill",
    ], [
        "yellow-leaf", "s11 1630 1770",
        "slide-guide left 95", "cabinet-stocked", "circlip left 145", "s07 624 742", "lens-preload head 110", "laptop-power",
        "s16 77 163", "m3-return right 169", "s20 169 241", "seal-transfer left 25",
        "slide-seat right 120", "change-refill", "rj45 left 72", "s24 299 369", "pods", "gauge-lift left 0",
    ], [
        "wire-ordered head 52", "zipper",
        "s01 856 1016", "m3-loosen head 175", "s05 648 808", "keycap", "s15 1741 1854", "gauge-seat head 66",
        "lens", "s18 633 727", "shirt-button", "s21 799 899",
        "s23 360 412", "ffc right 30", "s29 1317 1454", "yellow-leaf", "usb-c head 5", "s30 914 985",
    ],
]
CAMERAS = {"head": (0, 0, 640, 480), "left": (640, 0, 960, 240), "right": (640, 240, 960, 480)}
SLOTS = [(1, 0, 2), (5, 1, 2)]
SLOTS += [(x, y, 1) for y in range(3) for x in range(8)
          if not any(a <= x < a + size and b <= y < b + size for a, b, size in SLOTS)]


def paste_clip(frames, slot, path, box, start, stop=None):
    x, y, size = slot
    with av.open(str(path)) as source:
        video = source.streams.video[0]
        video.thread_count = 1
        rate = video.average_rate
        # Stretch short takes across the full shot without crossing a camera cut.
        if stop is None:
            stop = video.frames
        elif stop > video.frames or rate != 50 or (video.width, video.height) != (1920, 1080):
            raise ValueError(f"Unexpected scientific recording at {path}")
        span = min(round(FRAMES * rate / FPS), stop - start)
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


def scientific_shots(delivery):
    with (delivery / "reports/episodes.csv").open(encoding="utf-8-sig", newline="") as report:
        primary = {row["任务"].lower(): row["机器人模型"] for row in csv.DictReader(report)
                   if row["角色"] == "primary"}
    assert set(primary) == {f"s{i:02d}" for i in range(1, 31)}
    shots = {}
    for key, arm in primary.items():
        metadata = json.loads((delivery / "cells" / key.upper() / "video.json").read_text(encoding="utf-8"))
        path = delivery / metadata["clean"]["file"]["path"]
        cuts = [chapter[0] for chapter in metadata["chapters"]]
        shots[key] = arm, path, cuts
    return shots


def build(delivery):
    scientific = scientific_shots(delivery)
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
            links, area = [], Counter()
            for slot, spec in zip(SLOTS, group):
                key, *params = spec.split()
                stop = None
                if key in scientific:
                    domain = "scientific"
                    arm, path, cuts = scientific[key]
                    first, stop = map(int, params)
                    assert not any(first < cut < stop for cut in cuts), f"Camera cut in {spec}"
                    box = (240, 0, 1680, 1080)
                elif key in industrial:
                    domain = "industrial"
                    view, first = params
                    arm, box = "ac", CAMERAS[view]
                    path = DOCS / "assets/replays" / key / "ac.mp4"
                else:
                    domain = "everyday"
                    arm, close, first = choices[key].pop(0)
                    box = (704 * close, 0, 704 * (close + 1), 528)
                    path = DOCS / "everyday/library/clips" / key / f"{arm}.mp4"
                area[domain] += slot[2] ** 2
                paste_clip(frames, slot, path, box, int(first), stop)
                links.append([key, arm])
            assert area == {"industrial": 8, "everyday": 8, "scientific": 8}
            groups.append(links)
            frames[2].save(OUT / (f"cuts/{index}.webp" if index else "wall.webp"), quality=84)
            for image in frames:
                for packet in stream.encode(av.VideoFrame.from_image(image)):
                    movie.mux(packet)
            print(f"Encoded group {index + 1}", flush=True)
        for packet in stream.encode():
            movie.mux(packet)
    assert {key for group in groups for key, _ in group} == set(choices) | set(industrial) | set(scientific)
    data = {"fps": FPS, "frames": FRAMES, "groups": groups}
    (DOCS / "data/mosaic.js").write_text("window.MILLI_MOSAIC = " + json.dumps(data) + ";\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("delivery", type=Path, help="Scientific delivery directory containing cells/ and reports/")
    build(parser.parse_args().delivery)
