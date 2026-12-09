# Final deliverables: task plan (Dec 8 to Dec 10)

All times are New York time. Today is **Tuesday Dec 8**; the demo is **Thursday Dec 10**.

| Hard deadline | What |
|---|---|
| **Thu Dec 10, 11:00 AM** | Our own code freeze: last commit pushed and merged to `main`. |
| Thu Dec 10, 11:59 AM | Professor's freeze: any commit after this is not allowed. We stop an hour early so a slow push or a merge conflict can't push us past it. |
| Thu Dec 10, 11:59 PM | Final report (`FINAL_REPORT_DRAFT.md`, exported to PDF) submitted. |

After 11:00 AM Thursday **nobody pushes anything**, not even a typo fix. The final report is edited in a shared doc after that, not in the repo.

## Who is who

Fill in the real names, then copy each person's rows into a GitHub issue assigned to them (or let Claude create the issues once names and GitHub usernames are known).

| Code | Name | GitHub | Commits so far |
|---|---|---|---|
| Z | zebra | `zero1drive` | yes |
| J | Jayden Rodriguez | _github_ | yes |
| C | _name_ | _github_ | none yet |
| D | _name_ | _github_ | none yet |
| E | _name_ | _github_ | none yet |

C, D and E each get work that ends in **their own commits** (test results, report files, README fixes), and each drives part of the live demo. Every member should commit **from their own GitHub account**, so the history shows who did what.

## How C, D and E commit (5 minutes, do it Wednesday morning)

```bash
git clone https://github.com/zero1drive/SWE_F26_Final_Project_SmartRead.git
cd SWE_F26_Final_Project_SmartRead
git config user.name "Your Name"
git config user.email "the-email-on-your-github-account"
git checkout -b test/<your-name>          # e.g. test/maria
# ... edit or add your file ...
git add final/test-results/<your-file>.md
git commit -m "Smoke test results part A, round 1"
git push -u origin test/<your-name>
```

Then open a pull request on GitHub into `main` and ask Z to merge it. Z needs to add each of you as a collaborator first (repo Settings > Collaborators), or you can fork and open the PR from your fork.

## Work items

| ID | Owner | Task | Deliverable (commit) | Due |
|---|---|---|---|---|
| T0 | Z | Merge PR #2 (VIP re-promotion fix, chat tiers, Report 2 corrections) and the logo PR. Add C, D, E as collaborators. | merged PRs | **Tue 11:30 PM** |
| T1 | everyone | Fresh install on your own laptop following `README.md` exactly (clone, `npm install`, Ollama models, `.env`, `npm run seed`, `npm run dev`, face service). Write down every step that failed or was unclear. | notes to C | **Wed 12 PM** |
| T2 | C | Fix the README with everything people hit in T1 (missing steps, Windows/Mac differences, error messages and their fixes). Add a "Troubleshooting" section. | `README.md` | Wed 6 PM |
| T3 | C | Run smoke tests **part A** (sections 1 to 6 of `SMOKE_TESTS.md`: users and login, top 3, chat by role, face login, add book, browse and search). For every failure open a GitHub issue with steps and a screenshot. | `final/test-results/part-A.md` | round 1 **Wed 8 PM**, round 2 **Thu 10 AM** |
| T4 | D | Run smoke tests **part B** (sections 7 to 12: money and suspension, ratings and order lists, taboo words and warnings, VIP promotion, RAG vs LLM, bookshelf and journal). Same issue rule. | `final/test-results/part-B.md` | round 1 **Wed 8 PM**, round 2 **Thu 10 AM** |
| T5 | E | Run the **stress and failure** tests (section S of `SMOKE_TESTS.md`: double clicks, bad input, huge input, services off, restart). | `final/test-results/stress.md` | **Wed 8 PM** |
| T6 | J + Z | Fix the issues from T3 to T5. One commit per issue, message `Fix #<n>: ...`. Anything not fixed by 10:30 AM Thursday goes in the report as "partially done". | code commits | rolling, last one **Thu 10:30 AM** |
| T7 | E | **Redo the Phase II design report** per the professor's comment ("some collaboration diagrams are perfect, others totally wrong ... stapling of several members' independent work"). Apply every item in `Reports/Report2_fixes/Report2_corrections.md` (from PR #2), redraw every collaboration diagram in **one** notation (the UC-01, UC-02 and UC-18 hand-drawn ones are the model), remove the duplicate methods, and export a PDF. C and D each review half of it. | `Reports/Group_Z_Report_2_v2.1.pdf` | **Wed 11:59 PM** |
| T8 | C | Final report **section 1** (packages and platforms, install from scratch). Test it by following it on a second computer. | `final/FINAL_REPORT_DRAFT.md` §1 | **Wed 10 PM** |
| T9 | D | Final report **section 2** (feature-by-feature status). Fill the status column from the round-2 test results. | `final/FINAL_REPORT_DRAFT.md` §2 | **Thu 10:45 AM** |
| T10 | Z | Final report **sections 3 and 4**: contributions table and git address; collect signatures if the percentages are not equal. | §3, §4 | §4 **Thu 10:45 AM**, §3 and signatures Thu 8 PM |
| T11 | Z | Demo laptop: Ollama models pulled, face service installed, **alice's face enrolled** (seeding does not delete face data), Ollama warmed up 5 minutes before the demo, phone hotspot as backup. | ready laptop | **Thu 9 AM** |
| T12 | everyone | **Demo rehearsal**, timed against `DEMO_SCRIPT.md`. Each person drives their own segment. Cut anything that runs over. | | **Thu 9 AM** |
| T13 | Z | **Freeze**: merge the last PRs, check `git log -1 --format=%cd` on `main` is before 11:00 AM, confirm the repo is public and clones cleanly. | | **Thu 11:00 AM** |
| T14 | Z | Export the final report to PDF and submit. | PDF | **Thu 11:59 PM** |

## Demo roles (see `DEMO_SCRIPT.md` for the minute-by-minute plan)

| Segment | Driver |
|---|---|
| Install, compile, run (0:00 to 2:00) | C |
| Users, top 3, face login (2:00 to 5:00) | Z |
| Chat box and RAG (5:00 to 7:00) | J |
| Add book, browse and search (7:00 to 9:00) | D |
| Money, ratings, taboo words, VIP (9:00 to 12:30) | E |
| Extra credit and wrap-up (12:30 to 15:00) | Z and J |

## Schedule at a glance

| When | Who | What |
|---|---|---|
| Tue night | Z | T0 |
| Wed morning | everyone | T1 fresh install; C, D, E set up git |
| Wed afternoon | C, D, E | T3, T4, T5 round 1; C: T2 |
| Wed evening | J, Z | T6 fixes; C: T8; E: T7 |
| Thu 9:00 AM | everyone | T11, T12 rehearsal |
| Thu 9:45 AM | C, D | round 2 smoke tests on the final `main` after `npm run seed` |
| Thu 10:30 AM | J, Z | last fix |
| Thu 10:45 AM | D, Z | report §2 and §4 committed |
| **Thu 11:00 AM** | Z | **freeze** |
| Thu evening | everyone | agree on §3, sign, submit |
