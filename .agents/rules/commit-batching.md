---
trigger: always_on
inclusion: always
---

# Batch Commits (2-3 Files Max)

- Always split changes into small, logical commits containing **at most 2–3 files per commit** (a single self-contained file may be its own commit).
- Never batch 4 or more files into one commit, even if they belong to the same package or feature.
- Order commits so each builds cleanly on the previous one (e.g., package config/types first, then implementation modules in pairs/triples, then tests).
- Stage files by explicit path (`git add path/a path/b`) and use Conventional Commits (`type(scope): summary`).
