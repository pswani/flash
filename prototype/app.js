
'use strict';
const $=id=>document.getElementById(id),sheet=$('sheet'),main=$('main');
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const stamp=()=>crypto.randomUUID();
const key='recall-walkthrough-1',clone=structuredClone;
let saved=true;
function read(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let store=read()||{home:collection(),backups:[]},sandbox=null,s=store.home;
const trialKey=key+'-trial';
try{
 const trial=JSON.parse(sessionStorage.getItem(trialKey));
 if(trial){sandbox=trial.name;s=trial.content}
}catch{}
function persist(){
 if(sandbox){
  try{sessionStorage.setItem(trialKey,JSON.stringify({name:sandbox,content:s,copies:sandboxCopies}))}catch{}
  return true;
 }
 try{sessionStorage.removeItem(trialKey)}catch{}
 try{localStorage.setItem(key,JSON.stringify(store));saved=true}
 catch{saved=false;say('Storage is full or unavailable. Export a copy before leaving.')}
 return saved;
}
function change(){removal=null;s.undo=0;persist()}
let page='today',deck='',query='',filter='All cards',session=null,notification;
let removal=null;
const params=new URLSearchParams(location.search),testing=params.has('scenarios')||params.has('test');
const sessionKey=()=>key+(sandbox?'-demo':'')+'-session';
function cacheSession(){
 try{
  if(session?.queue.length)sessionStorage.setItem(sessionKey(),JSON.stringify({session:{...session,pausedAt:session.pausedAt||Date.now()},day:s.day,log:s.log.length}));
  else sessionStorage.removeItem(sessionKey());
 }catch{}
}
function loadSession(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(sessionKey()));
  if(saved?.day===s.day&&saved.log===s.log.length)session=saved.session;
 }catch{}
}
function pruneQueue(){
 if(!session)return;
 const first=session.queue[0];
 session.queue=session.queue.filter(id=>{const c=findCard(id);return c&&!c.suspended&&c.buried!==s.day});
 if(first!==session.queue[0]){session.revealed=false;session.typed=''}
 if(!session.queue.length&&page!=='done')session=null;
}
function resumeClock(){
 if(session.pausedAt)session.started+=Date.now()-session.pausedAt;
 delete session.pausedAt;
}
function sessionGrades(){
 return s.log.slice(session.from).filter(r=>!r.undone);
}
function undoRemoval(){
 const {card,previous,review,undo}=removal;
 Object.assign(findCard(card),previous);
 s.undo=undo;session=review;removal=null;resumeClock();page='review';render();main.focus();say('Card returned to review');
}
const btn=(a,label,cls='',attributes='')=>`<button data-do="${esc(a)}" class="${cls}" ${attributes} ${hint(a)&&!attributes.includes("title=")?`title="${esc(hint(a)[1])}"`:""}>${label}</button>`;
const ico=(a,i,label)=>btn(a,icon(i,22),'icon',`aria-label="${esc(label)}" title="${esc(label)}"`);
const primary=(a,t)=>btn(a,t,'primary'),link=(a,t)=>btn(a,t,'link');
const row=(a,i,t,h='')=>btn(a,`${icon(i)}<span class="grow"><strong>${esc(t)}</strong>${h?`<small>${esc(h)}</small>`:''}</span>${icon('next',17)}`,'list-row');
const option=(v,on=false)=>`<option ${on?'selected':''}>${esc(v)}</option>`;
const checked=x=>x?'checked':'';
const checkbox=(id,t,value=false)=>`<label class="checkbox"><input type="checkbox" id="${id}" ${checked(value)}>${t}</label>`;
const field=(id,t,v='',extra='')=>`<label>${t}<input id="${id}" value="${esc(v)}" ${extra}></label>`;
const area=(id,t,v='',n=2)=>`<label>${t}<textarea rows="${n}" id="${id}">${esc(v)}</textarea></label>`;
const actions=(...list)=>`<div class="actions">${list.join('')}</div>`;
const errorBox='<p class="error" id="problem" role="alert"></p>';
const footerButtons=(a,t,cancel='close')=>actions(btn(cancel,'Cancel','ghost'),primary(a,t));
const findCard=id=>s.cards.find(c=>c.id===id);
const when=c=>c.suspended?'Suspended':c.buried===s.day?'Buried':c.due===null?'New':c.due<s.day?'Overdue':c.due===s.day?'Due today':c.due===s.day+1?'Tomorrow':`In ${c.due-s.day} days`;
const upcoming=()=>s.cards.filter(c=>!c.suspended&&c.due>s.day).sort((a,b)=>a.due-b.due)[0];
const fmt=(offset,opts={weekday:'short'})=>{let d=new Date();d.setDate(d.getDate()+offset+s.day);return d.toLocaleDateString('en-US',opts)};
function say(t){clearTimeout(notification);$('toast').textContent=t;notification=setTimeout(()=>$('toast').textContent='',3400)}
function fail(t,id){$('problem').textContent=t;if(id)$(id).focus()}
function modal(title,body,focus){
 sheet.innerHTML=`<div class="bar head"><h2 id="dialogTitle">${esc(title)}</h2><div class="flex push">${infoButton}${ico('close','close','Close')}</div></div>${body}${errorBox}`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;(focus?$(focus):sheet.querySelector('[data-do="close"]')).focus();
}
function close(){sheet.close();sheet.innerHTML=''}
function go(to,d=''){close();page=to;deck=d;query='';filter='All cards';if(!session?.queue.length)session=null;render();window.scrollTo(0,0);main.focus({preventScroll:true})}
function theme(){
 const o=s.options;
 document.documentElement.toggleAttribute('data-dark',o.theme==='Dark'||(o.theme==='System'&&matchMedia('(prefers-color-scheme: dark)').matches));
 document.documentElement.style.setProperty('--prompt',(1.85*o.size/100)+'rem');
}
function render(){
 theme();
 pruneQueue();
 if(session&&page==='done')session.pausedAt??=Date.now();
 document.body.classList.toggle('studying',page==='review');
 const nav=[['today','Today'],['decks','Decks'],['stats','Insights']];
 $('header').innerHTML=page==='review'?`<div class="navwrap"><span class="brand">${logo}Recall</span><div class="tools">${infoButton}${ico("settings","gear","Settings")}</div></div>`:`<div class="navwrap">${btn('today',logo+'Recall','brand')}<nav class="tabs" aria-label="Main">${nav.map(([id,t])=>btn(id,icon(id)+t,'',page===id?'aria-current="page"':'')).join('')}</nav><div class="tools">${infoButton}${ico('sync','cloud','Sync & backup')}${ico('settings','gear','Settings')}${btn('add',icon('plus')+'<span>Add card</span>','primary','aria-label="Add card"')}</div></div>`;
 const banner=sandbox&&page!=='review'?`<div class="notice bar wrap" style="margin:0 0 18px"><span>${esc(sandbox)} · Temporary demo</span>${link('exit','Return to my cards')}</div>`:'';
 main.innerHTML=banner+({today:home,decks:library,stats:insights,review:study,done:summary}[page])();
 $('footer').innerHTML=`<div class="bar"><span>${saved?'Recall prototype · '+(sandbox?'Temporary collection':'Saved in this browser'):'Storage unavailable · Changes may be lost'}</span>${testing&&page!=='review'?link('scenarios',icon('compass',17)+' Try scenarios'):''}</div>`;
 if(page==='decks')showCards();
 cacheSession();persist();
}
function deckIcon(d){
 const n=samples.findIndex(v=>v[0]===d);
 return `<span class="deck-icon shade${n<0?3:n}">${icon(samples[n]?.[1]||'book',24)}</span>`;
}
function deckRows(){
 return `<div class="deck-list"><div class="colheads"><span>Deck</span><span>Due</span><span>New</span></div>${s.decks.map((d,i)=>{
  const cards=s.cards.filter(c=>c.deck===d),part=eligibility(s,d);
  return btn('deck:'+i,`<span class="deck-info">${deckIcon(d)}<span class="grow"><strong class="ell">${esc(d)}</strong><small>${cards.length} card${cards.length===1?'':'s'}</small></span></span><span class="due">${part.total}</span><span>${part.newTotal}</span>${icon('next',17)}`,'deck-row')
 }).join('')}</div>`
}
function forecast(){
 const counts=Array.from({length:7},(_,i)=>s.cards.filter(c=>!c.suspended&&c.due!==null&&(i===0?c.due<=s.day:c.due===s.day+i)).length);
 const peak=Math.max(...counts),sum=counts.reduce((a,b)=>a+b,0);
 return `<section class="panel forecast"><div class="bar"><h2>Next 7 days</h2>${icon('calendar',21)}</div><div class="chart" aria-label="Upcoming reviews by day">${counts.map((n,i)=>`<div class="barcol ${n===peak?'peak':''}"><span>${n}</span><b style="height:${n/(peak||1)*66}%"></b><small>${i?fmt(i):'Today'}</small></div>`).join('')}</div><div class="chartnote"><strong>${sum} reviews</strong> including overdue · ${Math.round(sum/7)} per day</div></section>`
}
const undoButton=()=>removal?`<span class="removal" role="status">${removal.label} ${link('undoRemoval','Undo')}</span>`:s.undo?link('undo',icon('undo',17)+'Undo grade'):'';
const mountains=landscape();
function home(){
 const q=eligibility(s),n=q.queue.length,catchup=s.missed&&q.overdue>0||q.capped>0;
 const title=`<div class="bar title"><div class="flex"><h1>Today</h1><span class="date muted">${fmt(0,{weekday:'long',month:'long',day:'numeric'})}</span></div><div class="flex quick">${link('import',icon('upload',18)+' Import cards')}</div></div>`;
 if(!s.cards.length)return `${title}<section class="panel empty">${logo}<h2 class="block">What would you like to remember?</h2><p class="muted">Write a question and answer, or bring in a deck. Recall brings each card back for practice.</p>${actions(primary('add','Create a card'),btn('import','Import cards','ghost'))}<p>${link('sync','I already use Recall '+icon('arrow',17))}</p><small>Your cards live in this browser. Keep a backup outside it.</small></section>`;
 const resume=!!session?.queue.length,finished=!n&&!catchup&&s.log.some(r=>r.day===s.day&&!r.undone);
 const subtitle=resume?session.mode+' · '+session.queue.length+' left':catchup?`${q.overdue} overdue · ${q.total} due in all`:n?`${q.review.length} due${q.overdue?' ('+q.overdue+' overdue)':''} · ${q.learn.length} new`:'';
 const heading=resume?'Review paused':catchup?(s.missed?'Ease back in':'Today’s workload'):n?n+'<span class="wide-label"> card'+(n===1?'':'s')+'</span> to review':finished||q.total?'Done for today':'Nothing due';
 const art=mountains;
 return `${title}<section class="hero">${art}<div><div class="caps">${icon('decks',17)} Daily review</div><h2>${heading}</h2>
 <div class="meta">${resume||n||catchup?`<span>${subtitle}</span><i></i><span>${icon('clock',17)} ${s.history?'~'+Math.max(1,Math.ceil((resume?session.queue.length:n)*.25))+' min at sample pace':'No estimate yet'}</span>`:`<span>${q.held?q.held+' held until tomorrow':upcoming()?'Next review '+when(upcoming()).toLowerCase():finished?'All available cards reviewed':'Add cards to keep studying'}</span>`}</div>
 ${btn(resume?'resume':finished?'stats':catchup?'catch':n?'review':'add',(resume?'Resume review':finished?'View insights':catchup?'Plan catch-up':n?'Start review':'Add a card')+icon('arrow'),'cta')}${!resume&&catchup&&n?btn('review','Normal review','hero-alt'):''}</div></section>
 ${q.held||q.capped||s.paused||s.catching||removal||s.undo||q.newTotal>q.learn.length?`<div class="notice bar wrap"><span>${[q.held&&q.held+' held until tomorrow',q.capped&&q.capped+' over the review limit',s.paused||s.catching?'New cards paused':q.newTotal>q.learn.length?`${q.learn.length} of ${q.newTotal} new available`:'',s.undo&&'Last grade saved'].filter(Boolean).join(' · ')}</span>${undoButton()}${link('settings','Study settings')}</div>`:''}
 <div class="dashboard"><section class="panel"><div class="bar"><h2>Your decks</h2>${link('decks','View all '+icon('arrow',16))}</div>${deckRows()}</section>${forecast()}</div>`;
}
function library(){
 const q=eligibility(s,deck);
 return `<div class="bar title wrap"><h1>${esc(deck||'Decks')}</h1><div class="flex">${deck?link('decks',icon('back')+' All decks')+ico('rename','edit','Rename deck'):link('import',icon('upload')+' Import')+btn('newdeck',icon('plus')+'New deck','ghost')}</div></div>
 ${deck?`<div class="bar wrap panel"><div class="flex">${deckIcon(deck)}<strong>${q.total} due · ${q.newTotal} new</strong></div><div class="flex wrap">${!s.cards.some(c=>c.deck===deck)&&s.decks.length>1?link('deleteDeck','Delete empty deck'):link('print',icon('print',17)+'Print')}${session?.queue.length&&session.scope===deck?primary('resume','Resume review'):q.queue.length?primary('review','Review deck'):link('add','Add a card')}</div></div>`:`<section class="panel">${deckRows()}</section>`}
 <div class="search"><input type="search" id="search" aria-label="Search cards" placeholder="Search questions, answers and tags" value="${esc(query)}"><select id="filter" aria-label="Filter cards">${['All cards','Due today','Overdue','New','Suspended','Buried','Leech'].map(v=>option(v,filter===v)).join('')}</select></div><section class="panel" id="results"></section>`;
}
function matchingCards(){
 return s.cards.filter(c=>(!deck||c.deck===deck)&&(filter==='All cards'||filter==='Leech'&&c.miss>=8||filter==='Due today'&&when(c)==='Overdue'||when(c)===filter)&&normalize([c.q,c.a,c.tags,c.why].join(' ')).includes(normalize(query)));
}
function showCards(){
 const list=matchingCards();
 $('results').innerHTML=`<div class="bar"><span class="muted small" role="status">${list.length} matching card${list.length===1?'':'s'}</span>${link('add',icon('plus',17)+'Add card')}</div>`+list.map(c=>btn('card:'+c.id,`<span class="grow"><strong>${esc(c.q)}</strong><small>${esc(c.deck)} ${c.tags?' · '+esc(c.tags):''}</small></span><span class="tag">${when(c)}</span>${icon('next',16)}`,'list-row')).join('')+(list.length?'':`<p class="center spaced">No matches. ${link('clear','Clear filters')}</p>`);
}
function insights(){
 const stat=(m,t)=>{const r=retention(s,m);return `<section class="panel"><h2>${t}</h2><p class="stat">${r.percent}</p><p class="muted">${r.n?r.success+' of '+r.n+' recalled'+(r.n<50?' · Early result':''):'No eligible reviews yet'}</p>${!m&&r.n?`<p>You remembered about ${parseInt(r.percent)} out of 100. Your target is ${s.options.target} out of 100.</p>`:''}<p class="sub small">${m?'Interval of at least 21 days before grading.':'First scheduled review per card each day, excluding new cards and undos.'}</p></section>`};
 const log=s.log.filter(r=>!r.undone);
 return `<div class="bar title wrap"><h1>Insights</h1>${link('settings',icon('sliders')+'Target '+s.options.target+'%')}</div><div class="grid">${stat(false,'True retention')}${stat(true,'Mature cards')}${forecast()}<section class="panel"><h2>Study history</h2><p class="stat">${log.filter(r=>r.day===s.day).length}</p><p class="muted">Grades today · ${new Set(log.map(r=>r.day)).size} active day${new Set(log.map(r=>r.day)).size===1?"":"s"} in this demo</p><hr>${log.slice(-4).reverse().map(r=>`<p class="bar"><span class="ell">${esc(findCard(r.id)?.q||'Deleted card')}</span><strong>${r.grade}</strong></p>`).join('')||'Your next grade will appear here.'}</section></div><p class="small muted spaced">${s.history?'Includes sample history from the past 30 days. ':''}Intervals and forecasts are illustrative.</p>`
}


function start(queue=eligibility(s,deck).queue,mode='Daily review'){
 if(!queue.length)return say('No eligible cards');
 close();removal=null;session={scope:mode==='Daily review'?deck:'',from:s.log.length,queue,initial:queue.length,mode,revealed:false,done:0,started:Date.now()};page='review';advance();
}
function advance(){
 close();
 session.queue=session.queue.filter(id=>{let c=findCard(id);return c&&!c.suspended&&c.buried!==s.day});
 session.typed=session.drafts?.[session.queue[0]]||'';session.revealed=false;
 if(!session.queue.length)page='done';
 else {
  const c=findCard(session.queue[0]);s.shown[c.note||c.id]=c.id;
 }
 if(!eligibility(s).overdue){s.missed=false;s.catching=false}
 render();main.focus({preventScroll:true});window.scrollTo(0,0)
}
function cardNavigation(label,count){
 const arrow=(command,iconName,name)=>btn(command,icon(iconName,23),'ghost',`aria-label="${name} card" ${count<2?'disabled':''}`);
 return `<div class="card-nav" role="group" aria-label="Browse cards">${arrow('previousCard','back','Previous')}<div class="flex">${label}</div>${arrow('nextCard','next','Next')}</div>`;
}
function browseCard(step){
 if(sheet.open){
  if(!sheet.querySelector('.card-nav'))return;
  const cards=matchingCards(),index=cards.findIndex(c=>c.id===selected);
  if(index<0||cards.length<2)return;
  detail(cards[(index+step+cards.length)%cards.length].id);
  sheet.querySelector(step>0?'[data-do=nextCard]':'[data-do=previousCard]').focus({preventScroll:true});
  return;
 }
 if(page!=='review'||session.queue.length<2)return;
 // Rotate pending cards without recording a grade or consuming a daily slot.
 const queue=session.queue;
 if(session.mode==='Typed review'){
  session.drafts??={};
  session.drafts[queue[0]]=$('typed')?.value??session.typed??'';
 }
 if(step>0)queue.push(queue.shift());else queue.unshift(queue.pop());
 advance();
}
function study(){
 const c=findCard(session.queue[0]),shown=session.revealed;
 const typed=session.mode==='Typed review';
 const grades=sessionGrades();
 const missed=new Set(grades.filter(r=>r.grade==='Again').map(r=>r.id));
 const repeats=session.queue.filter(id=>missed.has(id)).length;
 const progress=100*session.done/(session.done+session.queue.length);
 const grade=(g,i)=>btn('grade:'+g,`${s.options.keys?'<kbd>'+i+'</kbd> ':''}${g} <small>${g==='Again'?'This session':gradeDays[g]+' days'}</small>`,g==='Again'?'again':g==='Good'?'primary':'ghost');
 return `<div class="narrow"><div class="bar review-head"><button data-do="stop" title="${hints.stop[1]}">${icon('close',17)} Stop</button><strong role="status">${session.queue.length-repeats} left${repeats?' · '+repeats+' to repeat':''}</strong>${undoButton()||'<span class="small muted">'+(session.mode==='Catch-up'?'Catch-up':'Review')+'</span>'}</div><div class="progress"><div style="width:${progress}%"></div></div>
 <section class="panel study-card" id="flip">${cardNavigation(deckIcon(c.deck)+'<span class="muted">'+esc(c.deck)+'</span>',session.queue.length)}
 <div class="grow"><h1 class="prompt ${c.q.length>100?"long":""}">${esc(c.q)}</h1>${shown?`<div class="answer ${c.a.length>100?"long":""}" role="status">${esc(c.a)}</div>${typed?`<p class="sub">Your answer · ${esc(session.typed||'Skipped')}</p>`:''}${c.why?`<p class="sub">${esc(c.why)}</p>`:''}`:typed?field('typed','Your answer',session.typed):''}</div>
 <div class="actions">${link('editReview',icon('edit',16)+'Edit')}${link('more','More …')}</div></section>
 <div class="dock"><div class="reviewbar">${shown?['Again','Hard','Good','Easy'].map((g,i)=>s.options.four||i===0||i===2?grade(g,i+1):'').join(''):primary('flip',`Show answer${s.options.keys?' <kbd>Space</kbd>':''}`)}</div>
 <p class="center sub small">${shown?'Did you remember it? Intervals are examples.':'Try to recall the answer before revealing it.'}</p></div></div>`;
}
function reveal(){
 if(session.revealed)return;
 session.typed=$('typed')?.value;session.revealed=true;render();main.focus({preventScroll:true});
}
let lastGrade=-Infinity,lastX,lastY;
function grade(g){
 if(!session?.revealed||page!=='review')return;
 lastGrade=performance.now();
 const id=session.queue[0],previous=clone(s);
 recordGrade(s,id,g);
 if(!persist()){s=store.home=previous;say('Grade not saved. Free space and retry, or stop.');return}
 if(session.drafts)delete session.drafts[id];
 removal=null; session.queue.shift();session.revealed=false;session.done++;
 if(g==='Again')session.queue.push(id);
 advance();
}
function undo(){
 const id=undoGrade(s);if(!id)return;
 if(!session){
  const queue=eligibility(s).queue.filter(other=>other!==id);
  session={from:s.log.length-1,initial:queue.length+1,queue,mode:'Review',started:Date.now(),done:1};
 }
 resumeClock();session.queue=[id,...session.queue.filter(x=>x!==id)];session.done=Math.max(0,session.done-1);session.revealed=true;page='review';render();main.focus();window.scrollTo(0,0);say('Grade undone');
}
function summary(){
 const q=eligibility(s),used=Math.floor(((session.pausedAt||Date.now())-session.started)/1000);
 const reviewed=new Set(sessionGrades().map(r=>r.id)).size;
 const misses=[...new Set(sessionGrades().filter(r=>r.grade==='Again').map(r=>r.id))].map(findCard).filter(Boolean);
 const next=upcoming();
 return `<section class="panel empty">${logo}<h1 class="block" style="font-size:2.35rem">${session.queue.length?'Review paused':'Session complete'}</h1><p>${reviewed} card${reviewed===1?'':'s'} reviewed · ${session.done} grade${session.done===1?'':'s'} saved · ${Math.floor(used/60)} min ${used%60} sec</p><p class="muted">${q.total} due (${q.overdue} overdue) · ${session.mode==='Catch-up'&&q.overdue?'New cards paused':q.learn.length+' new available'}${q.held?` · ${q.held} held until tomorrow`:''}</p>${s.undo?`<p>Last card · ${when(findCard(s.log[s.undo-1].id))}</p>`:''}
 ${session.mode==='Catch-up'&&q.overdue?`<p class="notice">At least ${Math.ceil(q.overdue/session.initial)} more sessions of ${session.initial}, before new work falls due.</p>`:''}
 ${next?`<p class="muted">Next scheduled review · ${when(next)}</p>`:''}
 ${misses.length?`<details class="misses"><summary>Missed cards (${misses.length})</summary>${misses.map(c=>`<p class="bar"><span>${esc(c.q)}</span><small>${when(c)}</small></p>`).join('')}</details>`:''}
 ${undoButton()}${actions(btn('today','Back to Today','ghost'),session.mode==='Catch-up'&&!session.queue.length&&q.overdue?primary('catch','Plan another session'):session.queue.length||q.queue.length?primary('resume','Continue review'):primary('stats','View insights'))}</section>`;
}
function catchup(){
 const q=eligibility(s),max=q.review.length;
 modal('Catch up at your pace',`<p>${q.overdue} overdue · ${q.total} due in all. Start with the cards most likely to need practice.</p>${max?field('batch','Cards this session',Math.min(max,10),`type="number" min="1" max="${max}"`)+`<p class="sub" id="estimate"></p><div class="notice">New cards wait during this session. The others keep their dates.</div>${footerButtons('beginCatch','Start catch-up')}`:`<p>Your review limit is full. Return tomorrow or change your limit.</p>${actions(primary('settings','Study settings'))}`}`);
 if(max)estimate()
}
function estimate(){
 const n=+$('batch').value,q=eligibility(s);
 $('estimate').textContent=n>0?`About ${Math.ceil(n/4)} min · At least ${Math.ceil(q.overdue/n)} sessions at this size, before new work falls due.`:'Choose a positive number.'
}
let editing=null;
function deckSelect(v,suggestion=''){
 return `<label>Deck<select id="selectDeck">${s.decks.map(d=>option(d,d===v)).join('')}<option value="" ${v?'':'selected'}>＋ New deck</option></select></label>
 <div id="newDestination" ${v?'hidden':''}>${field('destination','New deck name',suggestion)}</div>`
}
function destination(){
 const existing=$('selectDeck').value;
 if(existing)return existing;
 const name=$('destination').value.trim();
 if(!name||s.decks.some(d=>normalize(d)===normalize(name)))return fail('Enter a unique deck name or select an existing deck.','destination');
 return name;
}
function requestClose(){
 if(!$('editor')?.dataset.dirty)return close();
 $('discard').hidden=false;
 $('discard').querySelector('button').focus();
}
sheet.addEventListener('cancel',e=>{e.preventDefault();requestClose()});
// A repeated back gesture can force a dialog shut. Reopen it if a draft is unsaved.
sheet.addEventListener('close',()=>{
 if(sheet.open||!$('editor')?.dataset.dirty)return;
 sheet.showModal();requestClose();
});
function editor(c,preferred){
 editing=c?.id;
 modal(c?'Edit card':'Add a card',`<form id="editor">${deckSelect(c?.deck||preferred||deck||s.last||s.decks[0])}${area('question','Prompt',c?.q)}${area('answer','Answer',c?.a)}
 ${c?'':`<div class="small muted spaced">Try “What is the capital of Peru?” or use <code>{{c1::Lima}}</code> to hide a word.</div>${checkbox('reverse','Create a reverse card too')}`}
 <details ${c?.tags||c?.why?'open':''}><summary>Explanation and tags</summary>${area('why','Explanation or source',c?.why)}${field('tags','Tags',c?.tags)}</details><div id="duplicate" hidden>${checkbox("allowDuplicate","This prompt already exists. Keep another copy.")}</div></form><div class="notice" id="discard" hidden>Discard your changes? ${link("keepWriting","Keep writing")}${btn("discard","Discard","danger")}</div>${actions(c?'':btn('saveNext','Save & add another','ghost'),primary('save',c?'Save changes':'Save card'))}`,'question');
}
function newCard(q,a,deck,tags='',why=''){return {id:stamp(),q,a,deck,why,tags,due:null,interval:0,miss:0}}
function addPair(q,a,d,rev,tags,why){
 const c=newCard(q,a,d,tags,why);s.cards.push(c);
 if(rev){const other=newCard(a,q,d,tags,why);c.note=other.note=c.id;c.paired=other.paired=true;s.cards.push(other)}
}
function saveEditor(next){
 const prior=clone(s);
 const [q,a,t,w]=['question','answer','tags','why'].map(k=>$(k).value.trim());
 const d=destination();if(!d)return;
 if(!q)return fail('Write a prompt first.','question');
 const regex=/\{\{c(\d+)::([^{}]+)\}\}/g;
 const parts=[...q.matchAll(regex)];
 if(q.includes('{{')&&(!parts.length||q.replace(regex,'').includes('{{')||parts.some(m=>!m[2].trim())))return fail('Use a complete cloze like {{c1::Lima}}.','question');
 if(!parts.length&&!a)return fail('Write an answer first.','answer');
 if(parts.length&&(editing||$('reverse').checked))return fail('Create clozes on a new card with reverse turned off.','question');
 if(editing){
  const c=findCard(editing);if(sandbox==='Card repair'&&c.q!==q)c.miss=0;Object.assign(c,{q,a,deck:d,tags:t,why:w});
  if(c.note)for(const sib of s.cards.filter(b=>b.note===c.note&&b!==c)){
   Object.assign(sib,{deck:d,tags:t});if(c.paired)Object.assign(sib,{q:a,a:q});
  }
 }else if(parts.length){
  const note=stamp();
  for(const number of new Set(parts.map(m=>m[1]))){
   const question=q.replace(regex,(_,k,v)=>k===number?'[…]':v);
   s.cards.push({...newCard(question,q.replace(regex,'$2'),d,t,w),note});
  }
 }else addPair(q,a,d,$('reverse').checked,t,w);
 if(!editing){
  const prompts=new Set(prior.cards.map(c=>normalize(c.q)));
  const duplicate=s.cards.slice(prior.cards.length).some(c=>prompts.has(normalize(c.q)));
  if(duplicate&&!$('allowDuplicate').checked){
   s.cards.length=prior.cards.length;$('duplicate').hidden=false;$('allowDuplicate').focus();return;
  }
 }
 if(!s.decks.includes(d))s.decks.push(d);
 removal=null;
 s.last=d;s.undo=0;if(!persist()){s=store.home=prior;return fail('Could not save. Free space and try again.')}close();render();if(next)editor(null,d);else say(editing?'Changes saved':'Card saved to '+d)
}
let selected;
function detail(id){
 selected=id;const c=findCard(id);
 const cards=matchingCards();
 modal('Card details',`${cardNavigation(`<span>${esc(c.deck)}<small class="card-position">${cards.indexOf(c)+1} of ${cards.length}</small></span>`,cards.length)}<span class="tag">${when(c)}</span><h3 class="block handwriting">${esc(c.q)}</h3><p class="spaced handwriting">${esc(c.a)}</p><p class="muted">${esc(c.why)} ${esc(c.tags)}</p><hr><p class="small muted">${esc(c.miss)} misses · ${s.log.filter(r=>r.id===id&&!r.undone).length} grades in this demo</p>
 ${actions(btn('delete','Delete','danger'),btn('toggle',c.suspended?'Unsuspend':'Suspend','ghost'),primary('edit','Edit card'))}`)
}
function settings(){
 let o=s.options;
 modal('Study settings',`<div class="grid">${field('dueLimit','Daily reviews',o.limit,'type="number" min="0"')}${field('newLimit','Daily new cards',o.fresh,'type="number" min="0"')}</div>
 ${checkbox('pause','Pause new cards',s.paused)}${checkbox('four','Offer Hard and Easy',o.four)}
 <label>Target retention · <output id="targetValue">${o.target}%</output><input id="target" type="range" min="80" max="95" value="${o.target}"></label><p class="small muted">Higher targets usually mean more reviews. This prototype uses sample intervals.</p>
 <div class="grid"><label>Appearance<select id="theme">${['System','Light','Dark'].map(t=>option(t,t===o.theme)).join('')}</select></label><label>Card text<select id="size">${[85,100,125,150,200].map(t=>option(t+'%',t===o.size)).join('')}</select></label></div>
 <p id="example" class="spaced">What is osmosis?</p>${checkbox('keys','Keyboard shortcuts',o.keys)}${checkbox('swipe','Swipe to grade',o.swipe)}<p class="muted small">Use the info button for shortcuts and help. Swipe left for Again or right for Good after reveal.</p>
 ${footerButtons('apply','Save settings')}${page==='review'?'':'<hr>'+row('sync','cloud','Sync & backup')}`);
 $('example').style.fontSize=1.5*o.size/100+'rem'
}
function applySettings(){
 let limit=+$('dueLimit').value,fresh=+$('newLimit').value;
 if(![limit,fresh].every(n=>Number.isInteger(n)&&n>=0)||!$('dueLimit').value||!$('newLimit').value)return fail('Enter zero or a positive whole number for each limit.');
 const o=s.options;
 const limitsChanged=o.limit!==limit||o.fresh!==fresh||s.paused!==$('pause').checked;
 Object.assign(o,{limit,fresh,target:+$('target').value,size:parseInt($('size').value),theme:$('theme').value,keys:$('keys').checked,swipe:$('swipe').checked,four:$('four').checked});
 s.paused=$('pause').checked;close();
 if(limitsChanged&&session?.queue.length&&['Daily review','Catch-up','Review'].includes(session.mode)){
  const allowed=new Set(eligibility(s,session.scope).queue);
  const current=session.queue[0];
  session.queue=session.queue.filter(id=>allowed.has(id));
  if(current!==session.queue[0]){
   session.typed='';session.revealed=false;
   if(page==='review')advance();else render();
   return say('Study limits changed. The previous card stays ungraded.');
  }
 }
 render();say('Study settings saved')
}


const sampleRows=[['Prompt','Answer','Reverse'],...['Peru|Lima','Japan|Tokyo','Italy|Rome','Ghana|Accra','Brazil|Brasília','France|Paris','Ireland|Dublin','Spain|Madrid','Egypt|Cairo','Kenya|Nairobi','Portugal|Lisbon|yes','Japan|Tokyo','India|'].map(v=>v.split('|'))];
let incoming,book,sourceName,importDeck,sheetNumber;
function importScreen(){
 modal('Import cards',`<p class="muted">Try the example workbook, open a small file or paste two columns. Files stay in this browser.</p>
 <div class="sheetlist">${row('sample','decks','Try World capitals.xlsx','Example workbook · 13 rows, including two issues')}</div>
 <label class="file">Excel, CSV or TSV · up to 2 MB<input id="file" type="file" accept=".xlsx,.csv,.tsv"></label>
 ${area('paste','Or paste rows from a spreadsheet','',3)}<p class="muted small">Prompt, answer and optional reverse marker. Use tabs between columns.</p>
 ${footerButtons('pasteRows','Preview rows')}`)
}
function parseText(text,sep){
 const rows=[];let line=[],v='',quoted=false;
 for(let i=0;i<text.length;i++){
  let ch=text[i];
  if(ch==='"'&&quoted&&text[i+1]==='"'){v+='"';i++}
  else if(ch==='"')quoted=!quoted;
  else if(!quoted&&(ch===sep||ch==='\n')){
   line.push(v.trim());v='';if(ch==='\n'){rows.push(line);line=[]}
  }else if(ch!=='\r')v+=ch;
 }
 if(quoted)throw Error('Check quotation marks in the file.');
 rows.push([...line,v.trim()]);return rows;
}
// A small local reader for simple Office Open XML sheets with saved cell values.
async function workbook(file){
 const b=await file.arrayBuffer(),view=new DataView(b),dec=new TextDecoder();
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 let at=b.byteLength-22;
 while(at>=0&&u32(at)!==0x06054b50)at--;
 if(at<0)throw Error('Choose an unprotected .xlsx file.');
 const entries=new Map();let ptr=u32(at+16),left=8000000;
 for(let i=0;i<u16(at+10);i++){
  if(u32(ptr)!==0x02014b50||i>512)throw Error();
  const name=dec.decode(b.slice(ptr+46,ptr+46+u16(ptr+28)));
  entries.set(name,{method:u16(ptr+10),size:u32(ptr+20),start:u32(ptr+42)});
  ptr+=46+u16(ptr+28)+u16(ptr+30)+u16(ptr+32);
 }
 async function xml(name){
  const e=entries.get(name);if(!e)throw Error();
  const start=e.start+30+u16(e.start+26)+u16(e.start+28);
  let stream=new Blob([b.slice(start,start+e.size)]).stream();
  if(e.method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
  const chunks=[];for await(const part of stream){left-=part.length;if(left<0)throw Error();chunks.push(part)}
  const text=await new Blob(chunks).text();if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error();
  const doc=new DOMParser().parseFromString(text,'application/xml');if(doc.querySelector('parsererror'))throw Error();return doc;
 }
 const sheets=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels');
 const names=new Map([...rels.getElementsByTagName('Relationship')].map(e=>[e.getAttribute('Id'),e.getAttribute('Target')]));
 const strings=entries.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).getElementsByTagName('si')].map(t=>t.textContent):[];
 const pages=[];
 for(const el of sheets.getElementsByTagName('sheet')){
  const target=names.get(el.getAttribute('r:id'));
  const doc=await xml(target.startsWith('/')?target.slice(1):'xl/'+target),rows=[];
  for(const row of doc.getElementsByTagName('row')){
   const values=[];
   for(const cell of row.getElementsByTagName('c')){
    let code=cell.getAttribute('r').match(/^[A-Z]+/)[0],i=0;
    for(const l of code)i=i*26+l.charCodeAt(0)-64;
    if(i>100)continue;
    const t=cell.getAttribute('t'),v=cell.getElementsByTagName('v')[0]?.textContent;
    values[i-1]=t==='inlineStr'?cell.getElementsByTagName('is')[0]?.textContent:t==='s'?(strings[+v]||''):t==='e'?'':v??'';
   }
   rows.push(values)
  }
  pages.push({name:el.getAttribute('name'),rows});
 }
 return pages;
}
function openBook(pages,name){
 if(!pages.length)return fail('No sheets found.');
 book=pages;sourceName=name;sheetNumber=0;
 const suggestion=name.replace(/\.(xlsx|csv|tsv)$/i,'').trim();
 importDeck=deck||s.decks.find(d=>normalize(d)===normalize(suggestion))||(name==='Pasted rows'?s.last||s.decks[0]:'');
 mapping(suggestion);
}
function mapping(suggestion){
 const rows=book[sheetNumber].rows;
 const n=Math.max(2,...rows.slice(0,100).map(r=>r.length));
 const select=(t,id,i,skip=false)=>`<label>${t}<select id="${id}">${skip?'<option value="-1">None</option>':''}${Array.from({length:n},(_,j)=>`<option value="${j}" ${j===i?'selected':''}>${j+1} · ${esc((rows[0]?.[j]||'').slice(0,30))}</option>`).join('')}</select></label>`;
 modal('Preview import',`<p>${esc(sourceName)}</p><div class="grid mapping destination">${deckSelect(importDeck,suggestion)}</div>
 ${book.length>1?`<label>Sheet<select id="sheetChoice">${book.map((p,i)=>`<option value="${i}" ${sheetNumber===i?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`:''}
 <div class="grid mapping">${select('Prompt','frontCol',0)}${select('Answer','backCol',1)}</div>
 ${checkbox('headerRow','First row contains headings',/^(prompt|front|question|term)$/i.test(rows[0]?.[0]||''))}
 <details><summary>Other options</summary>${select('Reverse marker','revCol',/^reverse/i.test(rows[0]?.[2]||'')?2:-1,true)}${checkbox('keep','Keep duplicates as separate cards')}</details>
 <div id="totals" class="notice" role="status"></div><div class="preview" tabindex="0" id="rows" aria-label="Rows, issues first"></div>
 <p class="small muted">Check the saved values. Number formats, images and styles are omitted.</p><p class="small muted spaced">Restore replaces all cards. ${link('backupBefore','Back up now')}</p>${footerButtons('commit','Import cards','import')}`);
 previewRows();
}
function previewRows(){
 const rows=book[sheetNumber].rows,head=Number($('headerRow').checked);
 const cols=['frontCol','backCol','revCol'].map(id=>+$(id).value);
 const raw=rows.slice(head).map((r,i)=>({row:r,num:i+1+head})).filter(r=>r.row.some(t=>t?.trim()));
 const issues=cols[0]===cols[1]?'Choose different columns for the prompt and answer.':raw.length>1000?'Try up to 1,000 rows in the prototype.':!raw.length?'There are no data rows.':'';
 $('problem').textContent=issues;
 const all=inspectRows(raw.slice(0,1000).map(r=>cols.map(i=>r.row[i]||'')),s.cards);
 incoming=all.filter(r=>r.status==='Ready'||r.status==='Duplicate'&&$('keep').checked);
 const invalid=all.filter(r=>r.status.startsWith('Missing')).length;
 $('totals').textContent=`${all.length} rows · ${incoming.length} ready · ${all.length-invalid-incoming.length} skipped · ${invalid} invalid → ${incoming.reduce((a,r)=>a+1+Number(r.reverse),0)} cards`;
 const ordered=all.map((r,i)=>({...r,num:raw[i].num})).sort((a,b)=>Number(a.status==='Ready')-Number(b.status==='Ready'));
 $('rows').innerHTML=ordered.map(r=>`<div class="bar"><span class="grow"><span class="muted">${r.num}.</span> ${esc(r.q)} ${r.reverse?'↔':'→'} ${esc(r.a)}</span><small class="${r.status==='Ready'?'':'issue'}">${r.status==='Duplicate'&&$('keep').checked?'Duplicate kept':r.status}</small></div>`).join('');
 $('rows').scrollTop=0;
 sheet.querySelector('[data-do="commit"]').disabled=!!issues||!incoming.length;
}
function commitImport(){
 const prior=clone(s),d=destination(),before=s.cards.length,totals=$('totals').textContent;
 if(!d)return;
 if(!s.decks.includes(d))s.decks.push(d);
 removal=null;
 incoming.forEach(r=>addPair(r.q,r.a,d,r.reverse));s.last=d;s.undo=0;if(!persist()){s=store.home=prior;return fail('Import stopped. Free up storage and try again.')}go('today');
 modal('Import complete',`<h3>${s.cards.length-before} cards added to ${esc(d)}</h3><p class="sub">${totals.replace('ready','imported')}</p><p class="notice">Today’s new-card limit is ${s.options.fresh}. ${eligibility(s,d).learn.length} new cards are available in this deck.</p>${actions(link('import','Import again'),primary('deck:'+s.decks.indexOf(d),'Open deck'))}`);
}
let snapshot=null,safe=null,sandboxCopies=[],savedSafety=null;
if(sandbox)try{sandboxCopies=JSON.parse(sessionStorage.getItem(trialKey)).copies||[]}catch{}
function copies(){return sandbox?sandboxCopies:store.backups}
function backup(){
 const list=copies(),prior=list.slice();
 list.unshift({date:new Date().toLocaleString(),content:clone(s)});list.splice(7);
 if(!persist()){store.backups=prior;fail('Local storage unavailable. Save an outside copy.');return false}
 return true;
}
function download(name,text,type='application/json'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function sync(){
 modal('Sync & backup',`<p class="muted">${sandbox?'This temporary collection lasts until you exit the demo or close the tab.':'This collection lives in this browser. Clearing storage also removes local copies.'}</p>
 ${actions(btn('backup','Back up now','ghost'),primary('export','Save outside copy'))}
 <div class="sheetlist">${row('restoreFile','save','Restore a prototype backup','Open a Recall prototype JSON file')}${row('csv','decks','Export card text','CSV only · no review progress')}${row('pair','cloud','Connect another device','Simulated sync · no files sent')}</div>
 <h3 class="block">Local backups</h3><div class="sheetlist">${safe?row('restoreSafe','undo','Undo last restore','Return to the previous collection'):''}${copies().map((b,i)=>row('restore:'+i,'clock',b.date,counts(b.content))).join('')||'<p class="muted small spaced">No local backups yet.</p>'}</div>`);
}
function counts(c){return `${c.cards.length} cards · ${c.log.filter(r=>!r.undone).length} grades`}
function previewRestore(b){
 snapshot=b;
 modal('Restore this backup?',`<p class="small muted">${esc(b.date)}</p><h3 class="block">Current collection</h3><p>${counts(s)}</p><h3 class="block">After restore</h3><p>${counts(b.content)}</p><div class="notice">This replaces all current cards, grades and settings. A safety copy will let you undo the restore. No devices will connect. The safety copy lasts until you reload or start another restore.</div>${footerButtons('restoreNow','Restore collection','sync')}`);
}
function readBackup(text){
 const b=JSON.parse(text),v=b.content;
 const check=x=>typeof x==='string',id=x=>check(x)&&/^[a-z0-9-]+$/.test(x);
 if(b.format!=='recall-prototype-1'||!check(b.date)||!v.decks.length||!v.decks.every(check)||!v.cards.every(c=>id(c.id)&&check(c.q)&&check(c.a)&&v.decks.includes(c.deck)&&(Number.isInteger(c.due)||c.due===null))||!v.log.every(r=>id(r.id)&&Object.hasOwn(gradeDays,r.grade)&&r.before&&typeof r.before==='object')||!Number.isInteger(v.day)||!v.shown||typeof v.shown!=='object'||![v.options.fresh,v.options.limit,v.options.size,v.options.target].every(Number.isInteger)||v.undo&&(!Number.isInteger(v.undo)||!v.log[v.undo-1]||!v.cards.some(c=>c.id===v.log[v.undo-1].id)))throw Error();
 if(new Set(v.cards.map(c=>c.id)).size!==v.cards.length||!v.cards.every(c=>Number.isInteger(c.miss)&&Number.isInteger(c.interval)&&(!c.note||id(c.note))))throw Error();
 for(const r of v.log){
  const {due,miss,interval}=r.before;
  if(!(due===null||Number.isInteger(due))||!Number.isInteger(miss)||!Number.isInteger(interval))throw Error();
  r.before={due,miss,interval};
 }
 return b;
}


function scenarios(){
 modal('Try scenarios',`<p class="muted">Starting a scenario replaces any temporary demo. Your saved collection stays separate.</p>
 <div class="sheetlist">${row('blank','plus','First time here','Start empty, then create or import a deck')}${row('missed','clock','Back after a week','Pick a short catch-up session')}${row('pair','cloud','Phone and laptop','Preview a simulated sync conflict')}${row('advanceDay','calendar','Try tomorrow','See how cards return on the next study day')}${row('demo','today','Fresh daily review','Start the original sample session again')}</div>
 <div class="caps block">Later releases · previews</div>
 <div class="sheetlist">${row('typed','edit','Type an answer','Compare your answer and grade it yourself')}${row('repair','sliders','Repair a difficult card','Explore a rewrite after eight misses')}${row('paper','print','Study on paper','Print a sheet and report missed cards')}${row('exam','calendar','Plan for an exam','Balance time against new material')}${row('application','book','Apply an idea','Try a scenario and check your reasoning')}${row('ai','edit','Try AI drafting','Check a sample draft against its source')}${row('audio','play','Study by ear','Walk through hands-free review')}${row('family','decks','Family profile','Try a separate five-card collection')}</div>${sandbox?primary('exit','Return to my cards'):''}`);
}
function enterDemo(name,empty=false){
 if(!sandbox)savedSafety=safe;
 sandbox=name;s=collection(empty);s.options=clone(store.home.options);s.options.limit=150;s.options.fresh=10;
 sandboxCopies=[];safe=null;session=null;removal=null;deck='';close()
}
function example(name){
 enterDemo(name);
 if(name==='Missed week'){s.day=7;s.missed=true}
 if(name==='Tomorrow'){s=clone(store.home);s.day++;s.shown={};s.undo=0}
 if(name==='Sam'){
  s.cards=s.cards.filter(c=>c.deck==='Spanish').slice(0,5);s.decks=['Spanish'];s.history=false;s.options.four=false;s.options.size=125;
 }
 go('today')
}
function pair(){
 modal('Connect another device',`<span class="tag">Simulation · no transfer</span><p class="spaced">Imagine a laptop and phone using the same folder. Anyone with access to that folder could read its contents.</p><h3>Laptop · ${s.cards.length} cards</h3><p class="muted">Phone · 1 additional card, 1 updated answer</p><div class="notice">After merge · ${s.cards.length+1} cards. Keep both review histories and compare conflicting edits. The real app would make a safety copy before merging.</div>${footerButtons('conflict','Preview conflict')}`)
}
function printPreview(){
 const list=s.cards.filter(c=>!c.suspended&&(!deck||c.deck===deck)).slice(0,8);
 if(!list.length)return say('No cards to print');
 modal('Study sheet',`<span class="tag">R2 preview · up to 8 cards</span><p class="spaced">Fold or cover the answers as you study. Paper study leaves due dates unchanged.</p><div class="preview" tabindex="0">${list.map((c,i)=>`<div><strong>K${i+1}</strong> · ${esc(c.q)}</div>`).join('')}</div>${actions(btn('report','Report misses','ghost'),primary('printNow','Print test sheet'))}`);
 document.querySelector('.print-only')?.remove();
 const box=document.createElement('div');box.className='print-only';box.innerHTML=list.map((c,i)=>`<article>K${i+1} · ${esc(c.q)}<p>${esc(c.a)}</p></article>`).join('');document.body.append(box);
}
function plan(){
 const days=+$('days').value,minutes=+$('minutes').value;
 const available=Math.floor(days*minutes/2);
 $('load').textContent=`At an assumed 2 min per unseen card including repeats, ${available>=120?'all 120 cards fit the budget.':`${available} of 120 cards fit. Add time or reduce scope.`} Ordinary due dates stay unchanged.`;
}
let practiceMark,reportList=[];
function previewAction(action,arg){
 switch(action){
 case 'scenarios':scenarios();break;
 case 'blank':enterDemo('First use',true);go('today');break;
 case 'missed':example('Missed week');break;
 case 'demo':example('Daily review');break;
 case 'advanceDay':example('Tomorrow');break;
 case 'family':example('Sam');modal('Sam’s cards',`<p>This temporary profile has its own five cards and grades. Profiles separate study history, but anyone on the device can open them.</p>${actions(primary('review','Start Sam’s review'))}`);break;
 case 'exit':sandbox=null;s=store.home;safe=savedSafety;session=null;removal=null;loadSession();go('today');break;
 case 'typed':example('Typed review');start(eligibility(s).queue.slice(0,4),'Typed review');break;
 case 'pair':pair();break;
 case 'conflict':modal('Which answer should stay?',`<p class="muted">Sample conflict · Capital of Japan</p>${row('picked:Laptop','book','Laptop · Tokyo','Earlier edit')}${row('picked:Phone','book','Phone · Tokyo, Japan','Later edit')}${link('pair','Back to preview')}`);break;
 case 'picked':modal('Simulated exchange',`<p>${arg} wording selected. Both versions remain available for comparison.</p><div class="notice">Waiting for the other device to open the file.</div>${actions(primary('receipt','Simulate receipt'))}`);break;
 case 'receipt':modal('Receipt confirmed',`<p>Both sample devices show ${s.cards.length+1} cards. The duplicate transfer added no grades.</p><p class="muted">This was a simulation. Your collection is unchanged.</p>${actions(primary('close','Done'))}`);break;
 case 'repair':example('Card repair');s.cards[0].miss=8;selected=s.cards[0].id;modal('This card may need a rewrite',`<span class="tag">8 misses</span><h3 class="block">${esc(s.cards[0].q)}</h3><p class="sub">${esc(s.cards[0].a)}</p><p class="notice">Clarify the wording to keep the schedule, or suspend the card to take it out of reviews.</p>${actions(btn('toggle','Suspend','ghost'),primary('edit','Rewrite card'))}`);break;
 case 'paper':example('Paper study');printPreview();break;
 case 'print':printPreview();break;
 case 'printNow':close();window.print();break;
 case 'report':modal('Report missed cards',`<p class="muted">R3 preview · Enter the short IDs you missed. Only a digital grade changes the schedule.</p>${field('ids','Card IDs','K1, K2, K2')}${footerButtons('follow','Check IDs')}`);break;
 case 'follow':{
  const list=s.cards.filter(c=>!c.suspended&&(!deck||c.deck===deck)).slice(0,8);
  const ids=[...new Set($('ids').value.toUpperCase().split(/[\s,]+/).filter(Boolean))];
  const reported=ids.map(id=>/^K[1-8]$/.test(id)?list[Number(id.slice(1))-1]:null).filter(Boolean);
  const seen=new Set();
  reportList=reported.filter(c=>{
   const note=c.note||c.id;
   if(c.buried===s.day||seen.has(note)||(s.shown[note]&&s.shown[note]!==c.id))return false;
   seen.add(note);return true
  });
  if(reported.length&&!reportList.length)return fail('All these cards are held until the next study day.','ids');
  if(!reportList.length)return fail('Enter a printed ID such as K1.','ids');
  modal('Digital follow-up',`<p>${reportList.length} unique cards · ${ids.length-reported.length} unknown IDs ignored · ${reported.length-reportList.length} held until tomorrow</p><div class="preview" tabindex="0">${reportList.map(c=>`<div>${esc(c.q)}</div>`).join('')}</div><p class="notice">Reporting left the schedule unchanged. Grading counts as a scheduled review.</p>${footerButtons('followStudy','Review reported cards')}`);break}
 case 'followStudy':start(reportList.map(c=>c.id),'Paper follow-up');break;
 case 'exam':modal('Exam plan',`<span class="tag">Sample projection · 120 unseen cards</span><label>Days to go<select id="days"><option>14</option><option>28</option><option>56</option></select></label><label>Minutes per day<select id="minutes"><option>10</option><option>15</option><option>20</option><option>30</option></select></label><p id="load" class="notice" role="status"></p>${actions(primary('close','Finish preview'))}`);plan();break;
 case 'application':modal('Apply what you know',`<p>A plant cell is placed in concentrated salt water. What happens to the cell, and why?</p>${area('reason','Your reasoning','',4)}<p class="sub small">Separate from your card schedule.</p>${footerButtons('rubric','Compare with rubric')}`);break;
 case 'rubric':practiceMark=$('reason').value;modal('Compare your reasoning',`<p>${esc(practiceMark||'No answer entered')}</p>${checkbox('out','Water leaves the cell.')}${checkbox('osmosis','Osmosis explains the movement across the membrane.')}${actions(primary('score','Check result'))}`);break;
 case 'score':modal('Application result',`<h3>${+$('out').checked + +$('osmosis').checked} of 2 points</h3><p class="sub">This result is temporary. No grades were recorded.</p>${actions(primary('close','Done'))}`);break;
 case 'ai':modal('Draft from notes',`<p>AI drafting is off. With a provider, your selected passage would leave this device and charges could apply.</p><div class="notice">This preview uses a prepared example. Nothing is sent or enabled.</div>${footerButtons('draft','See sample draft')}`);break;
 case 'draft':example('Draft approval');modal('Check the draft',`<p class="muted">Source passage</p><p>“Chloroplasts contain chlorophyll, which absorbs light energy.”</p>${area('draftQ','Prompt','Which pigment in chloroplasts absorbs light?')}${area('draftA','Answer','Chlorophyll')}${actions(btn('close','Reject','ghost'),primary('approve','Accept card'))}`);break;
 case 'approve':if(!$('draftQ').value.trim()||!$('draftA').value.trim())return fail('Complete both fields.');addPair($('draftQ').value,$('draftA').value,'Biology',false,'AI draft','Chloroplasts contain chlorophyll, which absorbs light energy.');go('decks','Biology');say('Approved card added to the temporary deck');break;
 case 'audio':example('Audio rehearsal');modal('Hands-free rehearsal',`<p class="muted">Text simulation · No microphone or voice service.</p><h3 class="block">“What does el bosque mean?”</h3>${actions(primary('hear','Hear answer'))}`);break;
 case 'hear':modal('“The forest.”',`<p>Choose the grade you would say.</p>${actions(btn('spoken:Again','Again','ghost'),primary('spoken:Good','Good'))}`);break;
 case 'spoken':modal('Heard “'+arg+'”',`<p>${arg==='Again'?'Returns this session.':'Next review in 5 days.'} Confirm or try saying it again.</p>${footerButtons('voiceGrade:'+arg,'Confirm grade','hear')}`);break;
 case 'voiceGrade':recordGrade(s,'1-7',arg);go('today');say('Grade saved in the temporary demo');break;
 }
}


function act(command){
 const [action,arg]=command.split(':');
 switch(action){
 case 'today':case 'stats':case 'decks':go(action);break;
 case 'deck':go('decks',s.decks[+arg]);break;
 case 'previousCard':browseCard(-1);break;
 case 'nextCard':browseCard(1);break;
 case 'card':detail(arg);break;
 case 'help':showHelp();break;
 case 'add':editor();break;
 case 'edit':editor(findCard(selected));break;
 case 'save':case 'saveNext':saveEditor(action==='saveNext'&&!editing);break;
 case 'newdeck':case 'rename':modal(deck?'Rename deck':'New deck',field('deckName','Deck name',deck)+footerButtons('saveDeck','Save deck'),'deckName');break;
 case 'saveDeck':{
  const d=$('deckName').value.trim();if(!d||s.decks.some(k=>k!==deck&&normalize(k)===normalize(d)))return fail('Enter a unique deck name.','deckName');
  if(deck){if(session?.scope===deck)session.scope=d;s.decks[s.decks.indexOf(deck)]=d;s.cards.filter(c=>c.deck===deck).forEach(c=>c.deck=d);if(s.last===deck)s.last=d}
  else s.decks.push(d);
  change();go('decks',d);break}
 case 'deleteDeck':
  if(s.decks.length>1&&!s.cards.some(c=>c.deck===deck))modal('Delete empty deck?',`<p>${esc(deck)}</p>${footerButtons('removeDeck','Delete deck')}`);
  break;
 case 'removeDeck':
  if(s.decks.length>1&&!s.cards.some(c=>c.deck===deck)){
   s.decks=s.decks.filter(d=>d!==deck);if(s.last===deck)s.last=s.decks[0];change();go('decks');
  }
  break;
 case 'clear':filter='All cards';query='';render();break;
 case 'toggle':{let c=findCard(selected);c.suspended=!c.suspended;change();close();render();say(c.suspended?'Card suspended':'Back in review');break}
 case 'delete':{const c=findCard(selected),related=s.cards.filter(b=>c.note?c.note===b.note:b===c);
  modal('Delete permanently?',`<p>This removes ${related.length} card(s) including any siblings. ${s.log.filter(r=>related.some(b=>b.id===r.id)).length} past grades stay in statistics. Only restoring an earlier backup can recover these cards.</p>${footerButtons('confirmDelete','Delete permanently')}`);break}
 case 'confirmDelete':{const c=findCard(selected);s.cards=s.cards.filter(b=>c.note?c.note!==b.note:b.id!==selected);change();close();render();say('Deleted');break}
 case 'settings':settings();break;
 case 'apply':applySettings();break;
 case 'review':
  if(session?.queue.length&&session.scope!==deck){
   modal('Switch reviews?',`<p>All grades are saved. Remaining cards stay due. Start a new review in ${esc(deck)}?</p>${footerButtons('switchReview','Switch review')}`);
   break;
  }
  s.catching=false;start();break;
 case 'switchReview':s.catching=false;start();break;
 case 'resume':if(session?.queue.length){resumeClock();page='review';
  const c=findCard(session.queue[0]);s.shown[c.note||c.id]=c.id;
  render();main.focus();window.scrollTo(0,0)}else start(eligibility(s).queue);break;
 case 'flip':reveal();break;
 case 'grade':grade(arg);break;
 case 'stop':page='done';render();main.focus();window.scrollTo(0,0);break;
 case 'undo':undo();break;
 case 'editReview':if(!session.revealed)modal('Editing reveals the answer',`<p>You can grade the card or bury it for today when you return.</p>${footerButtons('openEdit','Continue')}`);else act('openEdit');break;
 case 'openEdit':session.revealed=true;render();editor(findCard(session.queue[0]));break;
 case 'more':modal('Card options',actions(btn('bury','Bury until tomorrow','ghost'),btn('suspend','Suspend','danger'))+'<p class="muted spaced">Suspended cards stay out of review until you restore them in Decks.</p>');break;
 case 'undoRemoval':undoRemoval();break;
 case 'bury':case 'suspend':{
  const c=findCard(session.queue[0]);
  removal={card:c.id,previous:{buried:c.buried,suspended:c.suspended},review:clone(session),undo:s.undo,label:action==='bury'?'Buried until tomorrow':'Card suspended'};
  if(action==='bury')c.buried=s.day;else c.suspended=true;
  s.undo=0;session.queue.shift();advance();break}
 case 'catch':catchup();break;
 case 'beginCatch':{const q=eligibility(s),n=+$('batch').value;
  if(!Number.isInteger(n)||n<1||n>q.review.length)return fail('Choose 1 to '+q.review.length+' cards.','batch');
  s.catching=true;start(q.review.slice(0,n).map(c=>c.id),'Catch-up');break}
 case 'import':importScreen();break;
 case 'sample':openBook([{name:'Capitals',rows:sampleRows},{name:'Languages',rows:[['Prompt','Answer'],['Hello','Hola'],['Good morning','Buenos días']]}],'World capitals.xlsx');break;
 case 'pasteRows':{let v=$('paste').value;if(!v.trim())return fail('Paste your rows, select a file or try the example.','paste');try{openBook([{rows:parseText(v,v.includes('\t')?'\t':',')}],'Pasted rows')}catch{fail('Check the row formatting and try again.')}break}
 case 'commit':commitImport();break;
 case 'backupBefore':if(!backup())break;$('problem').textContent='';sheet.querySelector('[data-do="backupBefore"]').textContent='Local copy made';break;
 case 'sync':sync();break;
 case 'backup':if(backup())sync();break;
 case 'export':download('recall-backup.json',JSON.stringify({format:'recall-prototype-1',date:new Date().toLocaleString(),content:s}));break;
 case 'csv':download('recall-cards.csv',[['Prompt','Answer','Deck','Tags'],...s.cards.map(c=>[c.q,c.a,c.deck,c.tags])].map(r=>r.map(t=>'"'+String(t||'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv');break;
 case 'restore':previewRestore(copies()[+arg]);break;
 case 'restoreSafe':previewRestore(safe);break;
 case 'restoreFile':modal('Open a backup','<label>Recall prototype JSON file<input type="file" accept=".json" id="backupFile"></label>'+actions(link('sync','Back to backups')));break;
 case 'restoreNow':{
  const previous=s;s=clone(snapshot.content);
  if(!sandbox)store.home=s;
  if(!persist()){s=store.home=previous;return fail('Restore could not be saved. The original is unchanged.')}
  safe={date:new Date().toLocaleString(),content:previous};
  session=null;removal=null;go('today');say('Restored · '+counts(s));break}
 case 'close':requestClose();break;
 case 'keepWriting':$('discard').hidden=true;$('question').focus();break;
 case 'discard':close();break;
 default:previewAction(action,arg)
 }
}
document.addEventListener('click',e=>{
 if(page==='review'&&performance.now()-lastGrade<270&&e.detail>0&&Math.abs(e.clientX-lastX)<12&&Math.abs(e.clientY-lastY)<12&&(e.target.closest('[data-do=flip]')||e.target.closest('#flip')))return;
 const b=e.target.closest('[data-do]');
 if(b){if(b.dataset.do.startsWith('grade:')){lastX=e.clientX;lastY=e.clientY}e.preventDefault();act(b.dataset.do)}
 else if(e.target.closest('#flip')&&!e.target.closest('input,label'))reveal();
});
sheet.addEventListener('submit',e=>{e.preventDefault();if($('editor'))act('save')});
document.addEventListener('input',e=>{
 if(e.target.closest('#editor')){
  $('editor').dataset.dirty='true';
  if(['question','answer','reverse'].includes(e.target.id)){$('duplicate').hidden=true;$('allowDuplicate').checked=false}
 }
 if(e.target.id==='typed')session.typed=e.target.value;
 switch(e.target.id){
 case 'search':query=e.target.value;showCards();break;
 case 'batch':estimate();break;
 case 'target':$('targetValue').textContent=e.target.value+'%';break;
 }
});
document.addEventListener('change',async e=>{
 const el=e.target;
 switch(el.id){
 case 'filter':filter=el.value;showCards();break;
 case 'size':$('example').style.fontSize=1.5*parseInt(el.value)/100+'rem';break;
 case 'selectDeck':$('newDestination').hidden=!!el.value;if(!el.value)$('destination').focus();break;
 case 'sheetChoice':sheetNumber=+el.value;importDeck=$('selectDeck').value;mapping($('destination').value);break;
 case 'keep':case 'frontCol':case 'backCol':case 'revCol':case 'headerRow':previewRows();break;
 case 'minutes':case 'days':plan();break;
 case 'backupFile':case 'file':{
  const f=el.files[0];if(!f)return;
  try{
   if(el.id==='backupFile'){if(f.size>8000000)throw Error();const b=readBackup(await f.text());if(el.isConnected)previewRestore(b);return}
   if(f.size>2000000)return fail('Choose a file under 2 MB.');
   const pages=/\.xlsx$/i.test(f.name)?await workbook(f):/\.(csv|tsv)$/i.test(f.name)?[{rows:parseText(await f.text(),/\.csv$/i.test(f.name)?',':'\t')}]:[];
   if(el.isConnected)openBook(pages,f.name)
  }catch{if(el.isConnected)fail(el.id==='file'?'Cannot read this file. Try a simple .xlsx or paste text columns.':'Invalid prototype backup. Your current collection is unchanged.')}
  break}
 }
});
document.addEventListener('keydown',e=>{
 if($('guide')?.open||e.isComposing)return;
 if(e.key==='?'&&s.options.keys&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();if(!e.repeat)showHelp(true);return;
 }
 if(s.options.keys&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey
    &&!e.target.matches('input,textarea,select')&&(sheet.open?sheet:main).querySelector('.card-nav')){
  e.preventDefault();if(!e.repeat)browseCard(e.key==='ArrowRight'?1:-1);return;
 }
 if(sheet.open&&e.key==='Escape'&&!e.isComposing){
  e.preventDefault();if(!e.repeat)requestClose();return;
 }
 if(e.repeat){if(page==='review'&&e.key===' ')e.preventDefault();return}
 if(sheet.open){
  if(e.target.id==='deckName'&&e.key==='Enter'){e.preventDefault();act('saveDeck');return}
  if($('editor')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();act('saveNext')}
  return;
 }
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){
  if(e.target.id==='typed'&&e.key==='Enter')reveal();return;
 }
 if(e.key===' '&&e.target.closest('button')&&!e.target.closest('[data-do^="grade:"]'))return;
 if(e.key===' '&&e.target.closest('[data-do^="grade:"]')){e.preventDefault();return}
 if(!s.options.keys||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='n'){e.preventDefault();act('add')}else if(k==='z'&&removal)undoRemoval();else if(k==='z'&&s.undo)undo();

 else if(page==='review'){
  if(k===' '){e.preventDefault();reveal()}
  else if(k==='e'){e.preventDefault();act('editReview')}
  else if(k==='escape')act('stop');
  else if(['1','3'].includes(k)||s.options.four&&['2','4'].includes(k))grade(Object.keys(gradeDays)[+k-1]);
 }
});
let startPoint;
document.addEventListener('touchstart',e=>{startPoint=e.target.closest('#flip')&&e.touches[0]},{passive:true});
document.addEventListener('touchend',e=>{
 if($('guide')?.open||!startPoint||!s.options.swipe||!session?.revealed||sheet.open)return;
 const end=e.changedTouches[0],dx=end.clientX-startPoint.clientX,dy=end.clientY-startPoint.clientY;
 if(Math.abs(dx)>80&&Math.abs(dy)<55)grade(dx<0?'Again':'Good');
 startPoint=null
},{passive:true});
loadSession();
render();
if(params.has('scenarios'))scenarios();


