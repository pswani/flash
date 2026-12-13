const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=process.env.RECALL_URL||pathToFileURL(__dirname+'/Recall.html').href;

(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:760}});
  page.setDefaultTimeout(3000);
  const errors=[];
  page.on('pageerror', e=>{errors.push(e);console.error(e)});
  const loc=q=>page.locator(q);
  async function click(...actions){
   for(const a of actions)await loc((await loc('dialog').isVisible()?'dialog ':'')+'[data-do="'+a+'"]:visible').first().click();
  }
  const has=async t=>assert.ok((await loc('body').innerText()).includes(t),'Missing '+t);
  const snapshot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
  await page.goto(url);
  assert.equal(await loc('[data-do=scenarios]').count(),0);
  const press=k=>page.keyboard.press(k);
  const dismissHelp=async()=>{await press('Escape');await loc('#guide').waitFor({state:'detached'})};
  for(const width of [320,390,761,901,981,1121,1280]){
   await page.setViewportSize({width,height:760});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Header overflow at '+width);
  }
  await page.setViewportSize({width:390,height:760});
  await press('?');await has('Today help');await dismissHelp();
  await press('n');await page.keyboard.type('n?13');
  await click('help');await has('Add a card help');await dismissHelp();
  assert.equal(await loc('#question').inputValue(),'n?13');
  await click('close','discard','settings');
  await loc('#keys').uncheck();await click('apply');await press('?');await press('n');
  assert.equal(await loc('dialog[open]').count(),0);
  await click('help');await has('Single-key shortcuts are off');await dismissHelp();
  await click('settings');await loc('#keys').check();await click('apply');
  await click('decks');
  await loc('#filter').selectOption('Due today');
  await has('18 matching');
  const prompts=await loc('#results .list-row strong').allTextContents();
  await loc('#results .list-row').first().click();
  await click('previousCard');await has('18 of 18');
  await press('ArrowRight');await has('1 of 18');
  await click('nextCard');assert.equal(await loc('dialog h3').textContent(),prompts[1]);
  await press('ArrowLeft');assert.equal(await loc('dialog h3').textContent(),prompts[0]);
  await click('close');
  await click('newdeck');
  await loc('#deckName').fill('Temporary');
  await page.keyboard.press('Enter');
  await click('deleteDeck','removeDeck','add');
  await loc('#question').fill('What is a tide?');
  for(let i=0;i<3;i++)await page.keyboard.press('Escape');
  await click('keepWriting');
  assert.equal(await loc('#question').inputValue(),'What is a tide?');
  await loc('#selectDeck').selectOption('');
  await loc('#destination').fill('Oceans');
  await loc('#answer').fill('A periodic rise and fall of sea level. '.repeat(12));
  await click('saveNext');
  await loc('#question').fill('What  IS a tide?');
  await loc('#answer').fill('Another answer');
  await click('save');
  await has('This prompt already exists');
  await click('close','discard','deck:3','review','flip');
  assert.equal(await loc('nav').count(),0);
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Patrick Hand')&&f.status==='loaded')));
  await snapshot('long');
  await press('?');await has('Review help');await has('You missed it.');
  await press('3');await dismissHelp();await has('A periodic rise');
  await click('settings');
  await loc('#size').selectOption('200%');
  await loc('#four').check();
  await click('apply');
  await has('Did you remember it?');
  for(const [width,height] of [[320,568],[390,760],[1280,800]]){
   await page.setViewportSize({width,height});
   for(const y of [0,500,10000]){
    await page.evaluate(y=>scrollTo(0,y),y);
    const box=await loc('[data-do="grade:Good"]').boundingBox();
    assert.ok(box.y>=0&&box.y+box.height<=height+1,JSON.stringify(box));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
  }
  await click('stop','today');
  await page.reload();
  await click('resume');
  await has('A periodic rise');
  await click('grade:Again');
  await has('1 to repeat');
  await click('more','suspend','undoRemoval','flip','grade:Good');
  await has('Missed cards (1)');
  await click('today','import','sample');
  assert.equal(await loc('#destination').inputValue(),'World capitals');
  await click('commit');
  await has('12 cards added to World capitals');
  await click('close','stats');
  await has('Your target is');
  console.log('Deck, draft, import, progress, interruption and long-answer checks passed');
  await page.goto(url+'?scenarios');
  await click('missed');
  assert.equal(await loc('.barcol span').first().innerText(),'87');
  await click('scenarios','demo','settings');
  await loc('#size').selectOption('100%');
  await loc('#four').uncheck();
  await click('apply','review','flip');
  await page.setViewportSize({width:390,height:760});
  await snapshot('short');
  const first=await loc('.prompt').innerText();
  await click('nextCard');
  assert.notEqual(await loc('.prompt').innerText(),first);
  assert.equal(await loc('.answer').count(),0);
  await press('ArrowLeft');assert.equal(await loc('.prompt').innerText(),first);
  await press('ArrowRight');await click('previousCard','flip');
  await has('24 left');
  assert.equal(await loc('[data-do=undo]').count(),0);
  await click('grade:Again','more','bury','undoRemoval','undo');
  await has('Did you remember it?');
  await page.keyboard.press('1');
  await has('1 to repeat');
  for(let i=0;i<24;i++){
   await page.keyboard.press('Space');await page.keyboard.press('3');
  }
  await has('Session complete');
  await snapshot('done');
  await click('today');
  await has('Done for today');
  await click('scenarios','demo','review','flip','settings');
  await loc('#dueLimit').fill('1');
  await loc('#pause').check();
  await click('apply');
  await has('1 left');
  assert.ok(await loc('[data-do=nextCard]').isDisabled());
  await has('Did you remember it?');
  await click('grade:Again','stop','today','resume','flip','grade:Good');
  await has('Session complete');
  assert.deepEqual(errors,[]);
  console.log('Catch-up, chained undo and completion checks passed');
 }finally{await browser.close()}
})();
