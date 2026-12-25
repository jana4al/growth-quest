// The Stories page: one new story a day, four questions, something to talk about, and a report for parents.
import {T} from "./words.js";
import {STORIES,BOOK,KIND,shelf} from "./stories.js";
import {key,readOn} from "./logic.js";
let api,M=null;
const today=()=>key(new Date());
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const btn=(a,txt,cls="")=>`<button type="button" class="${cls}" data-a="${a}">${txt}</button>`;
export const busy=()=>!!M&&api.el.offsetParent!==null;
export const leave=()=>{M=null};
export function init(a){api=a;const el=api.el;
 el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const [a,...v]=b.dataset.a.split(":");act(a,v)});
 render()}
const top=()=>api.el.scrollIntoView({block:"start"});
const mix=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
// a story he may open as new: only from today's shelf, and one a day. A parent can try them all
const fresh=(S,id)=>api.tryOnly()||(!S.read[id]&&!readOn(S,today())&&shelf(S.read).some(s=>s.id==id));
function act(a,v){const S=api.state();
 if(a=="open"){const s=BOOK[v[0]];if(!s||!(S.read[s.id]||fresh(S,s.id)))return;
  const again=!fresh(S,s.id);M={s,again,step:s.g&&!again?"guess":"read",go:s.g&&mix([1,2,3]),guess:0,like:0,i:0,right:0,by:{},no:[],tap:null,opts:s.q.map(q=>mix([0,1,2]))};draw();return top()}
 if(a=="home"){M=null;draw();return top()}
 if(!M)return;const x=M.s.q[M.i];
 if(a=="guess"&&M.step=="guess"){M.guess=+v[0];M.step="read";draw();return top()}
 if(a=="like"&&M.step=="end"){M.like=+v[0];if(!api.tryOnly())api.save({lab:"read",day:today(),id:M.s.id,like:M.like});return draw()}
 if(a=="tap"){const [p,w]=v;M.tap=M.tap&&M.tap[1]==w&&M.tap[0]==p?null:[p,w]}
 else if(a=="say"){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(M.tap[1]);u.lang="en-US";u.rate=.8;speechSynthesis.speak(u)}catch(e){}return}
 else if(a=="quiz"&&M.step=="read"&&!M.again){M.step="ask";M.tap=null;draw();return top()}
 else if(a=="opt"&&M.step=="ask"){const n=+v[0];if(M.no.includes(n))return;
  if(n==0){M.ok=!M.no.length;if(M.ok)M.right++;M.by[x[0]]=M.ok?1:0;M.step="told"}
  else{M.no.push(n);if(M.no.length>1){M.ok=false;M.by[x[0]]=0;M.step="told"}}}
 else if(a=="next"&&M.step=="told"){M.i++;M.no=[];if(M.i<M.s.q.length)M.step="ask";
  else{M.step="end";if(!api.tryOnly())api.save({lab:"read",day:today(),id:M.s.id,right:M.right,total:M.s.q.length,by:M.by})}
  draw();return top()}
 draw()}

// ---------- screens ----------
const words=(s,t,p)=>{let h=esc(t);for(const w of Object.keys(s.w))h=h.replace(new RegExp("\\b"+w+"\\b","i"),m=>p==null?m:`<button type="button" class="wd" data-a="tap:${p}:${w}" aria-expanded="${!!M.tap&&M.tap[0]==p&&M.tap[1]==w}">${m}</button>`);return h};
const story=(s,tap)=>`<div class="page">${s.p.map((t,p)=>`<p>${words(s,t,tap?p:null)}</p>${tap&&M.tap&&+M.tap[0]==p?`<div class="fb hint"><b>${esc(M.tap[1])}</b>: ${esc(s.w[M.tap[1]])}. ${"speechSynthesis" in window?btn("say","🔊 Hear it","sm"):""}</div>`:""}`).join("")}</div>`;
const title=s=>`<div class="cover" aria-hidden="true">${s.pic}</div><h2>${s.t}</h2><p class="note">${s.real?"✅ True story":"🎈 Made-up story"}</p>`;
const FACE=["","😐","🙂","🤩"],wow=s=>s.wow?`<div class="fb wow"><b>🤯 Wow!</b> ${esc(s.wow)}</div>`:"";
const GOOD=["Yes. You read that carefully.","That's it.","Yes. The story tells us so.","You remembered that well."];
const card=(s,extra="")=>`<button type="button" class="game" data-a="open:${s.id}"><span class="ico" aria-hidden="true">${s.e}</span><span><b>${s.t}</b><small>${s.real?"✅ True story":"🎈 Made-up story"}${extra}</small></span></button>`;
function view(){const s=M.s;
 if(M.step=="guess")return title(s)+`<p class="ask"><b>Guess first!</b> ${esc(s.g[0])}</p><div class="opts col">${M.go.map(n=>btn("guess:"+n,esc(s.g[n]))).join("")}</div><p class="note">It is only a guess. Read the story to find out.</p>`;
 if(M.step=="read")return title(s)+`<p class="note">Tap a word with a line under it to see what it means.</p>`+story(s,1)+(M.again?wow(s):btn("quiz","I finished reading","go"));
 if(M.step=="end"){const S=api.state(),left=shelf(S.read).length;return T`<h2>${s.e} You read the whole story!</h2>${api.tryOnly()?`<p>You were trying it out. Nothing was saved.</p>`:""}
  ${M.guess?`<p>Your guess was <b>${esc(s.g[M.guess])}</b>. ${M.guess==1?"You were right!":`The answer is <b>${esc(s.g[1])}</b>. Did it surprise you?`}</p>`:""}${wow(s)}
  <div class="likes" role="group" aria-label="How was it?"><b>How was it?</b>${[[3,"Loved it"],[2,"It was OK"],[1,"Boring"]].map(([n,t])=>`<button type="button" data-a="like:${n}" aria-pressed="${M.like==n}"><i aria-hidden="true">${FACE[n]}</i>${t}</button>`).join("")}</div>
  <div class="fb y"><b>Talk about it with Mom or Dad:</b><br>${esc(s.ask)}</div><p>Try to tell them the story in your own words too: first, then, at the end.</p>${api.tryOnly()?"":`<p>${left?"A new story opens tomorrow.":"That was the last one. You read every story here!"} Now find a real book and a cozy place.</p>`}`+btn("home","Back to the stories","go")}
 const x=s.q[M.i],told=M.step=="told",o=n=>x[2+n],look=`<blockquote>${esc(s.p[x[5]])}</blockquote>`;
 let h=`<p class="note">${KIND[x[0]][0]} ${KIND[x[0]][1]}</p><p class="ask">${esc(x[1])}</p><div class="opts col">${M.opts[M.i].map(n=>`<button type="button" data-a="opt:${n}" class="${told&&n==0?"right":""}" ${told||M.no.includes(n)?"disabled":""}>${esc(o(n))}</button>`).join("")}</div>`;
 if(!told&&M.no.length)h+=`<div class="fb hint">💡 Not yet. Read this part again, then try once more:</div>${look}`;
 if(told)h+=M.ok?`<div class="fb y">${GOOD[M.i%GOOD.length]}</div>`:`<div class="fb ${M.no.length>1?"n":"y"}">${M.no.length>1?`Not this time. The answer is: <b>${esc(o(0))}</b>. This part helps:`:"You went back and found it. That is what good readers do."}</div>${M.no.length>1?look:""}`;
 if(told)h+=`<p>${btn("next",M.i+1<s.q.length?"Next":"Finish","go")}</p>`;
 return h+`<details class="how2"><summary>Look back at the story</summary>${story(s,0)}</details>`}
const done=S=>STORIES.filter(s=>S.read[s.id]).sort((a,b)=>S.read[b.id].day<S.read[a.id].day?-1:1);
function home(){const S=api.state(),kid=api.kid(),read=done(S),was=readOn(S,today());let h=kid?"":report(S,read);
 if(api.tryOnly())return h+`<h3>Look inside the stories</h3><p class="note">Read any story or try its questions. Nothing is saved.</p><div class="games">${STORIES.map(s=>card(s,S.read[s.id]?T(" · he read it"):"")).join("")}</div>`;
 h+=`<h2>📚 Story time</h2>`;const pick=shelf(S.read);
 if(!pick.length)h+=`<div class="fb y"><b>You read all ${STORIES.length} stories!</b> You can read your favorites again.</div>`;
 else if(was)h+=`<div class="fb y"><b>You read today's story: ${BOOK[was].t}.</b> A new one opens tomorrow. Now find a real book and a cozy place.</div>`;
 else h+=`<p>Pick one story for today. Read it slowly. Then there are four questions.</p><div class="games">${pick.map(s=>card(s)).join("")}</div>`;
 if(read.length)h+=`<h3 style="margin-top:20px">My shelf: ${read.length} of ${STORIES.length}</h3><p class="note">Read these again as often as you like.</p><div class="games">${read.map(s=>card(s)).join("")}</div>`;
 return h}
function report(S,read){let h=T`<h3>For parents: how his reading is going</h3>`;
 if(!read.length)return T`<div class="rep first">${h}<p class="note">Nothing yet. After his first story you will see what he understood, and a question to talk about.</p></div>`;
 const last=read.slice(0,10),n=read.length;
 h+=T`<p><b>${n} of ${STORIES.length} stories read.</b> The bars show how often he was right on the first try, in his last ${last.length>1?last.length+" stories":"story"}.</p>`;
 h+=Object.entries(KIND).map(([k,[e,t]])=>{const a=last.map(s=>S.read[s.id].by[k]).filter(v=>v!=null),ok=a.reduce((x,y)=>x+y,0),pc=a.length?Math.round(ok/a.length*100):0;return `<div class="bar3 lr"><span>${e} ${t}</span><div class="bar"><i style="width:${pc}%;--c:${pc>=80?"var(--leaf)":pc>=50?"var(--sun)":"var(--coral)"}"></i></div><b>${ok} of ${a.length}</b></div>`}).join("");
 h+=T`<div class="ok" style="margin-top:14px"><b>Ask him tonight</b> (${read[0].t}): ${esc(read[0].ask)}</div>`;
 const liked=real=>{const a=read.filter(s=>!!s.real==real&&S.read[s.id].like);return a.length?`${a.filter(s=>S.read[s.id].like==3).length} of ${a.length}`:""},lt=liked(true),lm=liked(false);
 if(lt||lm)h+=T`<p style="margin-top:14px"><b>Stories he loved 🤩:</b> ${[lt&&lt+" true",lm&&lm+" made-up"].filter(Boolean).join(", ")}</p>`;
 h+=T`<details class="how2"><summary>Every story he read</summary><ul>${read.map(s=>{const r=S.read[s.id];return `<li>${s.e} ${s.t}, ${new Date(r.day+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}: ${r.right} of ${r.total} right on the first try ${FACE[r.like]||""}</li>`}).join("")}</ul></details>`;
 return `<div class="rep first">${h}</div>`}
function draw(){const h=M?`<div class="row labhead"><b>📚 Stories</b>${M.step=="ask"||M.step=="told"?`<span class="pips" role="img" aria-label="Question ${M.i+1} of ${M.s.q.length}">${M.s.q.map((_,i)=>`<i class="${i<M.i?"on":i==M.i?"now":""}"></i>`).join("")}</span>`:""}${M.step=="end"?"":btn("home",M.again?"Back":"Stop","sm")}</div>`+view():home();
 const el=api.el;if(el._h===h)return;const at=M?M.s.id+M.i:"home",open=el._at==at&&el.querySelector("details")?.open;el._h=h;el._at=at;el.innerHTML=h;if(open&&el.querySelector("details"))el.querySelector("details").open=true}
export const render=()=>{if(api)draw()};
