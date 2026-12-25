// A new child starts with a plan made from the family's own day, not from somebody else's.
import {G_,R_,LABTASK,GAMETASK,REWARDS} from "./logic.js";
import {T,setWords,cleanGrown,PRON} from "./words.js";
const min=t=>{const [h,m]=String(t).split(":").map(Number);return h*60+m},hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const days=a=>{const j=[...new Set(a)].sort().join();return j=="0,1,2,3,4,5,6"?"all":j=="1,2,3,4,5"?"school":j=="0,6"?"weekend":"w:"+j};
const ALL=[0,1,2,3,4,5,6];
export const BLANK=()=>({who:"",grown:"",wake:"07:00",bed:"20:30",days:[1,2,3,4,5],start:"08:30",end:"15:00",homework:true,classes:[]});
// what is wrong with the answers, in words; "" when they are fine
export function wrong(o){
 const ok=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
 if(!ok(o.wake)||!ok(o.bed))return "Fill in the wake-up time and lights out.";
 if(min(o.wake)<240||min(o.wake)>660)return "Wake-up should be between 4 and 11 in the morning.";
 if(min(o.bed)<1050)return "Lights out should be between 5:30 PM and midnight.";
 if(o.days.length&&(!ok(o.start)||!ok(o.end)||min(o.end)<=min(o.start)))return "Check the school times.";
 for(const c of o.classes)if(c.t.trim()&&(!ok(c.time)||!c.days.length))return `Choose a time and at least one day for "${c.t.trim()}".`;
 for(const c of o.classes)if(c.t.trim()&&(min(c.time)>min(o.bed)-60||min(c.time)<240))return `"${c.t.trim()}" is too close to bedtime, or in the night. Check AM and PM.`;
 return ""}
// about 8 things a day, placed around school and classes
export function starter(o){
 const list=[],bed=min(o.bed),wake=min(o.wake),cls=o.classes.filter(c=>c.t.trim()),busy=ALL.map(d=>[...(o.days.includes(d)?[[min(o.start)-30,min(o.end)]]:[]),...cls.filter(c=>c.days.includes(d)).map(c=>[min(c.time)-15,min(c.time)+60])]);
 const place=(d,from,len)=>{for(let t=Math.ceil(from/15)*15;t+len<=bed-60;t+=15)if(!busy[d].some(([a,b])=>t<b&&t+len>a)){busy[d].push([t,t+len]);return hm(t)}return ""};
 const add=(make,on,at)=>{const by={};on.forEach(d=>{const t=at(d);if(t)(by[t]=by[t]||[]).push(d)});Object.entries(by).forEach(([t,ds])=>list.push(make(t,days(ds))))};
 const after=d=>o.days.includes(d)?min(o.end)+30:Math.max(600,wake+120);
 add((t,d)=>R_(t,"Morning routine","Make bed · brush and wash · get dressed · breakfast","body",d,true),ALL,()=>o.wake);
 for(const c of cls)list.push(G_(c.time,c.t.trim().slice(0,60),"Afterwards, tell one thing I learned","mind",days(c.days)));
 if(o.homework)add((t,d)=>R_(t,"Homework","Then tell 3 things I learned without looking","mind",d,true),o.days,d=>place(d,after(d),30));
 add((t,d)=>G_(t,"Play outside","60 minutes: run, bike or ball games","body",d),ALL,d=>place(d,after(d),60));
 add((t,d)=>G_(t,LABTASK[0],LABTASK[1],"mind",d),[0,2,4],d=>place(d,Math.max(after(d),960),20));
 add((t,d)=>G_(t,T(GAMETASK[0]),GAMETASK[1],"mind",d),[6],d=>place(d,900,30));
 add((t,d)=>R_(t,"Help cook a meal","","home",d),[6],d=>place(d,660,45));
 add((t,d)=>G_(t,"Call or visit someone in the family","","heart",d),[0],d=>place(d,660,30));
 list.push(R_(hm(bed-105),"Set or clear the table","","home","weekend"),
  G_(hm(bed-90),"Healthy habits","Drink water · eat a fruit or vegetable · wash hands before food","body","all"),
  R_(hm(bed-55),"Bedtime routine","Bath · brush teeth · pajamas · bag ready · lights out on time","body","all",true),
  G_(hm(bed-10),"Kind act and 3 good things",T("Tell Mom or Dad"),"heart","all"));
 return list.map((t,i)=>({...t,id:"s"+i+t.id}))}
export const plan=o=>{setWords({who:o.who,grown:o.grown});return{who:o.who||"they",grown:cleanGrown(o.grown),wake:o.wake,bed:o.bed,tasks:starter(o),rewards:REWARDS().map(r=>({...r,t:T(r.t)})),setup:1}};
// before the questions are answered: a plain plan, marked as not set up yet
export const first=()=>({...plan({...BLANK(),who:"they"}),setup:0});

// ---------- the form ----------
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const DAYL=[[1,"M","Monday"],[2,"T","Tuesday"],[3,"W","Wednesday"],[4,"T","Thursday"],[5,"F","Friday"],[6,"S","Saturday"],[0,"S","Sunday"]];
const t12=t=>{const m=min(t),h=Math.floor(m/60);return (h%12||12)+":"+String(m%60).padStart(2,"0")+(h<12?" AM":" PM")};
let api,o=null,forKid="",show=false,err="";
export function init(a){api=a;const el=api.el;
 el.addEventListener("input",e=>{const f=e.target.dataset.f;if(!f||!o)return;const v=e.target.type=="checkbox"?e.target.checked:e.target.value,i=e.target.closest("[data-i]")?.dataset.i;if(i!=null)o.classes[i][f]=v;else o[f]=v});
 el.addEventListener("submit",e=>{e.preventDefault();err=o.who?wrong(o):"Choose the words for your child: she, he or they.";show=!err;draw();el.scrollIntoView({block:"start"})});
 el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const [a,x]=b.dataset.a.split(":"),i=b.closest("[data-i]")?.dataset.i,flip=l=>l.includes(+x)?l.filter(d=>d!=x):[...l,+x];
  if(a=="who")o.who=x;else if(a=="day"){if(i!=null)o.classes[i].days=flip(o.classes[i].days);else o.days=flip(o.days)}
  else if(a=="add")o.classes.push({t:"",time:"17:00",days:[]});else if(a=="del")o.classes.splice(i,1);
  else if(a=="back")show=false;else if(a=="save"){const p=plan(o);o=null;show=false;api.save(p);return}
  draw()})}
const dayRow=(on,label)=>`<div class="dw" role="group" aria-label="${label}">${DAYL.map(([n,l,f])=>`<button type="button" data-a="day:${n}" aria-pressed="${on.includes(n)}" aria-label="${f}">${l}</button>`).join("")}</div>`;
const time=(f,l,v)=>`<div class="q" style="flex:1 1 130px"><label>${l}<input type="time" data-f="${f}" value="${esc(v)}"></label></div>`;
function form(name,age){return `<h2>Set up ${name}'s day</h2><p class="note" style="margin-top:0">About 2 minutes. You can change everything later.</p>${age<6||age>9?`<p class="warn">The math is 2nd grade level and the stories are for about 7 to 8 years. At age ${age} they may be too ${age<7?"hard":"easy"}. The routines, stars and notes fit any age.</p>`:""}<form>
 <div class="q"><b>How should the app talk about ${name}?</b><div class="row" role="group" style="margin-top:6px">${PRON.map(([k,l])=>`<button type="button" data-a="who:${k}" aria-pressed="${o.who==k}">${l}</button>`).join("")}</div></div>
 <div class="q"><label>What does ${name} call you?<input data-f="grown" maxlength="40" placeholder="Mom and Dad" value="${esc(o.grown)}"></label><p class="note">For example: Mom · Dad and Papa · Grandma. Empty means "Mom and Dad".</p></div>
 <div class="row" style="align-items:flex-start">${time("wake","Wake up",o.wake)}${time("bed","Lights out",o.bed)}</div>
 <div class="q"><b>School days</b>${dayRow(o.days,"School days")}<p class="note">No school yet, or school at home? Turn all days off.</p></div>
 ${o.days.length?`<div class="row" style="align-items:flex-start">${time("start","School starts",o.start)}${time("end","School ends",o.end)}</div><label class="row" style="font-weight:700"><input type="checkbox" data-f="homework" ${o.homework?"checked":""}> There is homework on school days</label>`:""}
 <h3 style="margin-top:18px">Classes and clubs</h3>${o.classes.map((c,i)=>`<div class="panel cls" data-i="${i}"><div class="row"><input data-f="t" maxlength="60" placeholder="Swimming" aria-label="Class" value="${esc(c.t)}" style="flex:2 1 160px"><input type="time" data-f="time" aria-label="Time" value="${esc(c.time)}" style="flex:1 1 120px"><button type="button" class="sm" data-a="del" aria-label="Remove this class">✕</button></div>${dayRow(c.days,"Days of this class")}</div>`).join("")}
 ${o.classes.length<8?`<button type="button" data-a="add">Add a class</button>`:""}
 ${err?`<p class="warn" role="alert">${esc(err)}</p>`:""}<div class="row" style="margin-top:18px"><button class="sun">See the plan</button></div></form>`}
const DAYS=v=>v=="all"?"every day":v=="school"?"Monday to Friday":v=="weekend"?"weekends":DAYL.filter(([n])=>v.slice(2).split(",").includes(String(n))).map(d=>d[2].slice(0,3)).join(", ");
function look(name){const p=plan(o);return `<h2>${name}'s plan</h2><p class="note" style="margin-top:0">★ gives stars. Classes, play and kindness give none, so they stay fun.</p><ul class="planL">${p.tasks.sort((a,b)=>a.time.localeCompare(b.time)).map(t=>`<li><b>${t12(t.time)}</b><span>${esc(t.t)}${t.kind=="star"?" ★":""}<br><small>${DAYS(t.days)}</small></span></li>`).join("")}</ul><div class="row"><button type="button" class="sun" data-a="save">Save this plan</button><button type="button" data-a="back">Change something</button></div>`}
function draw(){const S=api.state(),name=esc(S.name||"your child");api.el.innerHTML=show?look(name):form(name,+S.age||7)}
// called on every redraw of the app; must not wipe what is being typed
export function render(need,kid){if(!need){if(forKid){forKid="";o=null;api.el.innerHTML=""}api.el.hidden=true;return}
 api.el.hidden=false;if(forKid!=kid||!o){forKid=kid;o=BLANK();show=false;err="";draw()}}
