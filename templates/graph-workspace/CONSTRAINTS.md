# Graph constraints (template)

**Load at the start of every run.** Newest dated entries override older guidance for the same topic.

## Format

```markdown
### YYYY-MM-DD — short title
- Constraint bullet
- Owner: Desk name
```

## Seed

### 2026-12-03 — Workspace standard introduced
- Spec-only in `cth-plugin`; no live launcher in this repo.
- Fleet cap: 40 Hands launches per calendar day (all graphs).
- Script gate failure: no retry.
- Judge failure: one retry with reason appended, then `needs-human.md`.
- Owner: CTH Infrastructure

### EXAMPLE — Dead link policy
- Treat HTTP 4xx/5xx on a cited source as fail script gate unless CONSTRAINTS waives for that domain class.
- Owner: graph owner Desk