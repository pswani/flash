// Original landscape. All silhouettes and reflections are drawn locally.
function landscape(){
  let seed=511;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,fill,opacity=1)=>'<path d="'+d+'" fill="'+fill+'" opacity="'+opacity+'"/>';
  function pine(x,y,h,color) {
    const w=h*(.11+rand()*.095);
    let d='M'+x+' '+(y-h);
    for(let side of [1,-1]){
      let points=[];
      for(let k=1;k<19;k++){
        let t=k/20;
        let dx=side*w*t**.72;
        points.push([x+dx*(.62+rand()*.52),y-h*(1-t)],[x+dx*.48,y-h*(1-t+.018)]);
      }
      if(side===-1) points.reverse();
      d+=points.map(([a,b])=>'L'+a.toFixed(1)+' '+b.toFixed(1)).join('');
      if(side===1)d+='L'+x+' '+y;
    }
    return path(d+'Z',color);
  }
  function hill(points,color,trees=0,height=0){
    let d='',canopy='';
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [x1,y1]=points[i];
      for(let j=x;j<x1;j+=2){
        const t=(j-x)/(x1-x),z=y*(1-t)+y1*t+Math.sin(j/7)*1.3+rand()*2;
        d+=(d?'L':'M')+j+' '+z.toFixed(1);
        if(trees&&rand()<trees)canopy+=pine(j,z+4,5+height*rand(),color);
      }
    }
    return path(d+'V335H0Z',color)+canopy;
  }
  return `<svg class="landscape" aria-hidden="true" viewBox="0 0 1120 320" preserveAspectRatio="xMidYMid slice">
  <defs>
   <linearGradient id="sky" x1=".55" x2=".62" y1="0" y2=".62"><stop stop-color="#86b7b3"/><stop offset=".72" stop-color="#e7d8ae"/><stop offset="1" stop-color="#ffd2a0"/></linearGradient>
   <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe1ae"/><stop offset=".6" stop-color="#8dbbb0"/><stop offset="1" stop-color="#427e7b"/></linearGradient>
   <linearGradient id="fade"><stop stop-color="#103f3d"/><stop offset=".23" stop-color="#103f3d" stop-opacity=".99"/><stop offset=".35" stop-color="#103f3d" stop-opacity=".91"/><stop offset=".53" stop-color="#123f3d" stop-opacity=".18"/><stop offset=".67" stop-color="#123f3d" stop-opacity="0"/></linearGradient>
   <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <path fill="url(#sky)" d="M0 0h1120v320H0z"/>
  <circle cx="830" cy="108" r="47" fill="#fff3c6"/>
  ${many(20,()=>{let x=rand()*1100,y=rand()*75+45;return path('M'+x+' '+y+'q40 -4 100 1z','#fff7df',.22)})}
  ${hill([[0,90],[475,70],[600,127],[665,100],[745,147],[782,130],[829,156],[872,119],[900,111],[936,78],[1000,132],[1124,70]],'#95aca0')}
  ${hill([[0,100],[420,40],[540,91],[566,80],[603,106],[630,108],[681,132],[715,134],[758,152],[830,173],[864,181],[921,153],[1124,71]],'#699992')}
  ${hill([[0,75],[412,93],[524,115],[593,128],[651,164],[721,177],[779,202],[899,228],[1124,186]],'#427e79',.6,9)}
  ${hill([[0,245],[715,218],[783,196],[874,159],[905,155],[981,118],[1048,98],[1124,79]],'#387573',.7,15)}
  <path fill="url(#water)" d="M0 207H1120V320H0z"/>
  ${many(145,()=>{let y=rand()*110+207,x=rand()*525+540;return path('M'+x+' '+y+'h'+(rand()*44+4)+'l-8 1.3z',Math.abs(x-815)<37?'#fff0bd':'#396e6a',rand()*.47)})}
  ${hill([[0,22],[338,93],[435,128],[546,158],[581,179],[641,189],[692,207],[728,214],[789,218]],'#205c58',.58,23).replace('V335H0Z','V222H0Z')}
  ${hill([[837,232],[907,220],[935,209],[1000,196],[1051,161],[1124,139]],'#205a54',.67,32).replace('V335H0Z','V235H837Z')}
  ${hill([[0,92],[410,165],[525,199],[601,241],[700,259],[763,278],[803,305],[884,323]],'#104b46',.6,29)}
  ${hill([[797,328],[872,295],[948,276],[992,248],[1086,241],[1124,210]],'#113f3d',.6,46)}
  ${[[450,274,197],[501,280,143],[547,281,96],[579,297,169],[616,293,110],[647,299,82],[709,321,109],[950,306,111],[990,305,141],[1027,285,113],[1052,284,204],[1098,278,250],[1130,277,191]].map(([x,y,h])=>pine(x,y,h,'#0d3e3a')).join('')}
  ${hill([[0,183],[550,251],[620,275],[692,299],[744,320],[923,332],[1020,286],[1124,265]],'#0b3735',.45,21)}
  <g fill="none" stroke="#214c49" stroke-width="2.3" stroke-linecap="round"><path d="M699 81q8 0 13 7 3-9 13-12M743 58q6-1 10 4 3-7 10-8M754 93q5-1 9 4 2-6 8-7"/></g>
  <path fill="url(#fade)" d="M0 0h1120v320H0z"/>
  <rect width="1120" height="320" filter="url(#grain)" opacity=".115" style="mix-blend-mode:soft-light"/>
  </svg>`;
}
const strokes={
 today:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 decks:'m2 8 10-5 10 5-10 5z M2 12l10 5 10-5M2 16l10 5 10-5',
 stats:'M4 20V10m7 10V4m7 16v-7',
 plus:'M12 4v16M4 12h16',arrow:'M4 12h16m-6-6 6 6-6 6',next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 cloud:'M6 18a5 5 0 0 1-.6-9.9 7 7 0 0 1 13.4 2A4 4 0 0 1 19 18M9 16l2.3 2.3L16 13',
 gear:'M10 2h4l.7 2.6 2 .9 2.5-1.2 2.2 3.8-2 1.9v4l2 1.9-2.2 3.8-2.5-1.2-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.2-2.2-3.8 2-1.9v-4l-2-1.9 2.2-3.8 2.5 1.2 2-.9z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0',
 leaf:'M5 18C-1 5 15 6 20 3c0 18-12 19-15 15ZM3 21l12-12m-6 6h5m-4-1v-3',
 lang:'M2 5h12M8 2v3m3 0Q10 13 3 16M5 9q2 4 6 6m1 6 5-13 5 13m-8-4h6',
 column:'m2 8 10-5 10 5H2zm3 3v7m5-7v7m4-7v7m5-7v7M3 21h18',
 book:'M3 4q6-2 9 2 3-4 9-2v15q-6-2-9 2-3-4-9-2zM12 6v15',
 close:'M6 6l12 12M6 18 18 6',upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',more:'M4 12h.1m7.9 0h.1m7.9 0h.1',
 undo:'M4 10h11a6 6 0 0 1 0 12M4 10l6-6M4 10l6 6',
 edit:'m4 16 13-13 4 4-13 13-5 1zM15 5l4 4',
 check:'M4 12l5 5L20 6',play:'M6 4v16l13-8z', compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
 sliders:'M3 7h6m4 0h8M3 17h10m4 0h4M9 5v4h4V5zM13 15v4h4v-4z',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
};
function icon(name,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?4:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+strokes[name]+'"/></svg>'}
const logo='<svg aria-hidden="true" width="37" height="37" viewBox="0 0 40 40"><rect x="3" y="8" width="23" height="28" rx="5" transform="rotate(-17 14 22)" fill="#e7a654"/><rect x="11" y="5" width="24" height="30" rx="5" transform="rotate(10 23 20)" fill="#16766b" stroke="var(--paper)" stroke-width="2.2"/><path d="m17 19 4 5 9-9" fill="none" stroke="white" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
