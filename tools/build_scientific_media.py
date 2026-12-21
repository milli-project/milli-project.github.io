"""Build the 50 fps Scientific replays from the clean MILLI instrument films.

    python3 tools/build_scientific_media.py /path/to/delivery

Requires PyAV with libx264 and Pillow with WebP support. The input directory
contains cells/S01/video.json through cells/S30/video.json and the source films.
"""

import argparse
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import av
from av.video.reformatter import Interpolation
from PIL import Image


OUT = Path(__file__).resolve().parents[1] / "docs/assets/scientific"
FPS = 50
SIZE = 960, 540
# Original zero-based frame number per workcell. Keep the instrument and the
# contact region visible in both the wide poster and the cropped task index.
POSTERS = (
    407, 110, 234, 113, 724,
    343, 1271, 665, 461, 129,
    998, 495, 348, 970, 515,
    274, 332, 205, 432, 270,
    477, 510, 386, 334, 172,
    250, 105, 466, 205, 1013,
)


def verify(path, count):
    with av.open(str(path)) as media:
        stream = media.streams.video[0]
        if (stream.codec_context.name != "h264" or stream.format.name != "yuv420p"
                or (stream.width, stream.height) != SIZE or stream.average_rate != FPS
                or stream.frames != count or stream.duration * stream.time_base * FPS != count):
            raise ValueError(f"Wrong encoding, dimensions, frame rate or duration for {path}")


def build(directory, number, posters_only):
    code = f"S{number:02d}"
    meta = json.loads((directory / "cells" / code / "video.json").read_text(encoding="utf-8"))
    data = meta["clean"]
    expected = data["file"]
    source = directory / "cells" / code / "video" / f"{code}-clean.mp4"
    if (meta["task"] != code or source.relative_to(directory).as_posix() != expected["path"]
            or source.stat().st_size != expected["bytes"]
            or hashlib.sha256(source.read_bytes()).hexdigest() != expected["sha256"]):
        raise ValueError(f"Input mismatch for {code}")
    count = data["frames"]
    poster = POSTERS[number - 1]
    if count / FPS != data["seconds"]:
        raise ValueError(f"Unexpected duration for {code}")
    if not 0 <= poster < count:
        raise ValueError(f"No poster frame for {code}")
    output = OUT / f"{code.lower()}.mp4"
    image = OUT / f"{code.lower()}.webp"
    with av.open(str(source)) as media:
        stream = media.streams.video[0]
        stream.thread_count = 1
        if (stream.frames != count or stream.average_rate != FPS
                or stream.duration * stream.time_base * FPS != count
                or (stream.width, stream.height) != (1920, 1080)):
            raise ValueError(f"Unexpected input video for {code}")
        if not posters_only:
            with av.open(str(output), "w", options={"movflags": "+faststart"}) as movie:
                target = movie.add_stream("libx264", rate=FPS)
                target.width, target.height = SIZE
                target.pix_fmt, target.thread_count, target.gop_size = "yuv420p", 3, 2 * FPS
                target.codec_context.colorspace = stream.codec_context.colorspace
                target.codec_context.color_range = stream.codec_context.color_range
                target.options = {"crf": "20", "preset": "fast"}
                for i, frame in enumerate(media.decode(stream)):
                    if frame.pts * frame.time_base * FPS != i:
                        raise ValueError(f"Non-contiguous recording at {code} frame {i}")
                    small = frame.reformat(*SIZE, format="yuv420p", interpolation=Interpolation.LANCZOS)
                    small.pict_type = av.video.frame.PictureType.NONE
                    for packet in target.encode(small):
                        movie.mux(packet)
                for packet in target.encode():
                    movie.mux(packet)
        media.seek(int(poster / stream.time_base / FPS), stream=stream)
        for frame in media.decode(stream):
            if frame.pts * frame.time_base * FPS == poster:
                thumb = frame.reformat(format="rgb24", src_colorspace="ITU709").to_image()
                thumb.resize((768, 432), Image.Resampling.LANCZOS).save(image, quality=86)
                break
        else:
            raise ValueError(f"Could not decode poster for {code}")
    verify(output, count)
    print(f"{code} {count:4} frames, {output.stat().st_size / 1_000_000:.2f} MB", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("delivery", type=Path)
    parser.add_argument("--cells", type=int, nargs="+", choices=range(1, 31))
    parser.add_argument("--posters-only", action="store_true")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    numbers = list(dict.fromkeys(args.cells or range(1, 31)))
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda n: build(args.delivery, n, args.posters_only), numbers))


if __name__ == "__main__":
    main()
