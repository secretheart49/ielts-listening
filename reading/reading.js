{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app'),dlg=$('#dlg'),pop=$('#pop');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('rd:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rd:'+k,JSON.stringify(v))}catch{}}};
const set=store.get('set',{size:0,color:'std',split:50});
const TESTS=[...new Set(R.map(s=>s.test))].sort((a,b)=>a-b),of=t=>R.filter(s=>s.test===t).sort((a,b)=>a.part-b.part),id=s=>s.test+'.'+s.part,text=x=>R.find(s=>id(s)===x),nums=s=>Array.from({length:s.last-s.first+1},(_,i)=>s.first+i);
let st={view:'home'},tick=null,here='';

/* ---------- the kinds of question ---------- */
const has=(s,...t)=>s.groups.some(g=>t.includes(g.type));
const SEC=[['headings','Matching headings','Choose the best title for each paragraph.','head'],
 ['true-false','True, False, Not Given','Does the text say it, say the opposite, or not say it?','tfng'],
 ['yes-no','Yes, No, Not Given','What does the writer think?','ynng'],
 ['choices','Multiple choice','Choose one answer, or choose two.','mcq','multi'],
 ['information','Matching information','Find the paragraph that has this information.','info'],
 ['features','Matching people and things','Put each idea next to the right name.','feat'],
 ['endings','Matching sentence endings','Choose the right end for each sentence.','ends'],
 ['summaries','Summaries','Finish a short text about the passage.','summary','sumlist'],
 ['sentences','Sentence completion','Finish each sentence with words from the text.','sentences'],
 ['notes','Notes','Finish the notes with words from the text.','notes'],
 ['tables','Tables','Fill the empty boxes in the table.','table'],
 ['flowcharts','Flow-charts','Follow the steps from top to bottom.','flow'],
 ['diagrams','Diagrams','Name the parts of a picture.','labels'],
 ['short','Short answers','Answer the question with words from the text.','short']]
 .map(([key,name,line,...t])=>({key,name,line,t,list:R.filter(s=>has(s,...t))})).filter(x=>x.list.length);
const kinds=s=>SEC.filter(x=>x.list.includes(s)).map(x=>x.name).join(', ');

/* ---------- marking ---------- */
const norm=v=>String(v??'').toLowerCase().replace(/[£$]/g,'').replace(/[‘’]/g,"'").replace(/[.,!?;:]+$/,'').replace(/[–—]/g,'-').replace(/(\d),(?=\d{3})/g,'$1').replace(/\s+/g,' ').replace(/fertilizer/,'fertiliser').trim();
const groupOf=(s,n)=>s.groups.find(g=>g.items&&Array.isArray(g.items[0])?g.items.some(i=>[].concat(i[0]).includes(n)):JSON.stringify(g).includes(`{${n}}`));
const pair=(g,n)=>g.items.find(i=>i[0].includes(n))[0];
function isRight(s,n,A){const k=s.ans[n].a,g=groupOf(s,n);
 if(g.type==='multi'){const nn=pair(g,n),good=nn.map(m=>s.ans[m].a[0]),mine=nn.map(m=>A[m]).filter(Boolean);return mine.includes(k[0])&&good.includes(k[0])}
 const v=norm(A[n]),max=/THREE/.test(g.limit)?3:/TWO/.test(g.limit)?2:1,bare=v.split(' ').length<=max?v.replace(/^(a|an|the) /,''):v;return k.some(x=>norm(x)===v||norm(x)===bare)}
const score=(s,A)=>nums(s).filter(n=>isRight(s,n,A)).length,count=(s,A)=>nums(s).filter(n=>A[n]).length;
const dist=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const means=l=>({'ONE WORD ONLY':'Write one word in each gap.','NO MORE THAN TWO WORDS':'Write one word, or two words.','NO MORE THAN THREE WORDS':'Write one, two or three words.','ONE WORD AND/OR A NUMBER':'Write one word, or one number.','NO MORE THAN TWO WORDS AND/OR A NUMBER':'Write one word, or two words, or a number.'}[l]||'');
function diagnose(s,n,A){if(isRight(s,n,A))return null;const v=A[n],g=groupOf(s,n),k=s.ans[n].a[0];
 if(!v||g.type==='multi'&&!pair(g,n).some(m=>A[m]))return['empty','You left this one empty. Always write something. A wrong answer does not take marks away, so a guess is free.'];
 if(g.type==='tfng'||g.type==='ynng'){const T=g.type==='tfng'?'TRUE':'YES',F=g.type==='tfng'?'FALSE':'NO',N='NOT GIVEN';
  if(k===N)return['notgiven',`You chose ${v}, but the text does not tell us this. Don’t use your own idea. If you can’t find the sentence, it is NOT GIVEN.`];
  if(v===N)return['notgiven','The text does tell us this. Read the yellow words again. The question says it in different words.'];
  return['opposite',k===F?`The text says the opposite of the question, so the answer is ${F}.`:`The text and the question say the same thing in different words, so the answer is ${T}.`]}
 if(g.limit){const u=norm(v),K=s.ans[n].a.map(norm),max=/THREE/.test(g.limit)?3:/TWO/.test(g.limit)?2:1;
  if(K.some(x=>u+'s'===x||u===x+'s'||u+'es'===x||u===x+'es'))return['copy','So close! You found the right word. But copy it exactly from the text, with the “s” or without it.'];
  if(u.split(' ').length>max+(/NUMBER/.test(g.limit)?1:0))return['limit','You wrote too many words. The limit is '+g.limit+'. '+means(g.limit)];
  if(K.some(x=>(' '+u+' ').includes(' '+x+' ')))return['limit','You have the right word, but you added something extra. Write only the word that is missing.'];
  if(K.some(x=>x.length>3&&!/\d/.test(x)&&dist(u,x)<=2))return['copy','You found the right word! But the spelling is wrong. The word is in the text, so copy it letter by letter.'];
  return['wrong','You wrote a different word. Read “Watch out” to see how the text can fool you.']}
 return['wrong','You chose a different answer. Read “Watch out” to see how the text can fool you.']}

/* ---------- drawing ---------- */
const tag=n=>`data-n="${n}"`;
function gap(s,g,n,A,rev){const v=A[n]||'';
 if(g.options){const x=L=>L&&g.options[L]!=null?esc(g.options[L]):'';if(!rev)return`<button type="button" class="slot ${v?'full':''}" ${tag(n)} id="q${n}" aria-label="Question ${n}">${v?x(v):n}</button>`;
  const ok=isRight(s,n,A);return`<span class="slot ${v?'full':''} ${ok?'good':'bad'}" style="display:inline-block">${v?x(v):n}</span>${ok?'':`<span class="fixw">${x(s.ans[n].a[0])}</span>`}`}
 if(!rev)return`<input class="gap" id="q${n}" ${tag(n)} value="${esc(v)}" placeholder="${n}" aria-label="Question ${n}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`;
 const ok=isRight(s,n,A);return`<input class="gap ${ok?'good':'bad'}" disabled value="${esc(v)}" placeholder="(empty)" aria-label="Question ${n}">${ok?'':`<span class="fixw">${esc(s.ans[n].a[0])}</span>`}`}
const SAY={tfng:'Choose <b>TRUE</b> if the statement agrees with the information given in the text, choose <b>FALSE</b> if the statement contradicts the information, or choose <b>NOT GIVEN</b> if there is no information on this.',
 ynng:'Choose <b>YES</b> if the statement agrees with the claims of the writer, choose <b>NO</b> if the statement contradicts the claims of the writer, or choose <b>NOT GIVEN</b> if it is impossible to say what the writer thinks about this.',
 head:s=>`The text has ${['','one','two','three','four','five','six','seven','eight','nine'][s]} sections. Choose the correct heading for each section and move it into the gap.`,
 mcq:'Choose the correct answer.',multi:'Choose <b>TWO</b> correct answers.',info:'Which section contains the following information?',ends:'Complete each sentence with the correct ending. Choose the correct answer and move it into the gap.',
 sumlist:'Complete the summary using the list of words. Choose the correct answer and move it into the gap.',summary:'Complete the summary.',notes:'Complete the notes.',table:'Complete the table.',flow:'Complete the flow-chart.',labels:'Label the diagram.',sentences:'Complete the sentences.',short:'Answer the questions.',feat:''};
function drawGroup(s,g,A,rev){const f=t=>esc(t).replace(/\{(\d+)\}/g,(_,n)=>gap(s,g,+n,A,rev)),cls=(n,L)=>{if(!rev)return'';const k=s.ans[n].a[0];return L===k?'good':A[n]===L?'bad':''};
 const say=g.type==='head'?SAY.head(g.items.length):g.say?esc(g.say):SAY[g.type],h=`<div class="ins"><div class="q-h">Questions ${g.range}</div>${say}${g.any?' You may choose any letter more than once.':''}${g.limit?` Write <b>${g.limit}</b> from the text for each answer.<br><span class="means">${means(g.limit)}</span>`:''}</div>`;
 const chips=t=>`<div class="opts${g.type==='head'?' hds':''}"><h4>${t}</h4>${Object.keys(g.options).map(L=>`<button type="button" class="chip" draggable="true" data-l="${L}" ${!rev&&Object.entries(A).some(([n,v])=>v===L&&nums(s).includes(+n)&&groupOf(s,+n)===g)?'hidden':''} ${rev?'disabled':''}>${esc(g.options[L])}</button>`).join('')}</div>`;
 const radios=(n,q,o)=>`<fieldset class="mc"><legend id="q${n}"><i ${rev?'':tag(n)}>${n}</i>${esc(q)}</legend>${o.map(([L,x])=>`<label class="${cls(n,L)}"><input type="radio" id="r${n}${L[0]}${L.length}" name="n${n}${rev?'r':''}" value="${L}" ${A[n]===L?'checked':''} ${rev?'disabled':tag(n)}><span>${esc(x)}</span></label>`).join('')}</fieldset>`;
 const pick=(Ls,items)=>`<div class="scroll2"><table class="pick"><thead><tr><th></th>${Ls.map(L=>`<th>${L}</th>`).join('')}</tr></thead><tbody>${items.map(([n,x])=>`<tr><td><b id="q${n}">${n}</b> ${esc(x)}</td>${Ls.map(L=>`<td class="${cls(n,L)}"><label><input type="radio" name="n${n}${rev?'r':''}" id="r${n}${L}" value="${L}" aria-label="${n}: ${L}" ${A[n]===L?'checked':''} ${rev?'disabled':tag(n)}><i aria-hidden="true">${L}</i></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 const T={
 tfng:()=>g.items.map(([n,q])=>radios(n,q,['TRUE','FALSE','NOT GIVEN'].map(x=>[x,x]))).join(''),
 ynng:()=>g.items.map(([n,q])=>radios(n,q,['YES','NO','NOT GIVEN'].map(x=>[x,x]))).join(''),
 mcq:()=>g.items.map(([n,q,o])=>radios(n,q,o.map((x,i)=>['ABCD'[i],x]))).join(''),
 multi:()=>g.items.map(([nn,q,o])=>{const mine=nn.map(n=>A[n]),good=nn.map(n=>s.ans[n].a[0]);return`<fieldset class="mc"><legend id="q${nn[0]}"><i ${rev?'':tag(nn[0])}>${nn.join('–')}</i>${esc(q)}</legend>${o.map((x,i)=>{const L='ABCDE'[i],c=!rev?'':good.includes(L)?'good':mine.includes(L)?'bad':'';return`<label class="${c}"><input type="checkbox" id="c${nn[0]}${L}" value="${L}" data-m="${nn.join()}" ${mine.includes(L)?'checked':''} ${rev?'disabled':''}><span>${esc(x)}</span></label>`}).join('')}</fieldset>`}).join(''),
 head:()=>rev?`<div class="heads">${g.items.map(([n,L])=>`<div class="row"><span><b>${n}</b> Section ${L}</span><span>${gap(s,g,n,A,rev)}</span></div>`).join('')}</div>${chips('List of Headings')}`:chips('List of Headings'),
 info:()=>pick(s.paras.map(p=>p[0]).filter(Boolean),g.items),
 feat:()=>`${pick(Object.keys(g.options),g.items)}<div class="key"><h4>${esc(g.boxTitle)}</h4>${Object.entries(g.options).map(([L,x])=>`<p><b>${L}</b> ${esc(x)}</p>`).join('')}</div>`,
 ends:()=>`${g.items.map(([n,x])=>`<div class="end"><span>${rev?`<b>${n}</b> `:''}${esc(x)}</span> ${gap(s,g,n,A,rev)}</div>`).join('')}${chips('Endings')}`,
 summary:()=>`<div class="box"><div class="ttl">${esc(g.title)}</div>${g.paras.map(p=>`<p>${f(p)}</p>`).join('')}</div>`,
 sumlist:()=>`<div class="box"><div class="ttl">${esc(g.title)}</div>${g.paras.map(p=>`<p>${f(p)}</p>`).join('')}</div>${chips('List of words')}`,
 notes:()=>`<div class="box"><div class="ttl">${esc(g.title)}</div>${g.parts.map(([t,l])=>`${t?`<h4>${esc(t)}</h4>`:''}<ul>${l.map(x=>`<li>${f(x)}</li>`).join('')}</ul>`).join('')}</div>`,
 sentences:()=>`<div class="box">${g.lines.map(x=>`<p>${f(x)}</p>`).join('')}</div>`,
 short:()=>`<div class="box">${g.lines.map(x=>`<p>${f(x)}</p>`).join('')}</div>`,
 table:()=>`<div class="ttl">${esc(g.title)}</div><div class="scroll2" tabindex="0"><table class="grid"><thead><tr>${g.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${g.rows.map(r=>`<tr>${r.map(c=>`<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 flow:()=>`<div class="flow"><div class="ttl">${esc(g.title)}</div>${g.steps.map(x=>`<div class="st">${f(x)}</div>`).join('<div class="ar" aria-hidden="true">↓</div>')}</div>`,
 labels:()=>`<div class="ttl">${esc(g.title)}</div><div class="pict"><div class="pinw">${PIC[g.pic]()}${g.pins.map(([n,x,y])=>`<div class="pin" style="left:${x}%;top:${y}%">${gap(s,g,n,A,rev)}</div>`).join('')}</div></div>`};
 return`<section>${h}${T[g.type]()}</section>`}
/* the passage, with the heading gaps above the sections */
function drawText(s,A,rev,show){const g=s.groups.find(g=>g.type==='head'),bare=g&&!rev&&!s.groups.some(g=>g.type==='info');
 return`<h2 class="pt-t">${esc(s.title)}</h2>${s.sub?`<p class="pt-s">${esc(s.sub)}</p>`:''}${s.paras.map(([L,p],i)=>{const q=g&&!rev&&g.items.find(x=>x[1]===L),t=show&&show.p===i?esc(p).replace(esc(show.q),x=>`<mark class="proof">${x}</mark>`):esc(p);
  return`${q?`<div class="hd">${gap(s,g,q[0],A,rev)}</div>`:''}<div class="pa">${L&&!bare?`<b class="L">${L}</b>`:''}<p>${t}</p></div>`}).join('')}${(s.foot||[]).map(x=>`<p class="foot">${esc(x)}</p>`).join('')}`}

/* the question in one line, for the teacher's note */
function ask(s,n){const g=groupOf(s,n),opt=m=>g.options?g.options[s.ans[m].a[0]]:s.ans[m].a[0],c=t=>t.replace(/\{(\d+)\}/g,(_,m)=>+m===n?'_____':opt(+m)),has=t=>t.includes(`{${n}}`),it=()=>g.items.find(i=>[].concat(i[0]).includes(n));
 switch(g.type){case'head':return'The best heading for section '+it()[1];case'info':return'Which section? '+it()[1];case'ends':return it()[1]+' …';
 case'notes':return c(g.parts.flatMap(p=>p[1]).find(has));case'summary':case'sumlist':return c(g.paras.join(' ').match(/[^.]+\./g).find(has).trim());case'sentences':case'short':return c(g.lines.find(has));case'flow':return c(g.steps.find(has));
 case'table':{const r=g.rows.find(r=>r.some(has)),i=r.findIndex(has);return i?`${c(r[0])}, ${g.head[i].toLowerCase()}: ${c(r[i])}`:c(r[i])}case'labels':return'Part '+n+' of the diagram';default:return it()[1]}}
function label(s,n,L){const g=groupOf(s,n);if(!L)return'';if(g.options)return(g.type==='feat'?L+'  ':'')+(g.options[L]||'');if(g.type==='info')return'Section '+L;if(g.type==='mcq'||g.type==='multi'){const o=g.items.find(i=>[].concat(i[0]).includes(n))[2];return String(L).split(', ').map(x=>o['ABCDE'.indexOf(x)]).join(' / ')}return L}
const yours=(s,n,A)=>{const g=groupOf(s,n);return g.type==='multi'?pair(g,n).map(m=>A[m]).filter(Boolean).sort().join(', '):A[n]||''};

/* ---------- screens ---------- */
const go=h=>{if(location.hash===h||(!h&&!location.hash))route();else location.hash=h},back=()=>st.full?'#test-'+st.full:'#text-'+id(st.s);
function quit(){Share.soon();clearInterval(tick);tick=null;pop.hidden=true;if(dlg.open)dlg.close()}
function route(){quit();if(!Share.name){gate();return scrollTo(0,0)}const h=location.hash,m=h.match(/^#test-(\d+)$/),p=h.match(/^#text-([\d.]+)$/),x=SEC.find(x=>h==='#type-'+x.key);m&&TESTS.includes(+m[1])?beforeFull(+m[1]):p&&text(p[1])?before(text(p[1])):x?section(x):home();scrollTo(0,0)}
const HERO=`<header class="hero rd"><div class="wrap"><div><h1>IELTS Reading practice</h1><p>Full Academic tests and practice texts for every kind of question, on a screen like the real computer test. After each one, a teacher explains every answer in easy words.</p><p class="sw"><a href="../">Go to Listening practice</a></p></div>${pageArt()}</div></header>`;
function pageArt(){const l=(x,y,w,c='#111')=>`<rect x="${x}" y="${y}" width="${w}" height="7" fill="${c}"/>`;let a='';for(let i=0;i<9;i++)a+=l(48,64+i*21,i===8?96:[170,162,176,158,172,166,174,160][i]);for(let i=0;i<5;i++)a+=`<circle cx="298" cy="${76+i*37}" r="8" fill="${i===2?'#111':'none'}" stroke="#111" stroke-width="3"/>`+l(318,72+i*37,[120,96,132,88,110][i]);
 return`<svg viewBox="0 0 500 290" aria-hidden="true"><rect x="22" y="20" width="456" height="290" rx="10" fill="#fff" stroke="#111" stroke-width="4"/><rect x="48" y="103" width="162" height="13" fill="#ffd21f"/><rect x="48" y="124" width="100" height="13" fill="#ffd21f"/>${a}<path d="M256 20v290" stroke="#111" stroke-width="4"/><rect x="243" y="142" width="26" height="36" rx="4" fill="#fff" stroke="#111" stroke-width="4"/></svg>`}
const ic={doc:`<svg viewBox="0 0 64 50" aria-hidden="true"><rect x="12" y="2" width="40" height="46" rx="3" fill="#fff" stroke="#111" stroke-width="2.5"/><rect x="18" y="16" width="28" height="7" fill="#ffd21f"/><path d="M18 11h28M18 28h28M18 34h28M18 40h16" stroke="#111" stroke-width="2.5"/></svg>`};
function gate(n=''){st={view:'gate'};document.title='IELTS Reading practice';
 app.innerHTML=`${HERO}<main class="wrap gate"><form id="gate"><h2><label for="nm">What is your first name?</label></h2><input id="nm" name="nm" maxlength="30" autocomplete="given-name" required value="${esc(n)}"><h2>Can Asad see your scores?</h2><p>Asad is your teacher. He will see your name, the paper you are doing, your answers and your score. They are kept online, and only Asad can delete them. You can ask him to do it at any time.</p><div class="acts"><button class="btn" value="yes">Yes, start</button><button class="btn alt" type="button" data-no>No</button></div></form></main>`}
function closed(n){st={view:'gate'};app.innerHTML=`<header class="top"><div class="wrap"><h1>The test is closed</h1><p>Why don’t you want Asad to know your score? He is your teacher!</p><div class="acts"><button class="btn" data-ask="${esc(n)}">Go back and say yes</button></div></div></header>`;scrollTo(0,0)}
app.addEventListener('submit',e=>{e.preventDefault();const n=$('#nm').value.replace(/\s+/g,' ').trim();if(!n)return $('#nm').focus();Share.yes(n);route()});
const CARE=[['60 minutes, 40 questions','Three texts, about 20 minutes each. The last text is the hardest, so save time for it.'],['There is no extra time at the end','Write your answers while you read.'],['Look at the questions first','Then you know what to look for in the text.'],['Don’t read every word','First read the title and the start of each paragraph. Then look for names, dates and numbers.'],['The words will change','The question says “rich”, the text says “prosperous”. Look for the same meaning, not the same word.'],['Copy from the text','For gaps, copy the word exactly. Your own word gets no mark, even if the meaning is right.'],['Check the word limit','ONE WORD ONLY means one word. Two words get no mark.'],['NOT GIVEN is not FALSE','FALSE: the text says the opposite. NOT GIVEN: the text does not tell us.'],['A hard word is not the end','Read the words around it and guess. You can answer without knowing every word.'],['Never leave it empty','Wrong answers take nothing away. A guess can win a mark.']];
function home(){here='';st={view:'home'};document.title='IELTS Reading practice';const sc=store.get('scores',{});
 app.innerHTML=`${HERO}<main><div class="wrap"><p class="who"><b>Hello, ${esc(Share.name)}.</b> Asad can see your scores.</p><h2 class="sec">Full tests</h2><ul class="list">${TESTS.map(t=>`<li><a href="#test-${t}">${ic.doc}<span><b style="color:#111">Reading test ${t}</b>${of(t).map(s=>esc(s.title)).join('. ').replace(/\?\./g,'?')}</span>${sc['t'+t]!=null?`<span class="sc">${sc['t'+t]}/40</span>`:'<span>40 questions</span>'}</a></li>`).join('')}</ul><h2 class="sec">Practise one kind of question</h2><ul class="list">${SEC.map(x=>`<li><a href="#type-${x.key}">${ic.doc}<span><b style="color:#111">${x.name}</b>${x.line}</span><span class="many">${x.list.length} text${x.list.length>1?'s':''}</span></a></li>`).join('')}</ul></div>
 <section class="care"><div class="wrap"><h2>What to look after in every reading test</h2><ol>${CARE.map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ol></div></section></main>`}
function section(x){here=x.key;st={view:'home',sec:x.key};document.title=x.name+' - IELTS Reading practice';const sc=store.get('scores',{});
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><h1>${x.name}</h1><p>${x.line}</p></div></header><main class="wrap"><ul class="list">${x.list.map(s=>`<li><a href="#text-${id(s)}">${ic.doc}<span><b style="color:#111">${esc(s.title)}</b>Test ${s.test}, text ${s.part}. ${kinds(s)}</span>${sc[id(s)]!=null?`<span class="sc">${sc[id(s)]}/${nums(s).length}</span>`:`<span>${nums(s).length} questions</span>`}</a></li>`).join('')}</ul></main>`}
const HOW={head:'Headings: read the first and the last sentence of a paragraph. Ask what the whole paragraph is about, then choose.',tfng:'TRUE means the text says the same. FALSE means the text says the opposite. NOT GIVEN means the text does not tell us.',ynng:'YES and NO are about what the writer thinks. Look for words such as “should”, “surely” and “in my view”.',mcq:'Read the question first and find the place in the text. Then look at the four answers.',multi:'Two answers are right. You need both letters to get both marks.',info:'These questions are not in order. Do them last, when you know the text well.',feat:'Find the names in the text first. Names are easy to see. Then read around them.',ends:'Each sentence must be true, and the grammar must be right too.',summary:'Read the whole summary first. Then find that part of the text.',sumlist:'The words in the list are not always in the text. Look for the same meaning.',notes:'The notes are in the same order as the text. Copy the word exactly.',table:'Look at the top of the table. It tells you what kind of word you need.',flow:'Follow the steps from the top. They are in the same order as in the text.',labels:'Look at the picture first. Then find the part of the text that describes it.',sentences:'Look at the words before and after the gap. Do you need a thing, a place or a number?',short:'Don’t write a full sentence. Copy only the words you need.'};
const upLink=s=>{const x=SEC.find(x=>x.key===here&&x.list.includes(s));return x?`<a href="#type-${x.key}">${x.name}</a>`:'<a href="#" data-home>All sections</a>'};
function before(s){st={view:'before',s};document.title=s.title+' - IELTS Reading practice';const d=store.get('draft'+id(s));
 app.innerHTML=`<header class="top"><div class="wrap">${upLink(s)}<h1>${esc(s.title)}</h1><p>Test ${s.test}, text ${s.part}. Questions ${s.first}–${s.last}. ${kinds(s)}.</p></div></header>
 <main class="wrap two"><section><h2>Your teacher says: do it like this</h2><ol>${[...new Set(s.groups.map(g=>HOW[g.type])),s.part===1?'This is the first text of the test. It is the easiest one, so try to finish it in 17 minutes.':s.part===2?'Look at the questions for one minute before you read.':'This is the hardest text. The writer has an opinion, so ask yourself: what does the writer think?'].map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
 <section><h2>How do you want to do it?</h2><button class="mode" data-mode="exam"><b>Exam mode</b>Like the real test. You get 20 minutes for this text.</button><button class="mode" data-mode="practice"><b>Practice mode</b>Take all the time you need. Best for your first try.</button>${d&&Object.keys(d).length?`<button class="back" data-last>See my last answers again</button>`:''}</section></main>`}
function beforeFull(t){st={view:'before',full:t};document.title='Reading test '+t+' - IELTS Reading practice';const d=store.get('fdraft'+t);
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><h1>Reading test ${t}</h1><p>3 texts, 40 questions, 60 minutes.</p></div></header>
 <main class="wrap two"><section><h2>Your teacher says: do it like this</h2><ol>${['Sit in a quiet room and put your phone away.','Use about 20 minutes for each text. The clock at the top shows the time.','You can move between the three texts at any time. The buttons are at the bottom.','If a question takes more than two minutes, write a guess and go on.','Fill every empty box before the 60 minutes end.'].map(x=>`<li>${x}</li>`).join('')}</ol></section>
 <section><h2>Ready?</h2><button class="mode" data-full="${t}"><b>Start the full test</b>You have 60 minutes for all three texts. You get one score out of 40.</button>${d&&Object.keys(d).length?'<button class="back" data-flast>See my last answers again</button>':''}</section></main>`}

/* ---------- the test ---------- */
function navHtml(){const q=s=>nums(s).map(n=>`<button class="q" data-q="${n}" aria-label="Go to question ${n}">${n}</button>`).join('');
 return(st.full?of(st.full).map(s=>s===st.s?`<b>Part ${s.part}</b>${q(s)}`:`<button class="pt" data-part="${s.part}"><b>Part ${s.part}:</b> ${count(s,st.ans)} of ${nums(s).length}</button>`).join(''):`<b>Part ${st.s.part}</b>${q(st.s)}`)+`<span class="grow"></span><button class="ar" data-a="prev" aria-label="Previous question">←</button><button class="ar" data-a="next" aria-label="Next question">→</button><button class="fin" data-a="finish">Finish</button>`}
const top=s=>`<b>Part ${s.part}</b>Read the text and answer questions ${s.first}–${s.last}.`;
function showPart(s){st.pos[st.s.part]=[$('#text').scrollTop,$('#paper').scrollTop,st.cur];st.html[st.s.part]=[$('#text').innerHTML];st.s=s;pop.hidden=true;const z=st.pos[s.part];st.cur=z?z[2]:s.first;$('#phead').innerHTML=top(s);$('#text').innerHTML=drawText(s,st.ans);$('#paper').innerHTML=s.groups.map(g=>drawGroup(s,g,st.ans)).join('');if(!s.groups.some(g=>g.type==='head')&&st.html[s.part])$('#text').innerHTML=st.html[s.part][0];$('#text').scrollTop=z?z[0]:0;$('#paper').scrollTop=z?z[1]:0;$('.nav').innerHTML=navHtml();mark();clock()}
function test(s,mode,ans={},full=0){quit();st={view:'test',s,mode,ans,full,cur:s.first,notes:'',pos:{},html:{},end:Date.now()+(full?60:20)*60000,warned:{}};
 app.innerHTML=`<div class="exam read"><header class="bar"><strong>Reading</strong><span class="t" id="time" role="timer"></span><span class="grow"></span><button data-a="notes">Notes</button><button data-a="settings">Settings</button><button data-a="help">Help</button><button data-a="leave">Leave</button></header>
 <div class="part"><div id="phead">${top(s)}</div></div>
 <div class="mid"><div class="split" style="--s:${set.split}%"><article class="paper" id="text" tabindex="0" aria-label="The text">${drawText(s,ans)}</article><div class="bar2" id="drag" role="separator" tabindex="0" aria-label="Move the line between the text and the questions" aria-valuenow="${set.split}"><span>↔</span></div><main class="paper" id="paper" tabindex="0" aria-label="The questions">${s.groups.map(g=>drawGroup(s,g,ans)).join('')}</main></div></div>
 <footer class="nav">${navHtml()}</footer></div>`;
 look();mark();clock();tick=setInterval(clock,500)}
function clock(){if(st.view!=='test')return;const e=$('#time');if(!e)return;if(st.mode!=='exam'){e.textContent='No time limit';return}const left=(st.end-Date.now())/1000;e.textContent=left>60?Math.ceil(left/60)+' minutes left':Math.max(0,Math.ceil(left))+' seconds left';e.classList.toggle('soon',left<=300);if(left<=0)finish()}
function look(){const e=$('.exam');if(!e)return;e.className='exam read '+['','x1','x2'][set.size]+' '+(set.color==='std'?'':set.color)}
function mark(){$$('.nav .q').forEach(b=>{const n=+b.dataset.q;b.classList.toggle('done',!!st.ans[n]);b.classList.toggle('cur',n===st.cur)});$$('.exam legend i').forEach(i=>i.classList.toggle('cur-q',+i.dataset.n===st.cur));store.set(st.full?'fdraft'+st.full:'draft'+id(st.s),st.ans)}
function jump(n){if(st.full&&n>0&&n<41){const s=of(st.full).find(s=>n>=s.first&&n<=s.last);if(s!==st.s)showPart(s)}const s=st.s;st.cur=Math.max(s.first,Math.min(s.last,n));const e=$('#q'+st.cur)||$('#q'+(st.cur-1));if(e){e.scrollIntoView({block:'center'});if(e.matches('input,button'))e.focus({preventScroll:true})}mark()}
const textsOf=()=>st.full?of(st.full):[st.s],nameOf=()=>st.full?'Reading test '+st.full:'Reading '+id(st.s)+' '+st.s.title.slice(0,44);
Share.watch(()=>{if(st.view==='gate')return null;const A=st.ans||{},t=st.view==='test',P=t?textsOf():[],h=st.view==='home';return{test:t,what:h?'':nameOf(),step:t?st.mode:st.view==='before'?'before':h?'home':'notes',done:P.reduce((x,s)=>x+count(s,A),0),right:P.reduce((x,s)=>x+score(s,A),0),of:P.reduce((x,s)=>x+nums(s).length,0)}});
function finish(){const P=textsOf(),A=st.ans,sc=P.reduce((x,s)=>x+score(s,A),0),all=store.get('scores',{});
 Share.done({what:nameOf(),mode:st.mode,score:sc,of:P.reduce((x,s)=>x+nums(s).length,0),wrong:P.flatMap(s=>nums(s).filter(n=>!isRight(s,n,A)).map(n=>({n,y:String(label(s,n,yours(s,n,A))).slice(0,80),a:label(s,n,s.ans[n].a[0]).slice(0,120)})))});
 all[st.full?'t'+st.full:id(st.s)]=sc;store.set('scores',all);st.full?fullResult(st.full,A):result(st.s,A)}
const BAND=[[39,'9'],[37,'8.5'],[35,'8'],[33,'7.5'],[30,'7'],[27,'6.5'],[23,'6'],[19,'5.5'],[15,'5'],[13,'4.5'],[10,'4']];
function fullResult(t,A){quit();st={view:'fres',full:t,ans:A};const P=of(t),sc=P.reduce((x,s)=>x+score(s,A),0),low=P.map(s=>[score(s,A)/nums(s).length,s]).sort((a,b)=>a[0]-b[0])[0][1],band=BAND.find(b=>sc>=b[0]);
 const msg=sc>=35?'Excellent! You are ready for a hard test.':sc>=30?'Very good work.':sc>=23?'Good work. A few more marks and you are very strong.':sc>=15?'Good start. You can find the main ideas.':'This was hard, and that is OK. Do one text at a time, then come back.';
 app.innerHTML=`<header class="top"><div class="wrap"><a href="#" data-home>All sections</a><div class="res"><div class="big">${sc}<small>/40</small></div><div><h1>${msg}</h1><p>Reading test ${t}${band?`. About band ${band[1]}`:''}</p><div class="acts"><button class="btn" data-again>Try again</button></div></div></div></div></header>
 <main class="wrap" style="padding-bottom:60px"><h2 class="sec">Your score in each part</h2><ul class="list">${P.map(s=>`<li><a href="#" data-fpart="${s.part}">${ic.doc}<span><b style="color:#111">Part ${s.part}: ${score(s,A)}/${nums(s).length}</b>${esc(s.title)}</span><span class="sc">Teacher’s notes</span></a></li>`).join('')}</ul>
 <div class="fix"><h2>What to do next</h2><ul>${sc<40?`<li><b>Start with Part ${low.part}.</b> It has your lowest score. Open the teacher’s notes and find each answer in the text.</li>`:'<li><b>Every answer is right.</b> Try another full test.</li>'}<li><b>What the marks mean.</b> In the real test, about 15 marks is band 5, 23 is band 6, 30 is band 7 and 35 is band 8.</li></ul></div></main>`;scrollTo(0,0)}
function result(s,A,tab='teacher',full=0){quit();st={view:'result',s,ans:A,tab,full};document.title=s.title+' - IELTS Reading practice';
 const N=nums(s),sc=score(s,A),D=N.map(n=>[n,diagnose(s,n,A)]).filter(d=>d[1]),by=k=>D.filter(d=>d[1][0]===k).map(d=>d[0]),r=sc/N.length;
 const msg=r===1?'Perfect! Every answer is right.':r>=.8?'Very good work. Fix the small things and you are there.':r>=.5?'Good start. You understand a lot. Now learn how the tricks work.':'Don’t worry. This text is hard at first. Read my notes slowly, then try again.';
 const tips=[['empty','Empty answers','Write a guess every time.'],['copy','Copying','You found the word. Now copy it exactly from the text.'],['limit','Too many words','Read the limit before you write.'],['notgiven','Not Given','Find the sentence in the text. If there is no sentence, it is NOT GIVEN.'],['opposite','Same or opposite?','Look for small words such as “not”, “without”, “only” and “but”.'],['wrong','Caught by a trick','Read “Watch out” in these notes and look at the yellow words in the text.']].filter(t=>by(t[0]).length),next=SEC.find(x=>x.key===here&&x.list.includes(s)),nx=next&&next.list[next.list.indexOf(s)+1];
 app.innerHTML=`<header class="top"><div class="wrap">${full?`<a href="#" data-home>All sections</a>`:upLink(s)}<div class="res"><div class="big">${sc}<small>/${N.length}</small></div><div><h1>${msg}</h1><p>Test ${s.test}, text ${s.part}: ${esc(s.title)}</p><div class="acts">${full?`<button class="btn" data-fback>Back to my 40 marks</button>${s.part<3?`<button class="btn alt" data-fpart="${s.part+1}">Next part</button>`:''}`:`<button class="btn" data-again>Try again</button>${nx?`<button class="btn alt" data-next="${id(nx)}">Next text</button>`:''}`}</div></div></div></div></header>
 <main class="wrap" style="padding-bottom:60px"><div class="tabs" role="tablist">${[['teacher','Teacher’s notes'],['paper','My paper'],['text','The text'],['words','Hard words']].map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${k===tab}">${l}</button>`).join('')}</div><div id="pane"></div></main>`;
 const panes={teacher:()=>(tips.length?`<div class="fix"><h2>What to work on first</h2><ul>${tips.map(([k,t,d])=>`<li><b>${t}</b> (question${by(k).length>1?'s':''} ${by(k).join(', ')}). ${d}</li>`).join('')}</ul></div>`:'')+N.map(n=>{const a=s.ans[n],ok=isRight(s,n,A),d=diagnose(s,n,A),y=yours(s,n,A),g=groupOf(s,n),p=s.paras[a.p];
  return`<article class="note ${ok?'right':'wrong'}"><div class="n">${n}<i>${ok?'Right':'Wrong'}</i></div><div><p class="ask">${esc(ask(s,n))}</p><dl><dt>You</dt><dd class="u">${y?esc(label(s,n,y)):'(empty)'}</dd><dt>Answer</dt><dd class="a">${esc(label(s,n,a.a[0]))}</dd></dl><div class="where"><b>${p[0]?'Section '+p[0]:'Paragraph '+(a.p+1)} says</b><p>${cut(p[1],a.q)}</p><button class="hear" data-show="${n}">See it in the text</button></div></div><div class="say">${d?`<p class="you">${esc(d[1])}</p>`:''}<h3>Why is this the answer?</h3><p>${esc(a.why)}</p><h3>Watch out</h3><p>${esc(a.trap)}</p><h3>Next time</h3><p>${esc(a.tip)}</p></div></article>`}).join(''),
 paper:()=>`<div class="marked">${s.groups.map(g=>drawGroup(s,g,A,true)).join('')}</div>`,
 text:()=>`<div class="whole">${drawText(s,A,true,st.show&&s.ans[st.show])}</div>`,
 words:()=>`<dl class="words">${s.words.map(([w,m])=>`<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join('')}</dl>`};
 $('#pane').innerHTML=panes[tab]();scrollTo(0,0)}
/* the sentence that holds the proof, with the proof in yellow */
function cut(p,q){const i=p.indexOf(q);let a=Math.max(p.lastIndexOf('. ',i),p.lastIndexOf('? ',i));a=a<0?0:a+2;let b=p.slice(i+q.length).search(/[.?](\s|$)/);b=b<0?p.length:i+q.length+b+1;return esc(p.slice(a,i))+'<mark class="proof">'+esc(q)+'</mark>'+esc(p.slice(i+q.length,b))}

/* ---------- answers ---------- */
const put=(n,L)=>{const s=st.s,g=groupOf(s,n);if(L)for(const m of nums(s))if(st.ans[m]===L&&groupOf(s,m)===g)delete st.ans[m];if(L)st.ans[n]=L;else delete st.ans[n];
 for(const b of $$('.exam .slot')){const m=+b.dataset.n;if(groupOf(s,m)!==g)continue;const v=st.ans[m];b.classList.toggle('full',!!v);b.innerHTML=v?esc(g.options[v]):m}
 $$('.exam .chip').forEach(c=>{if(groupOfChip(c)!==g)return;c.classList.remove('sel');c.hidden=Object.entries(st.ans).some(([m,v])=>v===c.dataset.l&&nums(s).includes(+m)&&groupOf(s,+m)===g)});$('.exam').classList.remove('pickon');st.cur=n;mark()};
const groupOfChip=c=>st.s.groups[[...$('#paper').children].indexOf(c.closest('section'))],same=(b,c)=>groupOf(st.s,+b.dataset.n)===groupOfChip(c);
app.addEventListener('input',e=>{const t=e.target;if(t.id==='nt')st.notes=t.value;
 else if(t.matches('input.gap')){const n=+t.dataset.n;if(t.value.trim())st.ans[n]=t.value;else delete st.ans[n];mark()}
 else if(t.type==='radio'&&t.dataset.n){st.ans[+t.dataset.n]=t.value;st.cur=+t.dataset.n;mark()}
 else if(t.dataset.m){const nn=t.dataset.m.split(',').map(Number),on=$$(`input[data-m="${t.dataset.m}"]:checked`);if(on.length>nn.length){t.checked=false;return}nn.forEach((n,i)=>{on[i]?st.ans[n]=on[i].value:delete st.ans[n]});st.cur=nn[0];mark()}});
app.addEventListener('focusin',e=>{if(st.view==='test'&&e.target.dataset.n){st.cur=+e.target.dataset.n;mark()}});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input.gap'))jump(st.cur+1);if(e.target.id==='drag'&&['ArrowLeft','ArrowRight'].includes(e.key))split(set.split+(e.key==='ArrowLeft'?-4:4))});
let drag=null;const over=b=>$$('.slot.over').forEach(x=>x!==b&&x.classList.remove('over'));
app.addEventListener('dragstart',e=>{const c=e.target.closest?.('.chip');if(c){drag=c;e.dataTransfer.setData('text/plain',c.dataset.l)}});
app.addEventListener('dragover',e=>{const b=e.target.closest('.slot');over(b);if(b&&drag&&same(b,drag)){e.preventDefault();b.classList.add('over')}});
app.addEventListener('drop',e=>{const b=e.target.closest('.slot');over();if(b&&drag&&same(b,drag)){e.preventDefault();put(+b.dataset.n,drag.dataset.l)}drag=null});
/* the line between the text and the questions */
const split=x=>{set.split=Math.max(25,Math.min(75,Math.round(x)));$('.split').style.setProperty('--s',set.split+'%');$('#drag').setAttribute('aria-valuenow',set.split);store.set('set',set)};
app.addEventListener('pointerdown',e=>{const d=e.target.closest('#drag');if(!d)return;e.preventDefault();d.setPointerCapture(e.pointerId);const box=$('.split').getBoundingClientRect(),up=getComputedStyle($('.split')).gridTemplateColumns.split(' ').length<3,mv=e=>split(up?(e.clientY-box.top)/box.height*100:(e.clientX-box.left)/box.width*100);d.onpointermove=mv;d.onpointerup=d.onpointercancel=()=>{d.onpointermove=null}});
app.addEventListener('click',e=>{const t=e.target,c=q=>t.closest(q);let b;
 if(c('[data-no]'))return closed($('#nm').value);if(b=c('[data-ask]'))return gate(b.dataset.ask);
 if(b=c('[data-home]')){e.preventDefault();return go('')}
 if(b=c('[data-fpart]')){e.preventDefault();return result(of(st.full).find(s=>s.part===+b.dataset.fpart),st.ans,'teacher',st.full)}
 if(b=c('[data-full]')){const k=+b.dataset.full;return test(of(k)[0],'exam',{},k)}
 if(c('[data-fback]'))return fullResult(st.full,st.ans);if(c('[data-flast]'))return fullResult(st.full,store.get('fdraft'+st.full,{}));
 if(b=c('[data-mode]'))return test(st.s,b.dataset.mode);if(c('[data-last]'))return result(st.s,store.get('draft'+id(st.s),{}));
 if(c('[data-again]'))return go(back());if(b=c('[data-next]'))return go('#text-'+b.dataset.next);
 if(b=c('[data-tab]'))return result(st.s,st.ans,b.dataset.tab,st.full);
 if(b=c('[data-show]')){const n=+b.dataset.show,{s,ans,full}=st;result(s,ans,'text',full);$('.whole').innerHTML=drawText(s,ans,true,s.ans[n]);$('.proof').scrollIntoView({block:'center'});return}
 if(st.view!=='test')return;
 if(b=c('mark.hl')){const p=b.parentNode;b.replaceWith(...b.childNodes);p.normalize();return}
 if(b=c('.chip')){const was=b.classList.contains('sel');$$('.chip.sel').forEach(x=>x.classList.remove('sel'));b.classList.toggle('sel',!was);$('.exam').classList.toggle('pickon',!was);return}
 if(b=c('.slot')){const p=$('.chip.sel');return p&&same(b,p)?put(+b.dataset.n,p.dataset.l):put(+b.dataset.n,null)}
 if(b=c('[data-part]'))return showPart(of(st.full).find(s=>s.part===+b.dataset.part));if(b=c('[data-q]'))return jump(+b.dataset.q);if(b=c('[data-a]'))acts[b.dataset.a](b)});
const say=(h,ok)=>{dlg.innerHTML=h;dlg.showModal();$$('[data-x]',dlg).forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.x==='ok')ok()})};
const acts={prev:()=>jump(st.cur-1),next:()=>jump(st.cur+1),
 notes:()=>{const m=$('.mid');if($('.notes'))return $('.notes').remove(),m.classList.remove('n');m.classList.add('n');m.insertAdjacentHTML('beforeend',`<aside class="notes"><b>My notes</b><textarea id="nt" aria-label="My notes">${esc(st.notes)}</textarea></aside>`);$('#nt').focus()},
 settings:()=>{say(`<h2>Settings</h2><fieldset><legend>Text size</legend>${['Normal','Large','Extra large'].map((x,i)=>`<label><input type="radio" name="sz" value="${i}" ${set.size===i?'checked':''}>${x}</label>`).join('')}</fieldset><fieldset><legend>Colours</legend>${[['std','Black on white'],['dark','White on black'],['yb','Yellow on black']].map(([k,x])=>`<label><input type="radio" name="cl" value="${k}" ${set.color===k?'checked':''}>${x}</label>`).join('')}</fieldset><div class="acts"><button class="btn" data-x>Done</button></div>`);dlg.onchange=e=>{if(e.target.name==='sz')set.size=+e.target.value;if(e.target.name==='cl')set.color=e.target.value;store.set('set',set);look()}},
 help:()=>say(`<h2>Help</h2><ul><li>The text is on one side and the questions are on the other. Move the line in the middle to make one side bigger.</li><li>Type in a box, or click a circle to choose.</li><li>To move an answer into a gap, drag it. Or click the answer, then click the gap. Click a full gap to empty it.</li><li>The numbers at the bottom take you to a question. A line above a number means you answered it.</li><li>Select words in the text to highlight them. Click the yellow words to clear them.</li><li>Click Finish when you are done.</li></ul><div class="acts"><button class="btn" data-x>Close</button></div>`),
 leave:()=>say(`<h2>Leave this test?</h2><p>You go back to the start. Your answers are kept for “See my last answers again”.</p><div class="acts"><button class="btn" data-x="ok">Leave</button><button class="btn alt" data-x>Stay</button></div>`,()=>go(back())),
 finish:()=>{const all=textsOf().flatMap(nums),e=all.filter(n=>!st.ans[n]);say(`<h2>Finish and see your answers?</h2><p>${e.length?e.length>10?`You have ${e.length} empty questions. In the real test, always write a guess.`:`You have ${e.length} empty: question${e.length>1?'s':''} ${e.join(', ')}. In the real test, always write a guess.`:`You answered all ${all.length} questions.`}</p><div class="acts"><button class="btn" data-x="ok">Finish</button><button class="btn alt" data-x>Go back</button></div>`,finish)}};

/* ---------- highlight ---------- */
let rng=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)pop.hidden=true});
document.addEventListener('pointerup',e=>{if(pop.contains(e.target))return;setTimeout(()=>{const s=getSelection(),p=$('.split');if(!p||!s.rangeCount||s.isCollapsed||!p.contains(s.anchorNode)||!p.contains(s.focusNode)||!s.toString().trim())return pop.hidden=true;rng=s.getRangeAt(0).cloneRange();const r=rng.getBoundingClientRect();pop.hidden=false;pop.style.left=Math.max(6,Math.min(innerWidth-190,r.left))+'px';pop.style.top=Math.max(6,r.top-52)+'px'})});
pop.addEventListener('pointerdown',e=>e.preventDefault());
pop.addEventListener('click',e=>{const h=e.target.dataset.h;if(h==null||!rng)return;const root=rng.commonAncestorContainer,w=document.createTreeWalker(root.nodeType===3?root.parentNode:root,4),l=[];while(w.nextNode())if(rng.intersectsNode(w.currentNode)&&!w.currentNode.parentElement.closest('button,svg'))l.push(w.currentNode);
 for(const n of l){const m=n.parentElement.closest('mark.hl');if(m){if(h==='0'){const p=m.parentNode;m.replaceWith(...m.childNodes);p.normalize()}continue}if(h==='0')continue;const a=n===rng.startContainer?rng.startOffset:0,b=n===rng.endContainer?rng.endOffset:n.length;if(b<=a||!n.data.slice(a,b).trim())continue;const x=n.splitText(a);x.splitText(b-a);const k=document.createElement('mark');k.className='hl';x.replaceWith(k);k.append(x)}
 getSelection().removeAllRanges();pop.hidden=true;rng=null});
addEventListener('hashchange',route);addEventListener('popstate',()=>{if(!location.hash)route()});
window.READ={isRight,nums,text,of,diagnose,groupOf,state:()=>st};
route();
}
