# Recall: Flashcard Learning Application

## 1. Introduction and problem overview

Learning a large body of material requires more than reading it once. Students need to retrieve information repeatedly, identify concepts they have forgotten, and decide what to review next. Manual flashcards can support this practice, but organizing cards, tracking progress, and deciding when to revisit each one become harder as the collection grows.

Recall is a browser-based flashcard prototype designed to make that daily practice easier. It brings card creation, import, review, and progress information into one interface. The project explores an accessible, local-first experience that a learner can use on a computer or phone without creating an account.

## 2. High-level requirements

The prototype should support the following learner needs:

- **Create and organize material:** Create decks and question-and-answer cards, edit cards, add tags, and find cards using search and filters. Support basic, reversible, and numbered cloze notes.
- **Bring existing material into the application:** Accept supported CSV, TSV, and small XLSX files or pasted rows. Let the learner map columns, choose a destination, inspect invalid and duplicate rows, and confirm an import.
- **Practice recall:** Present a prompt before revealing its answer. Allow the learner to grade recall, repeat missed cards, undo a grade, edit a card, and pause or resume a session. Offer daily limits and a catch-up experience.
- **Understand progress:** Show due and new card counts, a review forecast, and review activity. Clearly identify sample history and illustrative scheduling so that learners do not mistake them for validated measurements.
- **Protect and access the collection:** Save cards and grades in browser storage, provide JSON backup and restore, and export card text as CSV. Support keyboard navigation, contextual help, adjustable display settings, and responsive layouts.
- **Run simply:** Work in a modern browser with no account or application server; provide a standalone HTML build for offline use.

This is a prototype, not a production spaced-repetition service. Review intervals are examples rather than a validated scheduling algorithm. Cross-device synchronization and several advanced features are demonstrations, not working integrations. Browser storage is tied to the browser profile and site address, so an external backup is important.

## 3. Overall solution

Recall is implemented as a client-side application using HTML, CSS, and JavaScript. The interface displays a Today dashboard, deck library, review session, insights, and supporting dialogs. The study logic builds a review queue, records grades, handles repeats and undo, and calculates illustrative progress. The application stores the collection in the browser and can export it to a JSON backup.

The source files are in `prototype/`. `index.html` and `style.css` define the interface; `app.js` implements screens, interactions, imports, and storage; `study.js` contains the study examples and queue logic; and `help.js` provides contextual guidance. `build.py` combines these files, artwork, and local fonts into `Recall.html`, a standalone file. This simple structure suits a supporting UX prototype; a production implementation would need stronger storage, synchronization, and scheduling boundaries and validation.

Sample CSV files for initial setup are in [initial-setup](initial-setup/). The six topic decks in `pre-read-decks/` cover AI foundations and retrieval-augmented generation; `Recall-import.csv` is a small example. They can be imported through the application's import flow.

## 4. Core use cases

> Screenshot note: screenshots could not be captured automatically in the current environment. Before submission, take screenshots of the indicated screens and add them to `docs/screenshots/` with the filenames below. Use a fresh browser profile or a temporary scenario to avoid exposing personal data.

### 4.1 Review the daily queue

Open Recall and examine **Today**, which shows the cards available, decks, and forecast. Select **Start review**, think of an answer, then select **Show answer**. Choose **Again** for a missed answer or **Good** for a correct answer. Again returns the card to the session; the learner can undo a grade or stop and resume later.

**Screenshot to add:** `screenshots/01-today.png` — Today dashboard showing the review button and deck list.

### 4.2 Create and find a card

Select **Add card**, choose a deck, enter a prompt and answer, and save. Open **Decks** to browse or search for the new card; open its details to edit it. A learner can also create a deck as a destination.

**Screenshot to add:** `screenshots/02-add-card.png` — completed Add a card form before saving.

### 4.3 Import an existing deck

Select **Import cards** and choose a CSV file from `docs/initial-setup/`, or use the built-in example workbook. Review the column mapping and destination, inspect any duplicate or invalid rows, and confirm the import. The completion screen reports the number of cards added.

**Screenshot to add:** `screenshots/03-import-preview.png` — import preview showing the destination, mapping, and row results.

### 4.4 Check progress and protect the collection

Open **Insights** to view activity and review counts. Use **Sync & backup** to save a JSON copy outside the browser; the same screen can preview and restore a backup. Restoring replaces the current collection. The device connection flow is a simulation and does not transfer data.

**Screenshot to add:** `screenshots/04-insights.png` — Insights screen showing review activity.

## 5. Build and run

Requirements: Python 3.8 or newer and a modern browser. The build uses the Python standard library; no package installation is required. From the project root run:

```sh
python3 prototype/build.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype
```

Open [http://127.0.0.1:4173/Recall.html](http://127.0.0.1:4173/Recall.html). Keep the server terminal open, and press Ctrl+C to stop it. On Windows, use `py -3` instead of `python3` if using the Python launcher. Alternatively, open `prototype/Recall.html` directly after building. Storage for a direct file and a server address may differ.

To verify the build and example study behavior, install Node.js and run `node prototype/check.cjs`. For the detailed project instructions, keyboard shortcuts, and troubleshooting, see the [README](../README.md). For the scope and remaining gaps, see the [prototype review](../prototype/REVIEW.md).
