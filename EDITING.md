# Maintaining the research page

GitHub Pages serves the files in `docs/`. The home page, navigation and data viewers work without a build process. Keep unpublished assets, research code and personal data out of this public repository.

## Optional sections

Edit [docs/research.js](docs/research.js) to populate these sections. Empty arrays and null links leave no space, buttons or draft labels on the page. Names and other visible text can be a single string or an array of English and Chinese strings in that order.

| Key | Expected content |
| --- | --- |
| `authors` | Ordered list. Each entry has a `name`, optional public `url` and optional `indices` containing affiliation numbers. |
| `affiliations` | List of `name` entries with optional `url` and `indices`. |
| `paper` | Published paper or preprint URL. The Industrial v1.0 metric guide is in the archives. |
| `simulator` | Public simulator repository URL. The header, resources and install command point to the public benchmark. Keep them consistent with this URL. When updating installer links, keep package links and checksums in docs/site.js on the same published release. The primary source ZIP uses the catalog revision. The v1.0 task registry is versioned separately. |
| `comparisons` | Rows with `method` including version, `task`, `robot`, `profile`, `split`, `seeds`, integer `passed`, positive integer `trials` and a public `source` URL. The page derives the functional success percentage. |
| `matchedMedia` | Each pair has a `title` and video URLs in `simulation` and `robot`. Supply only matched views approved for public release. |

## Capability and task data

Regenerate the 63 scored rows in `docs/data/unified.js` and `docs/data/unified.csv` from a clean [benchmark](https://github.com/milli-project/MILLI) checkout. The site reads these files directly. The generator matches the versioned Industrial IDs to the workcell and subtask routes, and Everyday slugs to the replay catalog.

```sh
python3 tools/export_catalog.py ../MILLI
python3 tools/export_catalog.py ../MILLI --check
```

With no `--scientific` option the exporter reuses the 30 instrument records in the checked-in `unified.js` and regenerates `scientific.csv`. To refresh them from an instrument delivery, use the steps below. The two inputs have separate revisions. Keep `scientific_revision` in the exporter aligned with the independent suite.

```sh
python3 tools/export_catalog.py ../MILLI --scientific /path/to/delivery
python3 tools/export_catalog.py ../MILLI --scientific /path/to/delivery --check
python3 tools/build_scientific_media.py /path/to/delivery
```

`tools/scientific.py` maps each task to its filmed primary trial, capability axes and bilingual chapters. `tools/scientific_checks.py` maps failed conditions to public labels. Preserve the exported measurement units and the distinction between an absent reading and a zero. Review both languages and all primary records whenever the delivery changes. Only the site data, encoded clips and posters belong in `docs/`.

Use `robots` for the task filter and `replay_robots` for the player and comparison dialog. Keep the recorded robot visible when previewing a task supported by a robot without footage. Use `score_axis` for points, `group` for functional and safety reporting, and `credit_evidence` for the conditions on passive readings. Keep the source ZIP, formulas and scoring links pinned to the exported revision.

Review changed rule descriptions and time windows in `docs/data/rules-en.js`. The keys must match the original Chinese exactly. Keep units, thresholds and inclusive versus exclusive bounds consistent. Review the default partners for the replay comparison dialog in `docs/site.js` when capability applicability changes. If the task set changes, update the static metadata, share card and documentation alongside the catalog.

The following steps apply to the historical Industrial snapshot.

1. Keep `docs/data/dimensions.csv`, `docs/data/metrics.csv` and the browser copy in `docs/data/measures.js` in sync. Use the versioned task ID for joins. The five capability columns are in MILLI order. Mark preparation explicitly.
2. Match each measure to the task evaluator and report field. Check the unit, strict or inclusive boundary and relevant time interval. Keep measured quantities without their own published threshold separate from required Boolean checks.
3. Keep case identifiers, seeds and paired links consistent across `cases.csv`, the browser roster and the target lookup. Some terminal and slide numbers vary by case.
4. When the snapshot changes, update the matrix, examples, guide, site descriptions, share card, citation and [data dictionary](DATA.md) together.

## Public registry v1.0

Keep `docs/data/cases.csv` and `docs/data/roster.js` as the base snapshot. The extension rows and shared camera routes are in `docs/data/release.js`. Regenerate them from the registry, shared-view index and `ac-views.csv` when those change. Check camera names independently from `control_hand` and `available_hands`. A camera-only change must preserve the selected action chain and seed, even after a reload. The base, shared and alternate-control frames each use a different file path. Join by the versioned task ID and robot, and preserve both kinds of paired references. Excluded cases must remain visible and unscored. Render the repository-root `share.html` at 1200 × 630 CSS pixels and scale factor one for `docs/assets/share.png`.

## Task replays

Both domains use the player, timeline, comparison dialog, gallery, and deep links in `docs/site.js`. The old `docs/everyday/index.html` maps legacy fragments to the main library. Keep this route working for `#library/keycap/ac/split` and `#library/lens/ac/compare`.

Industrial metadata is in `docs/data/replays.js`. Match each task slug and robot to its own video. A triple layout uses a head view on the left two thirds, with left and right wrists stacked on the right. A mounted dual layout shows head and wrist side by side. A single observer recording must remain a single view. Keep the seed, speed, frame count, frame rate, and zero-based markers in sync with the encoded timeline. The three long screw sequences have explicit speed factors. Retain failed attempts and disclose their outcome.

Everyday metadata lives in `docs/everyday/library/catalog.js`. Each 25 fps MP4 stores wide and close views side by side. Retain the sequence of marks and the matching still. Update archived assets and checksum entries when replacing a run. Keep controller traces and private review files outside this repository.

After any Everyday change, regenerate `docs/everyday/MANIFEST.sha256` from the tracked release files in a clean tree. From `docs/everyday/`, use the following Python snippet. The checksum file excludes itself.

```python
from hashlib import sha256
from pathlib import Path

manifest = Path("MANIFEST.sha256")
names = sorted(p.as_posix() for p in Path(".").rglob("*") if p.is_file() and p != manifest)
rows = [sha256(Path(name).read_bytes()).hexdigest() + "  " + name + "\n" for name in names]
manifest.write_bytes("".join(rows).encode("utf-8"))
```

## Homepage mosaic

Run `python tools/build_mosaic.py /path/to/delivery` with Node, PyAV (libx264) and Pillow installed after changing the selection or source clips. Keep `docs/data/mosaic.js` and `docs/assets/mosaic/` together. Each group uses two large slots followed by sixteen small ones in reading order. Each domain occupies one third of each group. Update the wall cache version in `docs/site.js` and the changed asset versions in `docs/index.html`. The original Everyday cut list supplies the start frame and camera for each Everyday shot. Verify the full loop, links and both screen layouts before publishing.

## Publication checks

With Node.js and Playwright available, serve `docs/` and run `node tests/library.cjs http://127.0.0.1:8000/` (or pass your preview URL). Set `CHROMIUM_PATH` to use a specific Chromium build. This test isolates controls from media loading. Also run the decoder and scoring tests.

```sh
node tests/media.cjs http://127.0.0.1:8000/
python3 tests/score.py ../MILLI
```

The decoder test needs H.264 support. It verifies all 255 recorded task/robot routes have distinct recordings and that their last frames decode. The scoring test compares the displayed scoring rules with the pinned benchmark. Keep the MathML in #evaluation and the formula checks in tests/library.cjs in sync with the scorer. Recheck the illustrative thresholds and affected tasks after changes to the protocol.

- Use the preview command in [README.md](README.md). Test English and Chinese on both narrow and wide screens. Check the five tabs, arrow keys, matrix links, task filters and workcell search.
- Select a case and its matched perturbation. Check the robot cameras, recordings, keyframes and interactive bearing assembly. Verify the CSV downloads, citation and English and Chinese guide links.
- Compare the matrix with the 93 unique task IDs in the unified catalog. Check that every active task and capability pair opens its v4 checks or instrument acceptance criteria. Test a rejected trial with a valid measurement such as S25.04. Verify filter round trips, empty results, gallery pagination, and both new and archived links.
- Only add results with a public protocol and supporting evidence for the complete comparison group. Illustrative recordings cannot establish a success rate.

Newsreader and the local Noto Serif SC subset are served as self-hosted WOFF2 files. The CJK subset is renamed MILLI Han. New characters fall back to the reader’s local serif font.
