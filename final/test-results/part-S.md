## Part S: stress and failure tests results, round 1

Tester: Sabrina
Computer and OS: Surface Laptop Go 3, Windows 11
Date and Time: Wed Dec 9, 2026, 11:00 PM

Result key: `PASS`, `FAIL #<issue>`, or `SKIP (reason)`.

| ID | Steps | Expected | Result |
|---|---|---|---|
| S-1 | **Double-click** Buy as `victor` as fast as possible, 5 times on different books in separate tabs. | Balance = start − sum of charges − fines, exactly. Check `data/users.json` against `data/ledger.json`. (This found a real bug on Dec 8: ten purchases sent at once only charged once. Fixed in the logo PR; please confirm.) | PASS (start $94.20 > purchase Moby-Dick 5 times (total: $63, balance: $31.20) > purchase The Voyage of the Beagle 2 times (total: $23.40, balance: $7.80) > attempt to purchase 8 more times (fines: $8, balance: -$0.20) > account suspended > users.json, ledger.json agree, note: does not allow to purchase after account suspended) |
| S-2 | Same with Deposit: submit `10` in 5 tabs at once. | Balance goes up by exactly $50. | PASS (start: $94.20, end: $144.20 (+$50) > users.json, ledger.json agree) |
| S-3 | Post 20 reviews in a row quickly on different books as `alice`. | All saved, page stays responsive. | PASS (comments are saved and page remains responsive, reviews.json is updates accurately) |
| S-4 | Ask the chat 10 questions back to back without waiting. | Every one gets an answer or a clear "busy" message; nothing hangs forever. Note the slowest time. | PASS (message: "The AI model took too long to answer. Try again in a moment," but chatbot successfully provides a response to each question, slowest time: 2m40s)|
| S-5 | Paste 50,000 characters into a comment and into the chat. | Refused politely; server still up. | PASS ("That question is too long; please keep it under 1000 characters", "Please keep comments under 2000 characters.") |
| S-6 | Use `<script>alert(1)</script>` and `' OR 1=1 --` as a comment, a book title, a username and a chat message. | Shown as plain text; no popup; nothing breaks. | PASS (shown as plain text, no popup, nothing breaks. chatbot responds accordingly) |
| S-7 | Unicode: comment `Très bien 👍 日本語`, book title with accents. | Saved and shown correctly. | PASS (saved and shown correctly) |
| S-8 | Upload a 20 MB image to picture search and as a cover. | Refused or handled; server still up. | PASS (refused/handled, "That image is over 8 MB; try a smaller one."; server still up) |
| S-9 | Stop `npm run dev` and start it again. | Everything saved is still there (SR-08); sessions survive or you are asked to log in again cleanly. | PASS (everything saved is still there, sessions survive) |
| S-10 | Delete `data/embeddings.json`, ask a store question. | Cache rebuilt; RAG still works. | PASS (Cache rebuilt; RAG still works) |
| S-11 | Open the site in two browsers: suspend `alice` in one (admin side, or make her get fined to negative), click around as `alice` in the other. | Her next click treats her as logged out. | PASS (`alice` gets suspended > next click is logged out) |
| S-12 | Stop the face service in the middle of enrollment. | Clear error, nothing half-saved breaks later logins. | PASS ("Already training; try again in a minute.") |
| S-13 | Phone or narrow window (390 px). | Every page usable; nav wraps; logo visible. | PASS (page is responsive) |
| S-14 | Run `npm run build && npm run preview` (production build). | Builds with no errors; site runs on the preview port. | PASS (build is successful and site runs smoothly on preview port) |
| S-15 | Fresh clone into a new folder on a different laptop and follow only the README. | Works start to finish. Time it. | PASS (time: 20m42s) |
