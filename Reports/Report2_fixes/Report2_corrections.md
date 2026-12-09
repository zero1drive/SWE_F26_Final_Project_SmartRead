---
title: "SmartRead Design Report v2.1: corrections to paste into Report 2"
---

This file collects every correction from the 8 Dec review of `_Group_Z_Report_2.pdf`. Each part says **where** it goes in the report and gives the **replacement text**. Everything matches the code on this branch. Money is always in **dollars**. Rendered diagrams are in `diagrams/` (white background, the professor's notation), and each `.mmd` file can be edited at <https://mermaid.live>.

Also update the revision table: `08/Dec/2026 | 2.1 | Fixed contradictions between scenarios, pseudo-code and code; added login, registration, logout and view logging; redrew UC-07 to UC-11 diagrams | Group Z`.

# 1. Introduction

## 1.1 Overview: add this paragraph after "...face login uses a small local face-recognition service."

SmartRead runs only on the user's own computer. The SvelteKit app and the Python face service both listen on `localhost`, and nothing is reachable from the internet, so the system still meets SR-19 (no server and no paid service). We chose a browser interface over a desktop window because the camera API, image upload and chat box work the same way on every operating system. Voice login was not built. The specification allows face *and/or* voice, and we chose face.

## 1.2 Overall picture: replace the diagram and the text under it

**Diagram:** use `diagrams/overall_collaboration.png`.

**Text:** the diagram uses the notation from the Week 11 notes: a stick figure is a user, a circle with a T-bar is an I/O (boundary) class, a circle with an arrow on top is a control class, and a circle on a line is a data store class. Labels name the data passed between classes.

- **I/O classes:** *Web Pages* (Home, Catalog, Book, Account, Manage Store, My Shelf, Log in), *Chat Box*, *Camera*, plus two external I/O classes, the *Face Service* (YOLO classifier) and the *Ollama LLM*.
- **Control classes (seven):** *Session / Login Control* (UC-04, S-1 to S-5), *Recommendation Control* (UC-01, UC-02), *Catalog Control* (UC-05, UC-06), *Purchase Control* (UC-07, UC-14), *Review Control* (UC-08 to UC-13), *Chat Control* (UC-03, UC-15 to UC-17) and *Shelf Control* (UC-18).
- **Data store classes:** *User DB* (`users.json`, `sessions.json`), *Book DB* (`books.json`), *Ledger DB* (`ledger.json`), *View DB* (`views.json`), *Review + Taboo DB* (`reviews.json`, `taboo.json`), *Shelf DB* (`shelves.json`) and *Store Info DB* (`data/store_info/*.md` and `embeddings.json`).

Every control class checks the user's role through Session / Login Control before it acts. Business rules live in one module (`rules.ts`), so a rule such as the $1 fine or the 10% VIP discount changes in exactly one place.

## 1.3 Shared scenarios (new subsection; the report already refers to S-1 and S-3)

| ID | Name | What happens | Pseudo-code |
|---|---|---|---|
| S-1 | Session check | On every request, the session cookie is looked up in `sessions.json` and the user in `users.json`. A suspended or unknown user is treated as a visitor, so a customer suspended mid-session loses member access at their next click. | `handle` |
| S-2 | Register | A visitor creates an account with a username, name and password. The account starts as an RC with $0, no warnings, and not suspended. | `register` |
| S-3 | Password login | Used to enrol a face the first time, and as the fallback when the camera or face service is unavailable (SR-21). Face login (UC-04) is the main login. | `login` |
| S-4 | Log out | The session token is deleted and the cookie cleared. | `logout` |
| S-5 | Record a view | Opening a book page records one view (time, book, username or null), which feeds UC-01 and UC-02. | `recordView` |

# 2. Use cases

## 2.4 UC-04: rename the title

**"UC-04 Log in with face"**. Replace exceptional scenario 12 with: *"Password login (S-3) is the fallback when face login cannot be used, and the way to enrol a face the first time. Voice login was not built; the specification allows face and/or voice."*

## 2.7 UC-07: retype exceptional scenario E3, message 2 (it is garbled in the PDF)

Message: "Not enough funds: this costs $X and you had $0.50. A $1 fine was charged, your balance is now -$0.50, and your account is suspended. Ask the store manager to reopen it after a deposit."

**Diagram:** replace the state diagram labelled "Petri net" with `diagrams/uc07_petri_net.png`. Places are circles, transitions are black bars, and the token starts in P0 (active account).

## 2.8 UC-08 and 2.9 UC-09: replace the shared sequence diagram

Change the heading "Sequence Diagram" to **"Collaboration diagram"** in both sections. Use `diagrams/uc08_collaboration.png` for UC-08 and `diagrams/uc09_collaboration.png` for UC-09.

## 2.10 UC-10 and 2.11 UC-11: replace the sequence diagrams

Change the headings to **"Collaboration diagram"**. Use `diagrams/uc10_collaboration.png` and `diagrams/uc11_collaboration.png`, and delete the empty "[In ...]" box under UC-11.

## 2.12 UC-12: fix the cross-reference

Normal scenario step 6: "The system returns the moderated comment to **UC-08**, which saves and publishes it."

Add this to the normal scenario: *"Words are matched whole and case-insensitively, and every occurrence counts (two 'darn's count as 2)."*

## 2.13 UC-13: replace the normal and exceptional scenarios

**Normal scenario**

1. UC-12 reports that a comment contains more than 3 taboo words.
2. The comment is blocked: it is not saved or shown.
3. If the author is a visitor, they are told the comment was blocked. Visitors have no account, so no warning is recorded.
4. Otherwise the author's warning count goes up by 1, and the message says how many warnings they now have.
5. If an RC now has more than 2 warnings (the 3rd warning), the account is suspended and the user is logged out at their next click (S-1).
6. If a VC now has more than 2 warnings, they are demoted to RC, their warnings are reset to 0, and the time of the demotion is stored in `demotedAt`.
7. The author is told the outcome.

**Exceptional scenarios**

1. The comment has 3 or fewer taboo words: UC-13 does not run. UC-12 masks the words and the comment is posted without a warning.
2. An RC or VC has 2 or fewer warnings after this one: the comment is blocked and the warning is recorded, but nothing else changes.
3. A suspended account cannot log in (UC-04, S-3), so it cannot post again until the SU reopens it.
4. Saving the user fails: the error page is shown and the warning is not recorded.

## 2.14 UC-14: add to the normal scenario, step 2

"The system checks the customer's purchase count and total spent. **Only purchases after the customer's last demotion (`demotedAt`) count**, so a VIP who was demoted in UC-13 has to earn VIP again instead of getting it back on the next purchase. A purchase is one book bought with one click; the amount is what was actually paid."

## 2.3 UC-03: add the role-permission table (Phase I left it "to be confirmed")

| What the chat can use | VS | RC | VC | SU |
|---|:-:|:-:|:-:|:-:|
| Store files through RAG (hours, policies, team, FAQ) | ✓ | ✓ | ✓ | ✓ |
| General LLM knowledge and the catalog titles | ✓ | ✓ | ✓ | ✓ |
| Own balance, purchases, warnings, VIP progress | | ✓ | ✓ | |
| Own VIP savings, VIP-priced personal picks, the best-rated books with their ratings | | | ✓ | |
| Finance report, sales per book, all customers, to-order and no-order lists | | | | ✓ |
| Another customer's account | | | | ✓ |

Each role gets more than the one before it, as the specification asks. Restricted questions from anyone but the SU are declined before any model is called.

Add this exceptional scenario: *"Personal questions ('What is my balance?') and the SU's finance questions are answered from the user's own records, not from the store files, so they skip RAG. The LLM writes the answer, and it is labelled **'Answered by the LLM, using your account records'** so it is clear the facts came from the bookstore data and not from the model's own knowledge."*

# 3. E-R diagram

- Add `datetime demotedAt "optional, last VIP demotion"` to **USER**.
- Add to the notes: *"EMBEDDING_CACHE holds store-file paragraph vectors (`store:<file>:<n>`, FK to STORE_INFO_FILE) and book vectors for picture search (`book:<id>`, FK to BOOK)."*
- Add to 3.2: *"Derived, never stored: purchase count and total spent (from LEDGER_ENTRY), the weighted average rating and the to-order and no-order lists (from REVIEW and LEDGER_ENTRY), and the finance report."*

# 4. Detailed design: changes to Section 4.1

## 4.1.1 Delete these duplicates

Keep the version on the left and delete the one on the right.

| Keep | Delete |
|---|---|
| `moderate(text, taboo)` (below) | `censor(comment, tabooList)` |
| `addWarning(account, now)` (below) | `blockAndWarn(username, comment)` |
| `purchase`, `shouldPromote`, `purchaseHistory` (below) | `promote(username, ledger)` and the cents-based `purchase` / `validateDeposit` |
| `orderList(ratings)`, `weightedAverage(ratings)` (UC-03 section) | `orderList(reviews)`, `weightedAverage(reviews)` (UC-10 section) |
| `requireSU(locals)` (UC-05 section) | `requireSU(session)` (UC-11 section) |
| the first face `GET(locals)` and `POST(request, locals)` | the second copy printed right after them |

Also change `METHOD ... END METHOD` to `FUNCTION ... END FUNCTION`, and remove every `[TBC]` comment.

## 4.1.2 DataStore (add next to `read`)

```
FUNCTION write(name, value)
    create the folder "data/" if it does not exist
    file ← "data/" + name + ".json"
    replace the contents of file with toJSON(value, indented)
    // an error here (disk full, no permission) reaches SvelteKit's error page
END FUNCTION
```

## 4.1.3 Session / Login Control: S-2, S-3, S-4, S-5

```
FUNCTION startSession(cookies, username)
    token ← newToken()
    sessions ← read("sessions")
    sessions[token] ← username
    write("sessions", sessions)
    cookies.set("session", token, httpOnly, sameSite = lax, path "/", maxAge = 7 days)
END FUNCTION

FUNCTION register(form, cookies)                                    // S-2
    username ← lowercase(trim(form.username))
    name     ← trim(form.name)
    password ← form.password
    IF username does not match ^[a-z0-9][a-z0-9_]{2,19}$ THEN
        RETURN fail("Usernames are 3 to 20 lowercase letters, numbers or underscores, starting with a letter or number.")
    IF length(name) < 1 OR length(name) > 60 THEN RETURN fail("Tell us your name.")
    IF length(password) < 6 THEN RETURN fail("Passwords need at least 6 characters.")
    users ← read("users")
    IF any u IN users has u.username = username THEN RETURN fail("That username is taken.")
    user ← { username, name, passwordHash: hashPassword(password),
             role: "RC", balance: 0, warnings: 0, suspended: false }
    write("users", users + [user])
    startSession(cookies, username)
    REDIRECT to "/account?welcome=1"          // next step: enrol a face (UC-04)
END FUNCTION

FUNCTION login(form, cookies)                                       // S-3
    username ← lowercase(trim(form.username)); password ← form.password
    IF username is empty OR password is empty THEN RETURN fail("Enter your username and password.")
    user ← first u IN read("users") WHERE u.username = username
    IF user = null OR NOT checkPassword(password, user.passwordHash) THEN
        RETURN fail("That username and password do not match.")
    IF user.suspended THEN
        RETURN fail("This account is suspended. Ask the store manager to deposit funds and reopen it.")
    startSession(cookies, user.username)
    REDIRECT to "/"
END FUNCTION

FUNCTION hashPassword(password)
    salt ← 16 random bytes as hex
    RETURN salt + ":" + hex(scrypt(password, salt, 32 bytes))
END FUNCTION

FUNCTION checkPassword(password, stored)
    (salt, hash) ← split stored on ":"
    IF salt or hash is missing THEN RETURN false
    RETURN constantTimeEqual(hash, hex(scrypt(password, salt, 32 bytes)))
END FUNCTION

FUNCTION logout(cookies)                                            // S-4
    token ← cookies.get("session")
    IF token exists THEN
        sessions ← read("sessions"); delete sessions[token]; write("sessions", sessions)
    cookies.delete("session")
    REDIRECT to "/"
END FUNCTION

FUNCTION recordView(bookId, locals)                                 // S-5, POST /book/<id>/view
    IF no b IN read("books") has b.id = bookId THEN RETURN 404 "no such book"
    views ← read("views")
    append { at: now, username: locals.user.username OR null, bookId } TO views
    write("views", views)
    RETURN 204
END FUNCTION
```

## 4.1.4 Business rules (UC-07, UC-12, UC-13, UC-14): replaces the cents-based versions

Constants (all money in dollars): `FINE = 1`, `VC_DISCOUNT = 0.10`, `PROMOTE_AFTER_PURCHASES = 3`, `PROMOTE_AFTER_SPENT = 200`, `TABOO_BLOCK_OVER = 3`, `WARNINGS_LIMIT = 2`, `MAX_DEPOSIT = 10000`. `money(x)` rounds to 2 decimal places.

```
FUNCTION priceFor(role, listPrice)
    IF role = "VC" THEN RETURN money(listPrice × (1 − VC_DISCOUNT))
    RETURN money(listPrice)
END FUNCTION

FUNCTION purchaseHistory(ledger, username, since = none)
    mine ← all e IN ledger WHERE e.username = username AND e.type = "purchase"
                              AND (since = none OR e.at > since)
    RETURN { count: size of mine, spent: money(sum of e.amount FOR e IN mine) }
END FUNCTION

FUNCTION shouldPromote(role, count, spent)
    RETURN role = "RC" AND (count > PROMOTE_AFTER_PURCHASES OR spent > PROMOTE_AFTER_SPENT)
END FUNCTION

FUNCTION purchase(account, listPrice, history)
    // history = purchaseHistory(ledger, account.username, account.demotedAt), BEFORE this purchase
    cost ← priceFor(account.role, listPrice)
    IF cost > account.balance THEN
        balance ← money(account.balance − FINE)
        nowSuspended ← balance < 0
        RETURN { ok: false, account: account with balance, suspended ← account.suspended OR nowSuspended,
                 fined: FINE, suspended: nowSuspended }
    END IF
    after ← account with balance ← money(account.balance − cost)
    promoted ← shouldPromote(after.role, history.count + 1, money(history.spent + cost))
    IF promoted THEN after.role ← "VC"
    RETURN { ok: true, account: after, charged: cost, promoted }
END FUNCTION

FUNCTION buy(bookId, locals)                                         // UC-07 controller
    me ← locals.user
    IF me = null THEN RETURN fail("Log in to buy books.")
    IF me.role = "SU" THEN RETURN fail("The manager account cannot buy books.")
    book ← first b IN read("books") WHERE b.id = bookId
    IF book = null THEN RETURN fail("That book is gone.")
    ledger ← read("ledger")
    result ← purchase(me, book.price, purchaseHistory(ledger, me.username, me.demotedAt))
    write("users", users with me replaced by result.account)
    IF NOT result.ok THEN
        write("ledger", ledger + [{ at: now, username: me.username, type: "fine", amount: result.fined, bookId }])
        RETURN fail(the UC-07 E2 or E3 message)
    END IF
    write("ledger", ledger + [{ at: now, username: me.username, type: "purchase", amount: result.charged, bookId }])
    RETURN { bought: "Bought for $X. Your balance is now $Y.", promoted: result.promoted }
END FUNCTION

FUNCTION validateDeposit(raw)
    amount ← number(raw)
    IF raw is empty OR amount is not a finite number THEN RETURN error "Enter an amount in dollars, like 25 or 12.50."
    IF amount ≤ 0 THEN RETURN error "A deposit has to be more than $0."
    IF amount > MAX_DEPOSIT THEN RETURN error "Deposits are limited to $10000 at a time."
    IF money(amount) ≠ amount THEN RETURN error "Use at most two decimal places."
    RETURN ok(amount)
END FUNCTION

FUNCTION canReopen(account)
    RETURN account.suspended AND account.balance > 0
END FUNCTION

FUNCTION moderate(text, taboo)                                       // UC-12
    words ← non-empty trimmed entries of taboo
    IF words is empty THEN RETURN { count: 0, blocked: false, text }
    pattern ← any of words, as a whole word, case-insensitive
    count ← number of matches of pattern in text            // every occurrence counts
    IF count > TABOO_BLOCK_OVER THEN RETURN { count, blocked: true, text: "" }   // → UC-13
    RETURN { count, blocked: false, text: text with each match replaced by "*" }
END FUNCTION

FUNCTION addWarning(account, now)                                    // UC-13
    warnings ← account.warnings + 1
    IF warnings > WARNINGS_LIMIT AND account.role = "VC" THEN
        RETURN { account: account with role ← "RC", warnings ← 0, demotedAt ← now,
                 suspended: false, demoted: true }
    IF warnings > WARNINGS_LIMIT AND account.role = "RC" THEN
        RETURN { account: account with warnings, suspended ← true, suspended: true, demoted: false }
    RETURN { account: account with warnings, suspended: false, demoted: false }
END FUNCTION

FUNCTION review(bookId, form, locals)                                // UC-08, UC-09 controller
    stars ← validRating(form.stars)
    comment ← trim(form.comment)
    IF stars = null THEN RETURN fail("Choose between 1 and 5 stars.", keep comment)
    IF length(comment) > 2000 THEN RETURN fail("Please keep comments under 2000 characters.")
    IF no b IN read("books") has b.id = bookId THEN RETURN fail("That book is gone.")
    me ← locals.user
    author ← me.username IF me ≠ null ELSE "visitor:" + locals.visitorId
    m ← moderate(comment, read("taboo"))
    IF m.blocked THEN
        IF me = null THEN RETURN fail("Your comment had N words from our taboo list, so it was blocked.")
        w ← addWarning(me, now)
        write("users", users with me replaced by w.account)
        RETURN fail(blocked message + warning count
                    + " ... your account is now suspended." IF w.suspended
                    + " ... you are no longer a VIP member. Your warnings have been reset." IF w.demoted)
    END IF
    reviews ← all r IN read("reviews") EXCEPT (r.bookId = bookId AND r.author = author)
    write("reviews", reviews + [{ at: now, bookId, author, stars, comment: m.text }])
    RETURN "Thanks, your review is up." (with "N words replaced by *" when m.count > 0)
END FUNCTION
```

## 4.1.5 Chat (UC-03): changes to `answer` and `roleContext`

```
// in answer(), after the permission check:
usesAccountData ← restricted OR (user ≠ null AND q is a personal question)
IF NOT usesAccountData THEN try the RAG path (UC-16) as before
...
RETURN { source: "llm", answer: text, score: best, accountData: usesAccountData }
// the chat box shows "Answered by the LLM, using your account records" when accountData is true

// in roleContext(user), for a VC, after the savings line:
picks ← personal(user.username, books, read("views"), ledger, 3).books
add "VIP picks for them: <title> by <author> (VIP price $X); ..."
add "Best-rated books in the store right now: <title> (<average> stars from <n> ratings); ..."

// for an RC:
since ← purchaseHistory(ledger, user.username, user.demotedAt)
add "They become VIP after more than 3 purchases or more than $200 spent"
    + " (counted since their demotion: <since.count> purchases, <since.spent>)" IF user.demotedAt
```
