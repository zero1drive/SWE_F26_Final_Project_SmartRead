# Smoke test results: Part B, round 1

Result key: `PASS`, `FAIL #<issue>`, or `SKIP (reason)`.

### 7. Money, fines and suspension (spec: balance, $1 fine, negative → suspended, SU reopens with positive money; SR-07, SR-12, SR-23)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-7.1 | `victor` → Account → deposit `-5`, `0`, `abc`, `10001`. | Each refused with a message; balance unchanged. | PASS |
| B-7.2 | Deposit `20`. | Accepted; balance $114.20; shows in the history. | PASS |
| B-7.3 | `victor` opens any book. | Price struck through, **your VIP price** = 90%. | PASS |
| B-7.4 | `victor` buys it. | Charged the VIP price; balance drops by exactly that. | PASS |
| B-7.5 | `bob` ($0.50) buys Pride and Prejudice. | Rejected; "$1 fine was charged, your balance is now -$0.50, and your account is suspended"; logged out. | PASS |
| B-7.6 | Log in as `bob`. | Refused, suspended. | PASS |
| B-7.7 | `admin` → Customers. | bob and sam highlighted as suspended. **Reopen** on sam refused: balance must be above $0. | PASS |
| B-7.8 | `admin` deposits `5` for sam → Reopen. | Reopened; `sam` can log in. | PASS |
| B-7.9 | A member with $5 tries a $9 book (no negative balance afterwards: e.g. deposit $5 into `test1`, then buy). | Rejected, $1 fine, balance $4, **not** suspended. | PASS |
| B-7.10 | `admin` tries to buy a book. | Refused: the manager account cannot buy. | PASS |
| B-7.11 | Visitor clicks Buy. | Asked to log in. | PASS |

### 8. Ratings, comments and order lists (spec: anyone rates 1-5 with comments, buyers weigh more, >3 ratings with avg <2 → no-order, >4 → to-order)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-8.1 | Visitor opens Pride and Prejudice. | Weighted average, **on the to-order list**, buyers' reviews first with **✓ verified purchase**. | PASS |
| B-8.2 | Visitor rates Moby-Dick 1 star, `Too long.` | Review shown by "Visitor"; book now **on the no-order list**. | PASS |
| B-8.3 | Same visitor rates it again 2 stars. | Replaces the old review (one per person per book). | PASS |
| B-8.4 | Submit a review with no stars. | "Choose between 1 and 5 stars." | PASS |
| B-8.5 | Submit a 2,001-character comment. | "Please keep comments under 2000 characters." | PASS |
| B-8.6 | `admin` → Order lists. | Pride and Prejudice (to-order); Calculus Made Easy and Moby-Dick (no-order). | PASS |
| B-8.7 | Check the weighting: `victor` (bought Pride and Prejudice) rates it 1 star. | The average drops by more than a non-buyer's 1 star would (buyer counts double). | PASS |
| B-8.8 | A book with exactly 3 ratings averaging 1. | **Not** on the no-order list (needs more than 3). | PASS |

### 9. Taboo words and warnings (spec: SU keeps the list; taboo → `*`; >3 taboo words blocks the comment and gives 1 warning; RC >2 warnings suspended; VC demoted)

Seeded list: `crap, dang, darn, heck, stupid`.

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-9.1 | `alice` posts 4 stars `Darn good fun, what the heck.` | Posted as `* good fun, what the *.`, "2 words replaced by *". | PASS |
| B-9.2 | `alice` posts exactly 3 taboo words. | Posted with 3 `*`, not blocked. | PASS |
| B-9.3 | `alice` posts `DARN darn Darn darn` (4 occurrences, 1 word). | Blocked (every occurrence counts, case ignored), 1 warning. | PASS |
| B-9.4 | `alice` posts `darning` and `heckle`. | Not censored (whole words only). | PASS |
| B-9.5 | `wendy` (2 warnings) posts `darn heck darn stupid book`. | Blocked, warning 3, **suspended**, logged out. | PASS |
| B-9.6 | `victor` posts a blocked comment 3 times. | Third time: no longer VIP, warnings reset. Account shows member, no discount. | PASS |
| B-9.7 | After B-9.6, `victor` buys one more book. | He is **not** promoted straight back to VIP (fixed in PR #2). | PASS |
| B-9.8 | Visitor posts 4 taboo words. | Blocked, no warning (no account). | PASS |
| B-9.9 | `admin` → Taboo words: add `blimey`, add `darn` again, add empty, remove `blimey`. | Added; duplicate refused; empty refused; removed. | PASS |
| B-9.10 | After adding `blimey`, `alice` posts `blimey`. | Censored to `*`. | PASS |

### 10. VIP promotion (spec: RC with more than 3 purchases or more than $200 paid → VC, 10% off every purchase)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-10.1 | `alice` (3 purchases) buys a book she doesn't own. | **Congratulations!** Header says VIP member. | PASS |
| B-10.2 | `alice` opens another book. | **Your VIP price**, 10% off; Account says 10% off. | PASS |
| B-10.3 | New member deposits $250, buys 1 book of $9.50. | Still RC (1 purchase, $9.50 paid). | PASS |
| B-10.4 | Same member keeps buying until total paid passes $200 with 3 or fewer purchases if possible, or count passes 3. | Promoted on the purchase that crosses the line, not before. | PASS |
| B-10.5 | `alice`'s Account before promotion shows how many purchases / dollars are left. | Numbers match the rule. | PASS |

### 11. RAG versus LLM (spec: check local files first, say "RAG"; otherwise LLM, say "LLM")

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-11.1 | Ask 5 store questions (hours, refunds, VIP, team, about the store). | All RAG, score ≥ 0.6, file name shown. | PASS |
| B-11.2 | Ask 5 general book questions. | All LLM, labelled as such. | PASS |
| B-11.3 | Edit `data/store_info/hours-and-policies.md` (change hours), save, ask again. | New hours, no restart. Undo the edit afterwards. | PASS |
| B-11.4 | Add a new file `data/store_info/events.md` with a book club date, ask about it. | RAG from `events.md`. Delete the file afterwards. | PASS |
| B-11.5 | Stop Ollama, ask anything. | "The AI assistant is not running..." and the rest of the store works. | PASS |

### 12. Creative feature: bookshelf and reading journal (SR-24 to SR-26)

| ID | Steps | Expected | Result |
|---|---|---|---|
| B-12.1 | Visitor → My shelf. | Note: nothing is kept after the tab closes. | PASS |
| B-12.2 | Add Dracula to Want to read, move to Reading, then Finished. | Moves between shelves. | PASS |
| B-12.3 | Journal: pick Dracula, write 2 sentences, Save entry. | Entry appears with date. | PASS |
| B-12.4 | **Ask for a reflection question**. | One question appears ("think about: ..."), about what was written. | PASS |
| B-12.5 | Visitor closes the tab and reopens. | Shelf and journal are gone. | PASS |
| B-12.6 | `alice` → My shelf. | Her saved shelf and Moby-Dick entry are there. Add a question, log out, log in: still there (`data/shelves.json`). | PASS |
| B-12.7 | Log in as `victor`. | He cannot see alice's journal anywhere; journal entries never appear on book pages. | PASS |
| B-12.8 | From a book page, **Put it on my shelf**. | Added to Want to read. | PASS |
| B-12.9 | Save an empty journal entry. | Refused or ignored, no crash. | PASS |
