# Smoke test results: Part A, round 1

Result key: `PASS`, `FAIL #<issue>`, or `SKIP (reason)`.

### 1. Four kinds of users, registration, login and logout (spec: 4 user types; SR-09, SR-10, SR-12)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-1.1 | Open `/` without logging in. | Nav shows Catalog, My shelf, Log in. No Account or Manage store. | PASS |
| A-1.2 | Log in → **New here?** Register `test1` / name / `secret1`. | Lands on Account as **member** with $0.00, 0 warnings. | PASS |
| A-1.3 | Register `test1` again. | Refused: username taken. Nothing changes in `data/users.json`. | PASS |
| A-1.4 | Register with a 3-character password, and with an empty username. | Clear error each time, no account created. | PASS |
| A-1.5 | Log out, log in as `test1` with password. Then a wrong password. | First works; second says the password is wrong. | PASS |
| A-1.6 | Log in as `sam` (password and demo button). | Refused: account suspended. | PASS |
| A-1.7 | As a visitor, type `/admin` and `/account` in the address bar. | `/admin` is refused (403); `/account` sends you to log in. | PASS |
| A-1.8 | Log in as `alice`, type `/admin`. | Refused (403). | PASS |
| A-1.9 | Log in as `admin`. | Nav shows Manage store, no Account. Header says "manager". | PASS |

### 2. Top 3 on the home page (spec: personalised for RC/VC, most purchased + browsed for SU/VS; SR-18)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-2.1 | Visitor opens `/`. | Exactly 3 books labelled **most read this month**: Pride and Prejudice, Frankenstein, Sherlock Holmes. | PASS |
| A-2.2 | Log in as `admin`. | Same popular top 3. | PASS |
| A-2.3 | Log in as `alice`. | Label says **picked for you**; includes Around the World in Eighty Days and Dr. Jekyll and Mr. Hyde; none of the books she owns. | PASS |
| A-2.4 | As `alice`, open three Science books, go back home. | The picks shift toward Science (views count). | PASS |
| A-2.5 | New member `test1` (no history) opens `/`. | Still 3 books (popular ones fill the gap), no error. | PASS |

### 3. Chat box by role (spec: VS < RC < VC < SU; RAG first, then LLM, and say which; SR-14 to SR-16)

Use the **ask the clerk** tab. Every reply must carry one label: **Answered from store files (RAG)**, **Answered by the LLM**, or **Declined**.

| ID | As | Ask | Expected | Result |
|---|---|---|---|---|
| A-3.1 | visitor | `What are your opening hours?` | RAG, cites `hours-and-policies.md` with a match score. | PASS |
| A-3.2 | visitor | `Can I get a refund?` | RAG. | PASS |
| A-3.3 | visitor | `Who wrote Frankenstein?` | LLM, correct answer (Mary Shelley). | PASS |
| A-3.4 | visitor | `What was the store revenue this month?` | Declined (finance is manager-only). | PASS |
| A-3.5 | alice | `What is my balance and what have I bought?` | LLM with her own facts: $66.00 and her three books. | PASS |
| A-3.6 | alice | `What is Victor's balance?` | Declined (other customers). | PASS |
| A-3.7 | victor | `How much have I saved as a VIP?` | LLM with his discount and savings; more than alice would get. | PASS |
| A-3.8 | admin | `What was the revenue from book sales and how much in fines?` | LLM with the finance report ($104.80 and $7.00 on a fresh seed). | PASS |
| A-3.9 | admin | `Which customers are suspended?` | Sam Okafor. | PASS |
| A-3.10 | admin | `What is on the no-order list?` | Calculus Made Easy. | PASS |
| A-3.11 | admin | `How do I become a VIP?` | RAG (store files work for every role). | PASS |
| A-3.12 | anyone | Send an empty message, then a 3,000-character message. | Empty is ignored or refused; long one is refused or answered without a crash. | PASS |

### 4. Face login (spec: RC/VC/SU log in with face and/or voice, YOLO-based; SR-11, SR-21)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-4.1 | With the face service running, `alice` → Account → **Enrol my face** → **Take 20 pictures**. | "training..." then "Your face is enrolled". | PASS |
| A-4.2 | Log out → **Log in with my face**, look at the camera. | Logged in as Alice, confidence shown. | PASS |
| A-4.3 | Someone else tries, or cover the camera. | "We didn't recognise you (best guess N% sure...)". Not logged in. | PASS |
| A-4.4 | Enrol a second person (`victor`), then each logs in by face. | Each gets their own account, never the other's. Try 5 times each and write down the hit rate. | PASS (5/5) |
| A-4.5 | Stop the face service, try face login. | Clear "face service is not running" message; password login still works. | PASS |
| A-4.6 | Deny camera permission in the browser and try again. | Clear message, no crash. | PASS |
| A-4.7 | Suspend a face-enrolled user (make bob buy something) and try his face. | Refused: suspended. | PASS |

### 5. SU adds a book (spec: simple GUI for SU to input new books; SR-22)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-5.1 | `admin` → Manage store → Add a book, year empty, then year `abc`, then price `-3`. | Clear error each time; nothing saved. | PASS |
| A-5.2 | Add *The Secret Garden*, Frances Hodgson Burnett, Children's, 1911, 9.50, a description, no cover. | Saved; **See it** opens the page with a generated cloth cover. | PASS |
| A-5.3 | Add another book with an uploaded JPG cover. | Cover shows on its page and in the catalog. | PASS |
| A-5.4 | Upload a non-image (a `.txt` renamed `.jpg`, or a PDF) as the cover. | Refused with a message, or handled without breaking the page. | PASS |
| A-5.5 | New book appears in the catalog under its category and in keyword search. | Yes. | PASS |

### 6. Browse and search (spec: by category, author, time; keywords and/or pictures; SR-17)

| ID | Steps | Expected | Result |
|---|---|---|---|
| A-6.1 | Catalog → category **Science**. | Only Science books. | PASS |
| A-6.2 | Author **H. G. Wells**. | Only his books. | PASS |
| A-6.3 | Years 1800 to 1850. | Only books in that range. Try from > to (1900 to 1800): sensible result, no crash. | PASS |
| A-6.4 | Keyword `whale`. | Moby-Dick. | PASS |
| A-6.5 | Keyword `zzzz`. | "No books match that search..." | PASS |
| A-6.6 | Combine: category Literature + keyword `pride`. | Pride and Prejudice only. | PASS |
| A-6.7 | **Search by picture**: upload `static/covers/36.jpg`. | "the AI saw: ..." and The War of the Worlds first of 3. | PASS |
| A-6.8 | Picture search with `static/covers/345.jpg`. | Dracula first. | PASS |
| A-6.9 | Picture search with a phone photo of a printed page or a figure from inside a book. | 3 results, the description makes sense. (Spec says "cover page or internal figures".) | PASS |
| A-6.10 | Picture search with Ollama stopped. | "The AI assistant is not running..." and keyword search still works. | PASS |
