# SmartRead: Final System Report

**Group Z** · CSc 322, Fall 2026 · Demo and report: December 10, 2026

Team: zebra · Jayden Rodriguez · _Member C_ · _Member D_ · _Member E_

> Draft. Sections marked _TODO_ are filled in on Dec 9 and 10 (owners in `final/TASK_PLAN.md`). Status in section 2 is taken from the round-2 smoke tests in `final/test-results/`.

---

## 1. Introduction

SmartRead is an AI-enabled bookstore that runs entirely on one computer. Visitors, registered customers, VIP customers and the store manager can browse and search 24 public-domain books from Project Gutenberg, see personalised or popular recommendations, buy books from an account balance, rate and comment on books, and ask a chat assistant that answers from the store's own files (RAG) or from a local LLM. Members log in with their face through a small YOLO classifier. As our creative feature, members keep a private bookshelf and reading journal, and the local LLM asks them reflection questions about what they wrote. Nothing is paid and nothing leaves the laptop: data is plain JSON files, and the AI runs in Ollama.

**Packages and platforms.** Tested on Windows 11 and macOS _TODO: versions_.

| Part | What we used | Version |
|---|---|---|
| App | Node.js, SvelteKit, Svelte, TypeScript, Vite | Node 20+, SvelteKit 2, Svelte 5, TypeScript 5.9, Vite 7 |
| Tests | Vitest, svelte-check | Vitest 4 |
| Storage | JSON files in `data/` (no database) | |
| LLM, embeddings, vision | Ollama with `gemma3:4b` (chat and image description) and `nomic-embed-text` (RAG embeddings) | Ollama _TODO_ |
| Face login | Python, FastAPI/uvicorn, Ultralytics YOLO11n-cls (PyTorch, CPU) | Python 3.10 to 3.12 |
| Browser | any current Chrome, Edge, Firefox or Safari with a webcam | |

**Install and run from scratch.**

```bash
# 1. Prerequisites: Node.js 20+, Ollama (https://ollama.com), Python 3.10+ (face login only)
git clone https://github.com/zero1drive/SWE_F26_Final_Project_SmartRead.git
cd SWE_F26_Final_Project_SmartRead
npm install
ollama pull gemma3:4b
ollama pull nomic-embed-text
cp .env.example .env          # Windows PowerShell: copy .env.example .env
npm run seed                  # demo data
npm run dev                   # open http://localhost:5173

# 2. Face login service (second terminal)
cd face
python3 -m venv .venv                               # Windows: py -3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt  # Windows: .venv\Scripts\python ...
.venv/bin/python -m uvicorn server:app --port 8001
```

`npm test` runs the business-rule tests and `npm run check` type-checks the project. Demo accounts use the password `demo123` (`admin123` for the manager); `README.md` lists them and `DEMO.md` walks through every feature.

## 2. Required features: status

_TODO (D): confirm every row against round 2 of the smoke tests; change the status if a test failed._

| # | Feature in the system specification | Status | Where / how | Tests |
|---|---|---|---|---|
| 1 | Four user types (SU, VS, RC, VC) with different privileges | Finished | Role checked on every request (`hooks.server.ts`); visitors browse without logging in; registration creates an RC | A-1 |
| 2 | Top 3 recommended books for RC/VC from browsing and purchase history | Finished | `recommend.ts`: category and author overlap with viewed and bought books; owned books excluded | A-2.3 to A-2.5 |
| 3 | Top 3 most purchased and browsed books for SU and VS | Finished | `recommend.ts` popular list | A-2.1, A-2.2 |
| 4 | Chat box; answers increase from VS to RC to VC to SU; SU can ask about finances, others cannot | Finished | `chat.ts` permission check before any model call; personal facts for members, savings and VIP picks for VCs, finance report, customers and order lists for SU | A-3 |
| 5 | RC/VC/SU log in with face and/or voice; YOLO-based face training and classification | Finished (face). Voice not built; the spec allows face **and/or** voice | `face/server.py` (YOLO11n-cls, one class per user plus an unknown class, 80% confidence threshold); password login is the fallback | A-4 |
| 6 | Simple GUI for the SU to add new books | Finished | Manage store → Add a book, with validation and optional cover upload | A-5 |
| 7 | Browse by category, author and time | Finished | Catalog filters | A-6.1 to A-6.3 |
| 8 | Search by keywords and/or pictures (cover or internal figures) | Finished | Keyword search; picture search describes the image with the vision model and ranks books by embedding similarity | A-6.4 to A-6.9 |
| 9 | RC/VC keep an account balance and deposit money | Finished | Account page, deposits validated | B-7.1, B-7.2 |
| 10 | Purchase costing more than the balance → $1 fine | Finished | Purchase rejected and fined | B-7.5, B-7.9 |
| 11 | Negative balance → suspended (cannot log in); SU reopens after a positive deposit | Finished | Suspended users are treated as visitors on their next click; SU deposits and reopens on the Customers tab | B-7.5 to B-7.8 |
| 12 | Any user rates 1 to 5 stars with comments; buyers' ratings weigh more | Finished | One review per person per book; buyers count double; verified purchase badge | B-8 |
| 13 | More than 3 ratings and average < 2 → no-order list; > 4 → to-order list | Finished | Computed live from the weighted average | B-8.2, B-8.6, B-8.8 |
| 14 | Taboo word list kept by the SU; taboo words replaced by `*` | Finished | Whole words, any case | B-9.1, B-9.4, B-9.9 |
| 15 | Comment with more than 3 taboo words blocked; author gets 1 warning | Finished | Visitors are blocked but have no account to warn | B-9.3, B-9.8 |
| 16 | RC with more than 2 warnings suspended; VC demoted to RC | Finished | Demoted VCs have warnings reset and must re-earn VIP with new purchases | B-9.5 to B-9.7 |
| 17 | RC with more than 3 purchases or more than $200 paid → VC with 10% off every purchase | Finished | Checked after every purchase | B-10 |
| 18 | Local store/team files as the basis of RAG | Finished | `data/store_info/*.md`, embedded with `nomic-embed-text`, cached | B-11.3, B-11.4 |
| 19 | Chat checks local files first and says "RAG"; otherwise the LLM answers and says "LLM" | Finished | Every reply is labelled; RAG replies show the file and match score | B-11.1, B-11.2 |
| 20 | Creative feature | Finished | Bookshelf (want to read / reading / finished) and private reading journal with AI reflection questions | B-12 |
| 21 | Local GUI, free Ollama LLM, local text files instead of a database | Finished | Runs on localhost only; JSON files; Ollama | S-9, S-15 |

**Beyond the specification:** graceful messages when Ollama, the face service or the camera are unavailable (the rest of the store keeps working); picture search with a vision model; source labels with file name and score on every chat answer; registration; time-of-day greeting; all rules as named constants in one file with unit tests.

**Creative feature and suggested bonus.** _TODO (Z): one paragraph on why the bookshelf and journal make the store more intelligent (personal reading history feeds a private, reflective use of the LLM that a normal bookstore doesn't offer)._

## 3. Contributions

_TODO (Z, with everyone): fill in what each person did. Base it on the git history (`git shortlog -sne`), the reports and the demo. If all percentages are equal, no signatures are needed._

| Member | Contributions | Suggested share |
|---|---|---|
| zebra | _TODO_ | 20% |
| Jayden Rodriguez | _TODO_ | 20% |
| _Member C_ | Install testing and README troubleshooting; smoke tests part A; final report §1; demo segment 1 | 20% |
| _Member D_ | Smoke tests part B; final report §2; demo segment 4 | 20% |
| _Member E_ | Stress and failure tests; revised Phase II design report (v2.1); demo segment 5 | 20% |

Rules from the course: a bonus of up to 10% must be paid for by reducing the other members' share (for a 5-member team, a 4% bonus for one person is −1% for each of the other four). A penalty for no or little contribution has no limit and does not affect the others. Any unequal split must be agreed and signed by every member.

Signatures (only if the split is not equal):

| Member | Signature | Date |
|---|---|---|
| zebra | | |
| Jayden Rodriguez | | |
| _Member C_ | | |
| _Member D_ | | |
| _Member E_ | | |

## 4. Git repository

**https://github.com/zero1drive/SWE_F26_Final_Project_SmartRead** (public; clone with `git clone https://github.com/zero1drive/SWE_F26_Final_Project_SmartRead.git`)

Last commit on `main`: _TODO (Z): paste the output of `git log -1 --format='%h %cd' main` after the freeze; it must be before 11:59 AM on December 10, 2026._
