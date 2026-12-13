
// Day offsets and intervals are illustrative. No dependency on a clock, storage or DOM.
const samples=[
 ['Biology','leaf',[
 ['Which organelle produces most of the ATP in a cell?','The mitochondrion.','Cellular respiration converts energy from nutrients into ATP.'],
 ['What connects the two strands of DNA?','Hydrogen bonds between complementary bases.'],
 ['Where does photosynthesis take place?','In chloroplasts.'],
 ['What is the role of ribosomes?','They build proteins.'],
 ['What is osmosis?','Movement of water across a selectively permeable membrane.'],
 ['What does mRNA carry?','Instructions for making a protein.'],
 ['Which cells produce antibodies?','Plasma cells.'],
 ['What pigment captures light in plants?','Chlorophyll.'],
 ['What is the basic unit of heredity?','A gene.'],
 ['What is active transport?','Moving substances against a concentration gradient using energy.'],
 ['Which molecule stores genetic information?','DNA.']
 ]],
 ['Spanish','lang',[
 ['How do you say “see you tomorrow” in Spanish?','Hasta mañana.'],
 ['What does “a menudo” mean?','Often.'],
 ['What does “la orilla” mean?','The shore or bank.'],
 ['How do you say “I used to read”?','Leía.'],
 ['What does “aprender” mean?','To learn.'],
 ['How do you say “a cup of tea”?','Una taza de té.'],
 ['What does “el bosque” mean?','The forest.'],
 ['What does “cerca” mean?','Near.']
 ]],
 ['Art history','column',[
 ['Who painted The Starry Night?','Vincent van Gogh.'],
 ['What is chiaroscuro?','A strong contrast between light and dark.'],
 ['Where did the Renaissance begin?','In Italy.'],
 ['What is a fresco?','Pigment painted onto fresh plaster.'],
 ['Which movement is Claude Monet associated with?','Impressionism.']
 ]]
];
const extraCards=[
 [
 'Which organ pumps blood through the body?|The heart.',
 'What are the building blocks of proteins?|Amino acids.',
 'What is the division of a cell nucleus into two genetically identical nuclei called?|Mitosis.',
 'Which part of the brain coordinates balance and fine movement?|The cerebellum.',
 'Which blood cells carry oxygen?|Red blood cells.',
 'What is the largest organ of the human body?|The skin.',
 'What gas do plants take in for photosynthesis?|Carbon dioxide.',
 'What is the study of fungi called?|Mycology.',
 'Which plant tissue carries water from the roots?|Xylem.',
 'What is an enzyme?|A biological catalyst.',
 'What is the movement of particles down a concentration gradient called?|Diffusion.',
 'What is a group of organisms of one species living in an area called?|A population.',
 'Where does transcription occur in a eukaryotic cell for nuclear genes?|In the nucleus.',
 'What is the liquid portion of blood called?|Plasma.',
 'Which part of the eye regulates pupil size?|The iris.',
 'What is the main structural component of plant cell walls?|Cellulose.',
 'What are the different forms of a gene called?|Alleles.',
 'What is an organism that makes its own food called?|An autotroph.',
 'Which RNA carries amino acids to ribosomes?|Transfer RNA.',
 'What is the basic structural unit of a living organism?|The cell.',
 'What sugar is found in RNA?|Ribose.',
 'What is the function of myelin?|Insulation that speeds nerve impulse transmission.',
 'What type of bond links amino acids in a protein?|A peptide bond.'
 ],
 ['la mesa|the table','el río|the river','la ventana|the window','el camino|the path','la llave|the key','el viaje|the trip','la luz|the light','el mar|the sea','ayer|yesterday','todavía|still','nunca|never','la nube|the cloud','siempre|always','la hoja|the leaf','la silla|the chair','el viento|the wind','la ciudad|the city','la lluvia|the rain','el jardín|the garden','la luna|the moon','el cielo|the sky','la puerta|the door','el otoño|autumn','la estrella|the star'],
 ['Guernica|Pablo Picasso','The Persistence of Memory|Salvador Dalí','The Two Fridas|Frida Kahlo','The Birth of Venus|Sandro Botticelli','The Night Watch|Rembrandt','The Kiss (1907–08)|Gustav Klimt','Girl with a Pearl Earring|Johannes Vermeer','The School of Athens|Raphael','The Scream|Edvard Munch','Las Meninas|Diego Velázquez','The Garden of Earthly Delights|Hieronymus Bosch','Mona Lisa|Leonardo da Vinci','American Gothic|Grant Wood','Nighthawks|Edward Hopper','The Swing (1767)|Jean-Honoré Fragonard','Liberty Leading the People|Eugène Delacroix','The Raft of the Medusa|Théodore Géricault','The Hay Wain|John Constable','The Arnolfini Portrait|Jan van Eyck','The Dance Class|Edgar Degas','Impression, Sunrise|Claude Monet','The Son of Man|René Magritte']
];
const gradeDays={Again:0,Hard:2,Good:5,Easy:9};
function collection(empty=false){
 const decks=empty?['My cards']:samples.map(d=>d[0]);
 const cards=empty?[]:samples.flatMap(([deck,,rows],k)=>rows.map(([q,a,why=''],i)=>({
  id:`${k}-${i}`,q,a,why,deck,tags:['science','vocabulary','painting'][k],
  due:i>=[8,6,4][k]?null:i===0?-1:0,miss:0,interval:i%2?12:24
 })));
 if(!empty){
  const forecast=[8,12,6,15,10,7,11];
  const days=forecast.flatMap((n,i)=>Array(n).fill(i+1));
  extraCards.forEach((pairs,k)=>pairs.forEach((pair,j)=>{
    const [term,a]=pair.split('|');
    const q=k===0?term:k===1?`What does “${term}” mean?`:`Who painted ${term}?`;
    cards.push({id:`future-${k}-${j}`,deck:decks[k],q,a,due:days[(cards.length-24)*17%days.length],tags:['science','vocabulary','painting'][k],interval:7,miss:0});
  }));
 }
 return {cards,decks,log:[],shown:{},history:!empty,options:{limit:150,fresh:10,target:90,four:false,theme:'System',size:100,keys:true,swipe:true},paused:false,day:0,missed:false};
}
function eligibility(s,deck=''){
 const used=s.log.filter(r=>!r.undone&&r.day===s.day);
 const slots=type=>Math.max(0,(type?s.options.fresh:s.options.limit)-new Set(used.filter(r=>r.first===type).map(r=>r.id)).size);
 let fresh=slots(true),due=slots(false),held=0,capped=0,overdue=0,total=0,newTotal=0;
 const selected=new Set(),review=[],learn=[];
 const active=s.cards.filter(c=>!c.suspended&&(!deck||c.deck===deck)&&(c.due===null||c.due<=s.day));
 active.sort((a,b)=>(a.due??Infinity)-(b.due??Infinity));
 for(const c of active){
  const isNew=c.due===null,note=c.note||c.id;
  if(isNew)newTotal++;else {total++;if(c.due<s.day)overdue++}
  if(c.buried===s.day||selected.has(note)||(s.shown[note]&&s.shown[note]!==c.id)){if(!isNew)held++;continue}
  const repeat=used.some(r=>r.id===c.id&&r.grade==='Again');
  if(isNew){if(!fresh||s.paused||s.catching)continue;fresh--;learn.push(c)}
  else {if(!repeat&&!due){capped++;continue}if(!repeat)due--;review.push(c)}
  selected.add(note);
 }
 const byDeck=(a,b)=>s.decks.indexOf(a.deck)-s.decks.indexOf(b.deck);
 const ordered=[...review].sort(byDeck).concat([...learn].sort(byDeck));
 return {review,learn,held,capped,total,newTotal,overdue,queue:ordered.map(c=>c.id)};
}
function recordGrade(s,id,grade){
 const c=s.cards.find(c=>c.id===id);
 if(!c||!(grade in gradeDays)||c.suspended)return;
 const first=s.log.find(r=>!r.undone&&r.id===id&&r.day===s.day);
 const r={id,day:s.day,grade,before:{due:c.due,miss:c.miss,interval:c.interval},first:first?first.first:c.due===null,repeat:!!first};
 c.interval=gradeDays[grade];c.due=s.day+c.interval;
 if(grade==='Again'&&!first)c.miss++;
 s.log.push(r);s.undo=s.log.length;return r;
}
function undoGrade(s){
 if(!s.undo)return;
 const r=s.log[s.undo-1],c=s.cards.find(c=>c.id===r.id);
 if(!c||r.undone)return;
 Object.assign(c,r.before);r.undone=true;s.undo=0;return c.id;
}
function retention(s,mature=false){
 let n=s.history?(mature?50:100):0,success=s.history?(mature?46:89):0;
 for(const r of s.log){
  if(!r.undone&&!r.first&&!r.repeat&&(!mature||r.before.interval>=21)){n++;if(r.grade!=='Again')success++}
 }
 return {n,success,percent:n?Math.round(success*100/n)+'%':'—'};
}
function normalize(t){return t.trim().toLowerCase().replace(/\s+/g,' ')}
function inspectRows(rows,cards){
 const seen=new Set(cards.map(c=>normalize(c.q)));
 return rows.map(([q='',a='',kind=''])=>{
  q=q.trim();a=a.trim();
  const status=!q?'Missing prompt':!a?'Missing answer':seen.has(normalize(q))?'Duplicate':'Ready';
  if(q&&a)seen.add(normalize(q));
  return {q,a,status,reverse:/^(true|yes|1|reverse)$/i.test(kind.trim())};
 });
}

