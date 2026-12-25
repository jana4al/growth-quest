import * as store from "./store.js";
import * as lab from "./lab.js";
import * as stories from "./read.js";
import * as world from "./world.js";
import {mic} from "./mic.js";
import * as cheer from "./cheer.js";
import * as setup from "./setup.js";
import {T,setWords,cleanGrown,PRON,names} from "./words.js";
import {OWN,build,uid,key,addD,monday,weekKey,isWk,dayset,onDay,dayTasks,goodDays,minus60,mustDone,unread,replies,TALK,rate,rateWeeks,ready,fmt12,DEF,weekStars,LEVELS,levelOf,paused,isHomework,labFull,labParts,parts} from "./logic.js";
{
const AREAS={mind:["Mind","var(--mind)"],body:["Body & health","var(--body)"],heart:["Heart","var(--heart)"],home:["Home","var(--home)"],money:["Money","var(--money)"]};
const MOODS=[["great","Great","#8fd3c7","😄"],["good","Good","#a9c6ff","🙂"],["okay","Okay","#ffe08a","😐"],["low","Low","#c9c3ff","😔"],["angry","Angry","#ffb27a","😠"],["upset","Upset","#ffb3b5","😢"]];
// levels count all stars ever earned. About 50 a week is normal and 82 is a perfect week without extra gifts,
// so the top takes about a year (7 months at the very fastest)
const VOICES=[
 ["Coach","Champions train on ordinary days. Pick one thing today and do it a little better than last time."],
 ["Teacher","After homework, close the book and say 3 things you learned. Remembering is what makes it stick."],
 ["Grandpa","Do one kind thing today and don't tell anyone. Notice how it feels."],
 ["Mom & Dad","We love you the same on good days and hard days. Tell us your best mistake at dinner."],
 ["Future you","Thanks for the habits you're building. They made my life so much easier."],
 ["Coach","Hard means your brain is building. Try one more time, a different way."],
 ["Teacher","Not knowing something yet is where every expert started. Ask one question today."],
 ["Grandpa","Strong people say sorry when they're wrong and thank you when someone helps."],
 ["Mom & Dad","Your plan, your bag, your room. We trust you to own it, and we're here if you need help."],
 ["Future you","Practice slowly and carefully. Ten good minutes beat an hour of rushing."],
 ["Coach","Math tip: read the question twice, then draw it. The picture often shows you the answer."],
 ["Teacher","Got a math question wrong? Great. Now you know exactly what to practice."],
 ["Coach","Don't compare yourself to anyone else. Beat yesterday's you."],
 ["Teacher","Sleep is when your brain saves what you learned. Lights out on time is part of studying."]];
const OURLOG=new Set(["Mom or Dad answered my math question","Made a math question for Mom or Dad","Race to 21 with Mom or Dad","Stars from Mom or Dad"]);
const PRAISE=["You did it even though it was boring. That's discipline.","You kept your promise to yourself.","Done. That's how habits get built.","You stuck with it. Nice effort.","Step by step. That's how it's done."];
const MWF="w:1,3,5",TTSS="w:0,2,4,6",SCHOOLNIGHT="w:0,1,2,3,4";
const SENT=3;let asking="",typed="",rmNote="",sentKind="all",sentMore=SENT;const quizTyped={};
const isMission=t=>/^math mission/i.test(t.t);
const REASONS=["Almost! One part is left.","Let's do it together.","I haven't seen it yet. Show me."];
const RREASONS=["Let's plan it for the weekend.","Not today. Ask me tomorrow.","Let's talk about it first."];
let S=DEF(),events=[],role="local",kids=[],childId=null,cur=new Date();
let parent=false,pinFails=0,pinWaitUntil=0,idleT;
const hasPin=()=>!!(S.pinH||S.pin);
const kid=()=>role=="child"||(role=="local"&&hasPin()&&!parent);
const isTodayK=k=>k==key(new Date());
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DAYL=[[1,"M","Monday"],[2,"T","Tuesday"],[3,"W","Wednesday"],[4,"T","Thursday"],[5,"F","Friday"],[6,"S","Saturday"],[0,"S","Sunday"]];
const toast=m=>{const e=$("toast");e.textContent=m;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2600)};
const nm=()=>S.name||"Your";

// every change is one event; the screen is rebuilt from the list
// the words for this family: he, she or they, and what the grown-ups are called
const ours=[];{const RX=/\b(he|his|him|himself)\b|Mom (or|and|&) Dad/i,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
 for(let n=w.nextNode();n;n=w.nextNode())if(n.nodeType==3){if(RX.test(n.data))ours.push([n.data,x=>{n.data=x}])}else for(const a of ["aria-label","placeholder"])if(RX.test(n.getAttribute(a)||""))ours.push([n.getAttribute(a),x=>n.setAttribute(a,x)])}
let wordsNow="";
function learn(s){setWords(s);const k=s.who+"|"+s.grown;if(k!=wordsNow){wordsNow=k;ours.forEach(([t,f])=>f(T(t)));drawWhy();drawWhy.ideas();setKind(kind)}return s}
function dispatch(type,payload={}){if(role=="parent"&&!childId){toast("Add your child first.");return}
 const e={id:store.newId(),role:kid()?"child":"parent",type,payload:JSON.parse(JSON.stringify(payload)),ts:Math.max(Date.now(),(events.at(-1)?.ts||0)+1)};
 e.seq=role=="local"?undefined:1e15+e.ts;
 events.push(e);const before=Object.keys(S.weekPaid).length;S=learn(build(events));if(Object.keys(S.weekPaid).length>before)toast("Great week! 5 good days, +10 ★");
 render();store.add(e)}
const level=()=>levelOf(S.earned);
function ownWeek(){let d=0,o=0;const m=monday(new Date());for(let i=0;i<7;i++){const x=addD(m,i);if(x>new Date())break;const k=key(x),dn=S.done[k]||[],ow=S.own[k]||[];S.tasks.forEach(t=>{if(t.kind=="star"&&dn.includes(t.id)){d++;if(ow.includes(t.id))o++}})}return [o,d]}
function sleepNeed(a){return a<=5?[10,13]:a<=12?[9,12]:[8,10]}
function sleepHrs(){const [bh,bm]=S.bed.split(":").map(Number),[wh,wm]=S.wake.split(":").map(Number);let m=(wh*60+wm)-(bh*60+bm);if(m<=0)m+=1440;return m/60}

function hill(){
 const li=level(),n=LEVELS.length,next=LEVELS[li+1],g=S.earned,frac=next?(g-LEVELS[li][1])/(next[1]-LEVELS[li][1]):0;
 const pts=LEVELS.map((l,i)=>[60+i*(880/(n-1)),205-i*26]);
 const p=pts[li],q=pts[Math.min(li+1,n-1)],me=[p[0]+(q[0]-p[0])*frac,p[1]+(q[1]-p[1])*frac];
 $("hill").innerHTML=`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2ff"/><stop offset="1" stop-color="#cfe2ff"/></linearGradient></defs>
 <rect width="1000" height="240" fill="url(#g)"/><circle cx="880" cy="52" r="30" fill="#ffc93c"/>
 <path d="M0 240 L140 120 L250 190 L420 70 L560 170 L760 30 L1000 160 L1000 240Z" fill="#9cc0f7"/>
 <path d="M760 30 L700 78 L730 70 L760 90 L790 68 L815 80Z" fill="#fff"/>
 <path d="M0 240 C200 200 300 230 500 190 C700 150 800 180 1000 120 L1000 240Z" fill="#3f7be0"/>
 <path d="M0 240 C220 225 420 240 600 215 C780 190 880 210 1000 190 L1000 240Z" fill="#2557c2"/>
 <path d="M${pts.map(x=>x.join(" ")).join(" L")}" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/>
 ${pts.map((x,i)=>`<g transform="translate(${x[0]} ${x[1]})"><line y1="0" y2="-34" stroke="#17203a" stroke-width="3"/><path d="M0 -34 L26 -27 L0 -20Z" fill="${i<=li?"#ff5a5f":"#fff"}"/><circle r="7" fill="${i<=li?"#ffc93c":"#fff"}" stroke="#17203a" stroke-width="2"/><text class="lb${i==li||i==li+1?" cur":""}" y="${i==li+1&&i<n-1?-42:i==li?28:24}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="17" fill="#fff">${LEVELS[i][0]}</text></g>`).join("")}
 <g transform="translate(${me[0]} ${me[1]-14})"><ellipse cy="14" rx="14" ry="4" fill="#17203a" opacity=".3"/><rect x="-9" y="-6" width="18" height="20" rx="7" fill="#ff7a2f"/><circle cy="-15" r="10" fill="#f5c9a0"/><path d="M-10 -18 Q0 -30 10 -18Z" fill="#17203a"/></g>`;
 $("lvlTxt").textContent=next?`${g} stars earned. ${next[1]-g} more to ${next[0]}. Spending stars never moves you back.`:"Top of the mountain. Now help someone else climb.";
}

const noteDay=(ts,now)=>{const d=new Date(ts),k=key(d);return (k==key(now)?"Today":k==key(addD(now,-1))?"Yesterday":d.toLocaleDateString(undefined,{weekday:"long"}))+", "+d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit",hour12:true})};
let shownDay=key(new Date());
// the one thing to do now, big at the top of his page. The whole day stays below
let nextId="",justDid="";const later=new Set();
function drawNext(ts,now,isToday){const k=key(now),el=$("next"),has=(m,t)=>(m[k]||[]).includes(t.id),part=x=>x<"12:00"?0:x<"18:30"?1:2,hm=now.toTimeString().slice(0,5);nextId="";
 const left=ts.filter(t=>!has(S.done,t)&&!has(S.pending,t)),redo=t=>(S.redo[k]||{})[t.id];el.hidden=role=="parent"||!isToday||!ts.length;if(el.hidden)return;
 const did=ts.find(t=>t.id==justDid);let h;
 if(did&&did.kind=="star"&&has(S.pending,did)&&!has(S.ownAsk,did)&&!has(S.told,did))
  h=`<span class="k">✓ You did it!</span><h2>${esc(did.t)}</h2><p>How did you do it?</p><div class="row"><button type="button" class="did" data-o="${esc(did.id)}">By myself +${OWN} ★</button><button type="button" data-rem="${esc(did.id)}">I was reminded</button></div>`;
 else if(!left.length)h=`<span class="k">🎉 Today</span><h2>You did everything!</h2><p>${ts.some(t=>has(S.pending,t))?T("Mom or Dad will say yes, then your stars arrive."):"All your stars are here. Enjoy your free time."}</p>`;
 else{if(left.every(t=>later.has(k+t.id)))left.forEach(t=>later.delete(k+t.id));
  const l=left.filter(t=>!later.has(k+t.id)),t=l.find(t=>redo(t)!==undefined)||l.find(t=>t.must&&t.time<=hm)||l.find(t=>part(t.time)>=part(hm))||l[0],r=redo(t);nextId=t.id;
  h=`<span class="k">${r!==undefined?"↻ Try again":t.time>hm?"Next, at "+esc(fmt12(t.time)):part(t.time)<part(hm)?"Did you do this?":"Now"}</span><h2>${esc(t.t)}</h2>${t.sub?`<p>${esc(t.sub)}</p>`:""}${r?`<span class="again">${esc(r)}</span>`:""}<p><b>${t.kind=="star"?"+"+esc(t.pts)+" ★":""}${t.kind=="star"&&t.must?" · ":""}${t.must?"Must-do before screens":""}</b></p><div class="row">${isMission(t)?`<button type="button" class="did" data-lab="1">Open the Math lab →</button>`:`<button type="button" class="did" data-t="${esc(t.id)}">I did it ✓</button>`}${left.length>1?`<button type="button" data-later="${esc(t.id)}">Later</button>`:""}</div>`}
 if(el._h!==h){el._h=h;el.innerHTML=h}}
function render(){
 const today=key(new Date());if(today!=shownDay){if(key(cur)==shownDay)cur=new Date();shownDay=today}
 document.body.classList.toggle("kid",kid());
 const d=cur,k=key(d),dn=S.done[k]||[],ow2=S.own[k]||[],ts=dayTasks(S,d),now=new Date(),isToday=k==key(now);
 $("hi").innerHTML=S.name?esc(S.name)+`<span class="w">'s Growth Quest</span>`:"Growth Quest";
 $("sPts").textContent=S.pts;$("sGood").textContent=goodDays(S,now)+"/5";const [ow,od]=ownWeek();$("sLvl").textContent=LEVELS[level()][0];
 hill();
 const v=VOICES[Math.floor((now-now.getTimezoneOffset()*6e4)/864e5)%VOICES.length];
 $("coach").innerHTML=`<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#fff"/><circle cx="17" cy="20" r="3" fill="#17203a"/><circle cx="31" cy="20" r="3" fill="#17203a"/><path d="M14 29 Q24 38 34 29" stroke="#17203a" stroke-width="3" fill="none" stroke-linecap="round"/></svg><div><b>${esc(T(v[0]))} says</b><p>${esc(v[1])}</p></div>`;
 const wait=kid()?unread(S):[],seen=S.notes.filter(n=>!n.gone&&!wait.includes(n)),recent=seen.filter(n=>!n.m&&now-n.ts<7*864e5).slice(0,2),msgs=seen.filter(n=>n.m&&now-n.ts<2*864e5).slice(0,3),ans=S.answers.filter(x=>now-x.ts<2*864e5).slice(0,3);
 $("notes").hidden=!ans.length&&!wait.length;$("noticed").hidden=!recent.length&&!msgs.length;
 const env=(msg,icon,title,many)=>{const ws=wait.filter(n=>!!n.m==msg),c=ws.length,same=c&&ws.every(n=>n.by==ws[0].by);if(same)title=esc(cheer.headline(ws[0]));return c?`<button type="button" class="envCard${msg?" msg":""}" data-env="${msg?1:""}"><span aria-hidden="true">${icon}</span><span><b>${title}</b>${c>1?c+" "+many+" to open":"Tap to open"}</span></button>`:""};
 $("notes").innerHTML=env(true,"✉️",T("Mom or Dad sent you a message"),"messages")+env(false,"💌","Someone noticed something good about you!","notes")+(ans.length?`<div class="ansBox">`+`<b>Answers for you</b>`+ans.map(x=>`<p>${x.ok?"✓ Yes":"Not yet"}: ${esc(x.t)}${x.note?`. ${esc(x.note)}`:""}${!x.ok&&x.type=="reward"?" Your stars are back.":""}</p>`).join("")+`</div>`:"");
 $("noticed").innerHTML=(msgs.length?T`<b class="nh">💬 Messages from Mom &amp; Dad</b>`+msgs.map(n=>`<article class="noteCard msg"><p>${esc(n.t)}</p><div class="nf"><small>${n.by?`<b>${esc(n.by)}</b> · `:""}${noteDay(n.ts,now)}</small>${n.r!=null?`<small>You: ${replies(n)[n.r].join(" ")}</small>`:""}</div></article>`).join(""):"")+(recent.length?T`<b class="nh">🌟 Mom &amp; Dad noticed</b>`+recent.map((n,i)=>`<article class="noteCard w${i%4}"><p>${esc(n.t)}</p><div class="nf"><small>${n.by?`<b>${esc(n.by)}</b> · `:""}${noteDay(n.ts,now)}</small>${n.p?`<span class="gift">+${esc(n.p)} ★</span>`:""}</div></article>`).join(""):"");
 // point goals: this week and one dream reward
 const got=weekStars(S,now),goal=Math.max(1,+S.weekGoal||50),dr=S.rewards.find(r=>r.id==S.dream);
 // pace = average of the last two full weeks that had stars, otherwise the weekly goal
 const full2=[7,14].map(i=>weekStars(S,addD(now,-i))).filter(n=>n>0),pace=full2.length?full2.reduce((a,b)=>a+b,0)/full2.length:goal;
 const line=(label,have,need,text)=>`<div class="goal"><div class="row" style="justify-content:space-between"><b>${label}</b><span>${Math.min(have,need)} of ${need} ★</span></div><div class="prog"><i style="width:${Math.min(100,have/need*100)}%"></i></div><p class="note">${text}</p></div>`;
 let gh=line("This week",got,goal,got>=goal?`You did it! ${esc(S.treat)}.`:`${goal-got} to go. Then: ${esc(S.treat)}.`);
 if(dr){const left=Math.max(0,dr.c-S.pts),weeks=Math.ceil(left/Math.max(10,pace));
  gh+=line("🎯 "+esc(dr.t),S.pts,Math.max(1,dr.c),left?`${left} to go, about ${weeks} week${weeks>1?"s":""}.`:"You have enough! Ask for it in Jars & rewards.")}
 gh+=`<label class="dreamPick">${dr?"Change my dream":"🎯 Choose my dream goal"} <select id="dreamSel" aria-label="Dream goal"><option value="">Pick one</option>${S.rewards.map(r=>`<option value="${esc(r.id)}"${r.id==S.dream?" selected":""}>${esc(r.t)} (${esc(r.c)} ★)</option>`).join("")}</select></label>`;
 if($("goals")._h!==gh){$("goals")._h=gh;$("goals").innerHTML=gh}
 const md=S.mood[k];
 $("moods").innerHTML=MOODS.map(m=>`<button class="sm${md==m[0]?" on":""}" data-m="${m[0]}" aria-pressed="${md==m[0]}"><i aria-hidden="true">${m[3]}</i>${m[1]}</button>`).join("");
 $("moodNote").hidden=!md;$("moodNote").textContent=md=="angry"?T("It is OK to feel angry. It is not OK to hurt anyone. Try the calm steps below, then tell Mom or Dad what happened."):md=="low"||md=="upset"?T("Thanks for telling. Try the calm steps below, then talk with Mom or Dad."):"All feelings are OK. Naming them helps you handle them.";
 const [mdn,mall]=mustDone(S,d),open=mdn>=mall,mwait=mustDone(S,d,S.pending)[0],big=d.getDay()==+S.scrDay,mins=big?S.scrW:S.scrS;
 drawNext(ts,now,isToday);
 $("screens").className="screens"+(open?" open":"");
 $("screens").innerHTML=open?`<b>${big?"Screen day: "+esc(mins)+" min unlocked":"Up to "+esc(mins)+" min if needed"}</b><span>Must-dos finished. Enjoy, and screens off by ${esc(fmt12(minus60(S.bed)))}.</span>`:mdn+mwait>=mall?`<b>${mall==1?"Must-do":"Must-dos"} done ✓</b><span>Waiting for ${kid()?T("Mom or Dad"):"you"} to say yes. Then ${big?"screen day: "+esc(mins)+" min":"up to "+esc(mins)+" min if needed"}.</span>`:`<b>Screens: ${mdn+mwait} of ${mall} must-dos done</b><span>First the must-dos, then ${big?"screen day: "+esc(mins)+" min":"up to "+esc(mins)+" min if needed"}.</span>`;
 $("dayTitle").textContent=isToday?"Today":d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
 const doneT=ts.filter(t=>dn.includes(t.id));
 const need=Math.ceil(ts.length*.8);const nWait=ts.filter(t=>(S.pending[k]||[]).includes(t.id)).length;$("dayDone").textContent=`You did ${doneT.length+nWait} of ${ts.length}`+(nWait?`, ${nWait} waiting for yes`:"")+(Object.keys(S.redo[k]||{}).length?`, ${Object.keys(S.redo[k]).length} to try again`:"");
 $("dayPts").textContent=S.good[k]?"Good day ✓":!ts.length?"":need>doneT.length+nWait?`${need-doneT.length-nWait} more for a good day`:kid()?T("Good day when Mom or Dad says yes"):"Good day when you say yes";
 const rest=S.tasks.filter(t=>onDay(t,d)&&paused(S,t,k)&&!ts.includes(t));$("offLine").hidden=!rest.length;$("offLine").textContent=rest.length?`🌴 Day off. Not needed ${isToday?"today":"that day"}: ${[...new Set(rest.map(t=>t.t))].join(", ")}.`:"";
 // green-lit part is approved, yellow part is done and waiting
 const pct=n=>ts.length?n/ts.length*100:0,all=doneT.length+nWait,split=all?doneT.length/all*100:0;
 $("dayBar").style.width=pct(all)+"%";$("dayBar").style.background=`linear-gradient(90deg,var(--coral) ${split}%,var(--sun) ${split}%)`;
 $("nextD").disabled=isToday;
 $("ownLine").textContent=od?`On my own this week: ${ow} of ${od} routines without a reminder.`:"Did a routine without a reminder? Tick it, then tap \"By myself\" for a bonus star.";
 const asked=S.ownAsk[k]||[];let grp="";
 $("tasks").innerHTML=ts.map(t=>{const ok=dn.includes(t.id),pend=(S.pending[k]||[]).includes(t.id),on=ok||pend,redo=!on&&(S.redo[k]||{})[t.id]!==undefined,a=AREAS[t.area]||AREAS.mind,st=t.kind=="star",mine=ow2.includes(t.id),wait=asked.includes(t.id);
  const g=t.time<"12:00"?"Morning":t.time<"18:30"?(isWk(d)?"Afternoon":"After school"):"Evening",head=g!=grp?`<li class="grp">${g}</li>`:"";grp=g;
  const note=(S.redo[k]||{})[t.id],reminded=(S.told[k]||[]).includes(t.id),pick=(attr,sel,txt)=>`<button class="own${sel?" on":""}" ${attr}="${esc(t.id)}" aria-pressed="${sel}">${txt}</button>`;
  let under="";
  if(pend){under=`<span class="state wait">✓ You did it! Waiting for ${kid()?T("Mom or Dad"):"approval"}.</span>`;
   if(st)under+=`<span class="how">${wait||reminded?"":"How did you do it?"}${pick("data-o",wait,(wait?"✓ ":"")+"By myself +"+OWN)}${pick("data-rem",reminded&&!wait,(reminded&&!wait?"✓ ":"")+"I was reminded")}</span>`}
  else if(ok){under=`<span class="state ok">✓ Done${mine?", all by yourself! +"+OWN+" ★":""}</span>`;
   if(st&&!kid())under+=`<span class="how">${pick("data-o",mine,mine?"✓ On my own +"+OWN:T("Did it on his own? +")+OWN)}</span>`}
  else if(redo)under=`<span class="again"><b>Not yet. Try again.</b>${note?`<br>${esc(note)}`:""}<br><small>Tick it when you have. Not sure why? Ask calmly.</small></span>`;
  return head+`<li class="task${t.id==nextId?" now":""}${ok?" done":pend?" wait":redo?" redo":""}" style="--c:${a[1]}"><time>${esc(fmt12(t.time).slice(0,-3))}<small>${fmt12(t.time).slice(-2)}</small></time><button class="tick" data-t="${esc(t.id)}" aria-pressed="${on}" aria-disabled="${kid()&&!isToday}" aria-label="Done: ${esc(t.t)}">${ok||pend?"✓":redo?"↻":""}</button><div><div class="tx">${esc(t.t)}${t.must?' <span class="must">must-do</span>':""}</div>${t.sub?`<div class="tag">${esc(t.sub)}</div>`:""}${isToday&&!on&&/^math mission/i.test(t.t)?'<button class="own" data-lab="1">Open the Math lab →</button>':""}${under}</div><span class="pt star">${st?"+"+esc(t.pts)+" ★":""}</span></li>`}).join("")||`<li class="note">No tasks for this day. Add some in Parent settings.</li>`;
 // jars
 $("jSpend").textContent=S.pts;$("jSave").textContent=S.save;$("jGive").textContent=S.give;$("useGive").disabled=S.give<100;
 $("pending").innerHTML=S.req.length?T`<h2>Waiting for Mom or Dad</h2>`+S.req.map(q=>`<div class="req"><span>${esc(q.t)}${q.type=="reward"?" · "+esc(q.c)+" ★ held":""}</span>${q.type=="reward"?`<button class="sm" data-cancel="${esc(q.id)}">Cancel</button>`:""}</div>`).join(""):"";
 const rows=m=>Object.entries(m).flatMap(([day,ids])=>ids.map(id=>({day,id,t:S.tasks.find(x=>x.id==id)}))).filter(c=>c.t);
 const ticks=rows(S.pending),claims=rows(S.ownAsk).filter(c=>!(S.pending[c.day]||[]).includes(c.id));
 const dayName=day=>new Date(day+"T12:00").toLocaleDateString(undefined,{weekday:"long"});
 const tickRows=ticks.map(c=>{const st=c.t.kind=="star",self=st&&(S.ownAsk[c.day]||[]).includes(c.id),btn=(txt,a,cls="")=>`<button class="sm ${cls}" data-ap="${esc(c.id)}" data-day="${c.day}" ${a}>${txt}</button>`;
  if(asking==c.day+"|"+c.id)return T`<div class="req why"><span><b>Not yet: ${esc(c.t.t)}</b><br><span class="tag">What should he do? He will see this.</span></span><span class="row">${REASONS.map(x=>btn(x,`data-note="${esc(x)}"`)).join("")}</span><span class="row"><input id="whyIn" maxlength="120" placeholder="Or write it: your water bottle is missing" aria-label="What to fix" value="${esc(typed)}">${btn("Send",'data-send="1"',"go")}${btn("Back",'data-back-row="1"')}</span></div>`;
  return `<div class="req"><span><b>${esc(c.t.t)}</b><br><span class="tag">${dayName(c.day)}${self?" · says: did it without a reminder":""}${isMission(c.t)?`<br>🧮 Played ${labParts(S,c.day)==3?"all 3":labParts(S,c.day)+" of 3"} games in the Math lab`:""}</span></span><span class="row">${self?btn(T("Yes, by himself +")+(+c.t.pts+OWN),'data-yes="1" data-self="1"',"go")+btn("Yes, reminded +"+esc(c.t.pts),'data-yes="1"'):btn(st?"Yes +"+esc(c.t.pts):"Yes",'data-yes="1"',"go")}${btn("Not yet",'data-why="1"')}</span></div>`}).join("")+(ticks.length>1?`<div class="row" style="margin:6px 0"><button class="go" data-all>Yes to all (${ticks.length})</button></div>`:"");
 const typing=/^(whyIn$|qz-)/.test(document.activeElement?.id||"")?document.activeElement.id:"";
 const feels=[0,1].map(i=>key(addD(now,-i))).filter(day=>["low","angry","upset"].includes(S.mood[day])&&!S.heard[day]),talks=S.notes.filter(n=>n.m&&!n.gone&&n.r===TALK&&!n.talked),full=S.give>=100;
 const won=[0,7].map(i=>addD(now,-i)).filter(x=>weekStars(S,x)>=Math.max(1,+S.weekGoal||50)&&!S.treated[weekKey(x)]).map(weekKey);
 const quiz=S.stump.filter(x=>x.reply==null);
 const extra=quiz.map(x=>T`<form class="req why" data-quiz="${esc(x.id)}"><span><b>✍️ He made a math question for you</b><br>"${esc(x.q)}"</span><span class="row"><input id="qz-${esc(x.id)}" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="Your answer" aria-label="Your answer" value="${esc(quizTyped[x.id]||"")}"><button class="sm go">Send</button></span></form>`).join("")+won.map(w=>T`<div class="req"><span><b>🎉 He reached his weekly goal</b><br><span class="tag">Week of ${new Date(w+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})} · his treat: ${esc(S.treat)}</span></span><button class="sm go" data-treat="${w}">Done</button></div>`).join("")+talks.map(n=>T`<div class="req feel"><span><b>🙋 He wants to talk</b><br><span class="tag">He answered ${whose(n)} message: "${esc(n.t)}"</span></span><button class="sm go" data-talked="${esc(n.id)}">We talked</button></div>`).join("")+feels.map(day=>`<div class="req feel"><span><b>${{upset:T("😢 He felt upset"),angry:T("😠 He felt angry"),low:T("😔 He felt low")}[S.mood[day]]} ${day==key(now)?"today":"yesterday"}</b><br><span class="tag">${S.mood[day]=="angry"?T`Let him cool down first. Then: "You felt angry. What happened?"`:`Listen first: "That sounds hard. Tell me more."`}</span></span><button class="sm go" data-heard="${day}">We talked</button></div>`).join("")+(full?T`<div class="req"><span><b>His give jar is full (${S.give} stars)</b><br><span class="tag">Choose a good deed or donation together.</span></span><button class="sm go" data-gave="1">We did it</button></div>`:""),nExtra=feels.length+talks.length+(full?1:0)+won.length+quiz.length;
 $("approvals").innerHTML=`<h2>Waiting for you</h2>`+extra+tickRows+claims.map(c=>`<div class="req"><span><b>Did it without a reminder? ${esc(c.t.t)}</b><br><span class="tag">${dayName(c.day)} · +${OWN} star if yes</span></span><span class="row"><button class="sm go" data-own="${esc(c.id)}" data-day="${c.day}" data-yes="1">Yes</button><button class="sm" data-own="${esc(c.id)}" data-day="${c.day}">No bonus</button></span></div>`).join("")+(S.req.length?S.req.map(q=>asking=="req|"+q.id?T`<div class="req why"><span><b>Not yet: ${esc(q.t)}</b><br><span class="tag">Tell him why. He will see this.</span></span><span class="row">${RREASONS.map(x=>`<button class="sm" data-no="${esc(q.id)}" data-note="${esc(x)}">${x}</button>`).join("")}</span><span class="row"><input id="whyIn" maxlength="120" placeholder="Or write your reason" aria-label="Reason" value="${esc(typed)}"><button class="sm go" data-no="${esc(q.id)}" data-send="1">Send</button><button class="sm" data-back-row="1">Back</button></span></div>`:`<div class="req"><span><b>${esc(q.t)}</b><br><span class="tag">${q.type=="reward"?esc(q.c)+" stars, already held · ":""}${new Date(q.ts).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true})}</span></span><span class="row"><button class="sm go" data-ok="${esc(q.id)}">Yes</button><button class="sm" data-ask="${esc(q.id)}">Not yet</button></span></div>`).join(""):claims.length||ticks.length||nExtra?"":`<p class="note" style="margin:0">Nothing waiting. Ticked tasks, reward requests and save-jar requests show here.</p>`);
 if(typing&&$(typing)){const e=$(typing);e.focus();e.setSelectionRange?.(e.value.length,e.value.length)}
 $("navParent").innerHTML="Parent settings"+(S.req.length+claims.length+ticks.length+nExtra?`<span class="badge">${S.req.length+claims.length+ticks.length+nExtra}</span>`:"");
 const mb=$("modeBar");mb.hidden=role!="local";mb.className=!hasPin()?"off":parent?"par":"kid";
 mb.innerHTML=!hasPin()?`<span>Child mode is off: anyone can change everything.</span><button class="sm" id="mbSet">Set a parent PIN</button>`:parent?`<span>Parent mode</span><button class="sm" id="mbLock">Lock (child mode)</button>`:`<span>${esc(S.name||"Explorer")}'s mode</span><button class="sm" id="mbPar">Parent</button>`;
 $("pinRemember").checked=remembered();
 $("rewards").innerHTML=S.rewards.map(r=>`<div class="item"><b>${esc(r.t)}</b><div class="row" style="justify-content:space-between"><span class="cost">${esc(r.c)} ★</span><button class="sm ${S.pts>=r.c?"go":""}" data-r="${esc(r.id)}" ${S.pts>=r.c?"":"disabled"}>${S.pts>=r.c?(kid()?"Ask for it":"Get it"):"Need "+(r.c-S.pts)}</button></div></div>`).join("");
 // notes a parent sent in the last year, newest first: three at first, then ten more at a time. Older ones stay saved
 const sent=S.notes.filter(n=>n.id&&!n.gone&&now-n.ts<365*864e5),sentToday=sent.filter(n=>key(new Date(n.ts))==key(now)),
  picked=sent.filter(n=>sentKind=="all"||!!n.m==(sentKind=="msg")),shown=picked.slice(0,sentMore);
 const rmAsk=sum=>`<span class="row">${sum?T`<button type="button" class="sm go" data-rm="1">Remove, take back ${sum} ★</button><button type="button" class="sm" data-rm="0">Remove, he keeps ${sum} ★</button>`:`<button type="button" class="sm go" data-rm="1">Yes, remove</button>`}<button type="button" class="sm" data-rmask="">Back</button></span>`;
 const sumOf=a=>a.reduce((x,n)=>x+(n.p||0),0);
 const sentDay=ts=>{const d=new Date(ts),k=key(d);return k==key(now)?"Today":k==key(addD(now,-1))?"Yesterday":d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric",...(d.getFullYear()!=now.getFullYear()?{year:"numeric"}:{})})};let sentHead="";
 $("sentNotes").innerHTML=sent.length?`<h3 style="margin-top:18px">Notes sent</h3>`
  +(sent.length>SENT?`<div class="row pickKind" role="group" aria-label="Which notes to show">${[["all","All"],["praise","🌟 Praise"],["msg","💬 Message"]].map(([k,t])=>`<button type="button" class="sm" data-show="${k}" aria-pressed="${sentKind==k}">${t}</button>`).join("")}</div>`:"")
  +(shown.map(n=>{const h=sentDay(n.ts),head=h!=sentHead?`<p class="dayHead">${h}</p>`:"";sentHead=h;
   return head+`<div class="req"><span><span class="kind${n.m?" msg":""}">${n.m?"💬 Message":"🌟 Praise"}</span><br><b>${esc(n.t)}</b>${n.p?` <span class="gift">+${esc(n.p)} ★</span>`:""}<br><span class="tag">${n.by?`<b>${esc(n.by)}</b> · `:""}${new Date(n.ts).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit",hour12:true})}${n.r!=null?T` · <b>He sent back ${replies(n)[n.r].join(" ")}</b>`:n.seen?T` · ${n.m?"✓":"🎉"} He opened it`:unread(S).includes(n)?" · 💌 Not opened yet":""}</span></span>${rmNote==n.id?rmAsk(n.p||0):`<button type="button" class="sm" data-rmask="${esc(n.id)}">Remove</button>`}</div>`}).join("")||`<p class="note">None of this kind in the last year.</p>`)
  +(picked.length>SENT?`<div class="row" style="margin:10px 0">${picked.length>shown.length?`<button type="button" class="sm go" data-more="1">Show ${Math.min(10,picked.length-shown.length)} more</button>`:""}${sentMore>SENT?`<button type="button" class="sm" data-more="0">Show less</button>`:""}<span class="tag">${shown.length} of ${picked.length}</span></div>`:"")
  +(sentKind=="all"&&sentToday.length>1?`<div class="req"><span><b>${sentToday.length} notes today</b></span>${rmNote=="today"?rmAsk(sumOf(sentToday)):`<button type="button" class="sm" data-rmask="today">Clear today's notes</button>`}</div>`:""):"";
 // growth
 const wk={mind:0,body:0,heart:0,home:0,money:0};
 for(let i=0;i<7;i++){const x=addD(now,-i),dd=S.done[key(x)]||[];S.tasks.forEach(t=>{if(dd.includes(t.id))wk[t.area]=(wk[t.area]||0)+1})}
 wk.money=S.log.filter(l=>now-l.ts<7*864e5&&/save jar|give jar/i.test(l.t)&&l.p<0).length;
 const mx=Math.max(7,...Object.values(wk));
 $("areas").innerHTML=Object.entries(AREAS).map(([k2,a])=>`<div class="bar3" style="--c:${a[1]}"><span>${a[0]}</span><div class="bar"><i style="width:${wk[k2]/mx*100}%"></i></div><b>${wk[k2]}</b></div>`).join("");
 $("moodWeek").innerHTML=Array.from({length:7},(_,i)=>{const x=addD(monday(now),i),m=MOODS.find(z=>z[0]==S.mood[key(x)]);return `<div><i aria-hidden="true">${m?m[3]:""}</i>${x.toLocaleDateString(undefined,{weekday:"short"})}<br>${m?m[1]:"–"}</div>`}).join("");
 $("levels").innerHTML=LEVELS.map((l,i)=>`<div class="bar3" style="--c:${i<=level()?"var(--coral)":i==level()+1?"var(--sun)":"var(--line)"}"><span>${l[0]}</span><div class="bar"><i style="width:${Math.min(100,S.earned/Math.max(1,l[1])*100)}%"></i></div><b>${l[1]}</b></div>`).join("");
 $("log").innerHTML=S.log.map(l=>`<li><span>${OURLOG.has(l.t)?T(l.t):esc(l.t)}<br><span class="tag">${new Date(l.ts).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true})}</span></span><span class="p ${l.p<0?"neg":""}">${l.p?(l.p>0?"+":"")+esc(l.p)+" "+esc(l.u||"★"):""}</span></li>`).join("")||`<li class="note">Stars and notes show here.</li>`;
 const wkk=weekKey(now),r=S.refl[wkk]||{},g=S.goals[wkk]||{};
 $("weekLbl").textContent="Week of "+new Date(wkk+"T12:00").toLocaleDateString(undefined,{month:"long",day:"numeric"});
 const fill=(id,val)=>{const e=$(id);if(document.activeElement!==e)e.value=val??""};
 const draft=(id,val)=>{const e=$(id),v=val??"",fresh=e._kid!==childId;
  if(fresh||(e.value===e._saved&&document.activeElement!==e))e.value=v;
  if(e.value===v){e._saved=v;e._kid=childId}};
 ["r1","r2","r3","r4"].forEach((id,i)=>draft(id,r["a"+i]));
 draft("gGoal",g.goal);draft("gWhen",g.when);draft("gThen",g.then);$("goalDone").checked=!!g.done;
 draft("hWhat",S.hard.what);draft("hUntil",S.hard.until);draft("hFocus",S.hard.focus);
 // parent
 drawMe();fill("pName",S.name);fill("pAge",S.age);fill("pBed",S.bed);fill("pWake",S.wake);fill("pScrS",S.scrS);fill("pScrW",S.scrW);fill("pScrD",S.scrDay);fill("pGoal",S.weekGoal);fill("pTreat",S.treat);fill("pWho",["she","they"].includes(S.who)?S.who:"he");fill("pGrown",S.grown||"Mom and Dad");
 const asks=role=="parent"&&!!childId&&S.setup===0;if(asks&&!document.body.classList.contains("setup"))$("family").open=true;document.body.classList.toggle("setup",asks);setup.render(asks,childId);$("delName").textContent=S.name||"this child";
 const [lo,hi]=sleepNeed(+S.age||9),h=sleepHrs();
 $("sleepChk").innerHTML=`<div class="${h<lo?"warn":"ok"}">${h.toFixed(1)} hours of sleep. Recommended at age ${esc(S.age)}: ${lo}–${hi} hours.${h<lo?" Try an earlier lights out.":""}</div>`;
 $("intNote").textContent=S.intWeek==wkk?"Interest already paid this week.":`This week's interest: ${Math.ceil(S.save*.1)} stars.`;
 $("intBox").hidden=S.intWeek==wkk||S.save<1;
 const t2own=t=>rate(S,t)[2];const ready6=S.tasks.filter(t=>t.kind=="star"&&ready(S,t)).map(t=>[t,rate(S,t)]);drawOff();
 $("gradBox").hidden=!ready6.length;$("grads").innerHTML=ready6.map(([t,[a,b]])=>T`<div class="grad row" style="justify-content:space-between"><span><b>${esc(t.t)}</b><br>done ${a} of ${b} days in the last ${rateWeeks(t)} weeks, ${t2own(t)} on his own</span><button class="sm" data-g="${esc(t.id)}">Graduate</button></div>`).join("");
 $("wall").innerHTML=cheer.wall(S,kid());$("wall").hidden=!$("wall").innerHTML;
 lab.render();stories.render();world.render();cheer.check();
 edit();
}

function edit(){
 const f=document.activeElement;const btn=f?.tagName=="BUTTON",inEd=f?.closest?.("#edTasks,#edRewards");if(inEd&&!btn)return; // never wipe what is being typed
 const back=inEd&&f.dataset.dw&&`#edTasks [data-id="${CSS.escape(f.closest("[data-id]").dataset.id)}"] [data-dw="${f.dataset.dw}"]`;
 const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${k==v?" selected":""}>${l}</option>`).join("");
 $("edTasks").innerHTML=S.tasks.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(t=>`<div class="ed" data-id="${esc(t.id)}"><input type="time" data-f="time" value="${esc(t.time)}" aria-label="Time"><div class="wide two"><input data-f="t" value="${esc(t.t)}" aria-label="Task"><input class="sub" data-f="sub" value="${esc(t.sub||"")}" placeholder="Small text (optional)" aria-label="Small text below the task"></div><select data-f="area" aria-label="Area">${opt(Object.fromEntries(Object.entries(AREAS).map(([k,a])=>[k,a[0]])),t.area)}</select><select data-f="kind" aria-label="Type">${opt({star:"★ Stars",grow:"No stars"},t.kind)}</select><input type="number" data-f="pts" value="${esc(t.pts)}" aria-label="Points"><div class="dw" role="group" aria-label="Days">${DAYL.map(([n,l,f])=>`<button type="button" data-dw="${n}" aria-pressed="${dayset(t.days).includes(n)}" aria-label="${f}">${l}</button>`).join("")}</div><label class="mk"><input type="checkbox" data-f="must" ${t.must?"checked":""} aria-label="Must-do"> must</label><button data-del="${esc(t.id)}" aria-label="Delete task">✕</button></div>`).join("");
 $("edRewards").innerHTML=S.rewards.map(r=>`<div class="ed r" data-rid="${esc(r.id)}"><input data-f="t" value="${esc(r.t)}" aria-label="Reward"><input type="number" data-f="c" value="${esc(r.c)}" aria-label="Cost"><button data-delr="${esc(r.id)}" aria-label="Delete reward">✕</button></div>`).join("");
 if(back)document.querySelector(back)?.focus();
}
document.addEventListener("focusout",e=>{if(e.target.closest?.("#edTasks,#edRewards"))setTimeout(edit,150)});

const R=[
 ["Expected rewards for activities a child already enjoys tend to lower his own interest in them later.","Deci, Koestner & Ryan 1999, meta-analysis of 128 studies; Lepper, Greene & Nisbett 1973","Reading, practice, play and kindness earn no stars","strong"],
 ["Rewarding young children for helping made them help less afterwards.","Warneken & Tomasello 2008","Kindness is never paid; parents write an \"I noticed\" note instead","moderate"],
 ["Token systems reliably improve routines when rewards are immediate, consistent and reachable, then faded out.","Kazdin, Parent Management Training research","Stars for routines and study chores only; habits graduate after 6 weeks","strong"],
 ["New habits took a median of about 66 days to become automatic (range 18–254). Missing a single day didn't derail them.","Lally et al. 2010","Graduation rule; a good week is 5 of 7 good days instead of a fragile streak","moderate"],
 ["Praising effort and strategy (\"you tried a new way\") leads to more persistence after failure than praising ability (\"you're smart\").","Mueller & Dweck 1998; Cimpian et al. 2007; Gunderson et al. 2013","Messages and notes praise process; the app never calls him smart or a champion","moderate"],
 ["Growth-mindset lessons have small average effects on grades, larger for struggling students. How parents react to failure shapes children's mindset more than parents' own beliefs.","Sisk et al. 2018 meta-analysis; Yeager et al. 2019; Haimovitz & Dweck 2016","\"Best mistake\" in the Sunday talk; parents treat failure as learning","mixed"],
 ["Grit predicts success only modestly and overlaps with conscientiousness. Sticking with a chosen challenge is still a trainable skill.","Credé, Tynan & Harms 2017 meta-analysis; Duckworth's family \"hard thing\" rule","He picks one hard thing, to keep until a set date","mixed"],
 ["Focused practice with a specific goal and feedback matters, but explains only part of skill (about 18–26% in sport, music and games).","Macnamara, Hambrick & Oswald 2014","Practice has one focus per week; enjoyment and rest also count","moderate"],
 ["Children are most motivated when they feel autonomy, competence and connection.","Ryan & Deci 2000; Grolnick, autonomy-supportive parenting","He can set his goal, choose his hard thing and rewards, and check in on feelings","strong"],
 ["Warm parenting with clear, explained rules is linked to better grades, behavior and wellbeing than harsh or permissive styles.","Baumrind; Pinquart 2016–2017 meta-analyses","No star fines or shaming; routines are clear, praise is warm","strong"],
 ["\"When X happens, I will do Y\" plans strongly improve follow-through (effect size about 0.65).","Gollwitzer & Sheeran 2006 meta-analysis","Weekly goal is written as a when–then plan","strong"],
 ["Testing yourself and spreading out study beat re-reading for long-term learning.","Dunlosky et al. 2013; Cepeda et al. 2006","Homework ends with saying 3 things learned without looking; My World asks old facts again after days, a week and a month","strong"],
 ["Children understand a text better when they already know something about its topic, and lessons rich in science and social studies build vocabulary.","Recht & Leslie 1988; Hwang, Cabell & Joyner 2022 meta-analysis","My World: one small topic a day from six areas","moderate"],
 ["Children 6–12 need 9–12 hours of sleep; teens 13–18 need 8–10.","American Academy of Sleep Medicine, Paruthi et al. 2016","Sleep check in Parent settings","strong"],
 ["Children 5–17 should average 60 minutes a day of moderate to vigorous activity.","World Health Organization 2020","A daily play-outside slot; aim for 60 minutes across the day","strong"],
 ["Unstructured free play builds creativity, problem solving and stress control.","Ginsburg 2007 and Yogman et al. 2018, American Academy of Pediatrics","Protected free play time after school","moderate"],
 ["Parents who name and accept children's emotions raise kids with better emotional control.","Gottman 1997; Havighurst et al. 2010, Tuning in to Kids trial","Daily feelings check-in; parents see the week","moderate"],
 ["Children aged 9–11 who did 3 kind acts a week became better liked by classmates. Gratitude lists raised young teens' wellbeing a little.","Layous et al. 2012; Froh et al. 2008","Daily kind act and 3 good things, unpaid","moderate"],
 ["The famous marshmallow test link to later success shrank a lot in a larger replication.","Watts, Duncan & Quan 2018","Save jar teaches money skills, not \"willpower\"","mixed"],
 ["Using a food as a reward made children like it more. Using screens as the prize likely raises their pull the same way.","Birch et al. 1980, applied by reasoning","Screens aren't bought; a fixed allowance unlocks after must-dos (\"first, then\")","reasoned"],
 ["Children praised with inflated words (\"incredibly good!\") avoided challenges afterwards, especially those with low self-esteem. Parents' overvaluation predicted later narcissism.","Brummelman et al. 2014 and 2015","Notes and messages are specific and honest, never inflated","moderate"],
 ["Love that seems to depend on performance makes children's self-worth fragile and raises resentment.","Assor, Roth & Deci 2004","Love is unconditional; feedback on work is honest. No stars taken away","moderate"],
 ["Reacting to tantrums by giving in teaches that crying works; calm attention to calm behavior reduces outbursts.","Kazdin, Parent Management Training","Plan: stay warm, don't change the answer, praise him once calm","strong"],
 ["Teaching children the types of story problem helped struggling first graders more than practicing numbers alone.","Fuchs et al. 2021, randomised study of 391 children","Story math: find the picture that fits the story, then solve it","moderate"],
 ["Number lines, pictures of quantities and story problems are recommended for children who find math hard.","What Works Clearinghouse practice guide, 2021","Jump the line, bar pictures and story math","strong"],
 ["Children understand more when they are taught to ask and answer questions about a text, look back in it, and retell it.","What Works Clearinghouse practice guide, 2010 (kindergarten to 3rd grade)","Stories page: look back after a wrong answer, then retell and talk","strong"],
 ["Mixed practice of different problem types beat practicing one type at a time on later tests.","Rohrer, Dedrick & Stershic 2015","Every mission mixes three different games; missed sums come back on later days","moderate"],
 ["Older children tried harder when they were teaching a computer character than when learning for themselves.","Chase et al. 2009","Helping his math friend find mistakes, and writing questions for Mom and Dad","moderate"],
 ["Families who did short math stories together saw gains in first grade. Other researchers questioned the size of the effect.","Berkowitz et al. 2015","One math thing to talk about at dinner, and one to try with no screen","mixed"],
 ["Playing simple number board games improved young children's number sense.","Siegler & Ramani 2008","Family math games in the plan","moderate"],
 ["When math-anxious parents help a lot with homework, children learn less and become more anxious.","Maloney et al. 2015","Plan: never say \"I'm bad at math\"; keep help calm and short","moderate"],
 ["Teaching children to plan, monitor and check their own work gives large learning gains.","Education Endowment Foundation toolkit, metacognition","He checks his own work before asking for praise","moderate"],
 ["Reminders that fade gradually help children take over routines.","Prompt-fading and self-management research","3-stage reminder plan and a parent-confirmed \"on my own\" star","reasoned"],
 ["A climate of personal improvement, rather than beating others, goes with more enjoyment and less anxiety in young athletes.","Ames 1992; Harwood et al. 2015 review","Only his own progress is shown; no rankings","moderate"]];
const EVC={strong:"#8fd3c7",moderate:"#a9c6ff",mixed:"#ffe08a",reasoned:"#ffb3b5"};
const drawWhy=()=>{$("rtab").innerHTML=R.map(r=>r.map(x=>T(x))).map(r=>`<tr><td>${r[0]}</td><td class="src">${r[1]}</td><td>${r[2]}</td><td><span class="ev" style="--c:${EVC[r[3]]}">${r[3]}</span></td></tr>`).join("")};
const IDEAS=[
 ["Catch him doing well","Aim for many more positive comments than corrections. Describe the act: \"You put your shoes away without being asked.\""],
 ["Calm, short consequences","When rules break, use a calm, brief, related consequence, then reconnect. Don't take away stars he has earned."],
 ["Talk about mistakes at dinner","Share your own mistake of the day first. Ask \"What did you try? What will you try next?\""],
 ["15 minutes of his time","Daily one-on-one play that he leads: no phone, no teaching, no correcting."],
 ["Plan with him, not for him","Build the schedule together and let him choose the order of evening tasks."],
 ["When he wants a yes","Feeling, process, truth: \"You hoped it was right. I like how you tried. This bit isn't right yet; let's find it.\" Don't give in to tears."],
 ["Fade the stars","When a routine graduates, praise it and move on. The goal is \"this is who I am\", not \"what do I get\"."],
 ["Model it","Read where he can see you, put your phone away at meals, apologize when you're wrong."],
 ["Protect the basics","Sleep, active play, family meals and free time come before extra classes."],
 ["Notice his feelings","If he picks low or upset, listen first: \"That sounds hard. Tell me more.\" Problem-solve only afterwards."]];
drawWhy.ideas=()=>{$("ideas").innerHTML=IDEAS.map(i=>`<div><h3>${T(i[0])}</h3><p>${T(i[1])}</p></div>`).join("")};

document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id==b.dataset.v));edit();scrollTo(0,0)});
// Parent settings has two pages: what is needed every day, and what is set once
function tab(t,open){$("parentBody").dataset.tab=t;document.querySelectorAll("#pTabs button").forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});if(open)$(open).open=true}
$("pTabs").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)tab(b.dataset.tab)};tab("daily");
$("prevD").onclick=()=>{cur=addD(cur,-1);render()};$("nextD").onclick=()=>{cur=addD(cur,1);render()};$("todayD").onclick=()=>{cur=new Date();render()};
$("moods").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=key(cur);dispatch("mood",{day:k,v:S.mood[k]==b.dataset.m?"":b.dataset.m})};
$("approvals").addEventListener("input",e=>{const f=e.target.closest("[data-quiz]");if(f)quizTyped[f.dataset.quiz]=e.target.value});
$("approvals").addEventListener("submit",e=>{const f=e.target.closest("[data-quiz]");if(!f)return;e.preventDefault();const id=f.dataset.quiz,v=String(quizTyped[id]||"").trim(),x=S.stump.find(z=>z.id==id);if(!x)return;
 if(!/^\d{1,5}$/.test(v)){toast("Write your answer as a number.");return}
 delete quizTyped[id];document.activeElement?.blur?.();dispatch("stump_reply",{id,v:+v});toast(+v==x.a?T("Same answer as his! He will see it."):T`He says ${x.a}. Ask him to show you how.`)});
let justOpen=0; // the card changes under his finger: a double tap must not answer the next question
$("next").onclick=e=>{const b=e.target.closest("button");if(!b||justOpen)return;justOpen=1;setTimeout(()=>justOpen=0,450);
 if(b.dataset.later){later.add(key(cur)+b.dataset.later);render();return}
 if(b.dataset.t)justDid=b.dataset.t;tapTask(e)};
const tapTask=$("tasks").onclick=e=>{if(e.target.closest("[data-lab]")){document.querySelector("nav [data-v=practice]").click();scrollTo(0,0);return}
 if(kid()&&!isTodayK(key(cur))&&e.target.closest("[data-o],[data-t],[data-rem]")){toast(T("Only today's tasks can be ticked. Ask Mom or Dad to fix other days."));return}
 const k=key(cur),ob=e.target.closest("[data-o]"),b=e.target.closest("[data-t]"),rm=e.target.closest("[data-rem]");
 if(rm){dispatch("claim",{day:k,task:rm.dataset.rem,on:false});toast("Thanks for telling the truth.");return}
 const t=S.tasks.find(x=>x.id==(ob?ob.dataset.o:b&&b.dataset.t));if(!t)return;
 const mine=(S.own[k]||[]).includes(t.id),used=()=>toast("Those stars are already used, so this stays ticked.");
 if(ob){
  if((S.pending[k]||[]).includes(t.id)){dispatch("claim",{day:k,task:t.id,on:true});toast("You remembered all by yourself!")}
  else if(kid())return;
  else if(mine){if(S.pts<OWN)return used();dispatch("confirm",{day:k,task:t.id,remove:true})}
  else{dispatch("confirm",{day:k,task:t.id,yes:true});toast("Nobody had to remind you. That's being responsible.")}
  return}
 const done=(S.done[k]||[]).includes(t.id),pend=(S.pending[k]||[]).includes(t.id);
 if(kid()){if(done){toast(T("Mom or Dad already said yes to this one."));return}
  if(!pend)toast("You did it! Now tell us how.");dispatch("tick",{day:k,task:t.id,on:!pend});return}
 const on=!done;if(!on&&S.pts<(t.kind=="star"?+t.pts:0)+(mine?OWN:0))return used();
 if(on)toast(PRAISE[Math.floor(Math.random()*PRAISE.length)]);
 dispatch("tick",{day:k,task:t.id,on})};
$("usedCalm").onclick=()=>{toast("You calmed yourself down. That's a big-kid skill.");dispatch("calm")};
$("rewards").onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;const r=S.rewards.find(x=>x.id==b.dataset.r);if(!r||S.pts<r.c)return;
 if(kid()){dispatch("ask_reward",{reward:r.id});toast(T("Asked! Mom or Dad will say yes or not yet."))}else{if(!sure(b,"Sure?",`Tap again to spend ${r.c} ★ now.`))return;dispatch("buy",{reward:r.id});toast("Enjoy: "+r.t)}};
$("approvals").onclick=e=>{if(kid())return;
 if(e.target.closest("[data-all]")){const all=Object.entries(S.pending).flatMap(([day,ids])=>ids.map(task=>({day,task,yes:true,own:(S.ownAsk[day]||[]).includes(task)})));all.forEach(x=>dispatch("approve",x));toast("All approved");return}
 const ap=e.target.closest("[data-ap]");if(ap){const d=ap.dataset;
  if(d.why){asking=d.day+"|"+d.ap;typed="";render();return}
  if(d.backRow){asking="";render();return}
  const note=d.note||(d.send?typed.trim():"");asking="";typed="";
  dispatch("approve",{day:d.day,task:d.ap,yes:!!d.yes,own:!!d.self,note});if(!d.yes)toast(T("Sent back to him"));return}const o=e.target.closest("[data-own]");if(o){dispatch("confirm",{day:o.dataset.day,task:o.dataset.own,yes:!!o.dataset.yes});return}

 const tr=e.target.closest("[data-treat]");if(tr){dispatch("treated",{week:tr.dataset.treat});return}
 const tk=e.target.closest("[data-talked]");if(tk){dispatch("heard",{note:tk.dataset.talked});return}
 const hd=e.target.closest("[data-heard]");if(hd){dispatch("heard",{day:hd.dataset.heard});return}
 if(e.target.closest("[data-gave]")){if(!sure(e.target.closest("[data-gave]"),"Sure?","Tap again: this uses 100 ★ from the give jar."))return;dispatch("use_give");toast("Well done, both of you!");return}
 const q=e.target.closest("[data-ask]");if(q){asking="req|"+q.dataset.ask;typed="";render();return}
 if(e.target.closest("[data-back-row]")){asking="";render();return}
 const b=e.target.closest("[data-ok],[data-no]");if(!b)return;const note=b.dataset.note||(b.dataset.send?typed.trim():"");asking="";typed="";
 dispatch("decide",{req:b.dataset.ok||b.dataset.no,ok:!!b.dataset.ok,note});toast(b.dataset.ok?"Approved":T("Sent back to him"))};
$("approvals").addEventListener("input",e=>{if(e.target.id=="whyIn")typed=e.target.value});
// ---------- days off ----------
let off=null;const dayShort=k=>new Date(k+"T12:00").toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const inRange=(a,b)=>{const ids=new Set();for(let d=new Date(a+"T12:00"),i=0;i<7&&key(d)<=b;i++,d=addD(d,1))S.tasks.forEach(t=>{if(onDay(t,d))ids.add(t.id)});return S.tasks.filter(t=>ids.has(t.id)).sort((x,y)=>x.time.localeCompare(y.time))};
function drawOff(){const today=key(new Date()),up=S.offs.filter(o=>o.to>=today).sort((a,b)=>a.from.localeCompare(b.from)),names=o=>[...new Set(S.tasks.filter(t=>o.tasks.includes(t.id)).map(t=>t.t))].join(", ")||"nothing",now=up.some(o=>o.from<=today);
 let h=`<h2>Day off</h2>`;
 if(off){const l=inRange(off.from,off.to);h+=`<div class="row" style="align-items:flex-start"><div class="q" style="flex:1 1 130px"><label>From<input type="date" data-od="from" value="${off.from}"></label></div><div class="q" style="flex:1 1 130px"><label>To<input type="date" data-od="to" value="${off.to}"></label></div></div>${off.to<off.from?`<p class="warn">The last day is before the first day.</p>`:`<b>What is not needed on these days?</b>${l.map(t=>`<label class="row offT"><input type="checkbox" data-ot="${esc(t.id)}" ${off.tasks.includes(t.id)?"checked":""}> <span>${esc(t.t)} <span class="tag">${fmt12(t.time)}</span></span></label>`).join("")}`}<div class="row" style="margin-top:10px"><button type="button" class="go" data-o="save">Save</button><button type="button" data-o="back">Back</button></div>`}
 else h+=up.map(o=>`<div class="req"><span><b>🌴 ${o.from==o.to?(o.from==today?"Today":dayShort(o.from)):dayShort(o.from)+" to "+dayShort(o.to)}</b><br><span class="tag">Not needed: ${esc(names(o))}</span></span><span class="row"><button type="button" class="sm" data-o="edit:${esc(o.id)}">Change</button><button type="button" class="sm" data-o="end:${esc(o.id)}">${o.from<today?"End now":"Remove"}</button></span></div>`).join("")
  +`<p class="note"${up.length?"":' style="margin-top:0"'}>Holiday, sick day or vacation: homework rests, screens can open and it can still be a good day.</p><div class="row">${now?"":`<button type="button" class="go" data-o="today">No school today</button>`}<button type="button" data-o="plan">Plan days off</button></div>`;
 const el=$("dayoff");if(el._h!==h){el._h=h;el.innerHTML=h}}
const hw=(a,b)=>inRange(a,b).filter(isHomework).map(t=>t.id);
$("dayoff").addEventListener("change",e=>{if(!off)return;const f=e.target.dataset.od,t=e.target.dataset.ot;
 if(f){if(!/^\d{4}-\d\d-\d\d$/.test(e.target.value)){e.target.value=off[f];return}off[f]=e.target.value;if(f=="from"&&off.to<off.from)off.to=off.from;if(!off.touched)off.tasks=hw(off.from,off.to)}
 else if(t){off.touched=1;off.tasks=e.target.checked?[...off.tasks,t]:off.tasks.filter(x=>x!=t)}
 drawOff()});
$("dayoff").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||kid())return;const [a,id]=b.dataset.o.split(":"),today=key(new Date()),o=S.offs.find(x=>x.id==id);
 if(a=="today"){const tasks=hw(today,today);if(!tasks.length){off={id:uid(),from:today,to:today,tasks:[]};toast("There is no homework today. Choose what else can rest.");return drawOff()}dispatch("off",{id:uid(),from:today,to:today,tasks});toast("Day off. Homework rests today.");return}
 if(a=="plan"){const n=S.offs.some(x=>x.from<=today&&x.to>=today)?key(addD(new Date(),1)):today;off={id:uid(),from:n,to:n,tasks:hw(n,n)};return drawOff()}
 if(a=="edit"&&o){off={...o,tasks:[...o.tasks],touched:1};return drawOff()}
 if(a=="end"&&o){dispatch("off",o.from<today?{...o,to:key(addD(new Date(),-1))}:{...o,gone:1});toast("The normal plan is back.");return}
 if(a=="back"){off=null;return drawOff()}
 if(a=="save"){const ids=inRange(off.from,off.to).map(t=>t.id),tasks=off.tasks.filter(t=>ids.includes(t));if(off.to<off.from)return;if(!tasks.length){toast("Tick at least one task that can rest.");return}const p={id:off.id,from:off.from,to:off.to,tasks};off=null;dispatch("off",p);toast("Saved")}};
$("goals").addEventListener("change",e=>{if(e.target.id=="dreamSel"){dispatch("goal",{dream:e.target.value});if(e.target.value)toast("Great choice. Every star brings it closer.")}});
$("pending").onclick=e=>{const b=e.target.closest("[data-cancel]");if(b)dispatch("cancel_req",{req:b.dataset.cancel})};
// for taps that cannot be undone: the first tap asks, the second one does it
const sure=(b,text,msg)=>{if(b.dataset.sure){if(b._new)return false; // an accidental double tap is not a yes
 delete b.dataset.sure;clearTimeout(b._s);b.textContent=b._t;b.classList.remove("ask2");return true}
 b._t=b.textContent;b.dataset.sure=1;b._new=1;setTimeout(()=>b._new=0,450);b.textContent=text;b.classList.add("ask2");toast(msg);b._s=setTimeout(()=>{delete b.dataset.sure;b.textContent=b._t;b.classList.remove("ask2")},5000);return false};
const amt=id=>Math.max(0,Math.floor(+$(id).value||0));
$("toSave").onclick=()=>{const a=Math.min(amt("saveAmt"),S.pts);if(a)dispatch("jar",{to:"save",a})};
$("fromSave").onclick=()=>{const a=Math.min(amt("saveAmt"),S.save);if(!a)return;if(kid()){dispatch("ask_withdraw",{a});toast(T("Asked Mom or Dad"))}else dispatch("withdraw",{a})};
$("toGive").onclick=()=>{const a=Math.min(amt("giveAmt"),S.pts);if(a&&sure($("toGive"),"Sure?",`Tap again to give ${a} ★. They can't come back.`))dispatch("jar",{to:"give",a})};
$("useGive").onclick=()=>{if(S.give<100)return;if(kid()){toast(T("Choose the good deed with Mom or Dad. They will mark it."));return}if(!sure($("useGive"),"Sure?","Tap again: this uses 100 ★ from the give jar."))return;dispatch("use_give");toast("Plan your good deed together!")};
$("saveRef").onclick=()=>{const o={};["r1","r2","r3","r4"].forEach((id,i)=>o["a"+i]=$(id).value);
 if(!Object.values(o).some(x=>x.trim())){toast("Write at least one answer");return}
 toast("Saved. Thanks for talking together.");dispatch("refl",{week:weekKey(new Date()),o})};
const goalNow=done=>({week:weekKey(new Date()),goal:$("gGoal").value,when:$("gWhen").value,then:$("gThen").value,done});
$("saveGoal").onclick=()=>{toast("Goal saved");dispatch("goal",goalNow($("goalDone").checked))};
$("goalDone").onchange=()=>{const done=$("goalDone").checked;if(done)toast("You did what you planned. Be proud.");dispatch("goal",goalNow(done))};
$("saveHard").onclick=()=>{toast("Saved. One step at a time.");dispatch("hard",{what:$("hWhat").value,until:$("hUntil").value,focus:$("hFocus").value})};
const OKV={name:v=>v.trim(),bed:v=>/^\d\d:\d\d/.test(v),wake:v=>/^\d\d:\d\d/.test(v),age:v=>+v>=3&&+v<=18,weekGoal:v=>+v>=1,treat:v=>v.trim()};
const pIn=(id,f,num)=>{$(id).addEventListener("change",e=>{if(OKV[f]&&!OKV[f](e.target.value)){e.target.value=S[f];toast(f=="age"?"The age should be 3 to 18.":"This box can't be empty.");return}
 if(f=="name"&&role=="parent"&&childId){const n=e.target.value.trim(),id=childId;store.renameChild(id,n.slice(0,30)).then(()=>{kids=kids.map(k=>k.id==id?{...k,name:n}:k);drawKids()}).catch(()=>{})}
 dispatch("config",{[f]:num?Math.max(0,Math.floor(+e.target.value||0)):e.target.value})})};
pIn("pName","name");pIn("pAge","age",1);pIn("pBed","bed");pIn("pWake","wake");pIn("pScrS","scrS",1);pIn("pScrW","scrW",1);pIn("pScrD","scrDay",1);pIn("pGoal","weekGoal",1);pIn("pTreat","treat");pIn("pWho","who");$("pGrown").addEventListener("change",e=>{const v=cleanGrown(e.target.value);e.target.value=v||"Mom and Dad";dispatch("config",{grown:v})});
const busy=()=>lab.busy()||stories.busy()||world.busy();
cheer.init({el:$("cheer"),state:()=>S,kid,toast,busy,save:p=>dispatch("math",p)});
$("notes").onclick=e=>{const b=e.target.closest("[data-env]");if(b)cheer.openNext(!!b.dataset.env)};document.addEventListener("click",()=>setTimeout(cheer.check,600)); // after a game or a story ends
const micOff=mic($("nMic"),$("nText"),$("nMicHelp"));document.querySelector("nav").addEventListener("click",micOff);
// praise or a plain message: what he sees is different, so the form says which one it is
const NOTE={praise:["Write exactly what he did and why it mattered. He gets an envelope with confetti, and it stays on his proud wall. Keep stars at 0 for kindness and helping.","I noticed you kept trying the math problem after getting it wrong twice. That's how brains get stronger.","Send praise 🌟"],
 msg:["For everyday things: a plan, a reminder, a question. It opens calmly, without confetti or stars, and he can answer. If something is wrong, talk with him in person instead.","Grandma is coming at 5. Please put your bag away before then.","Send message 💬"]};let kind="praise";
// who is writing: each phone remembers its own person, so a note can say "Love, Dad" and not always "Mom & Dad"
let writer="";try{writer=localStorage.getItem("gq-me")||""}catch(e){}
const myName=()=>names().length<2||writer=="all"?"all":names().includes(writer)?writer:"";
const whose=n=>n?.by&&n.by!=writer?n.by+"'s":"your";
function drawMe(){const l=names(),m=myName();$("nMe").hidden=l.length<2;$("nMe").innerHTML=`<b id="nMeL">Who is writing?</b><div class="row" role="group" aria-labelledby="nMeL" style="margin-top:6px">${[...l.map(n=>[n,n]),["all",l.length>2?"All of us":"Both of us"]].map(([k,t])=>`<button type="button" class="sm" data-me="${esc(k)}" aria-pressed="${m==k}">${esc(t)}</button>`).join("")}</div>${m?"":`<p class="note">Tap your name once. This device remembers it.</p>`}`}
$("nMe").onclick=e=>{const b=e.target.closest("[data-me]");if(!b)return;writer=b.dataset.me;try{localStorage.setItem("gq-me",writer)}catch(x){}render()};
const setKind=k=>{kind=k;document.querySelectorAll("#nKind button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k==k));$("nHelp").textContent=T(NOTE[k][0]);$("nText").placeholder=T(NOTE[k][1]);$("sendNote").textContent=NOTE[k][2];$("nStars").hidden=k=="msg"};
$("nKind").onclick=e=>{const b=e.target.closest("[data-k]");if(b)setKind(b.dataset.k)};setKind(kind);
$("sendNote").onclick=()=>{micOff();const t=$("nText").value.trim(),msg=kind=="msg";if(!t){toast(msg?"Write your message first":"Write what you noticed first");return}const by=myName();if(!by){toast("Who is writing? Tap your name first.");$("nMe").scrollIntoView({block:"center"});return}const p=msg?0:Math.max(0,Math.floor(+$("nPts").value||0));
 $("nText").value="";$("nPts").value=0;toast(msg?"Message sent":p?`Praise sent with +${p} ★`:"Praise sent");dispatch("note",{t,...(msg?{k:"msg"}:{p}),...(by!="all"?{by}:{})})};
$("sentNotes").onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.show){sentKind=b.dataset.show;sentMore=SENT;rmNote="";render();return}
 if(b.dataset.more){const less=b.dataset.more=="0";sentMore=less?SENT:sentMore+10;rmNote="";render();if(less)$("sentNotes").scrollIntoView({block:"start"});return}
 if(b.dataset.rmask!==undefined){rmNote=b.dataset.rmask;render();return}
 const today=key(new Date()),ns=S.notes.filter(n=>n.id&&!n.gone&&(rmNote=="today"?key(new Date(n.ts))==today:n.id==rmNote)),sum=ns.reduce((a,n)=>a+(n.p||0),0),stars=b.dataset.rm=="1";
 if(stars&&S.pts<sum){toast(T`He has only ${S.pts} ★ left. Remove the note and let him keep the stars.`);return}
 rmNote="";if(!ns.length)return render();
 toast(ns.length>1?`${ns.length} notes removed`:"Note removed");dispatch("unnote",{ids:ns.map(n=>n.id),stars})};
$("payInt").onclick=()=>dispatch("interest",{week:weekKey(new Date())});
$("grads").onclick=e=>{const b=e.target.closest("[data-g]");if(!b||!sure(b,"Sure?","Tap again: this routine will no longer give stars."))return;toast(T("Graduated! This habit is now part of who he is."));dispatch("graduate",{task:b.dataset.g})};
const copy=x=>JSON.parse(JSON.stringify(x));
const onEd=e=>{const el=e.target,row=el.closest("[data-id],[data-rid]");if(!row||!el.dataset.f)return;
 const f=row.dataset.id?"tasks":"rewards",all=copy(S[f]),o=all.find(x=>x.id==(row.dataset.id||row.dataset.rid));if(!o)return;
 if(["t","time"].includes(el.dataset.f)&&!el.value.trim()){el.value=o[el.dataset.f];toast("This box can't be empty.");return}o[el.dataset.f]=el.type=="checkbox"?el.checked:el.type=="number"?Math.max(0,Math.floor(+el.value||0)):el.value;dispatch("config",{[f]:all})};
$("edTasks").addEventListener("change",onEd);$("edRewards").addEventListener("change",onEd);
$("edTasks").onclick=e=>{const b=e.target.closest("[data-del]");if(b&&sure(b,"Sure?","Tap again to delete this task."))dispatch("config",{tasks:S.tasks.filter(t=>t.id!=b.dataset.del)})};
$("edRewards").onclick=e=>{const b=e.target.closest("[data-delr]");if(b&&sure(b,"Sure?","Tap again to delete this reward."))dispatch("config",{rewards:S.rewards.filter(r=>r.id!=b.dataset.delr)})};
$("edTasks").addEventListener("click",e=>{const b=e.target.closest("[data-dw]");if(!b)return;const all=copy(S.tasks),t=all.find(x=>x.id==b.closest("[data-id]").dataset.id);if(!t)return;
 const set=new Set(dayset(t.days)),n=+b.dataset.dw;set.has(n)?set.delete(n):set.add(n);if(!set.size){toast("A task needs at least one day");return}
 const a=[...set].sort();t.days=a.length==7?"all":a.join()=="1,2,3,4,5"?"school":a.join()=="0,6"?"weekend":"w:"+a.join();b.setAttribute("aria-pressed",set.has(n));dispatch("config",{tasks:all})});
$("addT").onclick=()=>{const id=uid();dispatch("config",{tasks:[...S.tasks,{id,time:"12:00",t:"New task",area:"mind",pts:2,kind:"star",days:"all",must:false}]});edit();
 const x=document.querySelector(`#edTasks [data-id="${CSS.escape(id)}"] [data-f=t]`);x?.scrollIntoView({block:"center"});x?.focus();x?.select()};
$("addR").onclick=()=>{dispatch("config",{rewards:[...S.rewards,{id:uid(),t:"New reward",c:50}]});edit()};
$("resetAll").onclick=()=>{$("resetAsk").hidden=false};$("resetNo").onclick=()=>{$("resetAsk").hidden=true};
$("resetYes").onclick=()=>{$("resetAsk").hidden=true;toast("Fresh start");dispatch("reset")};

// ---------- PIN and modes ----------
const oldHash=v=>{let h=5381;for(const c of "gq:"+v)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
async function sha(v,salt){if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}return "x"+oldHash(salt+v)}
async function setPin(v){const pinSalt=uid()+uid(),pinH=await sha(v,pinSalt);dispatch("config",{pinSalt,pinH})}
async function checkPin(v){if(S.pinH)return (await sha(v,S.pinSalt||""))==S.pinH;if(S.pin&&oldHash(v)==S.pin){await setPin(v);return true}return false}
function remembered(){try{return localStorage.getItem("gq-parent-device")=="1"}catch(e){return false}}
function setParent(on){parent=on;gate();render();bumpIdle()}
function lock(){if(role!="local"||!hasPin())return;parent=false;gate();render();if(document.querySelector("#parent.on"))document.querySelector('[data-v=today]').click()}
function bumpIdle(){clearTimeout(idleT);if(parent&&!remembered())idleT=setTimeout(lock,5*60*1000)}
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,bumpIdle,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!remembered())lock()});
function gate(){const g=role=="local"&&hasPin()&&!parent;$("pinGate").hidden=!g;$("parentBody").hidden=g;if(g)setTimeout(()=>{if(document.querySelector("#parent.on"))$("pinIn").focus()},0)}
$("pinGate").onsubmit=async e=>{e.preventDefault();const now=Date.now();
 if(now<pinWaitUntil){$("pinErr").textContent=`Too many tries. Wait ${Math.ceil((pinWaitUntil-now)/1000)} seconds.`;return}
 if(await checkPin($("pinIn").value)){pinFails=0;$("pinIn").value="";$("pinErr").textContent="";setParent(true)}
 else{pinFails++;$("pinIn").value="";if(pinFails>=5){pinFails=0;pinWaitUntil=now+60000;$("pinErr").textContent="Too many tries. Wait 60 seconds."}else $("pinErr").textContent="Wrong PIN"}};
$("pinSave").onclick=async()=>{if(kid())return;const v=$("pinSet").value.trim();if(!/^\d{4,8}$/.test(v)){toast("Use 4 to 8 digits");return}$("pinSet").value="";parent=true;await setPin(v);toast("PIN set. Child mode is on whenever parent mode is locked.");bumpIdle()};
$("pinLock").onclick=()=>{if(!hasPin()){toast("Set a PIN first");return}lock()};
$("pinRemember").onchange=e=>{try{e.target.checked?localStorage.setItem("gq-parent-device","1"):localStorage.removeItem("gq-parent-device")}catch(x){}bumpIdle()};
$("modeBar").onclick=e=>{if(e.target.closest("#mbLock"))lock();else if(e.target.closest("#mbPar,#mbSet"))$("navParent").click()};
document.querySelector('[data-v=parent]').addEventListener("click",gate);
// ---------- backup ----------
$("bkCopy").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast("Backup copied. Paste it into Notes to keep it.")}catch(e){toast("Couldn't copy on this device")}};
$("bkLoad").onclick=()=>{try{const o=JSON.parse($("bkIn").value);if(!o||!Array.isArray(o.tasks))throw 0;$("bkIn").value="";parts(o).forEach(([type,p])=>dispatch(type,p));toast("Backup restored")}catch(e){toast("That doesn't look like a backup")}};
// ---------- install hint ----------
{const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=="MacIntel"&&navigator.maxTouchPoints>1),standalone=navigator.standalone||matchMedia("(display-mode: standalone)").matches;
 let seen=false;try{seen=localStorage.getItem("gq-install")=="1"}catch(e){}
 $("install").hidden=!(ios&&!standalone&&!seen);$("installX").onclick=()=>{$("install").hidden=true;try{localStorage.setItem("gq-install","1")}catch(e){}}}
if("serviceWorker" in navigator&&location.protocol=="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
// ---------- accounts, child codes and sync ----------
const aErr=m=>{$("aErr").hidden=!m;$("aErr").textContent=m||""};
const nice=e=>{const m=(e&&e.message)||"";return /invalid login/i.test(m)?"Email or password is wrong.":/already registered/i.test(m)?"That email already has an account. Sign in instead.":/email not confirmed/i.test(m)?"Open the confirmation email first, then sign in.":/anonymous/i.test(m)?"Child codes are not switched on yet. In Supabase, allow anonymous sign-ins.":/fetch|network|abort/i.test(m)?"No internet connection. Try again.":m||"Something went wrong."};
const tryDo=(fn,show=aErr)=>async e=>{e&&e.preventDefault&&e.preventDefault();show("");try{await fn(e)}catch(x){show(nice(x))}};
let recovering=false;
const linkErr=new URLSearchParams(location.hash.slice(1)).get("error_description");
const WHY={removed:"This device was disconnected. Ask a parent for a new code.",lost:"This device needs a new code. Ask a parent. Your stars are safe."};
const pick=who=>{$("passForm").hidden=true;$("who").hidden=!!who;$("authForm").hidden=who!="parent";$("codeForm").hidden=who!="child";aErr("")};
$("iParent").onclick=()=>pick("parent");$("iChild").onclick=()=>pick("child");
document.querySelectorAll("[data-back]").forEach(b=>b.onclick=()=>pick());
$("authForm").onsubmit=tryDo(()=>store.signIn($("aEmail").value.trim(),$("aPass").value));
$("aUp").onclick=tryDo(async()=>{if(!$("authForm").reportValidity())return;if(!$("aAgree").checked){aErr("Read the privacy page first, then tick the box above.");return}if(!await store.signUp($("aEmail").value.trim(),$("aPass").value))aErr("Check your email to confirm, then sign in.")});
$("aReset").onclick=tryDo(async()=>{const em=$("aEmail").value.trim();if(!em){aErr("Type your email first.");return}await store.reset(em);aErr("Check your email for a reset link.")});
$("passForm").onsubmit=tryDo(async()=>{await store.newPassword($("aNew").value);$("aNew").value="";recovering=false;$("auth").hidden=role!="none";toast("New password saved. Use it in the app too.")});
$("codeForm").onsubmit=tryDo(async()=>{const c=$("aCode").value.replace(/\D/g,"");if(c.length!=6){aErr("Type the 6 numbers.");return}const b=$("codeForm").querySelector("[type=submit]"),t=b.textContent;if(b.disabled)return;b.disabled=true;b.textContent="Connecting…";joined=true;try{await store.pair(c);$("aCode").value=""}finally{b.disabled=false;b.textContent=t}});
$("signOut").onclick=async()=>{const b=$("signOut");if(!b.dataset.sure){const n=await store.unsent();if(n&&!sure(b,"Sign out anyway",`${n} change${n>1?"s are":" is"} not sent yet. Go online first, or tap again to lose ${n>1?"them":"it"}.`))return}store.signOut()};
// deleting is forever, so it asks for the name, not only for a tap
const dErr=m=>{$("delErr").hidden=!m;$("delErr").textContent=m||""};
const busyBtn=(id,fn)=>$(id).onclick=tryDo(async()=>{const b=$(id);if(b.disabled)return;b.disabled=true;try{await fn()}finally{b.disabled=false}},dErr);
busyBtn("delKidGo",async()=>{const n=S.name||"";if(!childId||$("delKidIn").value.trim().toLowerCase()!=n.trim().toLowerCase()||!n){dErr(`Type the name exactly: ${n}`);return}
 await store.deleteChild(childId);$("delKidIn").value="";$("danger").open=false;toast(n+" and everything saved was deleted")});
busyBtn("delAccGo",async()=>{if($("delAccIn").value.trim()!="DELETE"){dErr("Type DELETE in capital letters.");return}
 const all=await store.deleteAccount();$("delAccIn").value="";$("danger").open=false;pick("parent");aErr(all?"Your account and everything in it was deleted.":"All children and everything saved about them was deleted. Your email sign-in could not be deleted yet. Ask the person who gave you this app to remove it.")});

const say=m=>toast(m);
$("addKid").onsubmit=tryDo(async()=>{const n=$("kName").value.trim();if(!n)return;await store.addChild(n,$("kFace").value,+$("kAge").value||7,setup.first());learn(S);$("kName").value="";say("Added "+n);if(S.setup===0)$("setup").scrollIntoView({block:"start"})},say);
$("kidList").onclick=tryDo(async e=>{const sw=e.target.closest("[data-kid]"),code=e.target.closest("[data-code]"),rm=e.target.closest("[data-dev]");
 if(sw)await store.selectChild(sw.dataset.kid);
 if(code){const c=await store.createCode(code.dataset.code);$("codeOut").hidden=false;$("codeOut").innerHTML=`On the child's device, tap <b>I'm a child</b> and type<div class="mq">${esc(c)}</div>Works once, for 10 minutes.`}
 if(rm){if(rm.dataset.sure){await store.removeDevice(rm.dataset.dev);await renderKids();say(T("Device disconnected. His stars and notes are safe."))}else{rm.dataset.sure=1;rm.textContent="Tap again to disconnect"}}},say);
let devs=[];
async function renderKids(){if(role!="parent")return;try{devs=await store.devices()}catch(e){devs=[]}drawKids()}
const dayWord=k=>{const now=new Date();return k==key(now)?"today":k==key(addD(now,-1))?"yesterday":new Date(k+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric",...(k.slice(0,4)!=now.getFullYear()?{year:"numeric"}:{})})};
// what each device said about itself is only known for the child on the screen
function drawKids(){if(role!="parent")return;
 const row=d=>{const x=d.child_id==childId?S.devices[d.user_id]:null,old=x&&x.day<key(addD(new Date(),-30));
  return `<div class="dev"><span><b>${x?esc(x.kind):"Device"}</b>${x?` <span class="tag">${x.home?"Home Screen app":"in the browser"}</span>`:""}<br><span class="tag">Connected ${dayWord(key(new Date(d.created_at)))}${x?` · last used ${dayWord(x.day)}`:d.child_id==childId?" · name shows after the app is opened on it":""}${old?" · <b>maybe an old one</b>":""}</span></span><button class="sm" data-dev="${esc(d.user_id)}">Disconnect</button></div>`};
 const h=kids.map(k=>{const mine=devs.filter(d=>d.child_id==k.id);return `<div class="req"><span><b>${esc(k.avatar)} ${esc(k.id==childId&&S.name||k.name)}</b>${k.id==childId?' <span class="tag">showing now</span>':""}<br><span class="tag">${mine.length} device${mine.length==1?"":"s"} connected</span></span><span class="row">${k.id==childId?"":`<button class="sm" data-kid="${esc(k.id)}">Show</button>`}<button class="sm go" data-code="${esc(k.id)}">Get code</button></span>${mine.map(row).join("")}</div>`}).join("")||`<p class="note">Add your child, then get a code for the child's device.</p>`;
 if($("kidList")._h!==h){$("kidList")._h=h;$("kidList").innerHTML=h}} // unchanged: a "Tap again" button keeps waiting
// on the child's device: say once a day what this device is
let me="",said="",joined=false;
function hello(){if(role!="child"||!childId||!me||document.hidden)return;const day=key(new Date()),u=navigator.userAgent,touch=navigator.maxTouchPoints>1;
 const kind=/iPhone|iPod/.test(u)?"iPhone":/iPad/.test(u)||(/Macintosh/.test(u)&&touch)?"iPad":/Android/.test(u)?(/Mobile/.test(u)?"Android phone":"Android tablet"):/CrOS/.test(u)?"Chromebook":/Windows/.test(u)?"Windows computer":/Macintosh/.test(u)?"Mac":"Device";
 const home=navigator.standalone||matchMedia("(display-mode: standalone)").matches?1:0,was=S.devices[me],now=me+childId+day;
 if(!joined&&(said==now||(was&&was.day==day&&was.kind==kind&&was.home==home)))return;said=now;joined=false;dispatch("math",{lab:"device",id:me,kind,home,day})}

function onSession(x){const was=role;
 if((x.childId||null)!==childId){off=null;lab.leave();stories.leave();world.leave()}
 role=x.role;kids=x.children||[];childId=x.childId||null;me=x.me||"";said="";parent=role=="parent"||(role=="local"&&remembered());
 if(role=="none"&&($("auth").hidden||x.why)){pick(x.why?"child":undefined);if(x.why)aErr(WHY[x.why])}$("auth").hidden=role!="none"&&!recovering;
 if(role=="none"&&linkErr&&!onSession.told){onSession.told=1;pick("parent");aErr(linkErr+". Ask for a new link with Forgot password.")}
 document.body.dataset.role=role;document.body.classList.toggle("nokid",role=="parent"&&!childId);if(role=="parent"&&!childId)$("family").open=true;
 $("acct").textContent=role=="local"?"This device only: sync is not set up.":role=="parent"?"Signed in as "+x.email+".":"";
 $("signOut").hidden=$("danger").hidden=role!="parent";
 if(role=="parent"){if(was!="parent")$("navParent").click();renderKids()}else if(document.querySelector("#parent.on,#why.on"))document.querySelector("[data-v=today]").click();
}
// the third game of the mission ticks "Math mission" on Today by itself
function missionDone(day){const t=dayTasks(S,new Date()).find(isMission);if(!t||[S.done,S.pending].some(m=>(m[day]||[]).includes(t.id)))return;dispatch("tick",{day,task:t.id,on:true});toast("Mission done! It is ticked on Today.")}
lab.init({el:$("lab"),state:()=>S,kid,tryOnly:()=>role=="parent",save:p=>{const day=key(new Date()),was=labFull(S,day);dispatch("math",p);if(kid()&&!was&&labFull(S,day))missionDone(day)},focus:id=>dispatch("focus",{id,day:key(new Date())})});
setup.init({el:$("setup"),state:()=>S,save:p=>{dispatch("config",p);learn(S);$("codeOut").hidden=false;$("codeOut").innerHTML=`<b>${esc(S.name)}'s plan is ready.</b> Next: tap <b>Get code</b> and type it on ${esc(S.name)}'s device. No device yet? You can use the app on yours.`;tab("setup","family");$("family").scrollIntoView({block:"start"})}});
stories.init({el:$("stories"),state:()=>S,kid,tryOnly:()=>role=="parent",save:p=>dispatch("math",p)});
world.init({el:$("worldBox"),state:()=>S,kid,tryOnly:()=>role=="parent",save:p=>dispatch("math",p)});
const newDay=()=>{if(!document.hidden&&key(new Date())!=shownDay)render();hello()};
setInterval(newDay,30000);document.addEventListener("visibilitychange",newDay);
render();
store.start({
 onSession,
 onRecovery(){recovering=true;$("auth").hidden=false;["who","authForm","codeForm"].forEach(x=>$(x).hidden=true);aErr("");$("passForm").hidden=false},
 onEvents(list){const snap=()=>({had:events.length,redo:Object.keys(S.redo[key(new Date())]||{}).length,note:S.notes[0]?.ts||0,ans:S.answers[0]?.ts||0,quiz:S.stump.filter(x=>x.reply!=null).length,yes:Object.values(S.done).reduce((a,x)=>a+x.length,0),won:weekStars(S,new Date())>=S.weekGoal,back:S.notes.filter(n=>n.r!=null).length,read:S.notes.filter(n=>n.seen).length,dev:JSON.stringify(S.devices)});
  const was=snap(),old=S.notes,fresh=k=>S.notes.find(n=>n[k]!=null&&!old.some(o=>o.id==n.id&&o[k]!=null));events=list;S=learn(build(events));const is=snap();
  if(role=="child"&&was.had){const a=S.answers[0];
   if(is.redo>was.redo)toast("One came back. Look for ↻ on Today.");
   else if(is.ans>was.ans)toast(a.ok?"Yes! "+a.t:"An answer about your reward is on Today.");
   else if(is.quiz>was.quiz)toast(T("✍️ Mom or Dad answered your math question. Look in the Math lab."));
   else if(is.note>was.note){toast((S.notes[0].m?"✉️ "+cheer.headline(S.notes[0])+".":"💌 "+cheer.headline(S.notes[0]))+(busy()?" Finish this first.":"")+(is.won&&!was.won?" 🏆 Weekly goal reached!":""))}
   else if(is.won&&!was.won)toast("🏆 You reached your weekly goal! "+S.treat+".");
   else if(is.yes>was.yes)toast(T("🎉 Mom or Dad said yes! You have ")+S.pts+" ★.")}
  if(role=="parent"&&was.had){if(is.back>was.back)toast(T`He answered ${whose(fresh("r"))} note. Look under Notes sent.`);else if(is.read>was.read)toast(T`He opened ${whose(fresh("seen"))} note!`)}
  if(role=="parent"&&is.dev!=was.dev)renderKids(); // a device just connected or was used
  gate();render();setTimeout(hello,0)},
 onStatus(m){$("saveState").textContent=m}
});

}
