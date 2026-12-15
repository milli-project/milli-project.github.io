# Maintaining the research page

GitHub Pages serves the files in `docs/`. The home page, navigation and data viewers work without a build process. Keep unpublished assets, research code and personal data out of this public repository.

## Optional sections

Edit [docs/research.js](docs/research.js) to populate these sections. Empty arrays and null links leave no space, buttons or draft labels on the page. Names and other visible text can be a single string or an array of English and Chinese strings in that order.

| Key | Expected content |
| --- | --- |
| `authors` | Ordered list. Each entry has a `name`, optional public `url` and optional `indices` containing affiliation numbers. |
| `affiliations` | List of `name` entries with optional `url` and `indices`. |
| `paper` | Published paper or preprint URL. The research brief has its own permanent link. |
| `simulator` | Public simulator repository URL. The existing GitHub icon points to the website source. |
| `comparisons` | Rows with `method` including version, `task`, `robot`, `profile`, `split`, `seeds`, integer `passed`, positive integer `trials` and a public `source` URL. The page derives the strict success percentage. |
| `matchedMedia` | Each pair has a `title` and video URLs in `simulation` and `robot`. Supply only matched views approved for public release. |

For a policy comparison, check that the method uses the same task, robot, observation profile, split, action interface, control frequency and episode budget as its peers. Keep the full trial denominator, evidence and protocol in the source. The fixed-command examples and demonstration footage on this page are unsuitable for estimating learned policy success.

## Publication checks

1. Run the preview command in [README.md](README.md). Test both language links on a narrow and a wide screen.
2. Open the full recordings, the four-robot gallery, the task browser, a paired case, the interval view, the downloadable data and the citation.
3. When releasing a paper, update the BibTeX entry, metadata and brief together. Keep existing snapshot identifiers and filenames stable, or link to archived versions.
4. If the research snapshot changes, update both each CSV and its browser representation. Compare the displayed case IDs, split membership, sample counts, and paired links to their sources.

Newsreader and the local Noto Serif SC subset are served as self-hosted WOFF2 files. The CJK subset is renamed MILLI Han and covers the current headings. New characters fall back to the reader’s local serif font.
