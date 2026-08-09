# Editorial visual system

## Canvas and hierarchy

- Canvas: 1080×1440 PNG, vertical 3:4. Keep roughly 88 px side padding and a quiet footer zone.
- Title: 72–124 px, Chinese serif; conclusion: 28–38 px; body: 21–28 px; labels: 18–24 px.
- Main visual takes about 45–65% of the attention. Each published page uses one selected, text-free AI main visual; text explains it and never substitutes for it.
- Keep one major visual center. Thin dividers may organize evidence, but do not turn every explanation into a rounded card.

## Default tokens

| Role | Token | Use |
| --- | --- | --- |
| Paper | `#F2F4F5` | warm-cool paper field |
| Ink | `#0A1F3D` | title, decisive structure |
| Indigo | `#315D93` | main knowledge path |
| Teal | `#278B8A` | exploration, valid alternative, improvement |
| Coral | `#D7654B` | risk, constraint breach, local trap |
| Line | `rgba(10,31,61,.20)` | quiet separation |

Use light grain and soft paper wash. Avoid neon gradients, glossy 3D icons, stock-photo collage, crowds of decorative people, and unlabeled arrows.

## Pick a visual relation

| Knowledge relation | Preferred structure |
| --- | --- |
| space, search, local optimum | terrain, route, map |
| parts of a system | section, machine, ledger, ring |
| method differences | same-scene comparison |
| process over time | phase path or evidence loop |
| causal mechanism | chain or feedback loop |
| hierarchy | tree or layers |
| decision under conditions | split path / controller |
| competing objectives | balance or coordinate field |

Do not repeat one visual relation across all seven pages. A diagram earns its space only when removing it would make the mechanism harder to infer.

## Type and wording

- Use Chinese system fonts first: `Songti SC`, `STSong`, `PingFang SC`, `Microsoft YaHei UI`; use robust sans/mono fallbacks for labels and code.
- Browser typeset every final Chinese label, including text that appears inside a diagram. Never accept model-generated Chinese text.
- Titles should be short enough to form intentional two-line rhythm, never isolated one-character lines.
- A memory anchor is a ruled line with a small mono label and one concise statement. It is a recall cue, not an appendix.

## Image V2 asset contract

Generate one **text-free main visual for every published page**. Browser typeset all Chinese, formulas, arrows, labels, and numerical claims around the visual. Store in `asset-manifest.json`:

```json
{
  "page_id": "01",
  "file": "assets/example.png",
  "role": "page-01 intuition about ...",
  "model_or_provenance": "Image V2",
  "prompt": "fully resolved text-free editorial prompt ...",
  "crop": "object-position:center 70%",
  "sha256": "..."
}
```

Each corresponding `page-spec.json` entry must contain `boundary_statement` and `ai_visual`: its teaching role, subject, spatial relation, safe text zones, overlay plan, full prompt, and avoid-list. Read [AI 主视觉提示词系统](ai-visual-prompt-system.md) before generation.

Keep source file, selected image, prompt, crop, and hash. The raw file allows pixel-level re-render; the prompt/provenance allows a future topic to reproduce the visual language without falsely reusing an irrelevant image. A visual that merely decorates the page fails this contract.
