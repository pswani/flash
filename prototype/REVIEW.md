# Recall prototype review

[Open the standalone prototype](Recall.html) · [Journeys](../docs/requirements/2-user-journeys.md) · [Learning](../docs/requirements/3a-requirements-learning.md) · [Support and release gates](../docs/requirements/3b-requirements-support.md)

**Ready for a usability walkthrough.** R1 remains open. The largest uncertainty is whether a grade made offline on the iPhone reaches the laptop exactly once. The prototype shows what the learner would see at each step. It does not exchange data between devices.

## A five-minute test

1. On **Today**, start review, try an answer, reveal it and choose **Again**. Grade another card **Good**. Undo it, change the wording, regrade and stop. Check the remaining count. On a keyboard use Space, 1, 3, Z and E.
2. Open the [scenario test link](Recall.html?scenarios) and choose **First time here**. Choose **Import cards** and the example workbook. Look for the two problem rows before you confirm. The 13 data rows should give 11 notes and 12 cards. Import again to see the duplicates. Ten cards should be available now.
3. Review three cards, reload, undo the third grade and grade it again. Seven new slots should remain. Check **Insights** for the difference between grades and eligible recall attempts.
4. Open the cloud icon and save an outside copy. Change something, then preview and restore the JSON file. Check the safety copy before leaving the page. Try **Phone and laptop** separately to see why a transfer still needs confirmation.
5. Try **Back after a week**. Choose three cards, grade one and stop. Can you explain what waits until later? Select **Return to my cards** to leave the temporary collection.

The regular link hides the scenario controls. The test link adds **Try scenarios** to the footer outside reviews. The main collection uses browser storage. Scenarios use temporary tab storage when available. Starting another scenario or leaving the demo discards the temporary collection. A downloaded copy remains on disk. Use disposable examples. Opening the local file and visiting localhost can yield separate collections.

## Interruption and readability review

- **UJ-04 and UJ-05**. Try a long answer at 200% size. The grade controls stay in view. Prompts and answers use locally bundled Patrick Hand with system fallbacks. Change appearance after revealing a card, stop, return to Today and resume. The queue and reveal state survive a reload in the same tab when session storage is available. Changing daily limits can remove ineligible cards. Grades remain in the collection.
- **UJ-04**. Choose Again and watch the repeat count. Open More and bury or suspend a card. Undo returns that card and restores the prior grade Undo. The removal Undo lasts until the next change or reload. This follows FR-402.3 for the grade itself. The summary lists missed prompts and the next scheduled review.
- **UJ-02 and UJ-03**. Escape or Close on a changed card offers a choice to keep writing. Duplicate prompts require an explicit choice to keep a copy. Create a deck in the card form or import preview. For a file, the suggested destination uses the filename, matching an existing deck if available. Confirm the destination for each sheet. The preview creates no deck until import. Keep at least one deck as a destination.
- **UJ-07**. The forecast starts today and includes overdue reviews in the first column. Retention shows the approximate rate per hundred and the target. Forecast counts describe scheduled work before daily limits.
- **Still to test**. Observe learners importing their own file and completing a review on a phone. Check assistive technology, real iPhone Safari, and offline phone-to-laptop grade delivery separately.

## Findings from the walkthrough

| Priority | Observation | Change or next test |
|---|---|---|
| High | A second tap on Good could land on Show answer for the following prompt. | Added a guard for repeated taps at the same location. Replayed three double-clicks and checked the backup log (UJ-04.E1). Repeat with a real touch screen. |
| High | After a reload, undo and regrade could end the session early. | Rebuild the eligible queue on undo. The 13-row walkthrough now retains the seven remaining slots after regrading (UJ-04.E2). |
| High | An import could look successful while the duplicate and invalid row were below the visible portion of the list. | Put exceptions first with original row numbers. Keep the confirmation button visible and make the preview keyboard-scrollable (UJ-03.E1–E3). |
| Medium | Long review headings overlapped the sun on a narrow display. Catch-up summaries could show new cards while the learner expected a pause. | Shortened the mobile heading, adjusted contrast and carried the pause into the summary. Test with text enlargement and a learner after an actual gap. |
| Open | A hard-coded interval can make a repeated miss seem fully scheduled. An illustrative retention percentage may be mistaken for measured progress. | Labelled intervals and sample history. Ask the learner what evidence they think the figures represent. Replace samples with the FSRS reference log before using results to make product decisions. |

## Journey coverage

**Interactive** means the primary path changes local state. **Preview** means the flow uses a simplified or staged example. Neither label indicates that every acceptance criterion passed. The table covers all 17 journeys. The requirement inventory below identifies remaining gaps.

| Journey | Entry and behavior | Scope or unresolved issue |
|---|---|---|
| UJ-01 | Interactive · First time here → create, import, or recover | Empty state works. No iOS installation or storage permission flow. |
| UJ-02 | Interactive · Add card → write a basic, reversible or numbered cloze note | Validate required content, save another, edit tags. No image or Markdown editor. |
| UJ-03 | Interactive · Import cards → map columns → check exceptions → commit | Small XLSX, CSV, TSV and pasted rows. Check real workbook formatting separately. |
| UJ-04 | Interactive · Start review → reveal → grade → edit, undo or stop | Tests hidden answers and saved progress. Scheduling uses example intervals. |
| UJ-05 | Interactive · Back after a week → choose session size → stop | Counts change. The estimate is a lower bound. No simulation of the five-day recovery goal. |
| UJ-06 | Preview · Repair a difficult card → rewrite or suspend | A sample card has eight misses. No split, fresh start or longitudinal repair tracking. |
| UJ-07 | Interactive · Insights → inspect counts → change settings | Seeded history plus local grades. No real trend or calibration evidence. |
| UJ-08 | Preview · Plan for an exam → change days and minutes | Shows an infeasible budget and revision. No plan is saved. |
| UJ-09 | Preview · Study on paper → test sheet → enter IDs → follow up | Browser print and short IDs for one selection. No calibrated duplex output. |
| UJ-10 | Interactive · Cloud → back up → restore → undo restore | Manual local and file copies. Safety copy is temporary. No disaster-recovery guarantee. |
| UJ-11 | Preview · Phone and laptop → compare conflict → confirm receipt | No provider access, real second device, merge or transfer. |
| UJ-12 | Preview · Apply an idea → write answer → mark rubric | Temporary result leaves ordinary grades alone. |
| UJ-13 | Interactive · Decks → search → filter → edit, move or suspend | Single-card actions. No bulk changes or sub-decks. |
| UJ-14 | Preview · Try AI drafting → check source → reject or approve | A prepared example. No key, remote model or disclosure of notes. |
| UJ-15 | Preview · Study by ear → simulate a spoken grade → confirm | Text rehearsal only. No microphone, reminder or widget. |
| UJ-16 | Interactive · Settings → change theme, text and input controls | Test device reach, keyboard and assistive technology independently. |
| UJ-17 | Preview · Family profile → five cards → return to my cards | Temporary isolation. No real profiles or wrong-person session repair. |

## Requirements review

### First release

| IDs | What can be tried | Remaining work |
|---|---|---|
| FR-101, FR-102, FR-103 | Author, edit, delete, reverse and group clozes. Reserve one sibling per study day. | Markdown, images, full cloze editing, mirrored-text masking and removal warnings. |
| FR-105 | Sheet choice, field remapping, header, skip or keep duplicates, import totals and optional backup. | Limits of 2 MB and 1,000 data rows. Uses saved values without formula evaluation or format fidelity. Only prompt, answer and reverse columns mapped. No concurrent sync or large-file benchmark. |
| FR-201, FR-202, FR-204, FR-205 | Create and rename decks, search text and tags, filter status, bury, suspend, move via Edit. | Nested decks, compound filters, accent folding and measured search at scale. |
| FR-301, FR-302, FR-308 | Example intervals, target setting and Try tomorrow. | No FSRS, rescheduling preview, real clock rollover, timezone handling or library validation. |
| FR-303, FR-304 | Independent limits, pause new cards, free repeats, catch-up size and overdue counts. | Ordering uses due dates as a proxy. No forecast of arrivals or reconciliation of offline overrun. |
| FR-401, FR-402, FR-409, FR-411 | Reveal, grade, undo, edit, stop, restart and resume. | Multiple tabs, concurrent changes, interrupted writes and long-session recovery need production storage tests. |
| FR-501, FR-502 | Deck totals, upcoming dates, sample pace, recall numerators and denominators, grade history. | Forecast omits deferred carryover. No rolling period selector, real streak or pilot timing log. |
| FR-701, FR-703 | Theme, prompt scaling, keys, tap and swipe controls. | Validate swipe mistakes, assistive technology and control reach on physical devices. |
| FR-801, FR-802, FR-803 | Local demo state, card CSV, prototype JSON export, local copies, restore preview and rollback. | Production format, media, automatic verified backups, persistent safety copies, migration and quota handling. |
| FR-804 | Simulated connection, edit conflict, waiting and receipt states. | Highest-priority pre-build test. Run D-06 on the intended iPhone and laptop with network interruptions, retries and undo. |

### Later releases

| IDs | Review result |
|---|---|
| FR-104, FR-106, FR-107, FR-108, FR-109, FR-203 | Deferred. Hints, Anki, rich content, occlusion, sharing and source navigation need separate editor tests. |
| FR-110, FR-805 | Prepared draft and approval only. Provider settings, consent persistence, failure and revocation remain open. |
| FR-305, FR-901 | Sample repair flow and miss filter. Complete flag lifecycle and repair options remain open. |
| FR-306, FR-307 | Optimization deferred. Exam preview uses a stated two-minute assumption. |
| FR-403, FR-404, FR-410 | Typed comparison is visual. Forgiving matching, interleaving and unscheduled practice remain open. |
| FR-405, FR-406, FR-407, FR-408 | Spoken-grade rehearsal only. Audio, recognition, model feedback and paraphrasing remain open. |
| FR-503, FR-504, FR-505 | Deferred. The Insights screen shows basic review activity only. |
| FR-601, FR-602, FR-603, FR-604 | One simple sheet and example ID follow-up. Other layouts, stable printed IDs, printer calibration and scanning remain open. |
| FR-702, FR-704, FR-705, FR-706 | Temporary family demo only. Font options, notifications, persistent profiles and widgets remain open. |
| FR-902, FR-903 | One rubric example. Creating, linking and retaining checks and contrast practice remain open. |

### Quality and verification

| IDs | Evidence and limits |
|---|---|
| NFR-01, NFR-02 | No timing or scale claim. The initial collection has 93 cards. |
| NFR-03, NFR-04, NFR-05 | Reloaded the standalone file offline, undid a grade and rejected an invalid backup. PWA installation, crash atomicity and persistent storage are unverified. |
| NFR-06, NFR-07 | No external dependencies, AI calls, analytics or credentials. Prototype file parsing has no security certification. Use trusted test files. |
| NFR-08, NFR-10, NFR-12 | Chrome layouts checked at 320, 390, 768, 1024 and 1330 px. Automated axe scans reported no violations on Today, revealed review, import preview and dark review at 200% card text. Screen readers, browser zoom, Safari and other engines still need manual passes. |
| NFR-09, NFR-11 | Readable CSV and JSON, repeatable example checks. The prototype is plain JavaScript. Production TypeScript, published backup schema and scheduler abstraction remain open. |
| NFR-13 | Browser print preview only. Physical alignment and paper tests remain open. |

### Reproduce the checks

Run `node prototype/check-review.cjs` with Chrome and Playwright installed (or set `PLAYWRIGHT_PATH` to the module directory) for isolated desktop and mobile interruption checks. Run `python3 prototype/build.py` after editing the sources and `node prototype/check.cjs` for the queue, repeat, undo, duplicate, sibling and retention examples and build consistency. Run `python3 docs/requirements/check_traceability.py` separately for the specification. The Chrome walkthrough exercised local and standalone loading, real two-sheet XLSX input, rejection of invalid JSON, backup export and rollback, all scenario entries and the main review actions. No participant has been observed using the prototype.

### Prototype decision record

This is a supporting UX experiment (DH-P1, DH-P2). The product’s core scheduling behavior remains a simulation. A self-contained browser file lets a learner explore the interactions without installation, credentials or a network. A static storyboard would miss state changes. A production implementation would require decisions about storage and sync that the experiment is intended to inform.

The study examples in `study.js` have no browser dependencies. The screen script owns temporary state and file I/O. The prototype deliberately uses simple scripts and snapshots instead of production commands, ports and persistence mappings (DH-D3, DH-A1, DH-B1). The cost is that the demo cannot establish durability or provide a production data contract. Revisit these boundaries before implementing the actual scheduler, storage or provider access. The architecture review covered the prototype scope only. The local dependency check and the boundary scan found no outstanding dependency issue in the study examples.
