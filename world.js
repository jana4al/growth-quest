// My World: general knowledge. Two old facts to remember, then one new topic a day, a card for each, and a report for parents.
import {T} from "./words.js";
import {TOPICS,TOPIC,AREA,choices} from "./topics.js";
import {key,recall,learnedOn,isGold,GOLD,GAP} from "./logic.js";
let api,M=null;
const today=()=>key(new Date());
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const btn=(a,txt,cls="")=>`<button type="button" class="${cls}" data-a="${a}">${txt}</button>`;
const mix=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
export const busy=()=>!!M&&api.el.offsetParent!==null;
export const leave=()=>{M=null};
export function init(a){api=a;
 api.el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const [a,...v]=b.dataset.a.split(":");act(a,v)});
 render()}
const top=()=>api.el.scrollIntoView({block:"start"});
// a topic he may open as new: only from today's choices, and one a day. A parent can try them all
const fresh=(S,id)=>api.tryOnly()||(!S.world[id]&&!learnedOn(S,today())&&choices(S.world).some(t=>t.id==id));
const begin=()=>{M.step=M.t?"guess":"kept";M.no=[]};
function act(a,v){const S=api.state();
 if(a=="home"){M=null;draw();return top()}
 if(a=="open"||a=="keep"){const t=a=="open"?TOPIC[v[0]]:null;if(a=="open"&&(!t||!(S.world[t.id]||fresh(S,t.id))))return;
  if(t&&!fresh(S,t.id)){M={t,step:"look"};draw();return top()}
  const old=api.tryOnly()?[]:recall(S,today());if(!t&&!old.length)return;
  // the questions are fixed now, because each answer changes what is due
  M={t,step:"recall",old:old.map(id=>({t:TOPIC[id],q:TOPIC[id].q[S.world[id].ask],o:mix([0,1,2])})),n:0,kept:0,gold:[],i:0,right:0,no:[],go:mix([1,2,3]),opts:t&&t.q.map(()=>mix([0,1,2]))};
  if(!old.length)begin();draw();return top()}
 if(!M)return;
 if(a=="opt"&&M.step=="recall"){const x=M.old[M.n],ok=v[0]=="0";M.no=ok?[]:[+v[0]];M.ok=ok;
  if(ok){M.kept++;if(S.world[x.t.id]?.step==GOLD-1)M.gold.push(x.t)}
  M.step="recalled";api.save({lab:"world",day:today(),id:x.t.id,again:ok?1:0});return draw()}
 if(a=="next"&&M.step=="recalled"){M.n++;M.no=[];if(M.n<M.old.length)M.step="recall";else begin();draw();return top()}
 if(a=="guess"&&M.step=="guess"){M.guess=+v[0];M.step="read";draw();return top()}
 if(a=="quiz"&&M.step=="read"){M.step="ask";draw();return top()}
 if(a=="opt"&&M.step=="ask"){const n=+v[0];if(M.no.includes(n))return;
  if(n==0){M.ok=!M.no.length;if(M.ok)M.right++;M.step="told"}
  else{M.no.push(n);if(M.no.length>1){M.ok=false;M.step="told"}}
  return draw()}
 if(a=="next"&&M.step=="told"){M.i++;M.no=[];if(M.i<M.t.q.length)M.step="ask";
  else{M.step="end";if(!api.tryOnly())api.save({lab:"world",day:today(),id:M.t.id,right:M.right,total:M.t.q.length})}
  draw();return top()}}

// ---------- screens ----------
const facts=t=>`<div class="page">${t.f.map((x,i)=>`<p><i aria-hidden="true">${i+1}</i><span>${esc(x)}</span></p>`).join("")}</div>`;
const area=t=>`${AREA[t.a][0]} ${AREA[t.a][1]}`;
const title=t=>`<div class="cover" aria-hidden="true">${t.pic}</div><h2>${esc(t.t)}</h2><p class="note">${area(t)}</p>`;
const wow=t=>`<div class="fb wow"><b>🤯 Wow!</b> ${esc(t.wow)}</div>`;
const talk=t=>T`<div class="fb y"><b>Talk about it with Mom or Dad:</b><br>${esc(t.ask)}</div>`;
const dots=w=>`<span class="mem" aria-hidden="true">${GAP.map((_,i)=>`<i class="${i<w.step?"on":""}"></i>`).join("")}</span>`;
const big=(t,gold)=>`<div class="newcard${gold?" gold":""}"><span class="e" aria-hidden="true">${t.e}</span><b>${esc(t.t)}</b><span>${gold?"⭐ Gold card":area(t)}</span></div>`;
const answers=(x,o,told)=>`<p class="ask">${esc(x[0])}</p><div class="opts col">${o.map(n=>`<button type="button" data-a="opt:${n}" class="${told&&n==0?"right":""}" ${told||M.no.includes(n)?"disabled":""}>${esc(x[1+n])}</button>`).join("")}</div>`;
const quote=(t,x)=>`<blockquote>${esc(t.f[x[4]])}</blockquote>`;
const GOOD=["Yes, that's right.","You got it.","Yes. You read that carefully."];
const golds=()=>M.gold.map(t=>`<p><b>You remembered this one for more than a month. It is gold now!</b></p>${big(t,1)}`).join("");
function view(){const t=M.t,s=M.step;
 if(s=="recall"||s=="recalled"){const x=M.old[M.n],told=s=="recalled",more=M.n+1<M.old.length;
  return `<h2>🧠 Do you remember?</h2><p class="note">Something you learned before. No looking back: try to find it in your head.</p>`+answers(x.q,x.o,told)
   +(told?(M.ok?`<div class="fb y"><b>You remembered!</b> It was in ${x.t.e} ${esc(x.t.t)}.</div>`:`<div class="fb hint"><b>Forgetting is normal.</b> The answer is <b>${esc(x.q[1])}</b>. I will ask you again in 2 days, and then it will stick better.</div>${quote(x.t,x.q)}`)+`<p>${btn("next",more?"Next":t?"Now the new topic":"Finish","go")}</p>`:"")}
 if(s=="kept")return `<h2>🧠 You remembered ${M.kept} of ${M.old.length}</h2>${golds()}<p>Each time you pull a fact out of your head, it sticks better.</p>`+btn("home","Back to My World","go");
 if(s=="look"){const w=api.state().world[t.id];return title(t)+`<p class="note">${isGold(w)?"⭐ Gold card. You remembered this for more than a month.":`Remembered ${w.step} of ${GOLD} times. Your next question comes on ${nice(w.due)}, or soon after.`}</p>`+facts(t)+wow(t)+talk(t)}
 if(s=="guess")return title(t)+`<p class="ask"><b>Guess first!</b> ${esc(t.g[0])}</p><div class="opts col">${M.go.map(n=>btn("guess:"+n,esc(t.g[n]))).join("")}</div><p class="note">It is only a guess. Read on to find out.</p>`;
 if(s=="read")return title(t)+facts(t)+btn("quiz","I finished reading","go");
 if(s=="end")return `<h2>You got a new card!</h2>${big(t)}${api.tryOnly()?`<p>You were trying it out. Nothing was saved.</p>`:""}
  <p>Your guess was <b>${esc(t.g[M.guess])}</b>. ${M.guess==1?"You were right!":`The answer is <b>${esc(t.g[1])}</b>. Did it surprise you?`}</p>${wow(t)}${talk(t)}${golds()}
  ${api.tryOnly()?"":`<p>In ${GAP[0]} days I will ask you about this again. ${choices(api.state().world).length?"A new topic opens tomorrow.":"That was the last new topic. You learned them all!"}</p>`}`+btn("home","Back to My World","go");
 const x=t.q[M.i],told=s=="told";
 return answers(x,M.opts[M.i],told)
  +(!told&&M.no.length?`<div class="fb hint">💡 Not yet. Read this part again, then try once more:</div>${quote(t,x)}`:"")
  +(told?(M.ok?`<div class="fb y">${GOOD[M.i%GOOD.length]}</div>`:M.no.length>1?`<div class="fb n">Not this time. The answer is: <b>${esc(x[1])}</b>. This part helps:</div>${quote(t,x)}`:`<div class="fb y">You went back and found it. That is how you learn.</div>`)+`<p>${btn("next",M.i+1<t.q.length?"Next":"Finish","go")}</p>`:"")}
const nice=k=>new Date(k+"T12:00").toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
const card=(t,extra="")=>`<button type="button" class="game" data-a="open:${t.id}"><span class="ico" aria-hidden="true">${t.e}</span><span><b>${esc(t.t)}</b><small>${area(t)}${extra}</small></span></button>`;
const tile=(S,t)=>{const w=S.world[t.id];return w?`<button type="button" class="tile${isGold(w)?" gold":""}" data-a="open:${t.id}" aria-label="${esc(t.t)}, ${isGold(w)?"gold card":`remembered ${w.step} of ${GOLD} times`}"><span class="e" aria-hidden="true">${t.e}</span><span class="t">${esc(t.t)}</span>${dots(w)}</button>`:`<div class="tile no" role="img" aria-label="Not found yet">?</div>`};
function home(){const S=api.state(),n=Object.keys(S.world).length;let h=api.kid()?"":report(S,n);
 if(api.tryOnly())return h+`<h3>Look inside the topics</h3><p class="note">Try any topic. Nothing is saved.</p>`+Object.entries(AREA).map(([a,[e,name]])=>`<h3 style="margin-top:16px">${e} ${name}</h3><div class="games">${TOPICS.filter(t=>t.a==a).map(t=>card(t,S.world[t.id]?T(" · he learned it"):"")).join("")}</div>`).join("");
 h+=`<h2>🌍 My World</h2>`;const was=learnedOn(S,today()),pick=choices(S.world),old=recall(S,today()).length;
 if(!pick.length){const all=TOPICS.every(t=>isGold(S.world[t.id]));
  h+=`<div class="fb y"><b>You learned all ${TOPICS.length} topics!</b> ${all?"And every card is gold. Wow.":old?"Now see what you remember.":"Nothing to remember today. Come back another day."}</div>${old?`<p>${btn("keep",`Do you remember? ${old} question${old>1?"s":""}`,"go")}</p>`:""}`}
 else if(was)h+=`<div class="fb y"><b>You learned today's topic: ${esc(TOPIC[was].t)}.</b> A new one opens tomorrow. Can you tell someone one thing about it?</div>`;
 else h+=`<p>${old?`First ${old>1?old:"one"} quick question${old>1?"s":""} about something you learned before. Then your new topic.`:"Pick one topic for today. It takes about 3 minutes."}</p><div class="games">${pick.map(t=>card(t)).join("")}</div>`;
 const g=TOPICS.filter(t=>isGold(S.world[t.id])).length;
 return h+`<h3 style="margin-top:24px">My cards: ${n} of ${TOPICS.length}${g?`, ${g} gold ⭐`:""}</h3><p class="note">You get a dot each time you remember a card on a later day. Three dots turn it gold.${n?" Tap a card to read it again.":""}</p>`
  +Object.entries(AREA).map(([a,[e,name]])=>`<b>${e} ${name}</b><div class="album">${TOPICS.filter(t=>t.a==a).map(t=>tile(S,t)).join("")}</div>`).join("")}
function report(S,n){let h=T`<h3>For parents: what he remembers</h3>`;
 if(!n)return T`<div class="rep first">${h}<p class="note">Nothing yet. After his first topic you will see a question to ask him. A few days later you will also see what he still remembers.</p></div>`;
 const mine=TOPICS.filter(t=>S.world[t.id]).sort((a,b)=>S.world[a.id].day<S.world[b.id].day?1:-1),W=t=>S.world[t.id],asked=mine.filter(t=>W(t).h.length),last=t=>W(t).h[W(t).h.length-1];
 const slip=asked.filter(t=>!last(t)),kept=asked.filter(last),gold=mine.filter(t=>isGold(W(t))).length;
 h+=`<p><b>${n} of ${TOPICS.length} topics learned${gold?`, ${gold} gold`:""}.</b> ${asked.length?T("The bars show how often he remembered a fact on a later day."):`The first memory question comes ${GAP[0]} days after a topic.`}</p>`;
 if(asked.length)h+=Object.entries(AREA).map(([a,[e,name]])=>{const r=asked.filter(t=>t.a==a).flatMap(t=>W(t).h),ok=r.reduce((x,y)=>x+y,0),pc=r.length?Math.round(ok/r.length*100):0;return `<div class="bar3 lr"><span>${e} ${name}</span><div class="bar"><i style="width:${pc}%;--c:${pc>=80?"var(--leaf)":pc>=50?"var(--sun)":"var(--coral)"}"></i></div><b>${r.length?`${ok} of ${r.length}`:"–"}</b></div>`}).join("");
 h+=T`<div class="ok" style="margin-top:14px"><b>Ask him at dinner</b> (${esc(mine[0].t)}): ${esc(mine[0].ask)}</div>`;
 if(slip.length)h+=`<p style="margin-top:14px"><b>Slipped away for now.</b> The app will ask again. You can bring it up too:</p><ul>${slip.slice(0,4).map(t=>{const x=t.q[W(t).ask];return `<li>${t.e} ${esc(x[0])} <b>${esc(x[1])}</b></li>`}).join("")}</ul>`;
 if(kept.length)h+=`<p style="margin-top:14px"><b>Still remembers:</b> ${kept.slice(0,6).map(t=>`${t.e} ${esc(t.t)}`).join(", ")}${kept.length>6?`, and ${kept.length-6} more`:""}</p>`;
 h+=T`<details class="how2"><summary>Every topic he learned</summary><ul>${mine.map(t=>`<li>${t.e} ${esc(t.t)}, ${new Date(W(t).day+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}: ${W(t).right} of ${t.q.length} right on the first try, ${isGold(W(t))?"gold card":`remembered ${W(t).step} of ${GOLD} times`}</li>`).join("")}</ul></details>`;
 return `<div class="rep first">${h}</div>`}
function draw(){const h=M?`<div class="row labhead"><b>🌍 My World</b>${M.step=="ask"||M.step=="told"?`<span class="pips" role="img" aria-label="Question ${M.i+1} of ${M.t.q.length}">${M.t.q.map((_,i)=>`<i class="${i<M.i?"on":i==M.i?"now":""}"></i>`).join("")}</span>`:""}${M.step=="end"||M.step=="kept"?"":btn("home",M.step=="look"?"Back":"Stop","sm")}</div>`+view():home();
 const el=api.el;if(el._h===h)return;const open=!M&&el.querySelector("details")?.open;el._h=h;el.innerHTML=h;if(open&&el.querySelector("details"))el.querySelector("details").open=true}
export const render=()=>{if(api)draw()};
