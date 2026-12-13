// Shared copy for mouse hints and the keyboard/touch guide.
const hints={
 previousCard:['Previous card','Go back one card without grading. From the first card, wrap to the last.'],
 nextCard:['Next card','Move forward without grading. From the last card, wrap to the first.'],
 today:['Today','Return to the daily queue and deck overview.'],
 decks:['Decks','Browse, search and organize your cards.'],
 stats:['Insights','Check recall rates, study history and upcoming work.'],
 sync:['Sync & backup','Save or restore your collection. Device sync is simulated.'],
 settings:['Settings','Change study limits, text size, appearance and shortcuts.'],
 add:['Add card','Write a prompt and answer in a new or existing deck.'],
 import:['Import cards','Preview an Excel, CSV or TSV file or paste spreadsheet rows.'],
 review:['Start review','Study available due cards first, then new ones within your limits.'],
 resume:['Resume review','Continue where you paused, or start the remaining available cards.'],
 catch:['Plan catch-up','Pick a smaller batch of overdue reviews. New cards wait.'],
 deck:['Deck name','Open that deck to browse its cards or review it separately.'],
 newdeck:['New deck','Create an empty deck. Enter saves its name.'],
 rename:['Rename deck','Change the deck name for all its cards.'],
 deleteDeck:['Delete empty deck','Remove an unused deck after confirmation. Keep at least one deck.'],
 print:['Print','Preview a study sheet with up to eight active cards.'],
 card:['Card row','See the answer, schedule and history, or edit the card.'],
 clear:['Clear filters','Show all cards in the current view.'],
 flip:['Show answer','Try to recall the answer first. Revealing it records no grade.'],
 'grade:Again':['Again','You missed it. Repeat this card later in this session.'],
 'grade:Hard':['Hard','You recalled it with difficulty. Review sooner than Good.'],
 'grade:Good':['Good','You remembered it. Schedule the next review at the displayed interval.'],
 'grade:Easy':['Easy','Recall was effortless. Use the longest interval.'],
 stop:['Stop','Pause and see your summary. Saved grades remain and the current card stays ungraded.'],
 editReview:['Edit','Correct this card without grading it. Editing shows the answer.'],
 more:['More','Bury until tomorrow or suspend until you restore the card in Decks.'],
 undo:['Undo grade','Reverse the last available grade and show the answer again.'],
 undoRemoval:['Undo','Bring the buried or suspended card back into the review.'],
 bury:['Bury','Skip this card until tomorrow without grading it.'],
 suspend:['Suspend','Exclude this card from review until you unsuspend it in Decks.'],
 toggle:['Suspend or unsuspend','Take a card out of review or make it eligible again.'],
 edit:['Edit card','Change the text or move the card to a different deck.'],
 delete:['Delete','Check which linked cards will be removed before confirming.'],
 saveNext:['Save & add another','Save this card and start another in the same deck.'],
 save:['Save','Keep your changes and return to the previous screen.'],
 sample:['Example workbook','Try an import with a duplicate and a missing answer.'],
 pasteRows:['Preview rows','Check the pasted values before adding any cards.'],
 commit:['Import cards','Add the ready rows to the selected deck. Check the deck name first.'],
 backupBefore:['Back up now','Save a local copy before importing. Restoring it replaces the entire collection.'],
 backup:['Back up now','Keep a snapshot in this browser. The latest seven are retained.'],
 export:['Save outside copy','Download a JSON backup including review history.'],
 csv:['Export card text','Download the card text as CSV without scheduling history.'],
 restoreFile:['Restore a backup','Open a Recall JSON file and preview it before replacing your collection.'],
 restore:['Local backup','Select a saved date to preview the collection before restoring.'],
 pair:['Connect another device','Try a simulated transfer. No cards leave the browser.'],
 apply:['Save settings','Apply your choices. New limits can change which cards are available.']
};
const guides={
 today:[
  ['Daily review','The count combines available reviews and new cards. The time is an estimate.'],
  ['Due · New','Due includes overdue cards. New means unseen. Limits and cards held until tomorrow can reduce today’s queue.'],
  ['Next 7 days','The first column includes overdue work. Later columns show scheduled reviews before daily limits.']
 ],
 decks:[
  ['Search and filter','Search prompts, answers, explanations and tags. Due today includes overdue cards.'],
  ['Buried · Suspended · Leech','Buried cards return tomorrow. Suspended cards wait for you to restore them. A leech has eight or more misses.']
 ],
 stats:[
  ['True retention','How often you remembered a scheduled card on its first review that day. New cards, repeats and undone grades are excluded.'],
  ['Mature cards','The same calculation for cards with a previous interval of at least 21 days.'],
  ['Study history','Grades include repeats. The forecast includes overdue cards in today’s column. Sample history is illustrative.']
 ],
 review:[
  ['Left · To repeat','Left counts cards awaiting a first attempt this session. To repeat counts misses still in the queue. The bar advances with each grade.'],
  ['Grading','Reveal the answer to see grades. Intervals are examples. Enable Hard and Easy in Settings for four choices.']
 ],
 done:[['Summary','Cards reviewed counts distinct cards. Grades include repeats. Expand Missed cards to see prompts you marked Again and their current schedules.']],
 'Add a card':[
  ['Deck','Choose a destination or select New deck to name one here.'],
  ['Prompt · Answer','Write the question on the front and the answer on the back. For a fill-in-the-blank card, put {{c1::Paris}} in a sentence in Prompt.'],
  ['Reverse','Create a second card that asks for the prompt given the answer.'],
  ['Explanation and tags','Show extra context after reveal. Tags help you search in Decks.']
 ],
 'Study settings':[
  ['Daily reviews · Daily new cards','Set separate daily limits. Repeats use no extra slots. Pause new cards to focus on reviews.'],
  ['Hard and Easy','Add two grading choices alongside Again and Good.'],
  ['Target retention','Choose the percentage you aim to recall. The prototype uses fixed example intervals.'],
  ['Appearance · Card text','Follow your system theme or pick light or dark. Resize the wording on cards.'],
  ['Swipe to grade','After reveal, swipe left for Again or right for Good.']
 ],
 'Import cards':[['File or paste','Use Prompt and Answer, with an optional Reverse column. Use yes for both directions. Paste tab-separated columns or choose a file up to 2 MB.']],
 'Preview import':[
  ['Deck and sheet','Check the proposed deck. Choose one sheet per import. A new deck is created only on confirmation.'],
  ['Prompt and answer','Match each side to a column. Check First row contains headings to skip that row.'],
  ['Other options','Choose a reverse marker column or keep duplicates. Matching prompts ignore case and extra spaces.'],
  ['Preview','Check up to 1,000 data rows. Problem rows come first. Missing prompts or answers are skipped.']
 ]
};
guides['Edit card']=[guides['Add a card'][0],['Prompt · Answer','Correct the front and back. A paired reverse card changes too.'],guides['Add a card'][3]];
const infoButton='<button type="button" class="icon info" data-do="help" title="Help and keyboard shortcuts" aria-label="Help and keyboard shortcuts"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v2"/></svg></button>';
function hint(action){return hints[action]||hints[action.split(':')[0]]}
function showHelp(keysFirst=false){
 const context=sheet.open?$('dialogTitle').textContent:page;
 const title=sheet.open?context:({today:'Today',decks:'Decks',stats:'Insights',review:'Review',done:'Summary'})[page];
 const root=sheet.open?sheet:document.body;
 const rows=new Map(guides[context]||[]);
 for(const b of root.querySelectorAll('[data-do]')){
  const entry=hint(b.dataset.do);
  if(entry&&b.getClientRects().length)rows.set(...entry);
 }
 const keys=[['Tab / Shift + Tab','Move forward or back through controls.'],['Enter','Activate the focused button. Use arrow keys in lists and sliders.'],['Esc','Close help or the current dialog.']];
 if($('editor'))keys.push(['Ctrl / ⌘ + Enter','Save and add another, or save edits.']);
 if(s.options.keys){
  if(root.querySelector('.card-nav'))keys.push(['← / →',sheet.open?'Browse the current deck or filtered results.':'Browse pending cards without grading. Each opens with the answer hidden.']);
  keys.push(['?','Open this guide outside text fields.']);
  if(!sheet.open){
   keys.push(['N','Add a card.'],['Z','Undo the available grade or removal.']);
   if(page==='review')keys.push(['Space','Reveal the answer when the card has focus.'],['1 / 3','Again / Good after reveal.'],['2 / 4','Hard / Easy when enabled.'],['E','Edit this card.'],['Escape in review','Pause and show the summary.']);
  }
 }
 const list=items=>'<dl>'+Array.from(items,([label,description])=>`<div><dt>${esc(label)}</dt><dd>${esc(description)}</dd></div>`).join('')+'</dl>';
 const keyboard=`<section class="keys"><h3>Keyboard</h3>${!s.options.keys?'<p>Single-key shortcuts are off in Settings.</p>':''}${list(keys)}</section>`;
 const screen=rows.size?`<section><h3>On this screen</h3>${list(rows)}</section>`:'';
 const dialog=document.createElement('dialog');
 dialog.id='guide';dialog.setAttribute('aria-labelledby','helpTitle');
 dialog.innerHTML=`<div class="bar head"><h2 id="helpTitle">${esc(title)} help</h2><button type="button" class="icon" aria-label="Close help">${icon('close')}</button></div>
 ${keysFirst?keyboard+screen:screen+keyboard}`;
 document.body.append(dialog);
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>dialog.remove();
 dialog.showModal();
}
