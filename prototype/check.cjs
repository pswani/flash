
// Re-run the counted examples with Node, without a browser or any npm packages.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const source=read('study.js');
assert.doesNotMatch(source,/\b(document|window\s*\.|localStorage|sessionStorage|fetch|Date|Math\.random|crypto|require|import)\b/);
const {collection,eligibility,recordGrade,undoGrade,retention,inspectRows}=vm.runInNewContext(source+'\n;({collection,eligibility,recordGrade,undoGrade,retention,inspectRows})');
const s=collection();
assert.equal(s.cards.length,93);
assert.equal(new Set(s.cards.map(c=>c.q)).size,93);
assert.equal(eligibility(s).queue.length,24);
assert.equal(eligibility(s).overdue,3);
s.options.limit=1;
const id=eligibility(s).review[0].id;
recordGrade(s,id,'Again');
assert.equal(eligibility(s).review[0].id,id);
recordGrade(s,id,'Good');
assert.equal(eligibility(s).review.length,0);
assert.equal(retention(s).n,101);
assert.equal(retention(s).success,89);
assert.equal(undoGrade(s),id);
assert.equal(eligibility(s).review.length,1);
assert.equal(undoGrade(s),undefined);
const empty=collection(true);
const rows=Array.from({length:10},(_,i)=>['Question '+i,'Answer']);
rows.push(['A','B','yes'],[' question  1 ','Answer'],['Incomplete','']);
const preview=inspectRows(rows,[]);
assert.equal(preview.filter(r=>r.status==='Ready').length,11);
assert.equal(preview.filter(r=>r.status==='Duplicate').length,1);
assert.equal(preview.filter(r=>r.status==='Missing answer').length,1);
for(const [i,r] of preview.entries()){
 if(r.status!=='Ready')continue;
 const card={id:'p'+i,note:'p'+i,q:r.q,a:r.a,deck:'My cards',due:null,interval:0,miss:0};
 empty.cards.push(card);
 if(r.reverse)empty.cards.push({...card,id:'reverse',q:card.a,a:card.q});
}
assert.equal(empty.cards.length,12);
assert.equal(eligibility(empty).learn.length,10);
assert.equal(inspectRows(rows,empty.cards).filter(r=>r.status==='Ready').length,0);
for(const k of [0,1,2])recordGrade(empty,'p'+k,'Good');
undoGrade(empty);recordGrade(empty,'p2','Good');
assert.equal(retention(empty).n,0);
assert.equal(eligibility(empty).learn.length,7);
assert.equal(empty.log.length,4);
assert.equal(empty.log.filter(r=>r.undone).length,1);
empty.options.fresh=20;
assert.equal(eligibility(empty).learn.length,8);
const built=read('Recall.html');
for(const file of ['app.js','style.css','study.js','help.js','art.js'])assert.ok(built.includes(read(file)),`Rebuild ${file}`);
console.log('Passed queue, repeats, undo, import, sibling, retention and standalone build checks.');

