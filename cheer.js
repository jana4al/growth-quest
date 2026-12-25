// Praise from Mom or Dad is a moment, not a line of text: an envelope to open, confetti, big words, and an answer he can send back.
// A plain message opens the same way, but calmly: no confetti, no stars, and it does not go on the proud wall.
import {T} from "./words.js";
import {parties,LEVELS,unread,replies,weekStars,weekKey,key} from "./logic.js";
let api,box,now=null,later=new Set();
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const COL=["#ff5a5f","#ffc93c","#13a38a","#3f7be0","#a45de8","#ff7a2f"];
const confetti=()=>`<div class="conf" aria-hidden="true">${Array.from({length:44},(_,i)=>`<i style="left:${Math.random()*100}%;--d:${(Math.random()*.9).toFixed(2)}s;--t:${(2.2+Math.random()*1.8).toFixed(2)}s;--x:${Math.round(Math.random()*120-60)}px;--r:${Math.round(360+Math.random()*720)}deg;background:${COL[i%6]};${i%3?"":"border-radius:50%"}"></i>`).join("")}</div>`;
export function init(a){api=a;box=api.el;
 box.addEventListener("cancel",e=>{e.preventDefault();now?.party?seen():now?.open?done():wait()});
 box.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;const [c,v]=b.dataset.c.split(":");
  if(c=="open"){now.open=true;const n=note();if(!n)return shut();api.save({lab:"note",id:n.id,day:key(new Date())});letter(n)}
  else if(c=="reply"){const n=note();if(!n)return shut();api.save({lab:"note",id:now.id,day:key(new Date()),r:+v});api.toast((n.by?`Sent to ${n.by} `:T("Sent to Mom and Dad "))+replies(n)[v][0]);done()}
  else if(c=="party")seen();else if(c=="done")done();else if(c=="later")wait()})}
// a great week or a new level: shown once, with confetti
const seen=()=>{const k=now?.party;shut();if(k)api.save({lab:"party",k,day:key(new Date())});setTimeout(check,700)};
const party=p=>{now={party:p.k};show(`${confetti()}<div class="letter"><p class="big3" aria-hidden="true">${p.level?"🏔️":"🏆"}</p><h2>${p.level?`New level: ${LEVELS[p.level][0]}!`:"A great week!"}</h2><blockquote>${p.level?`You earned ${LEVELS[p.level][1]} stars in all. That came from many small steps.`:"You had 5 good days in one week. You kept going."}</blockquote>${p.level?`<p class="note">Spending stars never moves you back down.</p>`:`<p><span class="gift bigG">+10 ★</span></p>`}<button type="button" class="sun" data-c="party">Yes!</button></div>`,{})};
const note=()=>api.state().notes.find(n=>n.id==now?.id&&!n.gone);
const show=(h,n)=>{box.innerHTML=h;box.classList.toggle("msg",!!n.m);if(!box.open)box.showModal?box.showModal():box.setAttribute("open","");box.querySelector("button")?.focus({preventScroll:true})};
const shut=()=>{now=null;if(box.open)box.close?box.close():box.removeAttribute("open");box.innerHTML=""};
const wait=()=>{unread(api.state()).forEach(n=>later.add(n.id));shut()}; // all of them, not only this one
const done=()=>{shut();setTimeout(check,700)};
// signed by one of them, or from both
const from=n=>n.by?esc(n.by):T("Mom &amp; Dad"),one=n=>n.by?esc(n.by):T("Mom or Dad");
export const headline=n=>n.m?(n.by||T("Mom or Dad"))+" sent you a message":(n.by||"Someone")+" noticed something good about you!";
const answers=n=>`<div class="likes">${replies(n).map(([e,t],i)=>`<button type="button" data-c="reply:${i}"><i aria-hidden="true">${e}</i>${t}</button>`).join("")}</div><button type="button" data-c="done">Close</button>`;
function letter(n){if(n.m)return show(T`<div class="letter"><p class="big3" aria-hidden="true">💬</p><h2>A message for you</h2><blockquote>${esc(n.t)}</blockquote><p class="from">From ${from(n)}</p><p class="note">Answer ${n.by?from(n):"them"}:</p>${answers(n)}</div>`,n);
 const S=api.state(),w=weekStars(S,new Date()),goal=Math.max(1,+S.weekGoal||50),won=n.p&&weekKey(new Date(n.ts))==weekKey(new Date())&&w>=goal&&w-n.p<goal;
 show(T`${confetti()}<div class="letter"><p class="big3" aria-hidden="true">🎉</p><h2>${n.by?from(n):"Someone"} noticed!</h2><blockquote>${esc(n.t)}</blockquote>${n.p?`<p><span class="gift bigG">+${esc(n.p)} ★</span></p>`:""}${won?`<p><b>🏆 You reached your weekly goal too!</b></p>`:""}<p class="from">Love, ${from(n)}</p>
  <p class="note">Send something back${n.by?" to "+from(n):""}:</p>${answers(n)}</div>`,n)}
function envelope(n){now={id:n.id,open:false};
 show(`<div class="letter"><button type="button" class="env" data-c="open" aria-label="Open the ${n.m?"message":"note"}">${n.m?"✉️":"💌"}</button><h2>${esc(headline(n))}</h2>${n.m?"":T`<p>A note from ${one(n)} is waiting.</p>`}<div class="row" style="justify-content:center"><button type="button" class="sun" data-c="open">Open it</button><button type="button" data-c="later">Later</button></div></div>`,n)}
// opens by itself only when he is not in the middle of something
export function check(){if(!api)return;if(!api.kid()){if(now)shut();return}
 if(now){if(now.party?!parties(api.state()).some(p=>p.k==now.party):!note())shut();return} // a parent took the note back
 const n=unread(api.state()).find(n=>!later.has(n.id)),f=document.activeElement;
 const p=n?null:parties(api.state())[0];if(!n&&!p||api.busy()||document.hidden||(f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)))return;n?envelope(n):party(p)}
// from the card on Today
export const openNext=msg=>{const n=unread(api.state()).find(n=>!!n.m==msg);if(n&&!now)envelope(n)};
// all the praise he opened, newest first
export function wall(S,kid){const wait=new Set(unread(S).map(n=>n.id)),all=S.notes.filter(n=>!n.gone&&!n.m&&!(kid&&wait.has(n.id))).slice(0,60);if(!all.length)return "";
 const card=(n,i)=>`<li class="w${i%4}"><p>${esc(n.t)}</p><small>${new Date(n.ts).toLocaleDateString(undefined,{month:"short",day:"numeric"})}${n.by?" · "+esc(n.by):""}${n.p?` · +${esc(n.p)} ★`:""}</small></li>`;
 return T`<h2>🌟 My proud wall</h2><p class="note">Good things Mom and Dad noticed. On a hard day, read them again.</p><ul class="wall">${all.slice(0,6).map(card).join("")}</ul>${all.length>6?`<details class="how2"><summary>All ${all.length} notes</summary><ul class="wall">${all.slice(6).map(card).join("")}</ul></details>`:""}`}
