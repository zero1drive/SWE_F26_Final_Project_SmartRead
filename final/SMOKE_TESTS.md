# Smoke and stress tests

Each test checks one bullet of the professor's spec or one of our own promises from Report 1 (SR-01 to SR-26). Run them on the final `main`.

**Before every round**

```bash
git pull
npm install
npm run seed        # resets data/ to the demo state; run it again whenever a test changes the data
npm test            # business-rule unit tests: all must pass
npm run check       # type check: 0 errors
npm run dev         # http://localhost:5173
```

Also start Ollama and the face service (README). Every demo password is `demo123`; the manager's is `admin123`. The **demo: log in as...** buttons on the login page are fastest.

| Account | Role | State after `npm run seed` |
|---|---|---|
| `admin` | SU | store manager |
| `alice` | RC | $66.00, 3 purchases: her next purchase makes her VIP |
| `victor` | VC | $94.20, sees 10% off |
| `wendy` | RC | $40.00, 2 warnings: one more blocked comment suspends her |
| `bob` | RC | $0.50: any purchase is rejected, fined and suspends him |
| `sam` | RC | -$2.00, already suspended |

**How to record results.** Copy the table rows for your part into `final/test-results/<part>.md` and fill the last column with `PASS`, `FAIL #<issue>` or `SKIP (reason)`. For every FAIL, open a GitHub issue titled `[smoke A-3.2] <what went wrong>` with the steps, what you expected, what happened, and a screenshot. Commit the results file (see `TASK_PLAN.md`).

Write down the computer and OS you used at the top of the results file, and the time you ran the round.

---

## Part A (owner: C)

### 1. Four kinds of users, registration, login and logout (spec: 4 user types; SR-09, SR-10, SR-12)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-1.1 | Open `/` without logging in. | Nav shows Catalog, My shelf, Log in. No Account or Manage store. | |
| A-1.2 | Log in → **New here?** Register `test1` / name / `secret1`. | Lands on Account as **member** with $0.00, 0 warnings. | |
| A-1.3 | Register `test1` again. | Refused: username taken. Nothing changes in `data/users.json`. | |
| A-1.4 | Register with a 3-character password, and with an empty username. | Clear error each time, no account created. | |
| A-1.5 | Log out, log in as `test1` with password. Then a wrong password. | First works; second says the password is wrong. | |
| A-1.6 | Log in as `sam` (password and demo button). | Refused: account suspended. | |
| A-1.7 | As a visitor, type `/admin` and `/account` in the address bar. | `/admin` is refused (403); `/account` sends you to log in. | |
| A-1.8 | Log in as `alice`, type `/admin`. | Refused (403). | |
| A-1.9 | Log in as `admin`. | Nav shows Manage store, no Account. Header says "manager". | |

### 2. Top 3 on the home page (spec: personalised for RC/VC, most purchased + browsed for SU/VS; SR-18)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-2.1 | Visitor opens `/`. | Exactly 3 books labelled **most read this month**: Pride and Prejudice, Frankenstein, Sherlock Holmes. | |
| A-2.2 | Log in as `admin`. | Same popular top 3. | |
| A-2.3 | Log in as `alice`. | Label says **picked for you**; includes Around the World in Eighty Days and Dr. Jekyll and Mr. Hyde; none of the books she owns. | |
| A-2.4 | As `alice`, open three Science books, go back home. | The picks shift toward Science (views count). | |
| A-2.5 | New member `test1` (no history) opens `/`. | Still 3 books (popular ones fill the gap), no error. | |

### 3. Chat box by role (spec: VS < RC < VC < SU; RAG first, then LLM, and say which; SR-14 to SR-16)

Use the **ask the clerk** tab. Every reply must carry one label: **Answered from store files (RAG)**, **Answered by the LLM**, or **Declined**.

| ID | As | Ask | Expected | Result |
|---|---|---|---|---|
| A-3.1 | visitor | `What are your opening hours?` | RAG, cites `hours-and-policies.md` with a match score. | |
| A-3.2 | visitor | `Can I get a refund?` | RAG. | |
| A-3.3 | visitor | `Who wrote Frankenstein?` | LLM, correct answer (Mary Shelley). | |
| A-3.4 | visitor | `What was the store revenue this month?` | Declined (finance is manager-only). | |
| A-3.5 | alice | `What is my balance and what have I bought?` | LLM with her own facts: $66.00 and her three books. | |
| A-3.6 | alice | `What is Victor's balance?` | Declined (other customers). | |
| A-3.7 | victor | `How much have I saved as a VIP?` | LLM with his discount and savings; more than alice would get. | |
| A-3.8 | admin | `What was the revenue from book sales and how much in fines?` | LLM with the finance report ($104.80 and $7.00 on a fresh seed). | |
| A-3.9 | admin | `Which customers are suspended?` | Sam Okafor. | |
| A-3.10 | admin | `What is on the no-order list?` | Calculus Made Easy. | |
| A-3.11 | admin | `How do I become a VIP?` | RAG (store files work for every role). | |
| A-3.12 | anyone | Send an empty message, then a 3,000-character message. | Empty is ignored or refused; long one is refused or answered without a crash. | |

### 4. Face login (spec: RC/VC/SU log in with face and/or voice, YOLO-based; SR-11, SR-21)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-4.1 | With the face service running, `alice` → Account → **Enrol my face** → **Take 20 pictures**. | "training..." then "Your face is enrolled". | |
| A-4.2 | Log out → **Log in with my face**, look at the camera. | Logged in as Alice, confidence shown. | |
| A-4.3 | Someone else tries, or cover the camera. | "We didn't recognise you (best guess N% sure...)". Not logged in. | |
| A-4.4 | Enrol a second person (`victor`), then each logs in by face. | Each gets their own account, never the other's. Try 5 times each and write down the hit rate. | |
| A-4.5 | Stop the face service, try face login. | Clear "face service is not running" message; password login still works. | |
| A-4.6 | Deny camera permission in the browser and try again. | Clear message, no crash. | |
| A-4.7 | Suspend a face-enrolled user (make bob buy something) and try his face. | Refused: suspended. | |

### 5. SU adds a book (spec: simple GUI for SU to input new books; SR-22)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-5.1 | `admin` → Manage store → Add a book, year empty, then year `abc`, then price `-3`. | Clear error each time; nothing saved. | |
| A-5.2 | Add *The Secret Garden*, Frances Hodgson Burnett, Children's, 1911, 9.50, a description, no cover. | Saved; **See it** opens the page with a generated cloth cover. | |
| A-5.3 | Add another book with an uploaded JPG cover. | Cover shows on its page and in the catalog. | |
| A-5.4 | Upload a non-image (a `.txt` renamed `.jpg`, or a PDF) as the cover. | Refused with a message, or handled without breaking the page. | |
| A-5.5 | New book appears in the catalog under its category and in keyword search. | Yes. | |

### 6. Browse and search (spec: by category, author, time; keywords and/or pictures; SR-17)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-6.1 | Catalog → category **Science**. | Only Science books. | |
| A-6.2 | Author **H. G. Wells**. | Only his books. | |
| A-6.3 | Years 1800 to 1850. | Only books in that range. Try from > to (1900 to 1800): sensible result, no crash. | |
| A-6.4 | Keyword `whale`. | Moby-Dick. | |
| A-6.5 | Keyword `zzzz`. | "No books match that search..." | |
| A-6.6 | Combine: category Literature + keyword `pride`. | Pride and Prejudice only. | |
| A-6.7 | **Search by picture**: upload `static/covers/36.jpg`. | "the AI saw: ..." and The War of the Worlds first of 3. | |
| A-6.8 | Picture search with `static/covers/345.jpg`. | Dracula first. | |
| A-6.9 | Picture search with a phone photo of a printed page or a figure from inside a book. | 3 results, the description makes sense. (Spec says "cover page or internal figures".) | |
| A-6.10 | Picture search with Ollama stopped. | "The AI assistant is not running..." and keyword search still works. | |

---

## Part B (owner: D)

### 7. Money, fines and suspension (spec: balance, $1 fine, negative → suspended, SU reopens with positive money; SR-07, SR-12, SR-23)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-7.1 | `victor` → Account → deposit `-5`, `0`, `abc`, `10001`. | Each refused with a message; balance unchanged. | |
| B-7.2 | Deposit `20`. | Accepted; balance $114.20; shows in the history. | |
| B-7.3 | `victor` opens any book. | Price struck through, **your VIP price** = 90%. | |
| B-7.4 | `victor` buys it. | Charged the VIP price; balance drops by exactly that. | |
| B-7.5 | `bob` ($0.50) buys Pride and Prejudice. | Rejected; "$1 fine was charged, your balance is now -$0.50, and your account is suspended"; logged out. | |
| B-7.6 | Log in as `bob`. | Refused, suspended. | |
| B-7.7 | `admin` → Customers. | bob and sam highlighted as suspended. **Reopen** on sam refused: balance must be above $0. | |
| B-7.8 | `admin` deposits `5` for sam → Reopen. | Reopened; `sam` can log in. | |
| B-7.9 | A member with $5 tries a $9 book (no negative balance afterwards: e.g. deposit $5 into `test1`, then buy). | Rejected, $1 fine, balance $4, **not** suspended. | |
| B-7.10 | `admin` tries to buy a book. | Refused: the manager account cannot buy. | |
| B-7.11 | Visitor clicks Buy. | Asked to log in. | |

### 8. Ratings, comments and order lists (spec: anyone rates 1-5 with comments, buyers weigh more, >3 ratings with avg <2 → no-order, >4 → to-order)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-8.1 | Visitor opens Pride and Prejudice. | Weighted average, **on the to-order list**, buyers' reviews first with **✓ verified purchase**. | |
| B-8.2 | Visitor rates Moby-Dick 1 star, `Too long.` | Review shown by "Visitor"; book now **on the no-order list**. | |
| B-8.3 | Same visitor rates it again 2 stars. | Replaces the old review (one per person per book). | |
| B-8.4 | Submit a review with no stars. | "Choose between 1 and 5 stars." | |
| B-8.5 | Submit a 2,001-character comment. | "Please keep comments under 2000 characters." | |
| B-8.6 | `admin` → Order lists. | Pride and Prejudice (to-order); Calculus Made Easy and Moby-Dick (no-order). | |
| B-8.7 | Check the weighting: `victor` (bought Pride and Prejudice) rates it 1 star. | The average drops by more than a non-buyer's 1 star would (buyer counts double). | |
| B-8.8 | A book with exactly 3 ratings averaging 1. | **Not** on the no-order list (needs more than 3). | |

### 9. Taboo words and warnings (spec: SU keeps the list; taboo → `*`; >3 taboo words blocks the comment and gives 1 warning; RC >2 warnings suspended; VC demoted)

Seeded list: `crap, dang, darn, heck, stupid`.

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-9.1 | `alice` posts 4 stars `Darn good fun, what the heck.` | Posted as `* good fun, what the *.`, "2 words replaced by *". | |
| B-9.2 | `alice` posts exactly 3 taboo words. | Posted with 3 `*`, not blocked. | |
| B-9.3 | `alice` posts `DARN darn Darn darn` (4 occurrences, 1 word). | Blocked (every occurrence counts, case ignored), 1 warning. | |
| B-9.4 | `alice` posts `darning` and `heckle`. | Not censored (whole words only). | |
| B-9.5 | `wendy` (2 warnings) posts `darn heck darn stupid book`. | Blocked, warning 3, **suspended**, logged out. | |
| B-9.6 | `victor` posts a blocked comment 3 times. | Third time: no longer VIP, warnings reset. Account shows member, no discount. | |
| B-9.7 | After B-9.6, `victor` buys one more book. | He is **not** promoted straight back to VIP (fixed in PR #2). | |
| B-9.8 | Visitor posts 4 taboo words. | Blocked, no warning (no account). | |
| B-9.9 | `admin` → Taboo words: add `blimey`, add `darn` again, add empty, remove `blimey`. | Added; duplicate refused; empty refused; removed. | |
| B-9.10 | After adding `blimey`, `alice` posts `blimey`. | Censored to `*`. | |

### 10. VIP promotion (spec: RC with more than 3 purchases or more than $200 paid → VC, 10% off every purchase)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-10.1 | `alice` (3 purchases) buys a book she doesn't own. | **Congratulations!** Header says VIP member. | |
| B-10.2 | `alice` opens another book. | **Your VIP price**, 10% off; Account says 10% off. | |
| B-10.3 | New member deposits $250, buys 1 book of $9.50. | Still RC (1 purchase, $9.50 paid). | |
| B-10.4 | Same member keeps buying until total paid passes $200 with 3 or fewer purchases if possible, or count passes 3. | Promoted on the purchase that crosses the line, not before. | |
| B-10.5 | `alice`'s Account before promotion shows how many purchases / dollars are left. | Numbers match the rule. | |

### 11. RAG versus LLM (spec: check local files first, say "RAG"; otherwise LLM, say "LLM")

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-11.1 | Ask 5 store questions (hours, refunds, VIP, team, about the store). | All RAG, score ≥ 0.6, file name shown. | |
| B-11.2 | Ask 5 general book questions. | All LLM, labelled as such. | |
| B-11.3 | Edit `data/store_info/hours-and-policies.md` (change hours), save, ask again. | New hours, no restart. Undo the edit afterwards. | |
| B-11.4 | Add a new file `data/store_info/events.md` with a book club date, ask about it. | RAG from `events.md`. Delete the file afterwards. | |
| B-11.5 | Stop Ollama, ask anything. | "The AI assistant is not running..." and the rest of the store works. | |

### 12. Creative feature: bookshelf and reading journal (SR-24 to SR-26)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-12.1 | Visitor → My shelf. | Note: nothing is kept after the tab closes. | |
| B-12.2 | Add Dracula to Want to read, move to Reading, then Finished. | Moves between shelves. | |
| B-12.3 | Journal: pick Dracula, write 2 sentences, Save entry. | Entry appears with date. | |
| B-12.4 | **Ask for a reflection question**. | One question appears ("think about: ..."), about what was written. | |
| B-12.5 | Visitor closes the tab and reopens. | Shelf and journal are gone. | |
| B-12.6 | `alice` → My shelf. | Her saved shelf and Moby-Dick entry are there. Add a question, log out, log in: still there (`data/shelves.json`). | |
| B-12.7 | Log in as `victor`. | He cannot see alice's journal anywhere; journal entries never appear on book pages. | |
| B-12.8 | From a book page, **Put it on my shelf**. | Added to Want to read. | |
| B-12.9 | Save an empty journal entry. | Refused or ignored, no crash. | |

---

## Part S: stress and failure tests (owner: E)

| ID | Steps | Expected | Result |
|---|---|---|---|
| S-1 | **Double-click** Buy as `victor` as fast as possible, 5 times on different books in separate tabs. | Balance = start − sum of charges − fines, exactly. Check `data/users.json` against `data/ledger.json`. (This found a real bug on Dec 8: ten purchases sent at once only charged once. Fixed in the logo PR; please confirm.) | |
| S-2 | Same with Deposit: submit `10` in 5 tabs at once. | Balance goes up by exactly $50. | |
| S-3 | Post 20 reviews in a row quickly on different books as `alice`. | All saved, page stays responsive. | |
| S-4 | Ask the chat 10 questions back to back without waiting. | Every one gets an answer or a clear "busy" message; nothing hangs forever. Note the slowest time. | |
| S-5 | Paste 50,000 characters into a comment and into the chat. | Refused politely; server still up. | |
| S-6 | Use `<script>alert(1)</script>` and `' OR 1=1 --` as a comment, a book title, a username and a chat message. | Shown as plain text; no popup; nothing breaks. | |
| S-7 | Unicode: comment `Très bien 👍 日本語`, book title with accents. | Saved and shown correctly. | |
| S-8 | Upload a 20 MB image to picture search and as a cover. | Refused or handled; server still up. | |
| S-9 | Stop `npm run dev` and start it again. | Everything saved is still there (SR-08); sessions survive or you are asked to log in again cleanly. | |
| S-10 | Delete `data/embeddings.json`, ask a store question. | Cache rebuilt; RAG still works. | |
| S-11 | Open the site in two browsers: suspend `alice` in one (admin side, or make her get fined to negative), click around as `alice` in the other. | Her next click treats her as logged out. | |
| S-12 | Stop the face service in the middle of enrolment. | Clear error, nothing half-saved breaks later logins. | |
| S-13 | Phone or narrow window (390 px). | Every page usable; nav wraps; logo visible. | |
| S-14 | Run `npm run build && npm run preview` (production build). | Builds with no errors; site runs on the preview port. | |
| S-15 | Fresh clone into a new folder on a different laptop and follow only the README. | Works start to finish. Time it. | |
