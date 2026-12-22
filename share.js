/* Sends the name, the paper, the answers and the score to the teacher, after a Yes. */
const Share=(()=>{const V='https://www.gstatic.com/firebasejs/12.7.0/firebase-',C={"apiKey":"AIzaSyAH6y6tbiukYJr9VebSSa8AjxfrUFddxwE","authDomain":"ielts-listening-scores.firebaseapp.com","projectId":"ielts-listening-scores","appId":"1:433616175804:web:e90d5a2a70644f034386b9"};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('lp2:'+k))??d}catch{return d}},put=(k,v)=>{try{v==null?localStorage.removeItem('lp2:'+k):localStorage.setItem('lp2:'+k,JSON.stringify(v))}catch{}};
let name=get('me',''),link,now=()=>null,timer,busy=false;
const open=()=>link??=Promise.all(['app','auth','firestore-lite'].map(x=>import(V+x+'.js'))).then(async([a,u,f])=>{const p=a.initializeApp(C),au=u.getAuth(p);await au.authStateReady();const me=au.currentUser||(await u.signInAnonymously(au)).user;return{f,db:f.getFirestore(p),uid:me.uid}}).catch(e=>{link=null;throw e});
async function beat(){const n=name&&now();if(!n||(document.hidden&&!n.test))return;try{const{f,db,uid}=await open();if(!name)return;await f.setDoc(f.doc(db,'people',uid),{name,what:n.what,step:n.step,done:n.done,right:n.right,of:n.of,seen:f.serverTimestamp()})}catch{}flush()}
/* a score waits here until it is sent, so a lost connection loses nothing */
async function flush(){if(busy||!name||!get('out',[]).length)return;busy=true;try{const{f,db,uid}=await open();for(let r;r=get('out',[])[0];){if(!name)break;await f.setDoc(f.doc(db,'results',r.id),{uid,name:r.name,what:r.what,mode:r.mode,score:r.score,of:r.of,wrong:r.wrong,at:f.serverTimestamp()});put('out',get('out',[]).filter(x=>x.id!==r.id))}}catch{}busy=false}
const soon=()=>{clearTimeout(timer);timer=setTimeout(beat,900)};
let odd=0;setInterval(()=>{odd^=1;if(odd||now()?.test)beat()},15000);addEventListener('online',soon);document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon()});
return{get name(){return name},watch(f){now=f},soon,
 yes(n){name=n;put('me',n);soon()},
 done(r){if(!name)return;put('out',[...get('out',[]),{...r,name,id:Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''),wrong:JSON.stringify(r.wrong)}].slice(-60));flush()},
 async stop(){const was=name;name='';try{const{f,db,uid}=await open(),q=await f.getDocs(f.query(f.collection(db,'results'),f.where('uid','==',uid)));await Promise.all([...q.docs.map(d=>f.deleteDoc(d.ref)),f.deleteDoc(f.doc(db,'people',uid))])}catch(e){name=was;throw e}put('me');put('out')}}})();
