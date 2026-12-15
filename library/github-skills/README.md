# GitHub Skills (3,077 indexed)

The current canonical `INDEX.json` contains 3,077 MIT-licensed skills: 3,011 from the 2026-10-04 collection (50 public GitHub repositories scanned, see below) plus two vendored packs — `mattpocock/skills` (31) and `wondelai/skills` (66). 281 entries are marked incomplete and excluded from default routing. The earlier 2,980 count below is the **2026-10-04 collection snapshot**, not the live repository total. Treat `INDEX.json` as the count source of truth; this page must be updated whenever the indexed corpus changes.

**Available through the Mega Skills Router.** `.claude/skills/mega-skills-router` indexes every skill here; Claude reads a skill only when the router matches it to a request. The 66 `wondelai/skills` skills are also installed as project-level copies in `.claude/skills/<name>/` (auto-loaded; a regression test keeps them byte-identical to this folder); to make any other skill always loaded, copy its folder into `.claude/skills/`. To build a standalone repository of the pack: `python3 scripts/export_wondelai_repo.py --out build/wondelai-skills-repo` (add `--publish OWNER/REPO` with a `gh` login that may create repositories).

## How they were selected
From 10,859 `SKILL.md` files (4,192 unique names after filtering):

| Filter | Removed |
|---|---|
| No permissive license (only MIT, Apache-2.0, BSD, ISC, CC-BY-4.0, CC0, Unlicense kept) | 1,276 |
| Invalid frontmatter (`name` / `description`) | 827 |
| Suspicious patterns (pipe-to-shell, `rm -rf /`, "ignore previous instructions", key material, …) | 304 |
| Same name as one of the project's own 3,006 skills | 71 |
| Too short or too long | 52 |

In the 2026-10-04 collection snapshot, remaining skills were deduplicated by name (highest score kept) and ranked by `log10(repo stars)` plus description and content quality. The top 3,000 were taken (all MIT-licensed); companion files were then fetched and scanned with the same patterns, and 20 skills whose companions matched were dropped, leaving 2,980 at that time. The collection snapshot left 2,980; later vendored packs raised the index to 3,011 (Matt Pocock) and then 3,077 (Wondel.ai). Use the rows and metadata of `INDEX.json` for today's totals rather than applying the historical selection arithmetic.

## Vendored packs
- `mattpocock/skills` — 31 skills (MIT); names that clashed got an `mp-` prefix; only Markdown was vendored (executable scripts were dropped; `SOURCE.md` points upstream).
- `wondelai/skills` — 66 skills (MIT, license at `_licenses/wondelai__skills__LICENSE`, commit `436074a61568d7805e94607bdedec4a73784a6da`); `SKILL.md` and its companion `references/*.md` are vendored verbatim, each folder has `SOURCE.md`. 3 skills are single-word names (`contagious`, `microinteractions`, `negotiation`) so they carry 4 triggers instead of 5.

## Files
- `<name>/SKILL.md`: the skill as published upstream.
- `<name>/SOURCE.md`: source URL, repository and license.
- Companion files (`scripts/`, `references/`, assets) from each upstream skill folder are included so skills work as published; files over 1 MB and nested sub-skills are excluded.
- `_licenses/`: the license text of every source repository.
- `INDEX.json`: name, repository, path, license, score, description and URL for every skill.

## Incomplete skills (281)
These reference files that are not in their folder (usually shared scripts at the upstream repo root, or files missing upstream). They are retained for provenance but excluded from default Python and Hermes routing. Each is marked `"incomplete": true` in `INDEX.json` and has an `INCOMPLETE:` line in its `SOURCE.md`. The generator propagates this flag into both router indexes; `--include-incomplete` is an explicit Python-only opt-in for manual review, not a claim that missing files work. After verifying a repaired skill, update the canonical flag and run `python3 scripts/sync_skill_library.py`.

The automated filter does not replace a human review: read a skill before activating it.


## Portable copies

`library/` and `psk/data/` are canonical. Run `python3 scripts/sync_skill_library.py` to regenerate
portable plugin instructions, companions, domain indexes and upstream license notices. CI runs
`--check` to detect byte drift. The self-contained copies are intentional; never edit them as a
second source of truth. No imported script is executed by this generator.
