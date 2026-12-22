import * as store from "./store.js";
{
const AREAS={mind:["Mind","var(--mind)"],body:["Body","var(--body)"],heart:["Heart","var(--heart)"],home:["Home","var(--home)"],money:["Money","var(--money)"]};
const MOODS=[["great","Great","#8fd3c7","😄"],["good","Good","#a9c6ff","🙂"],["okay","Okay","#ffe08a","😐"],["low","Low","#c9c3ff","😔"],["upset","Upset","#ffb3b5","😢"]];
// levels count good days (at most one a day), so they take about a year and cannot be farmed
const LEVELS=[["Seed",0],["Sprout",10],["Explorer",30],["Builder",60],["Trailblazer",100],["Leader",160],["Mentor",250]];
const OWN=1; // extra star for a routine a parent confirms was done without reminders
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
 ["Future you","Practise slowly and carefully. Ten good minutes beat an hour of rushing."],
 ["Coach","Chess tip: before you touch a piece, ask what their last move is attacking."],
 ["Teacher","Got a maths question wrong? Great. Now you know exactly what to practise."],
 ["Coach","Don't compare yourself to anyone else. Beat yesterday's you."],
 ["Teacher","Sleep is when your brain saves what you learned. Lights out on time is part of studying."]];
const PRAISE=["You did it even though it was boring. That's discipline.","You kept your promise to yourself.","Done. That's how habits get built.","You stuck with it. Nice effort.","Step by step. That's how it's done."];
const uid=()=>Math.random().toString(36).slice(2,9);
const T=(time,t,area,pts,kind,days="all",must=false)=>({id:uid(),time,t,area,pts,kind,days,must});
// days: "all", "school" (Mon-Fri), "weekend", or "w:1,3,5" (0 = Sunday ... 6 = Saturday)
const MWF="w:1,3,5",TTSS="w:0,2,4,6",SCHOOLNIGHT="w:0,1,2,3,4";
// A short list: about 7 or 8 a day. Routines group small steps into one tick.
const R_=(time,t,sub,area,days,must=false)=>({id:uid(),time,t,sub,area,pts:2,kind:"star",days,must});
const G_=(time,t,sub,area,days)=>({id:uid(),time,t,sub,area,pts:0,kind:"grow",days,must:false});
const TASKS=()=>[
 R_("06:45","Morning routine, then English class","Make bed · brush and wash · get dressed · ready by 7:00 · breakfast after class","home","w:1,3,5",true),
 R_("07:00","Morning routine","Make bed · brush and wash · get dressed · breakfast","home","w:0,2,4,6",true),
 R_("16:30","Homework","Then tell 3 things I learned without looking","mind","w:1,2,3,5",true),
 R_("16:30","Homework and maths homework","Then tell 3 things I learned without looking","mind","w:4",true),
 G_("17:00","Play outside","60 minutes: run, bike or ball games","body","w:0,1,5,6"),
 G_("17:15","Play outside","60 minutes: run, bike or ball games","body","w:2"),
 G_("17:30","Play outside","Run, bike or ball games","body","w:3,4"),
 G_("17:00","Chess class","Afterwards, tell one thing I learned","mind","w:3,4"),
 G_("18:00","Math Pentathlon class","","mind","w:1"),
 R_("18:30","English grammar revision","10 minutes: quiz myself on Monday's lesson","mind","w:2"),
 R_("18:30","English grammar revision","10 minutes: quiz myself on Wednesday's lesson","mind","w:4"),
 G_("18:45","Brain time","Maths sprint and 3 chess puzzles","mind","w:2,5"),
 G_("18:40","Maths sprint","10 minutes","mind","w:3"),
 R_("10:00","Help cook a meal","","home","w:6"),
 G_("15:00","Slow chess game","With Mom or Dad, then find one moment to remember","mind","w:6"),
 G_("11:00","Call or visit a grandparent","","heart","w:0"),
 G_("15:00","Brain time","Maths sprint and 3 chess puzzles","mind","w:0"),
 R_("19:00","Set or clear the table","","home","all"),
 R_("19:45","Bedtime routine","Bath · brush teeth · pyjamas · bag ready · lights out on time","body","all",true),
 G_("20:30","Kind act and 3 good things","Tell Mom or Dad","heart","all")];
const REWARDS=()=>[["Pick tonight's dinner",40],["Stay at the park 30 min longer",50],["Board game night, my pick",60],["Library or bookshop trip",100],["New puzzle or chess book",150],["Friend over to play",150],["Day out with Mom or Dad",300],["Big Lego or puzzle set fund",800]].map(([t,c])=>({id:uid(),t,c}));
const OLD_TASKS=new Set(["Bath, brush teeth, pyjamas", "Breakfast with family, no screens", "Brush teeth, wash, get dressed", "Call or visit a grandparent", "Chess class", "Chess review: write one thing I learned in class", "Chess: 3 puzzles with the thinking card", "English grammar class: ready on time", "English grammar revision: quiz myself on Monday's lesson, 15 min", "English grammar revision: quiz myself on Wednesday's lesson, 15 min", "Help cook a meal", "Homework, then tell 3 things I learned without looking", "Learn something new: project, museum or nature", "Lights out", "Math Pentathlon class", "Maths homework", "Maths sprint, 10 min", "New task", "One kind act", "Pack school bag and clothes for tomorrow", "Play outside: park, bike or sport, 60 min", "Play outside: run, bike, ball games", "Play outside: run, bike, ball games, 60 min", "Read in bed, my choice", "Set or clear the table", "Share 3 good things from today", "Slow chess game with Mom or Dad, then review", "Snack and free play, my choice", "Wake up and make my bed", "Practise my hard thing, 20 min, one focus", "Screens off, pack bag for tomorrow", "My house job (dishes, laundry, plants)", "Practise a skill: music, art, coding, 20 min", "One house job (dishes, laundry, plants)"]);
const OLD_REWARDS=new Set([...REWARDS().map(r=>r.t),"30 min game or screen time","Choose the family movie","Stay up 30 min on Friday","New book of my choice","Big toy or game fund"]);
const DEF=()=>({v:5,name:"",age:7,bed:"20:40",wake:"06:45",scrS:10,scrW:60,scrDay:6,pts:0,save:0,give:0,good:{},
 tasks:TASKS(),rewards:REWARDS(),done:{},own:{},ownAsk:{},mood:{},log:[],refl:{},goals:{},hard:{what:"Chess",until:"",focus:"Use the thinking card before every move"},notes:[],req:[],intWeek:"",weekPaid:{},math:{},chess:[],xpDay:{}});
function migrate(o){
 if(!o||typeof o!="object")return DEF();
 if((o.v||1)>=5)return Object.assign(DEF(),o);
 const n=DEF();
 ["name","age","bed","wake","scrS","scrW","scrDay","pts","save","give","done","own","mood","log","refl","goals","hard","notes","req","intWeek","weekPaid","math","chess","pin","pinH","pinSalt"].forEach(f=>{if(o[f]!=null)n[f]=o[f]});
 if(n.name=="Champion")n.name="";
 // days already earned stay earned, judged against the list he had then
 Object.entries(o.done||{}).forEach(([k,ids])=>{const d=new Date(k+"T12:00"),ts=(o.tasks||[]).filter(t=>onDay(t,d));if(ts.length&&ts.filter(t=>ids.includes(t.id)).length/ts.length>=.8)n.good[k]=1});
 (o.tasks||[]).forEach(t=>{if(!OLD_TASKS.has(t.t))n.tasks.push({...t,pts:t.kind=="star"?2:0})});
 (o.rewards||[]).forEach(r=>{if(!OLD_REWARDS.has(r.t))n.rewards.push(r)});
 return n;
}

let S=DEF(),db=null,ready=false,cur=new Date(),timer;
let parent=false,pinFails=0,pinWaitUntil=0,idleT;
const hasPin=()=>!!(S.pinH||S.pin);
const kid=()=>hasPin()&&!parent;
const isTodayK=k=>k==key(new Date());
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>addD(d,-((d.getDay()+6)%7));
const weekKey=d=>key(monday(d));
const isWk=d=>d.getDay()==0||d.getDay()==6;
const dayset=v=>v=="all"?[0,1,2,3,4,5,6]:v=="school"?[1,2,3,4,5]:v=="weekend"?[0,6]:String(v||"").startsWith("w:")?String(v).slice(2).split(",").filter(x=>x!=="").map(Number):[0,1,2,3,4,5,6];
const onDay=(t,d)=>dayset(t.days).includes(d.getDay());
const DAYL=[[1,"M","Monday"],[2,"T","Tuesday"],[3,"W","Wednesday"],[4,"T","Thursday"],[5,"F","Friday"],[6,"S","Saturday"],[0,"S","Sunday"]];
const dayTasks=d=>S.tasks.filter(t=>onDay(t,d)).sort((a,b)=>a.time.localeCompare(b.time));
const toast=m=>{const e=$("toast");e.textContent=m;e.classList.add("on");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("on"),2600)};
const nm=()=>S.name||"Your";

function addLog(t,p,unit="★"){S.log.unshift({ts:Date.now(),t,p,u:unit});S.log=S.log.slice(0,200)}
function flush(){if(timer){clearTimeout(timer);timer=null;store.save(JSON.parse(JSON.stringify(S))).catch(()=>{})}}
addEventListener("pagehide",flush);document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
function save(){render();if(!ready)return;clearTimeout(timer);$("saveState").textContent="Saving…";timer=setTimeout(()=>{timer=null;
 store.save(JSON.parse(JSON.stringify(S))).then(()=>{$("saveState").textContent=store.cloud?"Saved and synced.":"Saved on this device."}).catch(e=>{$("saveState").textContent="Could not save: "+e.message});
 if(store.cloud&&!navigator.onLine)$("saveState").textContent="Saved on this device. Will sync when online."},400)}

function dayOk(d){const ts=dayTasks(d);if(!ts.length)return false;const dn=S.done[key(d)]||[];return ts.filter(t=>dn.includes(t.id)).length/ts.length>=.8}
function goodDays(d){let n=0;const m=monday(d);for(let i=0;i<7;i++)if(S.good[key(addD(m,i))])n++;return n}
const goodTotal=()=>Object.keys(S.good).length;
function updateGood(d){const k=key(d);if(dayOk(d))S.good[k]=1;else delete S.good[k];
 const wk=weekKey(d);if(goodDays(d)>=5&&!S.weekPaid[wk]){S.weekPaid[wk]=1;S.pts+=10;addLog("Great week: 5 good days",10);toast("Great week! 5 good days, +10 ★")}}
function level(){let i=0,g=goodTotal();LEVELS.forEach((l,j)=>{if(g>=l[1])i=j});return i}
function mustDone(d){const cut=minus60(S.bed),ms=dayTasks(d).filter(t=>t.must&&t.time<cut),dn=S.done[key(d)]||[];return [ms.filter(t=>dn.includes(t.id)).length,ms.length]}
function rate(t){let sch=0,dn=0,ow=0;for(let i=1;i<=42;i++){const x=addD(new Date(),-i);if(!onDay(t,x))continue;sch++;if((S.done[key(x)]||[]).includes(t.id))dn++;if((S.own[key(x)]||[]).includes(t.id))ow++}return [dn,sch,ow]}
function ownWeek(){let d=0,o=0;const m=monday(new Date());for(let i=0;i<7;i++){const x=addD(m,i);if(x>new Date())break;const k=key(x),dn=S.done[k]||[],ow=S.own[k]||[];S.tasks.forEach(t=>{if(t.kind=="star"&&dn.includes(t.id)){d++;if(ow.includes(t.id))o++}})}return [o,d]}
function sleepNeed(a){return a<=5?[10,13]:a<=12?[9,12]:[8,10]}
const fmt12=v=>{const [h,m]=String(v||"0:0").split(":").map(Number),ap=h<12?"AM":"PM";return ((h%12)||12)+":"+String(m||0).padStart(2,"0")+" "+ap};
const minus60=v=>{const [h,m]=String(v||"0:0").split(":").map(Number);const t=((h*60+m-60)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
function sleepHrs(){const [bh,bm]=S.bed.split(":").map(Number),[wh,wm]=S.wake.split(":").map(Number);let m=(wh*60+wm)-(bh*60+bm);if(m<=0)m+=1440;return m/60}

function hill(){
 const li=level(),n=LEVELS.length,next=LEVELS[li+1],g=goodTotal(),frac=next?(g-LEVELS[li][1])/(next[1]-LEVELS[li][1]):0;
 const pts=LEVELS.map((l,i)=>[60+i*(880/(n-1)),205-i*26]);
 const p=pts[li],q=pts[Math.min(li+1,n-1)],me=[p[0]+(q[0]-p[0])*frac,p[1]+(q[1]-p[1])*frac];
 $("hill").innerHTML=`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2ff"/><stop offset="1" stop-color="#cfe2ff"/></linearGradient></defs>
 <rect width="1000" height="240" fill="url(#g)"/><circle cx="880" cy="52" r="30" fill="#ffc93c"/>
 <path d="M0 240 L140 120 L250 190 L420 70 L560 170 L760 30 L1000 160 L1000 240Z" fill="#9cc0f7"/>
 <path d="M760 30 L700 78 L730 70 L760 90 L790 68 L815 80Z" fill="#fff"/>
 <path d="M0 240 C200 200 300 230 500 190 C700 150 800 180 1000 120 L1000 240Z" fill="#3f7be0"/>
 <path d="M0 240 C220 225 420 240 600 215 C780 190 880 210 1000 190 L1000 240Z" fill="#2557c2"/>
 <path d="M${pts.map(x=>x.join(" ")).join(" L")}" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" fill="none"/>
 ${pts.map((x,i)=>`<g transform="translate(${x[0]} ${x[1]})"><line y1="0" y2="-34" stroke="#17203a" stroke-width="3"/><path d="M0 -34 L26 -27 L0 -20Z" fill="${i<=li?"#ff5a5f":"#fff"}"/><circle r="7" fill="${i<=li?"#ffc93c":"#fff"}" stroke="#17203a" stroke-width="2"/><text y="24" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="17" fill="#fff">${LEVELS[i][0]}</text></g>`).join("")}
 <g transform="translate(${me[0]} ${me[1]-14})"><ellipse cy="14" rx="14" ry="4" fill="#17203a" opacity=".3"/><rect x="-9" y="-6" width="18" height="20" rx="7" fill="#ff7a2f"/><circle cy="-15" r="10" fill="#f5c9a0"/><path d="M-10 -18 Q0 -30 10 -18Z" fill="#17203a"/></g>`;
 $("lvlTxt").textContent=next?`${next[1]-g} good ${next[1]-g==1?"day":"days"} to ${next[0]}. Only race your past self.`:"Top of the mountain. Now help someone else climb.";
}

function render(){
 const d=cur,k=key(d),dn=S.done[k]||[],ow2=S.own[k]||[],ts=dayTasks(d),now=new Date(),isToday=k==key(now);
 $("hi").textContent=S.name?S.name+"'s Growth Quest":"Growth Quest";
 $("sPts").textContent=S.pts;$("sGood").textContent=goodDays(now)+"/5";const [ow,od]=ownWeek();$("sLvl").textContent=LEVELS[level()][0];
 hill();
 const v=VOICES[Math.floor((now-now.getTimezoneOffset()*6e4)/864e5)%VOICES.length];
 $("coach").innerHTML=`<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#fff"/><circle cx="17" cy="20" r="3" fill="#17203a"/><circle cx="31" cy="20" r="3" fill="#17203a"/><path d="M14 29 Q24 38 34 29" stroke="#17203a" stroke-width="3" fill="none" stroke-linecap="round"/></svg><div><b>${esc(v[0])} says</b><p>${esc(v[1])}</p></div>`;
 const recent=S.notes.filter(n=>now-n.ts<7*864e5).slice(0,2);
 $("notes").hidden=!recent.length;
 $("notes").innerHTML=`<b>A note from Mom & Dad</b>`+recent.map(n=>`<p>${esc(n.t)}</p>`).join("");
 const md=S.mood[k];
 $("moods").innerHTML=MOODS.map(m=>`<button class="sm${md==m[0]?" on":""}" data-m="${m[0]}" aria-pressed="${md==m[0]}"><i aria-hidden="true">${m[3]}</i>${m[1]}</button>`).join("");
 $("moodNote").textContent=md=="low"||md=="upset"?"Thanks for telling. Try the calm steps below, then talk with Mom or Dad.":"All feelings are OK. Naming them helps you handle them.";
 const [mdn,mall]=mustDone(d),open=mdn>=mall,big=d.getDay()==+S.scrDay,mins=big?S.scrW:S.scrS;
 $("screens").className="screens"+(open?" open":"");
 $("screens").innerHTML=open?`<b>${big?"Screen day: "+esc(mins)+" min unlocked":"Up to "+esc(mins)+" min if needed"}</b><span>Must-dos finished. Enjoy, and screens off by ${esc(fmt12(minus60(S.bed)))}.</span>`:`<b>Screens: ${mdn} of ${mall} must-dos done</b><span>First the must-dos, then ${big?"screen day: "+esc(mins)+" min":"up to "+esc(mins)+" min if needed"}.</span>`;
 $("dayTitle").textContent=isToday?"Today":d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
 const doneT=ts.filter(t=>dn.includes(t.id));
 const need=Math.ceil(ts.length*.8);$("dayDone").textContent=`${doneT.length} of ${ts.length} done`;
 $("dayPts").textContent=S.good[k]?"Good day ✓":ts.length?`${Math.max(0,need-doneT.length)} more for a good day`:"";
 $("dayBar").style.width=(ts.length?doneT.length/ts.length*100:0)+"%";
 $("nextD").disabled=isToday;
 $("ownLine").textContent=od?`On my own this week: ${ow} of ${od} routines without a reminder.`:"Did a routine without a reminder? Tap \"I did it myself\" for a bonus star.";
 const asked=S.ownAsk[k]||[];let grp="";
 $("tasks").innerHTML=ts.map(t=>{const on=dn.includes(t.id),a=AREAS[t.area]||AREAS.mind,st=t.kind=="star",mine=ow2.includes(t.id),wait=asked.includes(t.id);
  const g=t.time<"12:00"?"Morning":t.time<"18:30"?(isWk(d)?"Afternoon":"After school"):"Evening",head=g!=grp?`<li class="grp">${g}</li>`:"";grp=g;
  const chip=on&&st?`<br><button class="own${mine?" on":""}" data-o="${esc(t.id)}" aria-pressed="${mine||wait}">${mine?"✓ On my own +"+OWN:wait?"Waiting for Mom or Dad":"I did it myself +"+OWN}</button>`:"";
  return head+`<li class="task${on?" done":""}" style="--c:${a[1]}"><time>${esc(fmt12(t.time).slice(0,-3))}<small>${fmt12(t.time).slice(-2)}</small></time><button class="tick" data-t="${esc(t.id)}" aria-pressed="${on}" aria-disabled="${kid()&&!isToday}" aria-label="Done: ${esc(t.t)}">${on?"✓":""}</button><div><div class="tx">${esc(t.t)}</div>${t.sub?`<div class="tag">${esc(t.sub)}</div>`:""}${t.must?'<span class="must">must-do</span>':""}${chip}</div><span class="pt star">${st?"+"+esc(t.pts)+" ★":""}</span></li>`}).join("")||`<li class="note">No tasks for this day. Add some in Parent settings.</li>`;
 // jars
 $("jSpend").textContent=S.pts;$("jSave").textContent=S.save;$("jGive").textContent=S.give;$("useGive").disabled=S.give<100;
 $("pending").innerHTML=S.req.length?`<h2>Waiting for Mom or Dad</h2>`+S.req.map(q=>`<div class="req"><span>${esc(q.t)}${q.type=="reward"?" · "+esc(q.c)+" ★ held":""}</span>${q.type=="reward"?`<button class="sm" data-cancel="${esc(q.id)}">Cancel</button>`:""}</div>`).join(""):"";
 const claims=Object.entries(S.ownAsk).flatMap(([day,ids])=>ids.map(id=>({day,id,t:S.tasks.find(x=>x.id==id)}))).filter(c=>c.t);
 $("approvals").innerHTML=`<h2>Waiting for you</h2>`+claims.map(c=>`<div class="req"><span><b>Did it without a reminder? ${esc(c.t.t)}</b><br><span class="tag">${new Date(c.day+"T12:00").toLocaleDateString(undefined,{weekday:"long"})} · +${OWN} star if yes</span></span><span class="row"><button class="sm go" data-own="${esc(c.id)}" data-day="${c.day}" data-yes="1">Yes</button><button class="sm" data-own="${esc(c.id)}" data-day="${c.day}">No</button></span></div>`).join("")+(S.req.length?S.req.map(q=>`<div class="req"><span><b>${esc(q.t)}</b><br><span class="tag">${q.type=="reward"?esc(q.c)+" stars, already held · ":""}${new Date(q.ts).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true})}</span></span><span class="row"><button class="sm go" data-ok="${esc(q.id)}">Yes</button><button class="sm" data-no="${esc(q.id)}">Not yet</button></span></div>`).join(""):claims.length?"":`<p class="note" style="margin:0">Nothing waiting. Reward requests, save-jar requests and \"I did it myself\" claims show here.</p>`);
 $("navParent").innerHTML="Parent settings"+(S.req.length+claims.length?`<span class="badge">${S.req.length+claims.length}</span>`:"");
 const mb=$("modeBar");mb.className=!hasPin()?"off":parent?"par":"kid";
 mb.innerHTML=!hasPin()?`<span>Child mode is off: anyone can change everything.</span><button class="sm" id="mbSet">Set a parent PIN</button>`:parent?`<span>Parent mode</span><button class="sm" id="mbLock">Lock (child mode)</button>`:`<span>${esc(S.name||"Explorer")}'s mode</span><button class="sm" id="mbPar">Parent</button>`;
 $("pinRemember").checked=remembered();
 $("rewards").innerHTML=S.rewards.map(r=>`<div class="item"><b>${esc(r.t)}</b><div class="row" style="justify-content:space-between"><span class="cost">${esc(r.c)} ★</span><button class="sm ${S.pts>=r.c?"go":""}" data-r="${esc(r.id)}" ${S.pts>=r.c?"":"disabled"}>${S.pts>=r.c?(kid()?"Ask for it":"Get it"):"Need "+(r.c-S.pts)}</button></div></div>`).join("");
 // growth
 const wk={mind:0,body:0,heart:0,home:0,money:0};
 for(let i=0;i<7;i++){const x=addD(now,-i),dd=S.done[key(x)]||[];S.tasks.forEach(t=>{if(dd.includes(t.id))wk[t.area]=(wk[t.area]||0)+1})}
 wk.money=S.log.filter(l=>now-l.ts<7*864e5&&/save jar|give jar/i.test(l.t)&&l.p<0).length;
 const mx=Math.max(7,...Object.values(wk));
 $("areas").innerHTML=Object.entries(AREAS).map(([k2,a])=>`<div class="bar3" style="--c:${a[1]}"><span>${a[0]}</span><div class="bar"><i style="width:${wk[k2]/mx*100}%"></i></div><b>${wk[k2]}</b></div>`).join("");
 $("moodWeek").innerHTML=Array.from({length:7},(_,i)=>{const x=addD(monday(now),i),m=MOODS.find(z=>z[0]==S.mood[key(x)]);return `<div><i aria-hidden="true">${m?m[3]:""}</i>${x.toLocaleDateString(undefined,{weekday:"short"})}<br>${m?m[1]:"–"}</div>`}).join("");
 $("levels").innerHTML=LEVELS.map((l,i)=>`<div class="bar3" style="--c:${i<=level()?"var(--coral)":"var(--line)"}"><span>${l[0]}</span><div class="bar"><i style="width:${Math.min(100,goodTotal()/Math.max(1,l[1])*100)}%"></i></div><b>${l[1]}</b></div>`).join("");
 $("log").innerHTML=S.log.map(l=>`<li><span>${esc(l.t)}<br><span class="tag">${new Date(l.ts).toLocaleString(undefined,{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true})}</span></span><span class="p ${l.p<0?"neg":""}">${l.p?(l.p>0?"+":"")+esc(l.p)+" "+esc(l.u||"★"):""}</span></li>`).join("")||`<li class="note">Stars and notes show here.</li>`;
 const wkk=weekKey(now),r=S.refl[wkk]||{},g=S.goals[wkk]||{};
 $("weekLbl").textContent="Week of "+new Date(wkk+"T12:00").toLocaleDateString(undefined,{month:"long",day:"numeric"});
 const fill=(id,val)=>{const e=$(id);if(document.activeElement!==e)e.value=val??""};
 ["r1","r2","r3","r4"].forEach((id,i)=>fill(id,r["a"+i]));
 fill("gGoal",g.goal);fill("gWhen",g.when);fill("gThen",g.then);$("goalDone").checked=!!g.done;
 fill("hWhat",S.hard.what);fill("hUntil",S.hard.until);fill("hFocus",S.hard.focus);
 // parent
 fill("pName",S.name);fill("pAge",S.age);fill("pBed",S.bed);fill("pWake",S.wake);fill("pScrS",S.scrS);fill("pScrW",S.scrW);fill("pScrD",S.scrDay);
 const [lo,hi]=sleepNeed(+S.age||9),h=sleepHrs();
 $("sleepChk").innerHTML=`<div class="${h<lo?"warn":"ok"}">${h.toFixed(1)} hours of sleep. Recommended at age ${esc(S.age)}: ${lo}–${hi} hours.${h<lo?" Try an earlier lights out.":""}</div>`;
 $("intNote").textContent=S.intWeek==wkk?"Interest already paid this week.":`This week's interest: ${Math.ceil(S.save*.1)} stars.`;
 $("payInt").disabled=S.intWeek==wkk||S.save<1;
 const t2own=t=>rate(t)[2];const ready6=S.tasks.filter(t=>t.kind=="star").map(t=>[t,rate(t)]).filter(([t,[a,b,o]])=>b>=20&&a/b>=.9&&o/b>=.8);
 $("grads").innerHTML=ready6.map(([t,[a,b]])=>`<div class="grad row" style="justify-content:space-between"><span><b>${esc(t.t)}</b><br>done ${a} of ${b} days in the last 6 weeks, ${t2own(t)} on his own</span><button class="sm" data-g="${esc(t.id)}">Graduate</button></div>`).join("")||`<p class="note" style="margin-top:0">None yet. Routines appear here after 6 weeks of being done on 90% of days.</p>`;
 renderChess();renderMath();
 edit();
}

function edit(){
 const f=document.activeElement;if(f&&f.closest&&(f.closest("#edTasks")||f.closest("#edRewards")))return;
 const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${k==v?" selected":""}>${l}</option>`).join("");
 $("edTasks").innerHTML=S.tasks.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(t=>`<div class="ed" data-id="${esc(t.id)}"><input type="time" data-f="time" value="${esc(t.time)}" aria-label="Time"><input class="wide" data-f="t" value="${esc(t.t)}" aria-label="Task"><select data-f="area" aria-label="Area">${opt(Object.fromEntries(Object.entries(AREAS).map(([k,a])=>[k,a[0]])),t.area)}</select><select data-f="kind" aria-label="Type">${opt({star:"★ Stars",grow:"No stars"},t.kind)}</select><input type="number" data-f="pts" value="${esc(t.pts)}" aria-label="Points"><div class="dw" role="group" aria-label="Days">${DAYL.map(([n,l,f])=>`<button type="button" data-dw="${n}" aria-pressed="${dayset(t.days).includes(n)}" aria-label="${f}">${l}</button>`).join("")}</div><label class="mk"><input type="checkbox" data-f="must" ${t.must?"checked":""} aria-label="Must-do"> must</label><button data-del="${esc(t.id)}" aria-label="Delete task">✕</button></div>`).join("");
 $("edRewards").innerHTML=S.rewards.map(r=>`<div class="ed r" data-rid="${esc(r.id)}"><input data-f="t" value="${esc(r.t)}" aria-label="Reward"><input type="number" data-f="c" value="${esc(r.c)}" aria-label="Cost"><button data-delr="${esc(r.id)}" aria-label="Delete reward">✕</button></div>`).join("");
}

const R=[
 ["Expected rewards for activities a child already enjoys tend to lower his own interest in them later.","Deci, Koestner & Ryan 1999, meta-analysis of 128 studies; Lepper, Greene & Nisbett 1973","Reading, practice, play and kindness earn no stars","strong"],
 ["Rewarding young children for helping made them help less afterwards.","Warneken & Tomasello 2008","Kindness is never paid; parents write an \"I noticed\" note instead","moderate"],
 ["Token systems reliably improve routines when rewards are immediate, consistent and reachable, then faded out.","Kazdin, Parent Management Training research","Stars for routines and study chores only; habits graduate after 6 weeks","strong"],
 ["New habits took a median of about 66 days to become automatic (range 18–254). Missing a single day didn't derail them.","Lally et al. 2010","Graduation rule; a good week is 5 of 7 good days instead of a fragile streak","moderate"],
 ["Praising effort and strategy (\"you tried a new way\") leads to more persistence after failure than praising ability (\"you're smart\").","Mueller & Dweck 1998; Cimpian et al. 2007; Gunderson et al. 2013","Messages and notes praise process; the app never calls him smart or a champion","moderate"],
 ["Growth-mindset lessons have small average effects on grades, larger for struggling students. How parents react to failure shapes children's mindset more than parents' own beliefs.","Sisk et al. 2018 meta-analysis; Yeager et al. 2019; Haimovitz & Dweck 2016","\"Best mistake\" in the Sunday talk; parents treat failure as learning","mixed"],
 ["Grit predicts success only modestly and overlaps with conscientiousness. Sticking with a chosen challenge is still a trainable skill.","Credé, Tynan & Harms 2017 meta-analysis; Duckworth's family \"hard thing\" rule","He picks one hard thing and keeps it until a set date","mixed"],
 ["Focused practice with a specific goal and feedback matters, but explains only part of skill (about 18–26% in sport, music and games).","Macnamara, Hambrick & Oswald 2014","Practice has one focus per week; enjoyment and rest also count","moderate"],
 ["Children are most motivated when they feel autonomy, competence and connection.","Ryan & Deci 2000; Grolnick, autonomy-supportive parenting","He sets his goal, picks his hard thing and rewards, and checks in on feelings","strong"],
 ["Warm parenting with clear, explained rules is linked to better grades, behaviour and wellbeing than harsh or permissive styles.","Baumrind; Pinquart 2016–2017 meta-analyses","No star fines or shaming; routines are clear, praise is warm","strong"],
 ["\"When X happens, I will do Y\" plans strongly improve follow-through (effect size about 0.65).","Gollwitzer & Sheeran 2006 meta-analysis","Weekly goal is written as a when–then plan","strong"],
 ["Testing yourself and spreading out study beat re-reading for long-term learning.","Dunlosky et al. 2013","Homework ends with saying 3 things learned without looking","strong"],
 ["Children 6–12 need 9–12 hours of sleep; teens 13–18 need 8–10.","American Academy of Sleep Medicine, Paruthi et al. 2016","Sleep check in Parent settings; lights out 8:40 PM gives about 10 hours","strong"],
 ["Children 5–17 should average 60 minutes a day of moderate to vigorous activity.","World Health Organization 2020","A daily play-outside slot; aim for 60 minutes across the day","strong"],
 ["Unstructured free play builds creativity, problem solving and stress control.","Ginsburg 2007 and Yogman et al. 2018, American Academy of Pediatrics","Protected free play time after school","moderate"],
 ["Parents who name and accept children's emotions raise kids with better emotional control.","Gottman 1997; Havighurst et al. 2010, Tuning in to Kids trial","Daily feelings check-in; parents see the week","moderate"],
 ["Children aged 9–11 who did 3 kind acts a week became better liked by classmates. Gratitude lists raised young teens' wellbeing a little.","Layous et al. 2012; Froh et al. 2008","Daily kind act and 3 good things, unpaid","moderate"],
 ["The famous marshmallow test link to later success shrank a lot in a larger replication.","Watts, Duncan & Quan 2018","Save jar teaches money skills, not \"willpower\"","mixed"],
 ["Using a food as a reward made children like it more. Using screens as the prize likely raises their pull the same way.","Birch et al. 1980, applied by reasoning","Screens aren't bought; a fixed allowance unlocks after must-dos (\"first, then\")","reasoned"],
 ["Children praised with inflated words (\"incredibly good!\") avoided challenges afterwards, especially those with low self-esteem. Parents' overvaluation predicted later narcissism.","Brummelman et al. 2014 and 2015","Notes and messages are specific and honest, never inflated","moderate"],
 ["Love that seems to depend on performance makes children's self-worth fragile and raises resentment.","Assor, Roth & Deci 2004","Love is unconditional; feedback on work is honest. No stars taken away","moderate"],
 ["Reacting to tantrums by giving in teaches that crying works; calm attention to calm behaviour reduces outbursts.","Kazdin, Parent Management Training","Plan: stay warm, don't change the answer, praise him once calm","strong"],
 ["Teaching children to talk themselves through steps reduced impulsive mistakes.","Meichenbaum & Goodman 1971","Chess thinking card before every move","moderate"],
 ["Serious study of positions and games predicted chess skill better than just playing.","Charness et al. 2005","Daily puzzles, slow games, a review after each game","moderate"],
 ["Chess doesn't reliably make children better at maths or school in general.","Sala & Gobet 2016 and 2017 meta-analyses","Chess and maths are practised separately, each for its own sake","strong"],
 ["Mixed practice of different problem types beat practising one type at a time on later tests.","Rohrer, Dedrick & Stershic 2015","Mixed maths sprint; misses come back for a second try","moderate"],
 ["Playing simple number board games improved young children's number sense.","Siegler & Ramani 2008","Family maths games in the plan","moderate"],
 ["When maths-anxious parents help a lot with homework, children learn less and become more anxious.","Maloney et al. 2015","Plan: never say \"I'm bad at maths\"; keep help calm and short","moderate"],
 ["Teaching children to plan, monitor and check their own work gives large learning gains.","Education Endowment Foundation toolkit, metacognition","He checks his own work before asking for praise","moderate"],
 ["Reminders that fade gradually help children take over routines.","Prompt-fading and self-management research","3-stage reminder plan and a parent-confirmed \"on my own\" star","reasoned"],
 ["A climate of personal improvement, rather than beating others, goes with more enjoyment and less anxiety in young athletes.","Ames 1992; Harwood et al. 2015 review","Only his own progress is shown; no rankings","moderate"]];
const EVC={strong:"#8fd3c7",moderate:"#a9c6ff",mixed:"#ffe08a",reasoned:"#ffb3b5"};
$("rtab").innerHTML=R.map(r=>`<tr><td>${r[0]}</td><td class="src">${r[1]}</td><td>${r[2]}</td><td><span class="ev" style="--c:${EVC[r[3]]}">${r[3]}</span></td></tr>`).join("");
const IDEAS=[
 ["Catch him doing well","Aim for many more positive comments than corrections. Describe the act: \"You put your shoes away without being asked.\""],
 ["Calm, short consequences","When rules break, use a calm, brief, related consequence, then reconnect. Don't take away stars he's earned."],
 ["Talk about mistakes at dinner","Share your own mistake of the day first. Ask \"What did you try? What will you try next?\""],
 ["15 minutes of his time","Daily one-on-one play that he leads: no phone, no teaching, no correcting."],
 ["Plan with him, not for him","Build the schedule together and let him choose the order of evening tasks."],
 ["When he wants a yes","Feeling, process, truth: \"You hoped it was right. I like how you tried. This bit isn't right yet; let's find it.\" Don't give in to tears."],
 ["Fade the stars","When a routine graduates, praise it and move on. The goal is \"this is who I am\", not \"what do I get\"."],
 ["Model it","Read where he can see you, put your phone away at meals, apologise when you're wrong."],
 ["Protect the basics","Sleep, active play, family meals and free time come before extra classes."],
 ["Notice his feelings","If he picks low or upset, listen first: \"That sounds hard. Tell me more.\" Problem-solve only afterwards."]];
$("ideas").innerHTML=IDEAS.map(i=>`<div><h3>${i[0]}</h3><p>${i[1]}</p></div>`).join("");

document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id==b.dataset.v));edit()});
$("prevD").onclick=()=>{cur=addD(cur,-1);render()};$("nextD").onclick=()=>{cur=addD(cur,1);render()};$("todayD").onclick=()=>{cur=new Date();render()};
$("moods").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=key(cur);S.mood[k]=S.mood[k]==b.dataset.m?undefined:b.dataset.m;if(!S.mood[k])delete S.mood[k];save()};
$("tasks").onclick=e=>{if(kid()&&!isTodayK(key(cur))&&e.target.closest("[data-o],[data-t]")){toast("Only today's tasks can be ticked. Ask Mom or Dad to fix other days.");return}
 const k=key(cur),ob=e.target.closest("[data-o]"),b=e.target.closest("[data-t]");
 const t=S.tasks.find(x=>x.id==(ob?ob.dataset.o:b&&b.dataset.t));if(!t)return;
 const own=S.own[k]=S.own[k]||[],ask=S.ownAsk[k]=S.ownAsk[k]||[],mine=own.includes(t.id);
 const used=()=>toast("Those stars are already used, so this stays ticked.");
 if(ob){
  if(kid()){if(mine)return;const j=ask.indexOf(t.id);if(j<0){ask.push(t.id);toast("Mom or Dad will check. Well done for trying.")}else ask.splice(j,1)}
  else if(mine){if(S.pts<OWN)return used();own.splice(own.indexOf(t.id),1);S.pts-=OWN;addLog("Removed bonus: "+t.t,-OWN)}
  else confirmOwn(t,k);
 }else{
  const dn=S.done[k]=S.done[k]||[],i=dn.indexOf(t.id),p=t.kind=="star"?+t.pts:0;
  if(i<0){dn.push(t.id);S.pts+=p;addLog(t.t,p);toast(PRAISE[Math.floor(Math.random()*PRAISE.length)])}
  else{const back=p+(mine?OWN:0);if(S.pts<back)return used();dn.splice(i,1);S.pts-=back;addLog("Undo: "+t.t,-back);
   if(mine)own.splice(own.indexOf(t.id),1);const j=ask.indexOf(t.id);if(j>=0)ask.splice(j,1)}
  updateGood(cur);
 }
 if(!ask.length)delete S.ownAsk[k];
 save()};
function confirmOwn(t,k){const own=S.own[k]=S.own[k]||[],ask=S.ownAsk[k]||[],j=ask.indexOf(t.id);if(j>=0)ask.splice(j,1);if(!ask.length)delete S.ownAsk[k];
 if(!own.includes(t.id)){own.push(t.id);S.pts+=OWN;addLog("On my own: "+t.t,OWN);toast("Nobody had to remind you. That's being responsible.")}}
$("usedCalm").onclick=()=>{addLog("Used my calm steps",0);toast("You calmed yourself down. That's a big-kid skill.");save()};
$("rewards").onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;const r=S.rewards.find(x=>x.id==b.dataset.r);if(!r||S.pts<r.c)return;S.pts-=r.c;
 if(kid()){S.req.push({id:uid(),type:"reward",t:r.t,c:+r.c,ts:Date.now()});addLog("Asked for: "+r.t+" (stars held)",-r.c);toast("Asked! Mom or Dad will say yes or not yet.")}
 else{addLog("Reward: "+r.t,-r.c);toast("Enjoy: "+r.t)}save()};
function decide(id,ok){if(kid())return;const i=S.req.findIndex(x=>x.id==id);if(i<0)return;const q=S.req[i];S.req.splice(i,1);
 if(q.type=="reward"){if(ok){addLog("Reward approved: "+q.t,0);toast("Approved: "+q.t)}else{S.pts+=q.c;addLog("Not yet: "+q.t+" (stars back)",q.c);toast("Stars returned")}}
 if(q.type=="withdraw"){if(ok){const a=Math.min(q.c,S.save);S.save-=a;S.pts+=a;addLog("Took from save jar",a);toast("Moved "+a+" stars")}else{addLog("Save jar: not this time",0);toast("Kept in the save jar")}}
 save()}
$("approvals").onclick=e=>{if(kid())return;const o=e.target.closest("[data-own]");if(o){const k=o.dataset.day,t=S.tasks.find(x=>x.id==o.dataset.own);
 if(o.dataset.yes&&t)confirmOwn(t,k);else{S.ownAsk[k]=(S.ownAsk[k]||[]).filter(x=>x!=o.dataset.own);if(!S.ownAsk[k].length)delete S.ownAsk[k]}save();return}
 const b=e.target.closest("[data-ok],[data-no]");if(!b)return;decide(b.dataset.ok||b.dataset.no,!!b.dataset.ok)};
$("pending").onclick=e=>{const b=e.target.closest("[data-cancel]");if(!b)return;const i=S.req.findIndex(x=>x.id==b.dataset.cancel);if(i<0)return;const q=S.req[i];S.req.splice(i,1);if(q.type=="reward"){S.pts+=q.c;addLog("Cancelled: "+q.t,q.c)}save()};
const amt=id=>Math.max(0,Math.floor(+$(id).value||0));
$("toSave").onclick=()=>{const a=Math.min(amt("saveAmt"),S.pts);if(!a)return;S.pts-=a;S.save+=a;addLog("Moved to save jar",-a);save()};
$("fromSave").onclick=()=>{const a=Math.min(amt("saveAmt"),S.save);if(!a)return;if(kid()){S.req.push({id:uid(),type:"withdraw",t:"Take "+a+" stars out of the save jar",c:a,ts:Date.now()});addLog("Asked to take "+a+" from save jar",0);toast("Asked Mom or Dad");save();return}S.save-=a;S.pts+=a;addLog("Took from save jar",a);save()};
$("toGive").onclick=()=>{const a=Math.min(amt("giveAmt"),S.pts);if(!a)return;S.pts-=a;S.give+=a;addLog("Moved to give jar",-a);save()};
$("useGive").onclick=()=>{if(S.give<100)return;if(kid()){toast("Choose the good deed with Mom or Dad. They will mark it.");return}S.give-=100;addLog("Give jar: good deed chosen",0);toast("Plan your good deed together!");save()};
$("saveRef").onclick=()=>{const w=weekKey(new Date()),o={};["r1","r2","r3","r4"].forEach((id,i)=>o["a"+i]=$(id).value);
 if(!Object.values(o).some(x=>x.trim())){toast("Write at least one answer");return}
 const had=S.refl[w];S.refl[w]=o;if(!had)addLog("Sunday talk together",0,"");toast("Saved. Thanks for talking together.");save()};
$("saveGoal").onclick=()=>{const w=weekKey(new Date());S.goals[w]={goal:$("gGoal").value,when:$("gWhen").value,then:$("gThen").value,done:$("goalDone").checked};toast("Goal saved");save()};
$("goalDone").onchange=()=>{const w=weekKey(new Date()),g=S.goals[w]||{goal:$("gGoal").value,when:$("gWhen").value,then:$("gThen").value};const was=g.done;g.done=$("goalDone").checked;S.goals[w]=g;
 if(g.done&&!was)toast("You did what you planned. Be proud.");save()};
$("saveHard").onclick=()=>{S.hard={what:$("hWhat").value,until:$("hUntil").value,focus:$("hFocus").value};toast("Saved. One step at a time.");save()};
const pIn=(id,f,num)=>{$(id).addEventListener("change",e=>{S[f]=num?Math.max(0,Math.floor(+e.target.value||0)):e.target.value;save()})};
pIn("pName","name");pIn("pAge","age",1);pIn("pBed","bed");pIn("pWake","wake");pIn("pScrS","scrS",1);pIn("pScrW","scrW",1);pIn("pScrD","scrDay",1);
$("sendNote").onclick=()=>{const t=$("nText").value.trim();if(!t){toast("Write what you noticed first");return}const p=Math.max(0,Math.floor(+$("nPts").value||0));
 S.notes.unshift({ts:Date.now(),t});S.notes=S.notes.slice(0,60);S.pts+=p;addLog("Note: "+t,p);$("nText").value="";$("nPts").value=0;toast("Note sent");save()};
$("payInt").onclick=()=>{const w=weekKey(new Date());if(S.intWeek==w)return;const i=Math.ceil(S.save*.1);S.save+=i;S.intWeek=w;addLog("Save jar interest",i);toast("+"+i+" interest");save()};
$("grads").onclick=e=>{const b=e.target.closest("[data-g]");if(!b)return;const t=S.tasks.find(x=>x.id==b.dataset.g);if(!t)return;t.kind="grow";t.grad=true;addLog("Habit graduated: "+t.t,0,"");toast("Graduated! This habit is now part of who he is.");save()};
const onEd=e=>{const el=e.target,row=el.closest("[data-id],[data-rid]");if(!row||!el.dataset.f)return;
 const o=row.dataset.id?S.tasks.find(t=>t.id==row.dataset.id):S.rewards.find(r=>r.id==row.dataset.rid);if(!o)return;
 if(el.dataset.f=="t")delete o.sub;o[el.dataset.f]=el.type=="checkbox"?el.checked:el.type=="number"?Math.max(0,Math.floor(+el.value||0)):el.value;save()};
$("edTasks").addEventListener("change",onEd);$("edRewards").addEventListener("change",onEd);
$("edTasks").onclick=e=>{const b=e.target.closest("[data-del]");if(!b)return;S.tasks=S.tasks.filter(t=>t.id!=b.dataset.del);save()};
$("edRewards").onclick=e=>{const b=e.target.closest("[data-delr]");if(!b)return;S.rewards=S.rewards.filter(r=>r.id!=b.dataset.delr);save()};
$("edTasks").addEventListener("click",e=>{const b=e.target.closest("[data-dw]");if(!b)return;const row=b.closest("[data-id]"),t=S.tasks.find(x=>x.id==row.dataset.id);if(!t)return;
 const set=new Set(dayset(t.days)),n=+b.dataset.dw;set.has(n)?set.delete(n):set.add(n);if(!set.size){toast("A task needs at least one day");return}
 const a=[...set].sort();t.days=a.length==7?"all":a.join()=="1,2,3,4,5"?"school":a.join()=="0,6"?"weekend":"w:"+a.join();b.setAttribute("aria-pressed",set.has(n));save()});
$("addT").onclick=()=>{S.tasks.push(T("12:00","New task","mind",2,"star"));save();edit()};
$("addR").onclick=()=>{S.rewards.push({id:uid(),t:"New reward",c:50});save();edit()};
$("resetAll").onclick=()=>{$("resetAsk").hidden=false};$("resetNo").onclick=()=>{$("resetAsk").hidden=true};
$("resetYes").onclick=()=>{const keep={pin:S.pin,pinH:S.pinH,pinSalt:S.pinSalt,name:S.name,age:S.age,scrDay:S.scrDay,bed:S.bed,wake:S.wake,scrS:S.scrS,scrW:S.scrW,tasks:S.tasks,rewards:S.rewards};S=Object.assign(DEF(),keep);$("resetAsk").hidden=true;toast("Fresh start");save()};

// ---------- maths sprint ----------
const rn=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const SK={
 add:["Add within 20",()=>{const a=rn(2,12),b=rn(2,20-a);return [`${a} + ${b}`,a+b]},"Make 10 first: 8 + 5 → 8 + 2 = 10, then 3 more = 13."],
 sub:["Take away within 20",()=>{const c=rn(8,20),b=rn(2,c-1);return [`${c} − ${b}`,c-b]},"Think addition: 13 − 5 → what plus 5 makes 13? Count up from 5."],
 miss:["Missing number",()=>{const a=rn(2,12),c=rn(a+2,20);return [`${a} + ? = ${c}`,c-a]},"Count up from the first number to the total."],
 dbl:["Doubles and halves",()=>{if(Math.random()<.5){const a=rn(3,15);return [`Double ${a}`,a*2]}const a=rn(2,15);return [`Half of ${a*2}`,a]},"Double means add it to itself. Half means share it into 2 equal groups."],
 x1:["Times 2, 5, 10",()=>{const a=[2,5,10][rn(0,2)],b=rn(1,10);return [`${b} × ${a}`,a*b]},"Skip count: 5, 10, 15, 20… Count how many jumps."],
 x2:["Times 3 and 4",()=>{const a=rn(3,4),b=rn(1,10);return [`${b} × ${a}`,a*b]},"× 4 is double, then double again. × 3 is double plus one more group."],
 two:["Add 2-digit numbers",()=>{const a=rn(11,59),b=rn(11,39);return [`${a} + ${b}`,a+b]},"Add the tens, add the ones, then put them together."],
 mix:["Mixed",null,""]};
let M=null;
function newSprint(sk){const keys=Object.keys(SK).filter(x=>x!="mix"),qs=[];for(let i=0;i<10;i++){const kk=sk=="mix"?keys[rn(0,keys.length-1)]:sk,[q,a]=SK[kk][1]();qs.push({q,a,sk:kk,retry:false})}M={sk,qs,i:0,first:0,fb:null,done:false};renderMath()}
function renderMath(){
 const ms=S.math||{};
 $("skills").innerHTML=Object.entries(SK).map(([k,v])=>`<button class="${M&&M.sk==k?"on":""}" data-sk="${k}">${v[0]}${ms[k]?" · best "+ms[k].best+"/10":""}</button>`).join("");
 const box=$("mathBox");
 if(!M){box.innerHTML=`<p>Pick a skill to start. Try "Mixed" when you feel ready: mixing skills makes learning stick.</p>`;return}
 if(M.done){const r=ms[M.sk];box.innerHTML=`<div class="mq">${M.first}/10</div><p>first try right${r&&r.best==M.first&&r.runs>1?": your best yet!":"."} ${M.first<10?"The ones you missed got a second try, which is exactly how brains learn.":"Ready for a harder skill?"}</p><div class="row"><button class="go" id="again">Go again</button></div>`;$("again").onclick=()=>newSprint(M.sk);return}
 const q=M.qs[M.i];
 box.innerHTML=`<p class="tag">Question ${Math.min(M.i+1,10)}${M.i>=10?" (second try)":""} · ${SK[q.sk][0]}</p><div class="mq">${q.q} = ?</div>
 <form class="mrow" id="mForm"><input id="mAns" inputmode="numeric" autocomplete="off" aria-label="Your answer" ${M.fb?"disabled":""}><button class="go" ${M.fb?"type=\"button\" id=\"mNext\"":""}>${M.fb?"Next":"Check"}</button></form>
 ${M.fb?`<div class="fb ${M.fb.ok?"y":"n"}">${M.fb.ok?"Yes! "+(q.retry?"You got it the second time.":""):`Not yet. ${q.q} = ${q.a}. ${SK[q.sk][2]} It'll come back at the end.`}</div>`:""}`;
 $("mForm").onsubmit=e=>{e.preventDefault();if(M.fb)return;const v=$("mAns").value.trim();if(v==="")return;const ok=+v===q.a;
  if(ok&&!q.retry)M.first++;if(!ok&&!q.retry)M.qs.push({...q,retry:true});M.fb={ok};renderMath();setTimeout(()=>$("mNext")&&$("mNext").focus(),0)};
 if(M.fb)$("mNext").onclick=()=>{M.i++;M.fb=null;if(M.i>=M.qs.length){M.done=true;const r=S.math[M.sk]||{runs:0,best:0,last:0};r.runs++;r.last=M.first;r.best=Math.max(r.best,M.first);S.math[M.sk]=r;
   addLog("Maths sprint: "+SK[M.sk][0]+" "+M.first+"/10",0);save()}renderMath();setTimeout(()=>$("mAns")&&$("mAns").focus(),0)};
 if(!M.fb)setTimeout(()=>{if(document.activeElement===document.body||document.activeElement.closest("#mathBox"))$("mAns").focus()},0);
}
$("skills").onclick=e=>{const b=e.target.closest("[data-sk]");if(b)newSprint(b.dataset.sk)};
// ---------- chess ----------
function renderChess(){const c=S.chess||[],n=c.length,all=c.filter(x=>x.card=="all").length;
 $("chessStat").textContent=n?`Reviews saved: ${n}. Thinking card on every move: ${Math.round(all/n*100)}%.`:"";
 $("chessLog").innerHTML=c.slice(0,10).map(x=>`<li><span>${esc(x.l||"(no note)")}<br><span class="tag">${esc(x.r)} · card: ${x.card=="all"?"every move":x.card=="some"?"some moves":"forgot"}</span></span></li>`).join("")}
$("saveChess").onclick=()=>{const l=$("cLesson").value.trim();if(!l){toast("Write the one moment to remember");return}
 S.chess.unshift({ts:Date.now(),r:$("cRes").value,card:$("cCard").value,l});S.chess=S.chess.slice(0,100);
 addLog("Chess review",0);$("cLesson").value="";toast("Reviewed. That's how chess players get strong.");save()};

// ---------- PIN and modes ----------
const oldHash=v=>{let h=5381;for(const c of "gq:"+v)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
async function sha(v,salt){if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}return "x"+oldHash(salt+v)}
async function checkPin(v){if(S.pinH)return (await sha(v,S.pinSalt||""))==S.pinH;if(S.pin&&oldHash(v)==S.pin){S.pinSalt=uid()+uid();S.pinH=await sha(v,S.pinSalt);delete S.pin;save();return true}return false}
function remembered(){try{return localStorage.getItem("gq-parent-device")=="1"}catch(e){return false}}
function setParent(on){parent=on;gate();render();bumpIdle()}
function lock(){if(!hasPin())return;parent=false;gate();render();if(document.querySelector("#parent.on"))document.querySelector('[data-v=today]').click()}
function bumpIdle(){clearTimeout(idleT);if(parent&&!remembered())idleT=setTimeout(lock,5*60*1000)}
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,bumpIdle,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&!remembered())lock()});
function gate(){const g=hasPin()&&!parent;$("pinGate").hidden=!g;$("parentBody").hidden=g;if(g)setTimeout(()=>{if(document.querySelector("#parent.on"))$("pinIn").focus()},0)}
$("pinGate").onsubmit=async e=>{e.preventDefault();const now=Date.now();
 if(now<pinWaitUntil){$("pinErr").textContent=`Too many tries. Wait ${Math.ceil((pinWaitUntil-now)/1000)} seconds.`;return}
 if(await checkPin($("pinIn").value)){pinFails=0;$("pinIn").value="";$("pinErr").textContent="";setParent(true)}
 else{pinFails++;$("pinIn").value="";if(pinFails>=5){pinFails=0;pinWaitUntil=now+60000;$("pinErr").textContent="Too many tries. Wait 60 seconds."}else $("pinErr").textContent="Wrong PIN"}};
$("pinSave").onclick=async()=>{if(kid())return;const v=$("pinSet").value.trim();if(!/^\d{4,8}$/.test(v)){toast("Use 4 to 8 digits");return}S.pinSalt=uid()+uid();S.pinH=await sha(v,S.pinSalt);delete S.pin;$("pinSet").value="";parent=true;toast("PIN set. Child mode is on whenever parent mode is locked.");save();bumpIdle()};
$("pinLock").onclick=()=>{if(!hasPin()){toast("Set a PIN first");return}lock()};
$("pinRemember").onchange=e=>{try{e.target.checked?localStorage.setItem("gq-parent-device","1"):localStorage.removeItem("gq-parent-device")}catch(x){}bumpIdle()};
$("modeBar").onclick=e=>{if(e.target.closest("#mbLock"))lock();else if(e.target.closest("#mbPar,#mbSet"))$("navParent").click()};
document.querySelector('[data-v=parent]').addEventListener("click",gate);
if(remembered())parent=true;
// ---------- backup ----------
$("bkCopy").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast("Backup copied. Paste it into Notes to keep it.")}catch(e){toast("Couldn't copy on this device")}};
$("bkLoad").onclick=()=>{try{const o=JSON.parse($("bkIn").value);if(!o||!Array.isArray(o.tasks))throw 0;S=migrate(o);$("bkIn").value="";toast("Backup restored");save()}catch(e){toast("That doesn't look like a backup")}};
// ---------- install hint ----------
{const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=="MacIntel"&&navigator.maxTouchPoints>1),standalone=navigator.standalone||matchMedia("(display-mode: standalone)").matches;
 let seen=false;try{seen=localStorage.getItem("gq-install")=="1"}catch(e){}
 $("install").hidden=!(ios&&!standalone&&!seen);$("installX").onclick=()=>{$("install").hidden=true;try{localStorage.setItem("gq-install","1")}catch(e){}}}
if("serviceWorker" in navigator&&location.protocol=="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
// ---------- auth + sync ----------
const aErr=m=>{$("aErr").hidden=!m;$("aErr").textContent=m||""};
const nice=e=>{const c=(e&&e.code)||"";return c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found")?"Email or password is wrong.":c.includes("email-already")?"That email already has an account. Sign in instead.":c.includes("weak-password")?"Use at least 6 characters.":c.includes("network")?"No internet connection.":c.includes("api-key")||c.includes("configuration-not-found")||c.includes("operation-not-allowed")?"Sync isn't set up correctly yet. Check the Firebase settings.":(e&&e.message)||"Something went wrong."};
$("authForm").onsubmit=async e=>{e.preventDefault();aErr("");try{await store.signIn($("aEmail").value.trim(),$("aPass").value)}catch(x){aErr(nice(x))}};
$("aUp").onclick=async()=>{aErr("");if(!$("authForm").reportValidity())return;try{await store.signUp($("aEmail").value.trim(),$("aPass").value)}catch(x){aErr(nice(x))}};
$("aReset").onclick=async()=>{const em=$("aEmail").value.trim();if(!em){aErr("Type your email first.");return}try{await store.reset(em);aErr("Check your email for a reset link.")}catch(x){aErr(nice(x))}};
$("signOut").onclick=async()=>{await store.signOut();ready=false;S=DEF();parent=remembered();render()};
render();
store.start({
 onUser(u){$("auth").hidden=!!u;$("acct").textContent=u?(u.local?"This device only: no sync set up.":"Signed in as "+u.email+". Sign in with the same account on every device."):"";$("signOut").hidden=!u||!!u.local;if(!u){ready=false}},
 onState(data,meta){
  if(timer)return;
  if(data){S=migrate(data);ready=true}
  else if(!meta||!meta.fromCache){const l=store.cloud?store.localData():null;S=l&&Array.isArray(l.tasks)?migrate(l):DEF();ready=true;save();if(l)toast("Brought over the progress saved on this device");return}
  $("saveState").textContent=meta&&meta.hasPendingWrites?"Saved on this device. Will sync when online.":store.cloud?"Synced.":"Saved on this device.";
  gate();render()},
 onError(m){$("saveState").textContent="Sync problem: "+m}
});

}
