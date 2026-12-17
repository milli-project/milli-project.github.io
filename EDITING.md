# Maintaining the research page

GitHub Pages serves the files in `docs/`. The home page, navigation and data viewers work without a build process. Keep unpublished assets, research code and personal data out of this public repository.

## Optional sections

Edit [docs/research.js](docs/research.js) to populate these sections. Empty arrays and null links leave no space, buttons or draft labels on the page. Names and other visible text can be a single string or an array of English and Chinese strings in that order.

| Key | Expected content |
| --- | --- |
| `authors` | Ordered list. Each entry has a `name`, optional public `url` and optional `indices` containing affiliation numbers. |
| `affiliations` | List of `name` entries with optional `url` and `indices`. |
| `paper` | Published paper or preprint URL. The capability and metric guide has its own permanent link. |
| `simulator` | Public simulator repository URL. The header, resources and install command point to the public benchmark. Keep them consistent with this URL. When updating installer links, match the two named ZIP files in docs/index.html and the checksum URL in docs/site.js to the same published release. The v1.0 task registry is versioned separately. |
| `comparisons` | Rows with `method` including version, `task`, `robot`, `profile`, `split`, `seeds`, integer `passed`, positive integer `trials` and a public `source` URL. The page derives the strict success percentage. |
| `matchedMedia` | Each pair has a `title` and video URLs in `simulation` and `robot`. Supply only matched views approved for public release. |

## Capability and task data

1. Keep `docs/data/dimensions.csv`, `docs/data/metrics.csv` and the browser copy in `docs/data/measures.js` in sync. Use the versioned task ID for joins. The five capability columns are in MILLI order. Mark preparation explicitly.
2. Match each measure to the task evaluator and report field. Check the unit, strict or inclusive boundary and relevant time interval. Keep measured quantities without their own published threshold separate from required Boolean checks.
3. Keep case identifiers, seeds and paired links consistent across `cases.csv`, the browser roster and the target lookup. Some terminal and slide numbers vary by case.
4. When the snapshot changes, update the matrix, examples, guide, site descriptions, share card, citation and [data dictionary](DATA.md) together.

## Public registry v1.0

Keep `docs/data/cases.csv` and `docs/data/roster.js` as the base snapshot. The extension rows and shared camera routes are in `docs/data/release.js`. Regenerate them from the registry, shared-view index and `ac-views.csv` when those change. Check camera names independently from `control_hand` and `available_hands`. A camera-only change must preserve the selected action chain and seed, even after a reload. The base, shared and alternate-control frames each use a different file path. Join by the versioned task ID and robot, and preserve both kinds of paired references. Excluded cases must remain visible and unscored. Render the repository-root `share.html` at 1200 × 630 CSS pixels and scale factor one for `docs/assets/share.png`.

## Everyday film library

The homepage and `docs/everyday/` share `library/catalog.js`, `wall.js` and `wall.css` under `docs/everyday/`. The ten cuts in `library/wall.mp4` each last 80 frames and present 18 runs. Keep the order in `catalog.wall` aligned with the video, the stills and the clickable regions. Both views of each run share one 25 fps MP4, with the wide lens on the left. Each comparison contains six close views in catalog arm order. Hold the last frame of shorter runs. The mobile player rearranges the same video frames.

When replacing a run, update its metadata, still, scene cover if applicable, comparison and reel together. Check each cut with reduced motion enabled and again during playback. Verify both languages, keyboard seeking, a portrait phone, the original six tasks and a link such as `#library/keycap/ac/split`. Keep private review files, controller inputs and raw simulation states outside this repository.

After any Everyday change, regenerate `docs/everyday/MANIFEST.sha256` from the tracked release files in a clean tree. From `docs/everyday/`, use the following Python snippet. The checksum file excludes itself.

```python
from hashlib import sha256
from pathlib import Path

manifest = Path("MANIFEST.sha256")
names = sorted(p.as_posix() for p in Path(".").rglob("*") if p.is_file() and p != manifest)
rows = [sha256(Path(name).read_bytes()).hexdigest() + "  " + name + "\n" for name in names]
manifest.write_bytes("".join(rows).encode("utf-8"))
```

## Publication checks

- Use the preview command in [README.md](README.md). Test English and Chinese on both narrow and wide screens. Check the five tabs, arrow keys, matrix links, task filters and workcell search.
- Select a case and its matched perturbation. Check the robot cameras, recordings, keyframes and interactive bearing assembly. Verify the CSV downloads, citation and English and Chinese guide links.
- Compare the matrix to the unique task IDs in the manifest. Check that every highlighted task and capability pair has at least one corresponding entry in the metric index.
- Only add results with a public protocol and supporting evidence for the complete comparison group. Illustrative recordings cannot establish a success rate.

Newsreader and the local Noto Serif SC subset are served as self-hosted WOFF2 files. The CJK subset is renamed MILLI Han. New characters fall back to the reader’s local serif font.
