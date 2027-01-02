{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app'),dlg=$('#dlg'),pop=$('#pop');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('lp2:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('lp2:'+k,JSON.stringify(v))}catch{}}};
const paper=no=>S.find(s=>s.no===no),nums=s=>Array.from({length:10},(_,i)=>s.first+i);
const audio=new Audio();audio.preload='auto';
let st={view:'home'},tick=null,stopAt=null,playBtn=null,blobs={};
const set=store.get('set',{size:0,color:'std',vol:.9});audio.volume=set.vol;

/* ---------- full tests: four papers, 40 questions ---------- */
const FULL=[[1,3,14,7],[2,4,6,8],[13,11,5,10],[15,16,17,18],[29,35,39,43],[32,37,41,46]].filter(t=>t.every(no=>paper(no)&&TIMES[no])),has=(s,...t)=>s.groups.some(g=>t.includes(g.type)),isMap=s=>has(s,'map','plan');
/* one section for each kind of question */
const SEC=[['maps','map','Maps and plans','Find the place on the map. Choose the letter.',isMap],
 ['pictures','diagram','Pictures and diagrams','Look at the picture and choose the right words.',s=>has(s,'diagram','labels','pics')],
 ['forms','form','Forms','Names, numbers and dates. Fill in the form.',s=>has(s,'form')],
 ['tables','table','Tables','Follow the table and fill the empty boxes.',s=>has(s,'table')],
 ['notes','notes','Notes','Finish the notes while you listen.',s=>has(s,'notes')&&!isMap(s)],
 ['summaries','summary','Summaries','Finish a short text about the talk.',s=>has(s,'summary')],
 ['sentences','sentence','Sentences and short answers','Finish the sentence, or answer the question.',s=>has(s,'sentences','short')],
 ['flowcharts','flow','Flow-charts','Follow the steps from top to bottom.',s=>has(s,'flow')],
 ['choices','mcq','Multiple choice','Choose one answer, or choose two.',s=>has(s,'mcq','multi')&&!isMap(s)],
 ['matching','match','Matching','Put each answer next to the right name.',s=>has(s,'match')&&!isMap(s)]]
 .map(([key,ic,name,line,f])=>({key,ic,name,line,list:S.filter(s=>TIMES[s.no]&&f(s))})).filter(x=>x.list.length);
const secOf=no=>SEC.find(x=>x.key===here&&x.list.some(s=>s.no===no))||SEC.find(x=>x.list.some(s=>s.no===no)),nextIn=no=>{const l=secOf(no).list;return l[l.findIndex(s=>s.no===no)+1]};let here='';
const picOf=s=>{const g=s.groups.find(g=>maps[g.pic]||['plan','diagram','pics'].includes(g.type));const f=g?.type==='pics'&&'set'+s.no;return g&&maps[maps[f]?f:g.pic||{plan:'plan',diagram:'filter',pics:'nature'}[g.type]]?.()};
const card=(s,sc,pic)=>`<li><a href="#paper-${s.no}">${pic&&picOf(s)?`<span class="pic" aria-hidden="true">${picOf(s)}</span>`:icon(s.icon)}<span><b style="color:#111">${s.no}. ${esc(s.topic)}</b>${esc(s.kind)}. Part ${s.part}</span>${sc[s.no]!=null?`<span class="sc">${sc[s.no]}/10</span>`:'<span>10 questions</span>'}</a></li>`;
/* the audio of a full test: the welcome, then each part and its time to check */
/* papers with a second recording: a new sound file name and a new place for saved answers */
const AGAIN=[15,29,30,31,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63],v2=no=>AGAIN.includes(no)?'b':'',dk=no=>'draft'+no+v2(no),fk=k=>'fdraft'+k+(FULL[k-1].some(v2)?'b':'');
const seq=k=>['e0',...FULL[k-1].flatMap((no,i)=>[no,'e'+(i+1)])],cut=no=>TIMES[no].lines[paper(no).script.length-1][0]-.3,long=x=>typeof x==='string'?TIMES[x]:cut(x),back=()=>st.full?'#test-'+st.full:'#paper-'+st.no;
const count=(no,A)=>nums(paper(no)).filter(n=>A[n]).length,score=(no,A)=>nums(paper(no)).filter(n=>isRight(paper(no),n,A)).length;

/* ---------- marking ---------- */
const norm=v=>String(v??'').toLowerCase().replace(/[£$]/g,'').replace(/(\S) pounds?$/,'$1').replace(/[‘’]/g,"'").replace(/[.,!?]+$/,'').replace(/\s+/g,' ').trim();
const tight=v=>/^[\d\s().+-]+$/.test(v)?v.replace(/[\s()+-]/g,''):v;
const groupOf=(s,n)=>s.groups.find(g=>JSON.stringify(g).includes(`{${n}}`)||(g.items||[]).some(i=>[].concat(i[0]).includes(n)));
function isRight(s,n,A){const k=s.ans[n].a,g=groupOf(s,n);
 if(g.type==='multi'){const nn=g.items.find(i=>i[0].includes(n))[0],good=nn.map(m=>s.ans[m].a[0]),mine=nn.map(m=>A[m]).filter(Boolean);return mine.includes(k[0])&&good.includes(k[0])}
 return k.some(x=>tight(norm(x))===tight(norm(A[n])))}
const yours=(s,n,A)=>{const g=groupOf(s,n);if(g.type==='multi'){const nn=g.items.find(i=>i[0].includes(n))[0];return nn.map(m=>A[m]).filter(Boolean).sort().join(', ')}return A[n]||''};
const dist=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
function diagnose(s,n,A){if(isRight(s,n,A))return null;const u=norm(yours(s,n,A)),g=groupOf(s,n);
 if(!u)return['empty','You left this one empty. Always write something. A wrong answer does not take marks away, so a guess is free.'];
 if(g.limit&&!g.options){const k=s.ans[n].a.map(norm),max=/TWO/.test(g.limit)?2:1;
  if(k.some(x=>u!==x&&(u+'s'===x||u===x+'s'||u+'es'===x||u===x+'es')))return['plural','So close! You heard the right word. Only the “s” at the end is the problem. One, or more than one? Always check.'];
  if(tight(u).split(' ').length>max)return['limit','You wrote too many words. The limit is '+g.limit+'. '+means(g.limit)];
  if(k.some(x=>u!==x&&u.includes(x)&&!/\d/.test(x)))return['limit','You have the right word, but you added something extra. Write only the word that is missing.'];
  if(k.some(x=>!/\d/.test(x)&&x.length>3&&dist(u,x)<=2))return['spelling','You heard it right! But the spelling is wrong, and wrong spelling gets no mark. Write this word five times today.']}
 return['wrong',(g.limit&&!g.options?'You wrote a different word.':'You chose a different answer.')+' Read “Watch out” to see how the recording can fool you.']}

/* the word limit in easy words */
const means=l=>/TWO/.test(l)?'Write one word, or two words, or one number.':/NUMBER/.test(l)?'Write one word, or one number.':'Write one word in each gap.';

/* ---------- drawing the questions ---------- */
const optText=(g,L)=>g.options&&L?esc(g.options[L]):'';
const strip=n=>`data-n="${n}"`;
function gap(s,g,n,A,rev){const v=A[n]||'';
 if(g.options){if(!rev)return`<button type="button" class="slot ${v?'full':''}" ${strip(n)} id="q${n}" aria-label="Question ${n}">${v?optText(g,v):n}</button>`;
  const ok=isRight(s,n,A);return`<span class="slot ${v?'full':''} ${ok?'good':'bad'}" style="display:inline-block">${v?optText(g,v):n}</span>${ok?'':`<span class="fixw">${optText(g,s.ans[n].a[0])}</span>`}`}
 if(!rev)return`<input class="gap" id="q${n}" ${strip(n)} value="${esc(v)}" placeholder="${n}" aria-label="Question ${n}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`;
 const ok=isRight(s,n,A);return`<input class="gap ${ok?'good':'bad'}" disabled value="${esc(v)}" placeholder="(empty)" aria-label="Question ${n}">${ok?'':`<span class="fixw">${esc(s.ans[n].a[0])}</span>`}`}
function drawGroup(s,g,A,rev){const f=t=>esc(t).replace(/\{(\d+)\}/g,(_,n)=>gap(s,g,+n,A,rev));
 const limit=g.limit?`<br>Write <b>${g.limit}</b> for each answer.<br><span class="means" style="font-weight:400">${means(g.limit)}</span>`:'';
 let h=g.type==='multi'?'':`<div class="ins"><div class="q-h">Questions ${g.range}</div>${esc(g.say)}${limit}</div>`;const cls=(n,L)=>{if(!rev)return'';const k=s.ans[n].a[0];return L===k?'good':A[n]===L?'bad':''};
 const box=()=>!g.options?'':`<div class="opts"><h4>${esc(g.boxTitle)}</h4>${Object.keys(g.options).map(L=>{const used=!rev&&g.once&&Object.entries(A).some(([n,v])=>v===L&&groupOf(s,+n)===g);return`<button type="button" class="chip" draggable="true" data-l="${L}" ${used?'hidden':''} ${rev?'disabled':''}>${optText(g,L)}</button>`}).join('')}</div>`;
 const T={
 form:()=>`<div class="ttl" style="max-width:680px">${esc(g.title)}</div><table class="grid formt"><tbody>${g.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${f(r[1])}</td></tr>`).join('')}</tbody></table>`,
 table:()=>`<div class="ttl">${esc(g.title)}</div><div class="scroll" tabindex="0"><table class="grid"><thead><tr>${g.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${g.rows.map(r=>`<tr>${r.map(c=>`<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 notes:()=>`<div class="box"><div class="ttl">${esc(g.title)}</div>${g.parts.map(([t,l])=>`${t?`<h4>${esc(t)}</h4>`:''}<ul>${l.map(x=>`<li>${f(x)}</li>`).join('')}</ul>`).join('')}</div>`,
 summary:()=>`<div class="box"><div class="ttl">${esc(g.title)}</div>${g.paras.map(p=>`<p>${f(p)}</p>`).join('')}</div>`,
 sentences:()=>`<div class="box">${g.items.map(x=>`<p>${f(x)}</p>`).join('')}</div>`,
 short:()=>`<div class="box">${g.items.map(x=>`<p>${f(x)}</p>`).join('')}</div>`,
 mcq:()=>g.items.map(([n,q,o])=>`<fieldset class="mc"><legend id="q${n}"><i ${rev?'':strip(n)}>${n}</i>${esc(q)}</legend>${o.map((x,i)=>{const L='ABC'[i];return`<label class="${cls(n,L)}"><input type="radio" id="r${n}${L}" name="n${n}${rev?'r':''}" value="${L}" ${A[n]===L?'checked':''} ${rev?'disabled':strip(n)}><span>${esc(x)}</span></label>`}).join('')}</fieldset>`).join(''),
 multi:()=>g.items.map(([nn,q,o])=>{const mine=nn.map(n=>A[n]),good=nn.map(n=>s.ans[n].a[0]);return`<div class="ins"><div class="q-h">Questions ${nn.join('–')}</div>${esc(g.say)}</div><fieldset class="mc"><legend id="q${nn[0]}"><i ${rev?'':strip(nn[0])}>${nn.join('–')}</i>${esc(q)}</legend>${o.map((x,i)=>{const L='ABCDE'[i],c=!rev?'':good.includes(L)?'good':mine.includes(L)?'bad':'';return`<label class="${c}"><input type="checkbox" id="c${nn[0]}${L}" value="${L}" data-m="${nn.join()}" ${mine.includes(L)?'checked':''} ${rev?'disabled':''}><span>${esc(x)}</span></label>`}).join('')}</fieldset>`}).join(''),
 map:()=>`<div class="mapw">${maps[g.pic]()}<div><div class="ttl">${esc(g.title)}</div><table class="pick"><thead><tr><th>Place</th>${[...g.letters].map(L=>`<th>${L}</th>`).join('')}</tr></thead><tbody>${g.items.map(([n,x])=>`<tr><td><b id="q${n}">${n}</b> ${esc(x)}</td>${[...g.letters].map(L=>`<td class="${cls(n,L)}"><label><input type="radio" id="r${n}${L}" name="n${n}${rev?'r':''}" value="${L}" aria-label="${esc(x)}: ${L}" ${A[n]===L?'checked':''} ${rev?'disabled':strip(n)}></label></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`,
 plan:()=>`<div class="ttl" style="text-align:left">${esc(g.title)}</div><div class="dnd planw"><div class="planp">${maps.plan()}${g.items.map(([n,x,y])=>`<div class="pin" style="left:${x}%;top:${y}%">${gap(s,g,n,A,rev)}</div>`).join('')}</div>${box()}</div>`,
 labels:()=>`<div class="ttl" style="text-align:left">${esc(g.title)}</div><div class="dnd planw"><div class="planp">${maps[g.pic]()}${g.items.map(([n,x,y])=>`<div class="pin" style="left:${x}%;top:${y}%">${gap(s,g,n,A,rev)}</div>`).join('')}</div>${box()}</div>`,
 pics:()=>g.items.map(([n,q,o])=>`<fieldset class="mc pics"><legend id="q${n}"><i ${rev?'':strip(n)}>${n}</i>${esc(q)}</legend><div>${o.map((x,i)=>{const L='ABC'[i];return`<label class="${cls(n,L)}"><input type="radio" id="r${n}${L}" name="n${n}${rev?'r':''}" value="${L}" aria-label="Picture ${L}" ${A[n]===L?'checked':''} ${rev?'disabled':strip(n)}><b>${L}</b>${maps[x]()}</label>`}).join('')}</div></fieldset>`).join(''),
 match:()=>`<div class="dnd"><div><h4>${esc(g.itemsTitle)}</h4>${g.items.map(([n,x])=>`<div class="row"><span><b>${n}</b> ${esc(x)}</span><span>${gap(s,g,n,A,rev)}</span></div>`).join('')}</div>${box()}</div>`,
 flow:()=>`<div class="${g.options?'dnd':''}"><div class="flow"><div class="ttl">${esc(g.title)}</div>${g.steps.map(x=>`<div class="st">${f(x)}</div>`).join('<div class="ar" aria-hidden="true">↓</div>')}</div>${box()}</div>`,
 diagram:()=>`<div class="ttl" style="text-align:left">${esc(g.title)}</div><div class="dnd diaw"><div class="dia">${filterPic()}${g.labels.map(([n,x,y])=>`<div class="lb" style="top:${y}%">${f(x)}</div>`).join('')}</div>${box()}</div>`};
 return`<section>${h}${T[g.type]()}</section>`}

/* the question in one line, for the teacher's note */
function ask(s,n){const g=groupOf(s,n),c=t=>t.replace(/\{(\d+)\}/g,(_,m)=>+m===n?'_____':g.options?g.options[s.ans[m].a[0]]:s.ans[m].a[0]),has=t=>t.includes(`{${n}}`);
 switch(g.type){case'form':{const r=g.rows.find(r=>has(r[1]));return r[0]+': '+c(r[1])}
 case'table':{const r=g.rows.find(r=>r.some(has)),i=r.findIndex(has);return i?`${c(r[0])}, ${g.head[i].toLowerCase()}: ${c(r[i])}`:c(r[i])}
 case'notes':return c(g.parts.flatMap(p=>p[1]).find(has));case'summary':return c(g.paras.join(' ').match(/[^.]+\./g).find(has).trim());
 case'sentences':case'short':return c(g.items.find(has)).replace(' _____',g.type==='short'?'':' _____');case'flow':return c(g.steps.find(has));
 case'diagram':return c(g.labels.find(l=>l[0]===n)[1]);case'map':return'Find on the map: '+g.items.find(i=>i[0]===n)[1];case'plan':return'Room '+n+' on the plan';case'labels':return'Part '+n+' in the picture';case'pics':case'match':return g.items.find(i=>i[0]===n)[1].replace(/^./,x=>x.toUpperCase());
 case'mcq':return g.items.find(i=>i[0]===n)[1];case'multi':return g.items.find(i=>i[0].includes(n))[1]}}
function label(s,n,L){const g=groupOf(s,n);if(!L)return'';if(g.options)return g.options[L]||'';if(g.type==='pics')return'Picture '+L;const it=g.items&&g.items.find(i=>[].concat(i[0]).includes(n));if(g.type==='mcq'||g.type==='multi')return String(L).split(', ').map(x=>it[2]['ABCDE'.indexOf(x)]).join(' / ');return L}

/* ---------- screens ---------- */
const go=h=>{if(location.hash===h||(!h&&!location.hash))route();else location.hash=h};
function quit(){Share.soon();clearInterval(tick);tick=null;audio.pause();stopAt=null;playBtn=null;pop.hidden=true;if(dlg.open)dlg.close()}
function route(){quit();if(!Share.name){gate();return scrollTo(0,0)}const m=location.hash.match(/^#(paper|test)-(\d+)$/),x=SEC.find(x=>location.hash==='#type-'+x.key);m&&m[1]==='paper'&&paper(+m[2])?before(paper(+m[2])):m&&m[1]==='test'&&FULL[m[2]-1]?beforeFull(+m[2]):x?section(x):home();scrollTo(0,0)}
/* the name, and a Yes or No to the teacher seeing the scores */
function gate(n=''){st={view:'gate'};document.title='IELTS Listening practice';
 app.innerHTML=`<header class="hero"><div class="wrap"><div><h1>IELTS Listening practice</h1><p>Full tests and practice papers for every kind of question, on a screen like the real computer test. After each one, a teacher explains every answer in easy words.</p></div>${heroPic()}</div></header>
 <main class="wrap gate"><form id="gate"><h2><label for="nm">What is your first name?</label></h2><input id="nm" name="nm" maxlength="30" autocomplete="given-name" required value="${esc(n)}"><h2>Can Asad see your scores?</h2><p>Asad is your teacher. He will see your name, the paper you are doing, your answers and your score. They are kept online, and only Asad can delete them. You can ask him to do it at any time.</p><div class="acts"><button class="btn" value="yes">Yes, start</button><button class="btn alt" type="button" data-no>No</button></div></form></main>`}
function closed(n){st={view:'gate'};app.innerHTML=`<header class="top"><div class="wrap"><h1>The test is closed</h1><p>Why don’t you want Asad to know your score? He is your teacher!</p><div class="acts"><button class="btn" data-ask="${esc(n)}">Go back and say yes</button></div></div></header>`;scrollTo(0,0);audio.src='audio/why.mp3';audio.playbackRate=1;audio.play().catch(()=>{})}
app.addEventListener('submit',e=>{e.preventDefault();const n=$('#nm').value.replace(/\s+/g,' ').trim();if(!n)return $('#nm').focus();Share.yes(n);route()});
function home(){here='';st={view:'home'};document.title='IELTS Listening practice';const sc=store.get('scores',{});
 app.innerHTML=`<header class="hero"><div class="wrap"><div><h1>IELTS Listening practice</h1><p>Full tests and practice papers for every kind of question, on a screen like the real computer test. After each one, a teacher explains every answer in easy words.</p></div>${heroPic()}</div></header>
 <main><div class="wrap"><p class="who"><b>Hello, ${esc(Share.name)}.</b> Asad can see your scores.</p><h2 class="sec">Full tests</h2><ul class="list">${FULL.map((p,i)=>`<li><a href="#test-${i+1}">${icon('mcq')}<span><b style="color:#111">Full test ${i+1}</b>4 parts, like exam day</span>${sc['t'+(i+1)]!=null?`<span class="sc">${sc['t'+(i+1)]}/40</span>`:'<span>40 questions</span>'}</a></li>`).join('')}</ul><h2 class="sec">Reading</h2><ul class="list"><li><a href="reading/"><svg viewBox="0 0 64 50" aria-hidden="true"><rect x="12" y="2" width="40" height="46" rx="3" fill="#fff" stroke="#111" stroke-width="2.5"/><rect x="18" y="16" width="28" height="7" fill="#ffd21f"/><path d="M18 11h28M18 28h28M18 34h28M18 40h16" stroke="#111" stroke-width="2.5"/></svg><span><b style="color:#111">IELTS Reading practice</b>Academic texts and full 60-minute tests</span><span class="many">4 tests</span></a></li></ul><h2 class="sec">Practise one kind of question</h2><ul class="list">${SEC.map(x=>`<li><a href="#type-${x.key}">${icon(x.ic)}<span><b style="color:#111">${x.name}</b>${x.line}</span><span class="many">${x.list.length} paper${x.list.length>1?'s':''}</span></a></li>`).join('')}</ul></div>
 <section class="care"><div class="wrap"><h2>What to look after in every paper</h2><ol>${[['You hear it one time','So read the questions before the audio starts. Use every quiet second.'],['Answers come in order','Question 5 comes after question 4. If you miss one, let it go and move on.'],['Check the word limit','ONE WORD ONLY: write one word. ONE WORD AND/OR A NUMBER: write one word, or write one number. TWO WORDS: write one word or two words.'],['Spelling counts','A small spelling mistake loses the mark. Learn days, months, numbers and common words.'],['Look for the “s”','One bike or two bikes? Listen to the end of the word.'],['The first answer is sometimes a trick','People change their mind. Listen to the end, then choose. “But”, “actually” and “in fact” help you.'],['The words will change','The paper says “buy”, the speaker says “pay for”. Listen for the meaning.'],['Never leave it empty','Wrong answers take nothing away. A guess can win a mark.'],['The full test','4 parts, 40 questions, about 30 minutes. It gets harder from Part 1 to Part 4.'],['The last 2 minutes','On the computer test you get 2 minutes to check. Check spelling, “s”, and empty boxes.']].map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ol></div></section></main>`}
function section(x){here=x.key;st={view:'home',sec:x.key};document.title=x.name+' - IELTS Listening practice';const sc=store.get('scores',{}),pic=x.list.every(picOf)&&(x.key==='maps'||x.key==='pictures');
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><h1>${x.name}</h1><p>${x.line}</p></div></header><main class="wrap"><ul class="list ${pic?'maps':''}">${x.list.map(s=>card(s,sc,pic)).join('')}</ul></main>`}
const upLink=s=>{const x=secOf(s.no);return`<a href="#type-${x.key}">${x.name}</a>`};
function before(s){st={view:'before',no:s.no};document.title=s.kind+' - IELTS Listening practice';const d=store.get(dk(s.no));
 app.innerHTML=`<header class="top"><div class="wrap">${upLink(s)}<h1>${esc(s.kind)}</h1><p>${esc(s.topic)}. Part ${s.part}, questions ${s.first}–${s.first+9}, about ${Math.round(TIMES[s.no].len/60)} minutes.</p></div></header>
 <main class="wrap two"><section><h2>Your teacher says: do it like this</h2><ol>${s.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
 <section><h2>How do you want to do it?</h2><button class="mode" data-mode="exam"><b>Exam mode</b>Like the real test. The audio plays one time, then you get 2 minutes to check.</button><button class="mode" data-mode="practice"><b>Practice mode</b>Stop the audio, go back, or slow it down. Best for your first try.</button>${d?`<button class="back" data-last>See my last answers again</button>`:''}</section></main>`}
function beforeFull(k){st={view:'before',full:k};document.title='Full test '+k+' - IELTS Listening practice';const p=FULL[k-1],d=store.get(fk(k)),L=seq(k).reduce((a,x)=>a+long(x),0);
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><h1>Full test ${k}</h1><p>4 parts, 40 questions, about ${Math.round(L/60)} minutes.</p></div></header>
 <main class="wrap two"><section><h2>Your teacher says: do it like this</h2><ol>${['Sit in a quiet room and use headphones.','Do all four parts without a break. It gets harder from Part 1 to Part 4.','After each part you get a short time to check. Then the next part starts.','If you miss an answer, let it go. Look at the next question.','At the very end you get 2 minutes for all your answers. Fill every empty box.'].map(x=>`<li>${x}</li>`).join('')}</ol></section>
 <section><h2>Ready?</h2><button class="mode" data-full="${k}"><b>Start the full test</b>The audio plays one time, from Part 1 to Part 4. You get one score out of 40.</button>${d?'<button class="back" data-flast>See my last answers again</button>':''}</section></main>`}
function navHtml(){const q=s=>nums(s).map(n=>`<button class="q" data-q="${n}" aria-label="Go to question ${n}">${n}</button>`).join('');
 return(st.full?FULL[st.full-1].map((no,i)=>no===st.no?`<b>Part ${i+1}</b>${q(paper(no))}`:`<button class="pt" data-part="${no}"><b>Part ${i+1}:</b> ${count(no,st.ans)} of 10</button>`).join(''):`<b>Part ${paper(st.no).part}</b>${q(paper(st.no))}`)+`<span class="grow"></span><button class="ar" data-a="prev" aria-label="Previous question">←</button><button class="ar" data-a="next" aria-label="Next question">→</button><button class="fin" data-a="finish">Finish</button>`}
function showPart(no){const s=paper(no);st.no=no;st.cur=s.first;pop.hidden=true;$('#phead').innerHTML=`<b>Part ${s.part}</b>Listen and answer questions ${s.first}–${s.first+9}.`;$('#paper').innerHTML=s.groups.map(g=>drawGroup(s,g,st.ans)).join('');$('#paper').scrollTop=0;$('.nav').innerHTML=navHtml();mark();clock()}
/* full test: the next piece of audio */
async function nextPart(){const q=seq(st.full),me=st;if(st.play>=q.length-1)return finish();const was=st.play?FULL[st.full-1][Math.ceil(st.play/2)-1]:0,x=q[++st.play];st.phase='gap';audio.pause();if(typeof x==='number'&&was&&st.no===was)showPart(x);st.at=0;const u=await load(x);if(st!==me)return;audio.src=u;st.phase='on';try{await audio.play()}catch{st.phase='gap'}}
async function load(no,cb){if(blobs[no])return blobs[no];const u='audio/'+(typeof no==='string'?'end'+no.slice(1):String(no).padStart(2,'0')+v2(no))+'.mp3';try{const r=await fetch(u);if(!r.ok)throw 0;const tot=+r.headers.get('content-length')||0,rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;cb&&cb(n,tot)}return blobs[no]=URL.createObjectURL(new Blob(ch,{type:'audio/mpeg'}))}catch{return u}}
const mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
async function test(s,mode,ans={},at=0,full=0,play=0){quit();st={view:'test',no:s.no,mode,ans,at,full,play,cur:s.first,phase:'ready',notes:st.notes&&(full?st.full===full:st.no===s.no)?st.notes:''};const me=st,snd=full?seq(full)[play]:s.no;
 app.innerHTML=`<div class="exam"><header class="bar"><strong>Listening</strong><span class="t" id="time" role="timer"></span><span class="status" id="stat">Audio is ready</span><span class="grow"></span><label>Volume <input type="range" id="vol" min="0" max="1" step=".05" value="${set.vol}"></label><button data-a="notes">Notes</button><button data-a="settings">Settings</button><button data-a="help">Help</button><button data-a="leave">Leave</button></header>
 <div class="part"><div id="phead"><b>Part ${s.part}</b>Listen and answer questions ${s.first}–${s.first+9}.</div>${mode==='practice'?`<div class="player"><button data-a="pp" id="pp">Play</button><button data-a="b10">Back 10 s</button><input type="range" id="seek" min="0" max="${TIMES[s.no].len}" step=".1" value="${at}" aria-label="Place in the audio"><span id="pos"></span><button data-a="slow" aria-pressed="false">Slow: off</button></div>`:''}</div>
 <div class="mid"><main class="paper" id="paper">${s.groups.map(g=>drawGroup(s,g,st.ans)).join('')}</main></div>
 <footer class="nav">${navHtml()}</footer></div>`;
 look();mark();clock();
 dlg.innerHTML=`<h2>${at?'Carry on listening':'Put on your headphones'}</h2><p>${mode==='exam'?'You will hear the recording one time. In this mode it keeps going until the end, so you cannot stop it or go back.':'You can stop the audio and go back any time.'} You get quiet time first to read the questions.</p>${(full?FULL[full-1].map(paper):[s]).some(p=>p.groups.some(g=>g.options))?'<p>To move an answer into a gap, drag it. Or click the answer, then click the gap.</p>':''}<p id="ld">Getting the audio ready…</p><div class="acts"><button class="btn" id="play" disabled>Play</button><button class="btn alt" id="nah">Go back</button></div>`;dlg.dataset.k='play';dlg.showModal();
 $('#nah').onclick=()=>go(back());
 const src=await load(snd,(n,t)=>{const l=$('#ld');if(l)l.textContent=`Getting the audio ready: ${(n/1048576).toFixed(1)} MB`});if(st!==me||!$('#play'))return;
 audio.src=src;audio.playbackRate=1;const p=$('#play');p.disabled=false;$('#ld').textContent='Click Play when you are ready.';p.focus();
 p.onclick=async()=>{dlg.close();audio.currentTime=at;st.phase='on';try{await audio.play()}catch{st.phase='ready'}clearInterval(tick);tick=setInterval(clock,250);if(full)for(const x of seq(full).slice(play+1)){if(st!==me)return;await load(x)}}}
function clock(){if(st.view!=='test')return;const Q=st.full&&seq(st.full),x=Q&&Q[st.play],T=Q?long(x):TIMES[st.no].len,t=audio.currentTime||0,ex=st.mode==='exam';if(st.phase==='on'){st.at=t;if(Q&&typeof x==='number'&&t>=T)return void nextPart()}
 const left=st.phase==='check'?(st.end-Date.now())/1000:T-(st.phase==='on'?t:st.at)+(Q?Q.slice(st.play+1).reduce((a,y)=>a+long(y),0):120);
 $('#time').textContent=ex?(left>60?Math.ceil(left/60)+' minutes left':Math.max(0,Math.ceil(left))+' seconds left'):'No time limit';
 const on=!audio.paused&&st.phase==='on';$('#stat').textContent=st.phase==='check'?'Check your answers':on?(Q?(typeof x==='number'?`Part ${Math.ceil(st.play/2)} is playing`:!st.play?'The test is starting':st.play<8?`Check Part ${st.play/2}`:'Check your answers'):'Audio is playing'):'Audio is stopped';$('#stat').classList.toggle('on',on);
 if(!ex){$('#pp').textContent=on?'Pause':'Play';if(document.activeElement!==$('#seek')||on)$('#seek').value=t;$('#pos').textContent=mmss(t)+' / '+mmss(T)}
 if(ex&&st.phase==='check'&&left<=0)finish()}
audio.addEventListener('ended',()=>{if(st.view==='test'){if(st.full)return void nextPart();if(st.mode==='exam'){st.phase='check';st.end=Date.now()+120000}clock()}});
audio.addEventListener('timeupdate',()=>{if(stopAt!=null&&audio.currentTime>=stopAt){audio.pause();hearOff()}});
function look(){const e=$('.exam');if(!e)return;e.className='exam '+['','x1','x2'][set.size]+' '+(set.color==='std'?'':set.color)}
function mark(){$$('.nav .q').forEach(b=>{const n=+b.dataset.q;b.classList.toggle('done',!!st.ans[n]);b.classList.toggle('cur',n===st.cur)});$$('#paper legend i').forEach(i=>i.classList.toggle('cur-q',+i.dataset.n===st.cur));store.set(st.full?fk(st.full):dk(st.no),st.ans)}
function jump(n,focus=true){if(st.full&&n>0&&n<41){const no=FULL[st.full-1][Math.ceil(n/10)-1];if(no!==st.no)showPart(no)}const s=paper(st.no);st.cur=Math.max(s.first,Math.min(s.first+9,n));const e=$('#q'+st.cur)||$('#q'+(st.cur-1));if(e){e.scrollIntoView({block:'center'});if(focus&&e.matches('input,button'))e.focus({preventScroll:true})}mark()}
/* what the teacher sees */
const papersOf=()=>st.full?FULL[st.full-1].map(paper):[paper(st.no)],nameOf=()=>st.full?'Full test '+st.full:`${st.no}. ${paper(st.no).kind}`;
Share.watch(()=>{if(st.view==='gate')return null;const A=st.ans||{},t=st.view==='test',P=t?papersOf():[];
 return{test:t,what:st.view==='home'?'':nameOf(),step:t?(st.phase==='ready'?'ready':st.mode):st.view==='before'?'before':st.view==='home'?'home':'notes',done:P.reduce((x,p)=>x+count(p.no,A),0),right:P.reduce((x,p)=>x+score(p.no,A),0),of:P.length*10}});
function report(){const P=papersOf(),A=st.ans;Share.done({what:nameOf(),mode:st.mode,score:P.reduce((x,p)=>x+score(p.no,A),0),of:P.length*10,wrong:P.flatMap(s=>nums(s).filter(n=>!isRight(s,n,A)).map(n=>({n,y:String(label(s,n,yours(s,n,A))).slice(0,80),a:label(s,n,s.ans[n].a[0])})))})}
function finish(){report();if(st.full){const k=st.full,A=st.ans,all=store.get('scores',{});all['t'+k]=FULL[k-1].reduce((x,no)=>x+score(no,A),0);store.set('scores',all);store.set(fk(k),A);return fullResult(k,A)}const s=paper(st.no),a=st.ans,sc=nums(s).filter(n=>isRight(s,n,a)).length,all=store.get('scores',{});all[s.no]=sc;store.set('scores',all);store.set(dk(s.no),a);result(s,a)}
function fullResult(k,A){quit();st={view:'fres',full:k,ans:A};const p=FULL[k-1],sc=p.reduce((x,no)=>x+score(no,A),0),low=p.map(no=>[score(no,A),no]).sort((a,b)=>a[0]-b[0])[0];
 const msg=sc>=35?'Excellent! You are ready for a hard test.':sc>=30?'Very good work.':sc>=23?'Good work. A few more marks and you are very strong.':sc>=16?'Good start. You can hear the main ideas.':'This was hard, and that is OK. Do one part at a time, then come back.';
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><div class="res"><div class="big">${sc}<small>/40</small></div><div><h1>${msg}</h1><p>Full test ${k}</p><div class="acts"><button class="btn" data-again>Try again</button></div></div></div></div></header>
 <main class="wrap" style="padding-bottom:60px"><h2 class="sec">Your score in each part</h2><ul class="list">${p.map(no=>{const s=paper(no);return`<li><a href="#" data-fpart="${no}">${icon(s.icon)}<span><b style="color:#111">Part ${s.part}: ${score(no,A)}/10</b>${esc(s.kind)}. ${esc(s.topic)}</span><span class="sc">Teacher’s notes</span></a></li>`}).join('')}</ul>
 <div class="fix"><h2>What to do next</h2><ul>${sc<40?`<li><b>Start with Part ${paper(low[1]).part}.</b> It has your lowest score. Open the teacher’s notes and play each wrong answer again.</li>`:'<li><b>Every answer is right.</b> Try another full test.</li>'}<li><b>What the marks mean.</b> In the real test, about 16 marks is band 5, 23 is band 6, 30 is band 7 and 35 is band 8.</li></ul></div></main>`;scrollTo(0,0)}
function result(s,A,tab='teacher',full=0){quit();audio.playbackRate=1;st={view:'result',no:s.no,ans:A,tab,full};load(s.no).then(u=>{if(st.view==='result'&&st.no===s.no)audio.src=u});
 const N=nums(s),sc=N.filter(n=>isRight(s,n,A)).length,D=N.map(n=>[n,diagnose(s,n,A)]).filter(d=>d[1]),by=k=>D.filter(d=>d[1][0]===k).map(d=>d[0]);
 const msg=sc===10?'Perfect! Every answer is right.':sc>=8?'Very good work. Fix the small things and you are there.':sc>=5?'Good start. You understand a lot. Now learn how the tricks work.':'Don’t worry. This test is hard at first. Read my notes slowly, then try again.';
 const tips=[['empty','Empty answers','Write a guess every time.'],['spelling','Spelling','You heard them. Now learn to write them.'],['plural','The “s” at the end','Check: one, or more than one?'],['limit','Too many words','Read the limit before you listen.'],['wrong','Caught by a trick','Read “Watch out” in these notes and play the audio again.']].filter(t=>by(t[0]).length);
 app.innerHTML=`<header class="top"><div class="wrap">${full?`<a href="#" data-home>All sections</a>`:upLink(s)}<div class="res"><div class="big">${sc}<small>/10</small></div><div><h1>${msg}</h1><p>${esc(s.no+'. '+s.kind)}: ${esc(s.topic)}</p><div class="acts">${full?`<button class="btn" data-fback>Back to my 40 marks</button>${s.part<4?`<button class="btn alt" data-fpart="${FULL[full-1][s.part]}">Next part</button>`:''}`:`<button class="btn" data-again>Try again</button>${nextIn(s.no)?`<button class="btn alt" data-next>Next paper</button>`:''}`}</div></div></div></div></header>
 <main class="wrap" style="padding-bottom:60px"><div class="tabs" role="tablist">${[['teacher','Teacher’s notes'],['paper','My paper'],['words','What they said']].map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${k===tab}">${l}</button>`).join('')}</div><div id="pane"></div></main>`;
 const low=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/ +/g,' ').trim();
 /* start at the sentence that the teacher quotes, or one line before the answer */
 const prev=(k,why)=>{let p=k;for(let i=k-1;i>=0;i--)if(Array.isArray(s.script[i])){p=s.script[i][0]==='N'?k:i;break}
  const w=((why||'').match(/“([^”]+)”/)||[])[1],t=w&&low(w.split('…')[0]);if(t)for(let i=p-1;i>=Math.max(0,p-6);i--)if(Array.isArray(s.script[i])&&s.script[i][0]!=='N'&&low(s.script[i][1]).includes(t)&&![p,k].some(j=>low(s.script[j][1]).includes(t)))return i;return p};
 const panes={teacher:()=>(tips.length?`<div class="fix"><h2>What to work on first</h2><ul>${tips.map(([k,t,d])=>`<li><b>${t}</b> (question${by(k).length>1?'s':''} ${by(k).join(', ')}). ${d}</li>`).join('')}</ul></div>`:'')+N.map(n=>{const a=s.ans[n],ok=isRight(s,n,A),d=diagnose(s,n,A),y=yours(s,n,A),k=s.script.findIndex(l=>l[2]===n);
  return`<article class="note ${ok?'right':'wrong'}"><div class="n">${n}<i>${ok?'Right':'Wrong'}</i></div><div><p class="ask">${esc(ask(s,n))}</p><dl><dt>You</dt><dd class="u">${y?esc(label(s,n,y)):'(empty)'}</dd><dt>Answer</dt><dd class="a">${esc(label(s,n,a.a[0]))}</dd></dl><button class="hear" data-from="${TIMES[s.no].lines[prev(k,a.why)][0]}" data-to="${TIMES[s.no].lines[k][1]}">Hear this part</button>${(g=>g.routes&&g.routes[n]?`<figure class="route">${maps[g.pic||'plan'](g.routes[n])}<figcaption>${g.type==='labels'?'The red dot shows this part.':'Follow the red line to the answer.'}</figcaption></figure>`:g.type==='pics'?`<figure class="route small">${maps[g.items.find(i=>i[0]===n)[2]['ABC'.indexOf(a.a[0])]]()}<figcaption>Picture ${a.a[0]}</figcaption></figure>`:'')(groupOf(s,n))}</div><div class="say">${d?`<p class="you">${esc(d[1])}</p>`:''}<h3>Why is this the answer?</h3><p>${esc(a.why)}</p><h3>Watch out</h3><p>${esc(a.trap)}</p><h3>Next time</h3><p>${esc(a.tip)}</p></div></article>`}).join(''),
 paper:()=>`<div class="marked">${s.groups.map(g=>drawGroup(s,g,A,true)).join('')}</div>`,
 words:()=>`<ul class="tr">${s.script.map((l,i)=>Array.isArray(l)?`<li class="${l[0]==='N'?'nar':l[2]?'key':''}"><span>${l[0]==='N'?'Narrator':esc(s.cast[l[0]][1])}</span><span>${l[2]?`<b class="b">${l[2]}</b>`:''}${esc(l[1])}</span><button class="hear2" data-from="${TIMES[s.no].lines[i][0]}" data-to="${TIMES[s.no].lines[i][1]}" aria-label="Play this line">Play</button></li>`:'').join('')}</ul>`};
 $('#pane').innerHTML=panes[tab]();scrollTo(0,0)}
function hearOff(){stopAt=null;if(playBtn){playBtn.classList.remove('on');playBtn.textContent=playBtn.dataset.t;playBtn=null}}
function hear(b){const same=playBtn===b;audio.pause();hearOff();if(same)return;b.dataset.t=b.textContent;b.textContent='Stop';b.classList.add('on');playBtn=b;audio.currentTime=+b.dataset.from;stopAt=+b.dataset.to;audio.play().catch(hearOff)}

/* ---------- answers ---------- */
function put(n,L){const s=paper(st.no),g=groupOf(s,n);if(L&&g.once)for(const m of nums(s))if(st.ans[m]===L&&groupOf(s,m)===g)delete st.ans[m];if(L)st.ans[n]=L;else delete st.ans[n];
 for(const b of $$('.slot')){const m=+b.dataset.n;if(groupOf(s,m)!==g)continue;const v=st.ans[m];b.classList.toggle('full',!!v);b.innerHTML=v?optText(g,v):m}
 const sec=$('#q'+n).closest('section');$$('.chip',sec).forEach(c=>{c.classList.remove('sel');c.hidden=!!g.once&&Object.entries(st.ans).some(([m,v])=>v===c.dataset.l&&groupOf(s,+m)===g)});sec.classList.remove('pickon');st.cur=n;mark()}
app.addEventListener('input',e=>{const t=e.target;if(t.id==='vol'){audio.volume=set.vol=+t.value;store.set('set',set)}
 else if(t.id==='seek'){audio.currentTime=+t.value}
 else if(t.id==='nt')st.notes=t.value;
 else if(t.matches('input.gap')){const n=+t.dataset.n;if(t.value.trim())st.ans[n]=t.value;else delete st.ans[n];mark()}
 else if(t.type==='radio'){st.ans[+t.dataset.n]=t.value;st.cur=+t.dataset.n;mark()}
 else if(t.dataset.m){const nn=t.dataset.m.split(',').map(Number),on=$$(`input[data-m="${t.dataset.m}"]:checked`);if(on.length>nn.length){t.checked=false;$('#stat').textContent='Choose only two';return}nn.forEach((n,i)=>{on[i]?st.ans[n]=on[i].value:delete st.ans[n]});st.cur=nn[0];mark()}});
app.addEventListener('focusin',e=>{if(st.view==='test'&&e.target.dataset.n){st.cur=+e.target.dataset.n;mark()}});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input.gap'))jump(st.cur+1)});
let drag=null;
app.addEventListener('dragstart',e=>{const c=e.target.closest?.('.chip');if(c){drag=c;e.dataTransfer.setData('text/plain',c.dataset.l)}});
app.addEventListener('dragover',e=>{const b=e.target.closest('.slot');$$('.slot.over').forEach(x=>x!==b&&x.classList.remove('over'));if(b&&drag&&b.closest('section')===drag.closest('section')){e.preventDefault();b.classList.add('over')}});
app.addEventListener('drop',e=>{const b=e.target.closest('.slot');$$('.slot.over').forEach(x=>x.classList.remove('over'));if(b&&drag&&b.closest('section')===drag.closest('section')){e.preventDefault();put(+b.dataset.n,drag.dataset.l)}drag=null});
app.addEventListener('click',e=>{const t=e.target,c=q=>t.closest(q);let b;
 if(c('[data-no]'))return closed($('#nm').value);if(b=c('[data-ask]')){audio.pause();return gate(b.dataset.ask)}
 if(b=c('[data-home]')){e.preventDefault();return go('')}
 if(b=c('[data-fpart]')){e.preventDefault();return result(paper(+b.dataset.fpart),st.ans,'teacher',st.full)}
 if(b=c('[data-full]')){const k=+b.dataset.full;return test(paper(FULL[k-1][0]),'exam',{},0,k)}
 if(c('[data-fback]'))return fullResult(st.full,st.ans);if(c('[data-flast]'))return fullResult(st.full,store.get(fk(st.full),{}));
 if(b=c('[data-mode]'))return test(paper(st.no),b.dataset.mode);
 if(c('[data-last]'))return result(paper(st.no),store.get(dk(st.no),{}));
 if(c('[data-again]'))return go(back());if(c('[data-next]'))return go('#paper-'+nextIn(st.no).no);
 if(b=c('[data-tab]'))return result(paper(st.no),st.ans,b.dataset.tab,st.full);
 if(b=c('.hear,.hear2'))return hear(b);
 if(st.view!=='test')return;
 if(b=c('mark.hl')){const p=b.parentNode;b.replaceWith(...b.childNodes);p.normalize();return}
 if(b=c('.chip')){const was=b.classList.contains('sel'),sec=b.closest('section');$$('.chip.sel').forEach(x=>x.classList.remove('sel'));b.classList.toggle('sel',!was);sec.classList.toggle('pickon',!was);return}
 if(b=c('.slot')){const p=$('.chip.sel',b.closest('section'));return p?put(+b.dataset.n,p.dataset.l):put(+b.dataset.n,null)}
 if(b=c('[data-part]'))return showPart(+b.dataset.part);
 if(b=c('[data-q]'))return jump(+b.dataset.q);
 if(b=c('[data-a]'))acts[b.dataset.a](b)});
const say=(h,ok)=>{dlg.innerHTML=h;dlg.dataset.k='';dlg.showModal();$$('[data-x]',dlg).forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.x==='ok')ok()})};
const acts={prev:()=>jump(st.cur-1),next:()=>jump(st.cur+1),
 pp:()=>{if(audio.paused){st.phase='on';audio.play()}else audio.pause();clock()},b10:()=>{audio.currentTime=Math.max(0,audio.currentTime-10);clock()},
 slow:b=>{const on=audio.playbackRate===1;audio.playbackRate=on?.8:1;b.textContent='Slow: '+(on?'on':'off');b.setAttribute('aria-pressed',on)},
 notes:()=>{const m=$('.mid');if($('.notes'))return $('.notes').remove(),m.classList.remove('n');m.classList.add('n');m.insertAdjacentHTML('beforeend',`<aside class="notes"><b>My notes</b><textarea id="nt" aria-label="My notes">${esc(st.notes)}</textarea></aside>`);$('#nt').focus()},
 settings:()=>{say(`<h2>Settings</h2><fieldset><legend>Text size</legend>${['Normal','Large','Extra large'].map((x,i)=>`<label><input type="radio" name="sz" value="${i}" ${set.size===i?'checked':''}>${x}</label>`).join('')}</fieldset><fieldset><legend>Colours</legend>${[['std','Black on white'],['dark','White on black'],['yb','Yellow on black']].map(([k,x])=>`<label><input type="radio" name="cl" value="${k}" ${set.color===k?'checked':''}>${x}</label>`).join('')}</fieldset><div class="acts"><button class="btn" data-x>Done</button></div>`);dlg.onchange=e=>{if(e.target.name==='sz')set.size=+e.target.value;if(e.target.name==='cl')set.color=e.target.value;store.set('set',set);look()}},
 help:()=>say(`<h2>Help</h2><ul><li>Type in a box, or click a circle to choose.</li><li>To move an answer into a gap, drag it. Or click the answer, then click the gap. Click a full gap to empty it.</li><li>Press Tab or Enter to go to the next box.</li><li>The numbers at the bottom take you to a question. A line above a number means you answered it.</li><li>Select words with your mouse to highlight them. Click the yellow words to clear them.</li><li>Click Finish when you are done.</li></ul><div class="acts"><button class="btn" data-x>Close</button></div>`),
 leave:()=>say(`<h2>Leave this paper?</h2><p>The audio will stop and you go back to the start.</p><div class="acts"><button class="btn" data-x="ok">Leave</button><button class="btn alt" data-x>Stay</button></div>`,()=>go(back())),
 finish:()=>{const e=(st.full?Array.from({length:40},(_,i)=>i+1):nums(paper(st.no))).filter(n=>!st.ans[n]);say(`<h2>Finish and see your answers?</h2><p>${e.length?e.length>10?`You have ${e.length} empty questions. In the real test, always write a guess.`:`You have ${e.length} empty: question${e.length>1?'s':''} ${e.join(', ')}. In the real test, always write a guess.`:`You answered all ${st.full?40:10} questions.`}</p><div class="acts"><button class="btn" data-x="ok">Finish</button><button class="btn alt" data-x>Go back</button></div>`,finish)}};
dlg.addEventListener('cancel',e=>{if(dlg.dataset.k==='play'){e.preventDefault();go(back())}});

/* ---------- highlight ---------- */
let rng=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)pop.hidden=true});
document.addEventListener('pointerup',e=>{if(pop.contains(e.target))return;setTimeout(()=>{const s=getSelection(),p=$('#paper');if(!p||!s.rangeCount||s.isCollapsed||!p.contains(s.anchorNode)||!p.contains(s.focusNode)||!s.toString().trim())return pop.hidden=true;rng=s.getRangeAt(0).cloneRange();const r=rng.getBoundingClientRect();pop.hidden=false;pop.style.left=Math.max(6,Math.min(innerWidth-190,r.left))+'px';pop.style.top=Math.max(6,r.top-52)+'px'})});
pop.addEventListener('pointerdown',e=>e.preventDefault());
pop.addEventListener('click',e=>{const h=e.target.dataset.h;if(h==null||!rng)return;const root=rng.commonAncestorContainer,w=document.createTreeWalker(root.nodeType===3?root.parentNode:root,4),l=[];while(w.nextNode())if(rng.intersectsNode(w.currentNode)&&!w.currentNode.parentElement.closest('button,svg'))l.push(w.currentNode);
 for(const n of l){const m=n.parentElement.closest('mark.hl');if(m){if(h==='0'){const p=m.parentNode;m.replaceWith(...m.childNodes);p.normalize()}continue}if(h==='0')continue;const a=n===rng.startContainer?rng.startOffset:0,b=n===rng.endContainer?rng.endOffset:n.length;if(b<=a||!n.data.slice(a,b).trim())continue;const x=n.splitText(a);x.splitText(b-a);const k=document.createElement('mark');k.className='hl';x.replaceWith(k);k.append(x)}
 getSelection().removeAllRanges();pop.hidden=true;rng=null});

addEventListener('hashchange',route);addEventListener('popstate',()=>{if(!location.hash)route()});
route();
}
