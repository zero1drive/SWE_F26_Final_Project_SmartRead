# 15-minute live demo script

Six segments, one driver each (names in `TASK_PLAN.md`). The driver clicks and talks; the next driver stands ready. Timings are cumulative. If a segment runs over, skip the lines marked *(cut if late)*. The click-by-click detail for each feature is in `DEMO.md`; this file is the timed version.

## Set up before the demo (30 minutes before, on the demo laptop)

1. `main` is the frozen version: `git pull && git log -1 --format='%h %cd'` shows a commit before 11:59 AM.
2. Ollama is running and both models are pulled: `ollama list` shows `gemma3:4b` and `nomic-embed-text`.
3. Face service running in its own terminal (`cd face` then `.venv/bin/python -m uvicorn server:app --port 8001`, or `.venv\Scripts\python` on Windows).
4. **alice's face is already enrolled** on this laptop (`npm run seed` does not delete faces), so login takes 5 seconds instead of 2 minutes.
5. `npm run seed`, then `npm run dev`.
6. **Warm up the AI**: ask the chat one question and run one picture search, so the model is loaded (the first answer can take 30 seconds).
7. Browser at 125% zoom, one window, private tab for the visitor. Close notifications. Have `static/covers/36.jpg` on the desktop for picture search.
8. Three terminal tabs ready: the project folder (for install/compile), the dev server, the face service.
9. Then `npm run seed` once more so the data is clean.

---

## 0:00 to 2:00 — Install, compile, run (driver: C)

> "SmartRead is an AI bookstore that runs entirely on one laptop: SvelteKit and TypeScript for the app, plain JSON files instead of a database, Ollama for a free local LLM, and a small Python YOLO service for face login."

Show in the terminal (each runs in seconds; clone and install were done beforehand, say so):

```bash
git clone https://github.com/zero1drive/SWE_F26_Final_Project_SmartRead.git   # done before, show the folder
npm install                    # done before: all packages from package.json
npm run check                  # compile / type-check: 0 errors
npm test                       # business-rule tests: all pass
npm run build                  # production compile (cut if late)
npm run seed                   # resets data/ to the demo state
npm run dev                    # http://localhost:5173
```

Point at the face service terminal (Python 3.12, `uvicorn server:app --port 8001`) and `ollama list`.

> "Every rule from the spec, like the $1 fine, the 10% VIP discount and the 'more than 3' thresholds, is one named constant in `rules.ts`, with a test."

## 2:00 to 5:00 — Users, top 3, face login (driver: Z)

1. **Visitor** (private tab): the home page shows the **most read** top 3. Nav has no Account. *(0:30)*
2. **Register** a new account in 15 seconds: lands as a member with $0. *(cut if late)*
3. **Face login as alice**: Log in → **Log in with my face** → logged in with confidence shown. *(0:45)*
4. Home page now says **picked for you**: Verne and Stevenson, because she bought and viewed adventure books; books she owns are left out. *(0:30)*
5. Have someone else face the camera, or cover it: "We didn't recognise you". *(0:20)*
6. Log in as **admin**: same popular top 3 as the visitor (spec: SU and VS see most purchased + browsed).

## 5:00 to 7:00 — Chat box and RAG (driver: J)

Open **ask the clerk**. Point at the label on every answer.

| As | Ask | Show |
|---|---|---|
| visitor | `What are your opening hours?` | **RAG**, file name and score |
| visitor | `Who wrote Frankenstein?` | **LLM** |
| visitor | `What was the store revenue this month?` | **Declined** |
| alice | `What is my balance and what have I bought?` | her own facts |
| alice | `What is Victor's balance?` | Declined |
| admin | `What was the revenue from book sales and how much in fines?` | the finance report |
| admin | `Which customers are suspended?` | Sam Okafor *(cut if late)* |

> "Visitors, members, VIPs and the manager get increasingly more, as the spec asks. Store questions are compared against our local files first; above a 0.6 match we answer from the files and say RAG, otherwise the LLM answers and says so."

## 7:00 to 9:00 — Add a book, browse and search (driver: D)

1. **admin → Manage store → Add a book**: click Add with year `abc` → clear error. Then *The Secret Garden*, Frances Hodgson Burnett, Children's, 1911, 9.50 → **See it**. *(0:50)*
2. **Catalog**: category Science → author H. G. Wells → years 1800 to 1850. Keyword `whale` → Moby-Dick. *(0:40)*
3. **Search by picture**: upload `36.jpg` → "the AI saw: ..." → *The War of the Worlds* first. *(0:30)*

## 9:00 to 12:30 — Money, ratings, taboo words, VIP (driver: E)

1. **victor** opens a book: VIP price struck through at 10% off. Account → deposit `-5` (refused), `20` (accepted). *(0:40)*
2. **bob** ($0.50) buys *Pride and Prejudice*: rejected, $1 fine, balance -$0.50, **suspended** and logged out. Try logging in again: refused. *(0:40)*
3. **admin → Customers**: Reopen sam is refused (balance not above $0); deposit $5 for sam → Reopen works. *(0:30)*
4. Visitor rates **Moby-Dick** 1 star → it moves to the **no-order list**. Show **✓ verified purchase** reviews counting double on *Pride and Prejudice* (to-order list). *(0:40)*
5. **alice** posts `Darn good fun, what the heck.` → `* good fun, what the *.` **wendy** (2 warnings) posts `darn heck darn stupid book` → blocked, 3rd warning, **suspended**. *(0:40)*
6. **alice** buys a 4th book → **congratulations, VIP**; prices now 10% off. *(0:30)*
7. *(cut if late)* admin → Taboo words: add `blimey`, remove it.

## 12:30 to 15:00 — Extra credit and wrap-up (drivers: Z and J)

**Creative feature: bookshelf and reading journal** (SR-24 to SR-26)

1. **alice → My shelf**: Want to read / Reading / Finished shelves; move a book with the dropdown. *(0:30)*
2. **Reading journal**: write two sentences about *Moby-Dick* → Save → **Ask for a reflection question** → the local LLM asks a question about what she wrote. Private: never shown on public pages. *(0:50)*
3. Visitor's shelf lives only in the tab; members' shelf is saved to `data/shelves.json`. *(0:10)*

**Other extras beyond the spec** (one sentence each, 0:40 total):

- Picture search describes the image with a local vision model, then ranks books by similarity.
- Every chat answer is labelled with its source, file name and match score.
- If Ollama or the face service is down, the store says so and everything else keeps working. *(Live: stop the face service, try face login, show the message, password still works. Cut if late.)*
- Our design choices where the spec was open (one purchase per click, whole-word taboo matching, demoted VIPs must re-earn VIP) are listed in the README.

**Close** *(0:20)*:

> "All required features are done; voice login was not built because the spec allows face and/or voice. The repo is public at github.com/zero1drive/SWE_F26_Final_Project_SmartRead. Thank you, happy to take questions."

---

## If something goes wrong

| Problem | Do this |
|---|---|
| Chat is slow (first answer) | Keep talking about the labels; it was warmed up, so it should be under 10 s. |
| Ollama not running | `ollama serve` in a spare terminal; meanwhile show the "AI assistant is not running" message as the SR-21 feature. |
| Face not recognised | Try once more facing the light; then use the demo button and say password login is the fallback. |
| Data in a strange state | `npm run seed` (no restart needed) and redo the step. |
| Page error | Refresh; if still broken, skip to the next segment. |
