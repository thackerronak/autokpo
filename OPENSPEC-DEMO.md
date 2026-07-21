# OpenSpec Meetup Demo — Runbook & Handoff

> **Purpose:** everything a fresh session (human or AI assistant) needs to prepare and run a live
> meetup demo of **OpenSpec** on this repo. Read this top-to-bottom once, do the prerequisites,
> then follow the runbook.

---

## 1. What this repo is

- **AutoKPO** — a local-first PWA for Serbian flat-rate KPO tax record-keeping (React + Cloudflare
  Worker + D1). See `README.md` and `apps/app/AGENTS.md`.
- **It is already fully spec-driven with OpenSpec.** That is why it's a great demo subject:
  - `openspec/specs/` — **96 capability specs** = the system as it is today (the source of truth).
  - `openspec/changes/` — active change proposals (currently empty = clean slate).
  - `openspec/changes/archive/` — **134 completed changes**, each with the full artifact set
    (`proposal.md`, `design.md`, `tasks.md`, `specs/<capability>/spec.md`). Great "here's a finished
    change" examples.
  - `openspec/config.yaml` → `schema: spec-driven`.
- **Demo branch:** `claude/meetup-openspec-demo-t7vclr`. Do all demo work here.

### The one-sentence pitch for the audience
OpenSpec keeps two things separate — the **specs** (what the system *is*) and a **change** (a
*proposal* to evolve it). The AI writes a proposal + design + tasks + a **spec delta**, you review
it, then it implements. The AI operates on *specs and plans*, not just code. That's the differentiator.

---

## 2. Prerequisites (do these BEFORE the talk)

### 2a. Install the correct CLI ⚠️
There is a **squatted placeholder** package on npm called `openspec` (`openspec@0.0.0`, empty, no
binary). **Do not install it.** The real tool is:

```bash
npm install -g @fission-ai/openspec
openspec --version          # expect 1.6.0 (or newer)
```

### 2b. Expose all workflow commands ⚠️
This repo was scaffolded by an **older** OpenSpec and only has **four** opsx commands
(`.claude/commands/opsx/`): `explore`, `propose`, `apply`, `archive`. The demo uses `new`,
`continue`, `ff`, and `update`, which **are not wired up yet** and will error on stage. Regenerate:

```bash
openspec update          # regenerates .claude/commands/opsx/* + skills for the installed CLI
git diff --stat          # review what it added, then commit
openspec list            # expect: "No active changes found." (clean slate)
```
Then in the Claude Code prompt, type `/opsx:` and confirm `new`, `continue`, `ff`, `update` appear.

### 2c. Rehearse once, then reset
Run the whole runbook privately once (timings, artifact shapes), then reset (§5) so the live run is clean.

---

## 3. The OpenSpec command catalog (v1.6.0)

Each has a **skill** (`openspec-*`, model-invoked) and an **`/opsx:*`** slash command (you-invoked).

| Stage | Command | What it does |
|---|---|---|
| Think | `/opsx:explore` | Thinking partner — clarify requirements before/during a change. No files written. |
| Start | `/opsx:new` | Scaffold a new empty change + capture intent, then stop. |
| Build | `/opsx:continue` | Create the **next single** artifact, then stop (review-as-you-go). |
| Build | `/opsx:ff` | **Fast-forward** — create **all** remaining artifacts in one go. |
| Build | `/opsx:propose` | Describe → get the **complete** artifact set in one step (one-shot, from a description). |
| Build | `/opsx:update` | Revise a change's **existing** artifacts, keep them coherent. **Never edits code.** |
| Do | `/opsx:apply` | Implement the tasks — write real code, tick off `tasks.md`. |
| Check | `/opsx:verify` | Verify the implementation matches the artifacts before archiving. |
| Promote | `/opsx:sync` | Fold the delta into main specs **without** archiving the change. |
| Close | `/opsx:archive` | Merge delta into `specs/` **and** move the change to `archive/`. |
| Close | `/opsx:bulk-archive` | Archive several completed changes at once. |
| Meta | `/opsx:onboard` | Guided walk-through of a full cycle with narration (a built-in demo mode). |

**Mental model:** `continue` = one step forward · `ff`/`propose` = run to apply-ready in one shot ·
`update` = refine the existing plan (no code) · `apply` = carry the plan into code.

**Stores (likely audience Q):** a *store* is a standalone OpenSpec repo registered on the machine
(`openspec store setup/register/list/...`), targeted with `--store <id>`. Lets specs live outside/across
code repos. **Not used in this demo** — AutoKPO is repo-local (specs committed in `openspec/`). Mention
it only as "how it scales beyond one repo."

---

## 4. The demo runbook

Two real changes. **Change A** shows the controlled path (`new → continue → update → apply`);
**Change B** shows `ff` as the one-command shortcut (great slow-vs-fast contrast).

> Note: `ff` refuses to run on a change that already exists, so it needs its own fresh name — that's
> why B is a separate change, not a re-run of A.

### Segment 1 — controlled path on `add-entry-duplicate`
A Duplicate action on each KPO entry row (genuine gap: the `entry-management` spec has add/edit/delete
but no duplicate).

**Step 1 — scaffold + capture intent** (Claude Code prompt, paste-ready):
```
/opsx:new Add a "Duplicate entry" action to the KPO entries table. Each row gets a Duplicate option next to Edit and Delete that opens the Add-entry modal pre-filled with that entry's values. Saving creates a brand-new entry (new id) — the original is untouched. This modifies the entry-management capability.
```
Show state (terminal):
```bash
openspec list                              # add-entry-duplicate: 0 artifacts
ls openspec/changes/add-entry-duplicate    # just the scaffold
```

**Step 2 — proposal:** `/opsx:continue`
**Step 3 — design:** `/opsx:continue`
**Step 4 — tasks + spec delta (until apply-ready):** `/opsx:continue`

Payoff moment (terminal):
```bash
openspec validate add-entry-duplicate --strict   # ✓ well-formed spec delta
git status --short                                # only openspec/ files — ZERO app code yet
```
Open `openspec/changes/add-entry-duplicate/specs/entry-management/spec.md` and show the
`## ADDED Requirements` delta — **this is the core idea.** Contrast it with the live
`openspec/specs/entry-management/spec.md`.

**Step 5 — revise the plan, no code** (`update`, paste-ready):
```
/opsx:update add-entry-duplicate — change the design so the modal takes an explicit "seed" prop instead of overloading the existing `entry` prop, and reconcile the tasks with that decision.
```
Talking point: revises design + tasks together, keeps them coherent, touches no source code.

**Step 6 — implement into real code** (`apply`): `/opsx:apply add-entry-duplicate`

**Verify by reverting, not by running tests** (fast + reliable on stage):
```bash
git status --short          # show the real source files apply just changed
git diff --stat             # the implementation diff
# to undo the code (keep the OpenSpec artifacts, or drop everything — see §5):
git restore apps/          # reverts only the applied source changes
```
> Rationale: a live `pnpm test` is slow and network/tooling-dependent. Showing the concrete diff
> that `apply` produced — then reverting it with git — proves the plan turned into code without
> risking a red test run on stage. (If you *want* to run tests: `cd apps/app && pnpm -s test src/entries --reporter=verbose`.)

### Segment 2 — fast-forward on `add-entries-total-row`
A totals row summing all entries at the bottom of the KPO table.

**Step 7 — one command, all artifacts** (Claude Code, paste-ready):
```
/opsx:ff Add a totals row at the bottom of the KPO entries table that sums "Od prodaje proizvoda", "Od izvršenih usluga", and the grand total (Svega) across all entries in the current book. This modifies the entry-management capability.
```
Show state (terminal):
```bash
openspec list                                     # both changes now visible
openspec validate add-entries-total-row --strict  # ✓ full artifact set from ONE command
ls openspec/changes/add-entries-total-row         # proposal + design + tasks + spec delta
```
Talking point: Segment 1 took four `continue`s so you could review each artifact; `ff` produced the
same set in one command. Same destination, different pacing.

### Optional finale — close the loop (`archive`)
```bash
openspec archive add-entry-duplicate    # folds the delta into openspec/specs/, moves change to archive/
```
Then show the Duplicate requirement now living in `openspec/specs/entry-management/spec.md`.

---

## 5. Reset (between rehearsal and the real talk, and after)

Everything the demo creates is disposable. Reset with git — no test run needed:

```bash
# drop generated change artifacts + any applied source edits
git checkout -- .
git clean -fd openspec/changes apps/
rm -rf openspec/changes/add-entry-duplicate openspec/changes/add-entries-total-row
openspec list        # confirm: "No active changes found."
git status           # confirm clean tree on claude/meetup-openspec-demo-t7vclr
```
> If you ran `archive` in the optional finale, also `git checkout -- openspec/specs openspec/changes/archive`
> to undo the spec merge and the archived copy.

**Alternative demo idea (revert an existing change):** instead of building a new change, pick an
**already-archived** change, `git revert` the commit that implemented it, and let OpenSpec re-drive
`apply` from the archived artifacts — a nice round-trip that needs no new authoring. Look through
`openspec/changes/archive/` for a small, self-contained one.

---

## 6. Gotchas (things that bite on stage)

- **Wrong npm package:** `openspec` ≠ the tool. Install `@fission-ai/openspec`.
- **Missing commands:** `/opsx:new|continue|ff|update` don't exist until you run `openspec update` (§2b).
- **`ff` on an existing change:** it refuses and tells you to `continue`. Give `ff` a fresh name.
- **`update` never edits code:** it only revises planning artifacts; it points you to `apply` for code.
- **Intent enters at `new`/`ff`/`propose`:** `continue` drafts from the description you gave earlier.
- **Stores are machine-local:** a store registration lives on the box; not needed here (repo-local).
- **Prefer git-revert over tests** to prove/reset `apply` live (§4 Step 6, §5).

---

## 7. Quick reference — verify state anytime

```bash
openspec list                                  # active changes + progress
openspec validate <change> --strict            # is the spec delta well-formed?
openspec change show <change>                  # rendered proposal + tasks
ls openspec/changes/<change>                   # artifact files on disk
git status --short                             # what changed on disk
```
