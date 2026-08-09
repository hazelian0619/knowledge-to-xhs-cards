#!/usr/bin/env python3
"""Create a new, self-contained teaching-card workspace from a generic starter."""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path


SKILL_ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = SKILL_ROOT / "assets" / "editorial-starter"


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def blank_page(page_id: int) -> dict[str, object]:
    padded = f"{page_id:02d}"
    return {
        "id": padded,
        "html_id": f"xhs-{padded}",
        "question": "",
        "conclusion": "",
        "visual_structure": "",
        "memory_anchor": "",
        "boundary_statement": "",
        "bridge_to_next": "",
        "source_ids": [],
        "ai_visual": {
            "required": True,
            "asset_file": "",
            "role": "",
            "subject": "",
            "spatial_relation": "",
            "safe_text_zones": [],
            "overlay_plan": "",
            "generation_prompt": "",
            "avoid": [],
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, help="New deck directory; it must not exist.")
    parser.add_argument("--topic", required=True, help="Topic title used in the new brief.")
    parser.add_argument("--pages", type=int, default=7, choices=(6, 7), help="Target card count (default: 7).")
    args = parser.parse_args()

    destination = Path(args.output).expanduser().resolve()
    if destination.exists():
        raise SystemExit(f"Refusing to overwrite existing destination: {destination}")
    if not TEMPLATE.is_dir():
        raise SystemExit(f"Starter template is missing: {TEMPLATE}")

    shutil.copytree(
        TEMPLATE,
        destination,
        ignore=shutil.ignore_patterns("output", "qa-report.json", "artifact-report.json", ".DS_Store"),
    )

    brief = {
        "schema_version": 1,
        "status": "draft",
        "topic": args.topic,
        "reader": "",
        "core_question": "",
        "promise": "",
        "scope_boundary": "",
        "evidence_boundary": "",
        "prerequisites": [],
        "core_concepts": [],
        "misconceptions": [],
        "engineering_case": {},
        "narrative_chain": [],
        "sources": [],
    }
    pages = {
        "schema_version": 1,
        "status": "draft",
        "deck_title": args.topic,
        "page_count": args.pages,
        "pages": [blank_page(i) for i in range(1, args.pages + 1)],
    }
    assets = {"schema_version": 1, "status": "draft", "assets": []}

    write_json(destination / "teaching-brief.json", brief)
    write_json(destination / "page-spec.json", pages)
    write_json(destination / "asset-manifest.json", assets)
    (destination / "caption.md").write_text(
        f"---\ntitle: \"{args.topic}\"\ntags: []\n---\n\n"
        "先完成 teaching-brief.json 与 page-spec.json，再撰写可发布文案。\n",
        encoding="utf-8",
    )
    (destination / "REFERENCES.md").write_text(
        "# References\n\n"
        "在 teaching-brief.json 中登记一手或主要来源，并在此处写出读者可核验的链接。\n",
        encoding="utf-8",
    )
    (destination / "STATUS.md").write_text(
        "# Draft starter — not publish-ready\n\n"
        "`index.html` 是不包含任何示例课程内容的编辑式版式骨架。"
        "先填写 JSON、生成每页无文字 AI 主视觉、替换页面 HTML/素材，再运行 validate → qa → render → artifact validation。\n",
        encoding="utf-8",
    )
    print(f"Created draft deck: {destination}")
    print("Next: fill teaching-brief.json and page-spec.json, then write this topic's page HTML and selected AI visuals.")


if __name__ == "__main__":
    main()
