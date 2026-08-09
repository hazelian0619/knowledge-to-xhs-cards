#!/usr/bin/env python3
"""Validate the publishable PNG and QA artifacts of a completed deck."""

from __future__ import annotations

import argparse
import json
import struct
import sys
from pathlib import Path


def png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as handle:
        header = handle.read(24)
    if header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError("not a PNG with an IHDR header")
    return struct.unpack(">II", header[16:24])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("deck", nargs="?", default=".", help="Completed deck directory")
    args = parser.parse_args()
    root = Path(args.deck).resolve()
    spec = json.loads((root / "page-spec.json").read_text(encoding="utf-8"))
    qa = json.loads((root / "qa-report.json").read_text(encoding="utf-8"))
    if qa.get("status") != "passed":
        raise SystemExit("qa-report.json does not report a passed layout check")
    output = root / "output"
    expected = [output / f"{index:02d}.png" for index in range(1, spec["page_count"] + 1)]
    missing = [str(path) for path in expected if not path.is_file()]
    if missing:
        raise SystemExit("Missing exported PNG(s): " + ", ".join(missing))
    for image in expected:
        width, height = png_size(image)
        if (width, height) != (1080, 1440):
            raise SystemExit(f"{image.name} is {width}×{height}; expected 1080×1440")
    print(f"Publishable artifact contract passed: {len(expected)} PNGs at 1080×1440 with a passed QA report.")


if __name__ == "__main__":
    try:
        main()
    except FileNotFoundError as error:
        raise SystemExit(f"Missing required artifact: {error.filename}") from error
    except (json.JSONDecodeError, ValueError, KeyError) as error:
        raise SystemExit(f"Invalid final artifact: {error}") from error
