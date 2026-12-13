# Recall

Recall is a local flashcard prototype. You can create decks, import cards, review them, and explore a catch-up session. Scheduling uses example intervals and device sync is simulated.

## Build and run

You need Python 3.8 or newer and a modern browser. The build uses only the Python standard library. Run these commands from the project root, the folder containing this README and `prototype/`.

```sh
python3 prototype/build.py
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype
```

Open **[Recall](http://127.0.0.1:4173/Recall.html)**. A fresh browser profile should show **Today** with 24 cards to review. Select **Start review**, press Space to reveal the answer, then press 1 for **Again** or 3 for **Good**.

**Keep the server terminal open while using Recall.** Press Ctrl+C to stop it. After closing the terminal or restarting your computer, run the second command again. Rebuild only when the source files change.

On Windows, use `py -3` in place of `python3` if you use the Python launcher.

### Other ways to open Recall

| Goal | What to open |
| --- | --- |
| Edit the UI and see changes on refresh | [Source version](http://127.0.0.1:4173/index.html) with the server running |
| Try first use, missed days, or a simulated sync conflict | [Scenario picker](http://127.0.0.1:4173/Recall.html?scenarios) with the server running |
| Run offline without a server | Double-click [prototype/Recall.html](prototype/Recall.html). It includes the scripts, styles, artwork, and fonts. |

## Keyboard navigation and screen help

Click or tap **ⓘ** in the header or an open form to read about that screen. Hover over common buttons for a short explanation. Press **?** outside a field to open the guide with keyboard shortcuts first. Escape closes the guide without closing the form underneath.

| Key | Action |
| --- | --- |
| Tab / Shift + Tab | Move to the next or previous control. |
| Enter | Activate a focused button or submit a deck name. |
| N | Open Add card. |
| ← / → | Browse pending review cards or the current list in Card details. Arrows wrap around and never grade a card. |
| Space | Reveal the answer during review. If a button has focus, use Enter to activate it. |
| 1 / 3 | Grade Again / Good after revealing. |
| 2 / 4 | Grade Hard / Easy when enabled in Settings. |
| E | Edit the current review card. |
| Z | Undo the available grade, bury or suspend action. |
| Escape | Close a dialog or pause review and show the summary. |
| Ctrl + Enter / Command + Enter | Save and add another card, or save an edit. |

Turn single-key shortcuts on or off under **Settings → Keyboard shortcuts**. They are ignored while typing. The info button works either way.

## Keep your cards safe

Cards and grades live in browser storage. Stopping the server or rebuilding the HTML leaves them in place. Use the same browser profile, hostname, and port to return to your collection. Switching to `localhost`, another port, or a file opened directly can show a separate collection. The source and built pages on the same server **share your cards**.

Before clearing browser data or switching locations, use **Sync & backup** to download a JSON backup. Restoring a backup replaces the current collection. For experiments, choose a temporary scenario and use **Return to my cards** when finished.

## Make changes

Edit the source files under `prototype/`. The build overwrites `Recall.html`, so direct edits to that file will be lost.

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Page structure and responsive layout |
| `app.js` | Screens, interactions, browser storage, imports and backups |
| `help.js` | Button hints, contextual explanations and keyboard guide |
| `study.js` | Sample collection, review queue, grades, undo and retention |
| `art.js`, `fonts/` | Illustrations, icons and the bundled Patrick Hand font with its license |
| `build.py` | Combines the sources into the standalone HTML file |

## Verify changes

Use a second terminal from the project root. The fast checks require Node.js and no npm packages.

```sh
python3 prototype/build.py
node prototype/check.cjs
```

The checks cover review order, repeats, undo, duplicate imports, sibling cards, retention and whether the standalone file includes the current sources.

### Optional browser walkthrough

Install Google Chrome and Node.js with npm. On macOS or Linux, the following commands install Playwright in a temporary folder and run the walkthrough against the running server in a fresh Chrome profile.

```sh
test_dir="$(mktemp -d)"
npm install --prefix "$test_dir" playwright@1.61.1
PLAYWRIGHT_PATH="$test_dir/node_modules/playwright" \
  RECALL_URL=http://127.0.0.1:4173/Recall.html \
  node prototype/check-review.cjs
```

Omit the `RECALL_URL` line to test the standalone file directly. The walkthrough checks phone and desktop layouts, long answers, draft protection, import destinations, pause and resume, and session completion.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| Browser says the site is unreachable | Restart the server from the project root. Check that the address starts with `http://127.0.0.1:4173/`. |
| Terminal says “Address already in use” | Try the Recall link first. If another app owns the port, use 4174 in both the server command and the URL. That port has separate browser storage. |
| Browser shows a 404 | Check that `prototype/Recall.html` exists and the server command includes `--directory prototype`. |
| Changes are missing | Rebuild, then refresh the page. During development, use `index.html` to skip the rebuild step. |

For a guided test, see the [prototype review](prototype/REVIEW.md). For product scope and acceptance criteria, see the [requirements](docs/requirements/README.md) and [user journeys](docs/requirements/2-user-journeys.md).

## Assignment and sample decks

The [assignment write-up](docs/ASSIGNMENT.md) describes the problem, requirements, solution, use cases, and build instructions. Import the example CSV files in [docs/initial-setup](docs/initial-setup/) to try additional decks.
