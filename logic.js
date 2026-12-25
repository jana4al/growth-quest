import {MAXLV,isFact} from "./maths.js";
import {GAMES,SKILL} from "./grade2.js";
import {BOOK,KIND} from "./stories.js";
import {TOPIC,TOPICS} from "./topics.js";
// Data and rules. State is rebuilt from a list of events, so devices never overwrite each other.
// a child's tick that reaches the server after this waits for a parent; earlier ones keep their stars
export const APPROVAL_FROM=Date.parse("2026-12-22T03:11:38Z");
export const OWN=1; // extra star for a routine a parent confirms was done without reminders
const uid=()=>Math.random().toString(36).slice(2,9);
const T=(time,t,area,pts,kind,days="all",must=false)=>({id:uid(),time,t,area,pts,kind,days,must});
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>addD(d,-((d.getDay()+6)%7));
const weekKey=d=>key(monday(d));
const isWk=d=>d.getDay()==0||d.getDay()==6;
const dayset=v=>v=="all"?[0,1,2,3,4,5,6]:v=="school"?[1,2,3,4,5]:v=="weekend"?[0,6]:String(v||"").startsWith("w:")?String(v).slice(2).split(",").filter(x=>x!=="").map(Number):[0,1,2,3,4,5,6];
const onDay=(t,d)=>dayset(t.days).includes(d.getDay());
// days off (holiday, sick, vacation): a parent says which tasks rest. What he did anyway still counts
export const paused=(S,t,k)=>S.offs.some(o=>k>=o.from&&k<=o.to&&o.tasks.includes(t.id));
export const isHomework=t=>/home ?work/i.test(t.t);
const dayTasks=(S,d)=>S.tasks.filter(t=>onDay(t,d)&&(!paused(S,t,key(d))||[S.done,S.pending].some(m=>(m[key(d)]||[]).includes(t.id)))).sort((a,b)=>a.time.localeCompare(b.time));
function addLog(S,ts,t,p,unit="★"){S.log.unshift({ts,t,p,u:unit});S.log=S.log.slice(0,200)}
function dayOk(S,d){const ts=dayTasks(S,d);if(!ts.length)return false;const dn=S.done[key(d)]||[];return ts.filter(t=>dn.includes(t.id)).length/ts.length>=.8}
function goodDays(S,d){let n=0;const m=monday(d);for(let i=0;i<7;i++)if(S.good[key(addD(m,i))])n++;return n}
const goodTotal=S=>Object.keys(S.good).length;
// stars he earned (not refunds, jar moves or interest). Levels use the total, so spending never lowers a level
function earn(S,n){S.pts+=n;S.earned+=n}
// levels used to count good days (10, 30, 60...). Same steps times 10, so nobody loses a level in the change
export const LEVELS_FROM=Date.parse("2026-12-22T05:45:00Z");
export const LEVELS=[["Seed",0],["Sprout",100],["Explorer",300],["Builder",600],["Trailblazer",1000],["Leader",1600],["Mentor",2500]];
export const levelOf=n=>LEVELS.reduce((a,l,i)=>n>=l[1]?i:a,0);
// a great week and a new level are a moment too: his device shows them once
const PARTY_FROM=Date.parse("2026-12-25T00:00:00Z");
export function parties(S,now=Date.now()){const ok=(ts,k)=>ts>=PARTY_FROM&&now-ts<14*864e5&&!S.party[k];
 return [...Object.entries(S.weekPaid).filter(([w,ts])=>ok(ts,"w"+w)).map(([w])=>({k:"w"+w})),...(S.lvAt&&levelOf(S.earned)>=S.lvTop&&ok(S.lvAt,"l"+S.lvTop)?[{k:"l"+S.lvTop,level:S.lvTop}]:[])]}
function starLevels(S){if(S.lvl)return S;S.lvl=1;S.earned=Math.max(S.earned,goodTotal(S)*10);return S}
function updateGood(S,d,ts){const k=key(d);if(dayOk(S,d))S.good[k]=1;else delete S.good[k];
 const wk=weekKey(d);if(goodDays(S,d)>=5&&!S.weekPaid[wk]){S.weekPaid[wk]=ts;earn(S,10);addLog(S,ts,"Great week: 5 good days",10)}}
const minus60=v=>{const [h,m]=String(v||"0:0").split(":").map(Number);const t=((h*60+m-60)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
function mustDone(S,d,map=S.done){const cut=minus60(S.bed),ms=dayTasks(S,d).filter(t=>t.must&&t.time<cut&&t.id!="d1945all"&&!/bedtime/i.test(t.t)),dn=map[key(d)]||[];return [ms.filter(t=>dn.includes(t.id)).length,ms.length]}
// how a routine went in the last 6 weeks, or 12 weeks when it comes only once or twice a week
export const rateWeeks=t=>dayset(t.days).length>2?6:12;
export const ready=(S,t)=>{const [a,b,o]=rate(S,t);return b>=10&&a/b>=.9&&o/b>=.8};
function rate(S,t){let sch=0,dn=0,ow=0;for(let i=1;i<=rateWeeks(t)*7;i++){const x=addD(new Date(),-i);if(!onDay(t,x)||paused(S,t,key(x)))continue;sch++;if((S.done[key(x)]||[]).includes(t.id))dn++;if((S.own[key(x)]||[]).includes(t.id))ow++}return [dn,sch,ow]}
const fmt12=v=>{const [h,m]=String(v||"0:0").split(":").map(Number),ap=h<12?"AM":"PM";return ((h%12)||12)+":"+String(m||0).padStart(2,"0")+" "+ap};
// A short list: about 7 or 8 a day. Routines group small steps into one tick.
const tid=(time,days)=>"d"+time.replace(":","")+days.replace(/[^a-z0-9]/g,"");
const R_=(time,t,sub,area,days,must=false)=>({id:tid(time,days),time,t,sub,area,pts:2,kind:"star",days,must});
const G_=(time,t,sub,area,days)=>({id:tid(time,days),time,t,sub,area,pts:0,kind:"grow",days,must:false});
const LABTASK=["Math mission","3 short games in the Math lab"],GAMETASK=["Math game with Mom or Dad","Race to 21, cards, dice or a board game"];
const TASKS=()=>[
 R_("06:45","Morning routine, then English class","Make bed · brush and wash · get dressed · ready by 7:00 · breakfast after class","body","w:1,3,5",true),
 R_("07:00","Morning routine","Make bed · brush and wash · get dressed · breakfast","body","w:0,2,4,6",true),
 R_("16:30","Homework","Then tell 3 things I learned without looking","mind","w:1,2,3,5",true),
 R_("16:30","Homework and math homework","Then tell 3 things I learned without looking","mind","w:4",true),
 G_("17:00","Play outside","60 minutes: run, bike or ball games","body","w:0,1,5,6"),
 G_("17:15","Play outside","60 minutes: run, bike or ball games","body","w:2"),
 G_("17:30","Play outside","Run, bike or ball games","body","w:3,4"),
 G_("17:00","Chess class","Afterwards, tell one thing I learned","mind","w:3,4"),
 G_("18:00","Math Pentathlon class","","mind","w:1"),
 R_("18:30","English grammar revision","10 minutes: quiz myself on Monday's lesson","mind","w:2"),
 R_("18:30","English grammar revision","10 minutes: quiz myself on Wednesday's lesson","mind","w:4"),
 G_("18:45",...LABTASK,"mind","w:2,5"),
 G_("18:40",...LABTASK,"mind","w:3"),
 R_("10:00","Help cook a meal","","home","w:6"),
 G_("15:00",...GAMETASK,"mind","w:6"),
 G_("11:00","Call or visit a grandparent","","heart","w:0"),
 G_("15:00",...LABTASK,"mind","w:0"),
 R_("19:00","Set or clear the table","","home","weekend"),
 G_("19:05","Healthy habits","Drink water · eat a fruit or vegetable · wash hands before food","body","all"),
 R_("19:45","Bedtime routine","Bath · brush teeth · pajamas · bag ready · lights out on time","body","all",true),
 G_("20:30","Kind act and 3 good things","Tell Mom or Dad","heart","all")];
const REWARDS=()=>[["Pick tonight's dinner",40],["Stay at the park 30 min longer",50],["Board game night, my pick",60],["Library or bookstore trip",100],["New puzzle or chess book",150],["Friend over to play",150],["Day out with Mom or Dad",300],["Big Lego or puzzle set fund",500]].map(([t,c],i)=>({id:"r"+i,t,c}));
const OLD_TASKS=new Set(["Bath, brush teeth, pyjamas", "Breakfast with family, no screens", "Brush teeth, wash, get dressed", "Call or visit a grandparent", "Chess class", "Chess review: write one thing I learned in class", "Chess: 3 puzzles with the thinking card", "English grammar class: ready on time", "English grammar revision: quiz myself on Monday's lesson, 15 min", "English grammar revision: quiz myself on Wednesday's lesson, 15 min", "Help cook a meal", "Homework, then tell 3 things I learned without looking", "Learn something new: project, museum or nature", "Lights out", "Math Pentathlon class", "Maths homework", "Maths sprint, 10 min", "New task", "One kind act", "Pack school bag and clothes for tomorrow", "Play outside: park, bike or sport, 60 min", "Play outside: run, bike, ball games", "Play outside: run, bike, ball games, 60 min", "Read in bed, my choice", "Set or clear the table", "Share 3 good things from today", "Slow chess game with Mom or Dad, then review", "Snack and free play, my choice", "Wake up and make my bed", "Practise my hard thing, 20 min, one focus", "Screens off, pack bag for tomorrow", "My house job (dishes, laundry, plants)", "Practise a skill: music, art, coding, 20 min", "One house job (dishes, laundry, plants)"]);
const OLD_REWARDS=new Set([...REWARDS().map(r=>r.t),"Library or bookshop trip","30 min game or screen time","Choose the family movie","Stay up 30 min on Friday","New book of my choice","Big toy or game fund"]);
const DEF=()=>({v:5,name:"",age:7,bed:"20:40",wake:"06:45",scrS:10,scrW:60,scrDay:6,pts:0,earned:0,lvl:0,save:0,give:0,good:{},
 tasks:TASKS(),rewards:REWARDS(),done:{},pending:{},redo:{},told:{},answers:[],heard:{},health:0,weekGoal:40,treat:"Choose the weekend family game",dream:"",treated:{},own:{},ownAsk:{},mood:{},log:[],refl:{},goals:{},hard:{what:"Math",until:"",focus:"Say how I worked it out"},notes:[],opened:Object.create(null),req:[],intWeek:"",weekPaid:{},math:{},chess:[],bolt:{},boltMaths:{},xpDay:{},lab:{},labDay:{},fix:{},stump:[],friend:null,skill:{},focus:null,read:{},world:{},devices:{},offs:[],party:{},lvTop:0,lvAt:0,dayStars:{}});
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


const num=v=>Math.max(0,Math.floor(+v||0));
const list=(map,k)=>map[k]||[];
const put=(map,k,arr)=>{if(arr.length)map[k]=arr;else delete map[k]};
const bad=k=>typeof k!="string"||!/^\d{4}-\d\d-\d\d$/.test(k);
// the stars of each day, kept as they were given: changing the schedule later does not change them
const dayStar=(S,day,n)=>{S.dayStars[day]=Math.max(0,(S.dayStars[day]||0)+n)};
const starsByDay=o=>Object.fromEntries(Object.entries(o.done||{}).map(([k,ids])=>[k,(o.tasks||[]).filter(t=>t.kind=="star"&&ids.includes(t.id)).reduce((a,t)=>a+num(t.pts)+((o.own?.[k]||[]).includes(t.id)?OWN:0),0)]));
// one entry has a size limit on the server, so a big backup is sent in pieces
export function parts(state){if((state.v||1)<5)return [["import",{state}]];const core={...state,dayStars:state.dayStars||starsByDay(state)},out=[],len=x=>JSON.stringify(x).length;
 for(const k of Object.keys(core).sort((a,b)=>len(core[b]??0)-len(core[a]??0))){if(len(core)<50000)break;const v=core[k],arr=Array.isArray(v);if(!v||typeof v!="object")continue;core[k]=arr?[]:{};
  let piece=[],n=0;const send=()=>{if(piece.length)out.push(["import_add",{k,v:arr?piece:Object.fromEntries(piece)}]);piece=[];n=0};
  for(const x of arr?v:Object.entries(v)){const l=len(x);if(n+l>50000)send();piece.push(x);n+=l}send()}
 return [["import",{state:core}],...out]}
function confirmOwn(S,day,t,ts){put(S.ownAsk,day,list(S.ownAsk,day).filter(x=>x!=t.id));
 if(!list(S.own,day).includes(t.id)){put(S.own,day,[...list(S.own,day),t.id]);earn(S,OWN);dayStar(S,day,OWN);addLog(S,ts,"On my own: "+t.t,OWN)}}

function unredo(S,day,id){if(S.redo[day]){delete S.redo[day][id];if(!Object.keys(S.redo[day]).length)delete S.redo[day]}}
function finish(S,day,t,ts){unredo(S,day,t.id);if(list(S.done,day).includes(t.id))return;const v=t.kind=="star"?num(t.pts):0;
 put(S.done,day,[...list(S.done,day),t.id]);earn(S,v);dayStar(S,day,v);addLog(S,ts,t.t,v);updateGood(S,new Date(day+"T12:00"),ts)}

// stars from tasks and parent notes in the week of d (spending does not reduce it)
function weekStars(S,d){const m=monday(d);let n=0;for(let i=0;i<7;i++){n+=S.dayStars[key(addD(m,i))]||0}
 const w=key(m);S.notes.forEach(x=>{if(x.p&&weekKey(new Date(x.ts))==w)n+=x.p});return n}

// health habits, added once to lists saved before they existed; later parent edits win
export const HEALTH_FROM=Date.parse("2026-12-22T05:01:41Z");
function addHealth(S){if(S.health)return S;S.health=1;
 S.tasks.forEach(t=>{if(t.t.startsWith("Morning routine")&&t.area=="home")t.area="body";if(t.t=="Set or clear the table"&&t.days=="all")t.days="weekend"});
 if(!S.tasks.some(t=>t.t=="Healthy habits"))S.tasks.push(TASKS().find(t=>t.t=="Healthy habits"));
 if(S.weekGoal==50)S.weekGoal=40;return S}

// chess left the app (his chess class stays). Only the app's own old wording is changed, never a parent's
const OURS={"Brain time|Maths sprint and 3 chess puzzles":LABTASK,"Maths sprint|10 minutes":LABTASK,"Maths mission|3 short games with Bolt in the Maths lab":LABTASK,"Maths mission|3 short games in the Maths lab":LABTASK,
 "Slow chess game|With Mom or Dad, then find one moment to remember":GAMETASK,"Maths game with Mom or Dad|Race to 21, cards, dice or a board game":GAMETASK,
 "Homework and maths homework|Then tell 3 things I learned without looking":["Homework and math homework","Then tell 3 things I learned without looking"],
 "Bedtime routine|Bath · brush teeth · pyjamas · bag ready · lights out on time":["Bedtime routine","Bath · brush teeth · pajamas · bag ready · lights out on time"]};
function mathsOnly(S){
 S.tasks=S.tasks.map(t=>{const to=OURS[t.t+"|"+(t.sub||"")];return to?{...t,t:to[0],sub:to[1]}:t});
 S.rewards=S.rewards.map(r=>r.t=="Library or bookshop trip"?{...r,t:"Library or bookstore trip"}:r);
 if((S.hard.what=="Chess"&&S.hard.focus=="Use the thinking card before every move"||S.hard.what=="Maths"&&S.hard.focus=="Say how I worked it out")&&!S.hard.until)S.hard={what:"Math",until:"",focus:"Say how I worked it out"};
 return S}

// ---------- notes from a parent ----------
// notes sent before envelopes existed count as opened
const CHEER_FROM=Date.parse("2026-12-23T12:45:00Z");
// two kinds: praise (envelope, confetti, stars, the proud wall) and a plain message (m:1), which never carries stars
export const REPLY=[["❤️","Thank you"],["🤗","A hug"],["😊","I feel proud"]],MSGREPLY=[["👍","OK, got it"],["❤️","Love you"],["🙋","Let's talk"]],TALK=2;
export const replies=n=>n.m?MSGREPLY:REPLY;
const noteLog=n=>(n.m?"Message: ":"Note: ")+n.t;
export const unread=S=>S.notes.filter(n=>n.id&&!n.gone&&!n.seen&&n.ts>=CHEER_FROM).reverse();
// he opened a note, and maybe sent something back. If his clock is slow this can come before the note, so it waits in S.opened
function noteResult(S,p){if(typeof p.id!="string")return;const n=S.notes.find(n=>n.id==p.id),o=n||(S.opened[p.id]=S.opened[p.id]||{});o.seen=1;if(Number.isInteger(p.r)&&REPLY[p.r])o.r=p.r}

// ---------- his devices ----------
// once a day his device says what it is, so a parent can tell the connected ones apart
export const DEVICES=["iPad","iPhone","Android phone","Android tablet","Mac","Windows computer","Chromebook","Device"];
function deviceSeen(S,p,ts){if(/^[0-9a-f-]{36}$/.test(p.id)&&DEVICES.includes(p.kind))S.devices[p.id]={kind:p.kind,home:p.home?1:0,day:p.day,ts}}

// ---------- stories ----------
// the story he read on this day, if any
export const readOn=(S,k)=>Object.keys(S.read).find(id=>S.read[id].day==k)||"";
// each story counts once, with his first tries. It travels as a "math" event, a kind the database already lets a child send
function readResult(S,p,ts){const s=BOOK[p.id];if(!s)return;
 if(p.like!=null){if(S.read[p.id])S.read[p.id].like=Math.min(3,Math.max(1,num(p.like)));return} // how he liked it
 if(S.read[p.id])return;const by={};
 for(const k of Object.keys(KIND))if(p.by&&p.by[k]!=null)by[k]=p.by[k]?1:0;
 S.read[p.id]={day:p.day,right:Math.min(s.q.length,num(p.right)),total:s.q.length,by};addLog(S,ts,"Read a story: "+s.t,0)}

// ---------- my world ----------
// each topic comes back 3 days after he learns it, then 7 days later, then 30. Three right answers turn the card gold.
// A miss brings it back in 2 days with the same question, one step lower
export const GAP=[3,7,30],GOLD=GAP.length;
const later=(k,n)=>key(addD(new Date(k+"T12:00"),n));
export const isGold=w=>!!w&&w.step>=GOLD;
// the topic he learned on this day, if any
export const learnedOn=(S,k)=>Object.keys(S.world).find(id=>S.world[id].day==k)||"";
// what to ask again on this day, the longest waiting first: two on a normal day, four when there is no new topic left
export function recall(S,k){const all=Object.keys(S.world).filter(id=>!isGold(S.world[id])),asked=Object.values(S.world).filter(w=>w.last==k).length,cap=TOPICS.every(t=>S.world[t.id])?4:2;
 return all.filter(id=>S.world[id].due<=k).sort((a,b)=>S.world[a].due<S.world[b].due?-1:S.world[a].due>S.world[b].due?1:0).slice(0,Math.max(0,cap-asked))}
// like the stories, this travels as a "math" event, a kind the database already lets a child send
function worldResult(S,p,ts){const t=TOPIC[p.id];if(!t||bad(p.day))return;const w=S.world[p.id];
 if(p.again!=null){if(!w||isGold(w)||p.day<w.due)return;const ok=p.again?1:0; // the same answer from two devices counts once
  w.h=[...w.h,ok].slice(-12);w.last=p.day;
  if(ok){w.step++;w.ask=(w.ask+1)%t.q.length;w.due=isGold(w)?"":later(p.day,GAP[w.step]);if(isGold(w)){w.gold=p.day;addLog(S,ts,"Gold card: "+t.t,0)}}
  else{w.step=Math.max(0,w.step-1);w.due=later(p.day,2)}
  return}
 if(w)return;S.world[p.id]={day:p.day,right:Math.min(t.q.length,num(p.right)),step:0,ask:0,due:later(p.day,GAP[0]),last:"",h:[]};addLog(S,ts,"My World: "+t.t,0)}

// ---------- math lab ----------
export const WARM=["quick","catch"],MAIN=["story","line","balance",...GAMES],PUZZLE=["detective","pyramid","rows","race","stump"],FLOWS=[...WARM,...MAIN,...PUZZLE];
// a round of one single skill is called "s:" and the skill's id
export const isSkill=f=>f.startsWith("s:")&&!!SKILL[f.slice(2)];
export const labLevel=(S,f)=>S.lab[f]?.lv||1;
const part=h=>h.total?h.right/h.total:1;
export function skillState(k){if(!k||!k.h.length)return "new";const a=k.h.slice(-8),r=a.reduce((x,y)=>x+y,0)/a.length;return a.length<4?"learning":r>=.8?"strong":r<.5?"help":"learning"}
// one result: a perfect round, or two good ones in a row, moves him up; a round under half moves him down
function labResult(S,p,ts,id){const f=String(p.lab);
 if(f=="friend"){const name=String(p.name||"").trim().slice(0,12),face=String(p.face||"").slice(0,4);if(name&&/^\p{Extended_Pictographic}/u.test(face)){S.friend={face,name};addLog(S,ts,"My math friend: "+name,0)}return}
 if(!FLOWS.includes(f)&&!isSkill(f))return;const today=S.labDay[p.day]||[];if(today.length>=15)return;
 if(f=="stump"){const q=String(p.q||"").trim().slice(0,300),a=num(p.a);if(!q||today.includes(f))return;S.stump.unshift({id,ts,day:p.day,q,a});S.stump=S.stump.slice(0,30);addLog(S,ts,"Made a math question for Mom or Dad",0)}
 else{const total=Math.min(10,num(p.total)),right=Math.min(total,num(p.right));if(!total)return;
  const L=S.lab[f]=S.lab[f]||{lv:1,runs:0,good:0,hist:[]},h={d:p.day,right,total,lv:L.lv,missed:(Array.isArray(p.missed)?p.missed:[]).map(x=>String(x).slice(0,40)).slice(0,10)};
  L.runs++;
  if(p.two)addLog(S,ts,"Race to 21 with Mom or Dad",0); // a family game never changes his level
  else{L.hist.unshift(h);L.hist=L.hist.slice(0,20);const r=part(h);L.good=r>=.8?L.good+1:0;
   if(L.lv<MAXLV&&(r==1||L.good>1)){L.lv++;L.good=0}else if(L.lv>1&&r<.5){L.lv--;L.good=0}
   addLog(S,ts,`Math lab, ${p.name?String(p.name).slice(0,30):f}: ${right} of ${total} first try`,0)}
  // how each 2nd grade skill is going: his last 12 first tries. A star he won stays on his screen
  for(const [id,a] of Object.entries(p.by&&typeof p.by=="object"?p.by:{}))if(SKILL[id]&&Array.isArray(a)){const k=S.skill[id]=S.skill[id]||{h:[],star:0};
   k.h=[...k.h,...a.slice(0,10).map(x=>x?1:0)].slice(-12);if(skillState(k)=="strong")k.star=1}
  if(f=="quick"){ // a missed fact comes back until he knows it in two later rounds
   for(const k of(Array.isArray(p.got)?p.got:[]))if(S.fix[k]&&!--S.fix[k])delete S.fix[k];
   for(const k of h.missed)if(isFact(k)&&(S.fix[k]||Object.keys(S.fix).length<30))S.fix[k]=2}}
 S.labDay[p.day]=[...today,f]}
const dayNo=k=>Math.round(Date.parse(k+"T12:00Z")/864e5);
// what school is teaching this week, chosen by a parent, for 7 days
export const focusOn=(S,k)=>{const f=S.focus;return f&&SKILL[f.id]&&dayNo(k)-dayNo(f.day)<7&&k>=f.day?f.id:""};
const PART=[f=>WARM.includes(f),f=>MAIN.includes(f)||isSkill(f),f=>PUZZLE.includes(f)];
const TURNS=["story","build","clock","line","shop","story","measure","shapes","balance"];
// today's mission: a warm-up, a main game and a puzzle he picks himself. The same all day long
export function labPlan(S,k){const n=dayNo(k),did=S.labDay[k]||[],y=S.labDay[key(addD(new Date(k+"T12:00"),-1))]||[],now=focusOn(S,k);
 const past=f=>(S.lab[f]?.hist||[]).find(h=>h.d<k),weak=n%2?MAIN.filter(f=>past(f)&&part(past(f))<.6&&!y.includes(f))[0]:"";
 return [[WARM,WARM[n%2]],[MAIN,now?"s:"+now:weak||TURNS[n%TURNS.length]],[PUZZLE,null]].map(([all,f],i)=>{const d=did.find(PART[i]);return {f:d||f,all,done:!!d,school:i==1&&!!now&&(!d||d=="s:"+now)}})}
// how many of the three parts of the mission he played on a day
export const labParts=(S,k)=>PART.filter(p=>(S.labDay[k]||[]).some(p)).length;
export const labFull=(S,k)=>PART.every(p=>(S.labDay[k]||[]).some(p));
// missions finished, with the ones he did before the lab opened
export const missions=S=>Object.keys(S.labDay).filter(k=>labFull(S,k)).length+Object.keys(S.boltMaths).length+Object.keys(S.bolt).length;

// e = {id, role:"parent"|"child", type, payload, ts, at}. "at" is when the server got it.
export function apply(S,e){
 const p=e.payload||{},ts=e.ts,child=e.role=="child",find=(a,id)=>a.find(x=>x.id==id);
 // a child may only change recent days (today, or up to 3 days back for a tick made offline)
 // he may be in another time zone than the parent who reads this, so the clock of the reading device plays no part
 const utc=h=>new Date((e.at||ts)+h*36e5).toISOString().slice(0,10),stale=day=>bad(day)||(child&&(day>utc(14)||day<utc(-12-72)));
 const childMay=["tick","claim","mood","goal","refl","hard","math","chess","calm","ask_reward","cancel_req","jar","ask_withdraw"];
 if(child&&!childMay.includes(e.type))return S;
 switch(e.type){
 case "import":{const n=migrate(JSON.parse(JSON.stringify(p.state)));if(!p.state?.dayStars)n.dayStars=starsByDay(n);if(p.state?.earned==null)n.earned=num(n.pts)+num(n.save)+num(n.give);n.rewards.forEach(r=>{if(r.t=="Big Lego or puzzle set fund"&&r.c==800)r.c=500});return (e.at||ts)>=HEALTH_FROM?addHealth(n):n}
 case "import_add":if(p.k in S&&p.v&&typeof p.v=="object")Array.isArray(S[p.k])?S[p.k].push(...p.v):Object.assign(S[p.k],p.v);break;
 case "off":{if(bad(p.from)||bad(p.to)||!p.id)break;S.offs=S.offs.filter(o=>o.id!=p.id);if(p.gone||p.to<p.from||!Array.isArray(p.tasks))break;S.offs.push({id:String(p.id),from:p.from,to:p.to,tasks:p.tasks.map(String)});
  // with less to do, a day he already finished can become a good day
  for(let d=new Date(p.from+"T12:00"),i=0;i<60&&key(d)<=p.to;i++,d=addD(d,1))if(!S.good[key(d)]&&dayOk(S,d))updateGood(S,d,ts);
  break}
 case "reset":{const n=DEF();["who","grown","setup","name","age","bed","wake","scrS","scrW","scrDay","tasks","rewards","weekGoal","treat","pin","pinH","pinSalt","devices","offs"].forEach(f=>{if(S[f]!=null)n[f]=S[f]});return n}
 case "config":["who","grown","setup","name","age","bed","wake","scrS","scrW","scrDay","tasks","rewards","weekGoal","treat","pinH","pinSalt"].forEach(f=>{if(p[f]!==undefined&&!(["bed","wake"].includes(f)&&!/^\d\d:\d\d/.test(p[f]))&&!(f=="name"&&!String(p[f]).trim())&&!(f=="age"&&!(+p[f]>0)))S[f]=p[f]});if(p.pinH)delete S.pin;break;
 case "tick":{const t=find(S.tasks,p.task);if(!t||stale(p.day))break;
  const has=list(S.done,p.day).includes(t.id),wait=list(S.pending,p.day).includes(t.id),drop=m=>put(m,p.day,list(m,p.day).filter(x=>x!=t.id));
  if(child&&(e.at||ts)>=APPROVAL_FROM){          // he can ask, or take the ask back, but not change what was approved
   if(has)break;if(p.on&&!wait){put(S.pending,p.day,[...list(S.pending,p.day),t.id]);unredo(S,p.day,t.id)}else if(!p.on){drop(S.pending);drop(S.ownAsk);drop(S.told)}break}
  if(p.on&&!has){drop(S.pending);finish(S,p.day,t,ts)}
  else if(!p.on){drop(S.pending);if(!has){drop(S.ownAsk);break}
   const mine=list(S.own,p.day).includes(t.id),back=(t.kind=="star"?num(t.pts):0)+(mine?OWN:0);if(S.pts<back)break;earn(S,-back);dayStar(S,p.day,-back);addLog(S,ts,"Undo: "+t.t,-back);
   drop(S.done);drop(S.own);drop(S.ownAsk);updateGood(S,new Date(p.day+"T12:00"),ts)}
  break}
 case "approve":{if(bad(p.day)||!list(S.pending,p.day).includes(p.task))break;const t=find(S.tasks,p.task);
  put(S.pending,p.day,list(S.pending,p.day).filter(x=>x!=p.task));
  if(p.yes&&t){finish(S,p.day,t,ts);if(p.own&&t.kind=="star")confirmOwn(S,p.day,t,ts)}else if(t){(S.redo[p.day]=S.redo[p.day]||{})[t.id]=String(p.note||"").slice(0,120);addLog(S,ts,"Not yet: "+t.t,0)}
  put(S.ownAsk,p.day,list(S.ownAsk,p.day).filter(x=>x!=p.task));break}
 case "claim":{const t=find(S.tasks,p.task);if(!t||t.kind!="star"||stale(p.day)||![...list(S.done,p.day),...list(S.pending,p.day)].includes(t.id)||list(S.own,p.day).includes(t.id))break;
  const rest=list(S.ownAsk,p.day).filter(x=>x!=t.id),told=list(S.told,p.day).filter(x=>x!=t.id);put(S.ownAsk,p.day,p.on?[...rest,t.id]:rest);put(S.told,p.day,p.on?told:[...told,t.id]);break}
 case "confirm":{const t=find(S.tasks,p.task);if(bad(p.day))break;
  if(p.yes&&t){if(list(S.done,p.day).includes(t.id))confirmOwn(S,p.day,t,ts)}
  else if(p.remove&&t){if(list(S.own,p.day).includes(t.id)&&S.pts>=OWN){put(S.own,p.day,list(S.own,p.day).filter(x=>x!=t.id));earn(S,-OWN);dayStar(S,p.day,-OWN);addLog(S,ts,"Removed bonus: "+t.t,-OWN)}}
  else put(S.ownAsk,p.day,list(S.ownAsk,p.day).filter(x=>x!=p.task));break}
 case "mood":if(!stale(p.day)){if(p.v&&S.mood[p.day]!=p.v)delete S.heard[p.day];if(p.v)S.mood[p.day]=p.v;else delete S.mood[p.day]}break;
 case "goal":if(p.dream!==undefined){S.dream=String(p.dream);break}if(!bad(p.week))S.goals[p.week]={goal:p.goal,when:p.when,then:p.then,done:!!p.done};break;
 case "refl":if(!bad(p.week)){if(!S.refl[p.week])addLog(S,ts,"Sunday talk together",0);S.refl[p.week]=p.o}break;
 case "hard":S.hard={what:p.what,until:p.until,focus:p.focus};break;
 case "math":if(p.lab){if(!stale(p.day))p.lab=="note"?child&&noteResult(S,p):p.lab=="device"?child&&deviceSeen(S,p,ts):p.lab=="party"?child&&/^[wl][\d-]{1,10}$/.test(p.k)&&(S.party[p.k]=1):p.lab=="read"?readResult(S,p,ts):p.lab=="world"?worldResult(S,p,ts):labResult(S,p,ts,e.id);break}
  if(p.bolt){if(stale(p.day)||S.boltMaths[p.day])break;const total=Math.min(10,num(p.total)),right=Math.min(total,num(p.right));
   S.boltMaths[p.day]={right,total,unsure:Math.min(total,num(p.unsure)),missed:(Array.isArray(p.missed)?p.missed:[]).filter(x=>["adding","taking away","missing numbers","groups (times)"].includes(x)).slice(0,10)};
   addLog(S,ts,"Math mission: spotted "+right+" of "+total,0);break}
  else{const r=S.math[p.sk]||{runs:0,best:0,last:0},first=Math.min(10,num(p.first));S.math[p.sk]={runs:r.runs+1,last:first,best:Math.max(r.best,first)};addLog(S,ts,"Math sprint: "+p.name+" "+first+"/10",0);break}
 case "chess":if(p.bolt){if(stale(p.day)||S.bolt[p.day])break;const total=Math.min(10,num(p.total)),right=Math.min(total,num(p.right));
   S.bolt[p.day]={right,total,unsure:Math.min(total,num(p.unsure)),missed:(Array.isArray(p.missed)?p.missed:[]).filter(x=>["king","queen","rook","bishop","knight","pawn","safe move"].includes(x)).slice(0,10)};
   addLog(S,ts,"Chess mission: spotted "+right+" of "+total,0);break}
  S.chess.unshift({ts,r:String(p.r),card:String(p.card),l:String(p.l)});S.chess=S.chess.slice(0,100);addLog(S,ts,"Chess review",0);break;
 case "focus":S.focus=SKILL[p.id]&&!bad(p.day)?{id:p.id,day:p.day}:null;break;
 case "stump_reply":{const q=find(S.stump,p.id);if(!q||q.reply!=null)break;q.reply=num(p.v);q.at=ts;addLog(S,ts,"Mom or Dad answered my math question",0);break}
 case "calm":addLog(S,ts,"Used my calm steps",0);break;
 case "ask_reward":{const r=find(S.rewards,p.reward);if(!r||S.pts<r.c)break;S.pts-=num(r.c);S.req.push({id:e.id,type:"reward",t:r.t,c:num(r.c),ts});addLog(S,ts,"Asked for: "+r.t+" (stars held)",-r.c);break}
 case "buy":{const r=find(S.rewards,p.reward);if(!r||S.pts<r.c)break;S.pts-=num(r.c);if(S.dream==r.id)S.dream="";addLog(S,ts,"Reward: "+r.t,-r.c);break}
 case "cancel_req":{const q=find(S.req,p.req);if(!q)break;S.req=S.req.filter(x=>x!=q);if(q.type=="reward"){S.pts+=q.c;addLog(S,ts,"Cancelled: "+q.t,q.c)}break}
 case "treated":if(!bad(p.week))S.treated[p.week]=1;break;
 case "heard":if(p.note){const n=find(S.notes,p.note);if(n)n.talked=1}else if(!bad(p.day))S.heard[p.day]=1;break;
 case "decide":{const q=find(S.req,p.req);if(!q)break;S.req=S.req.filter(x=>x!=q);
  S.answers.unshift({ts,type:q.type,t:q.t,ok:!!p.ok,note:String(p.note||"").slice(0,120)});S.answers=S.answers.slice(0,20);
  if(q.type=="reward"){if(p.ok){if(find(S.rewards,S.dream)?.t==q.t)S.dream="";addLog(S,ts,"Reward approved: "+q.t,0)}else{S.pts+=q.c;addLog(S,ts,"Not yet: "+q.t+" (stars back)",q.c)}}
  if(q.type=="withdraw"){if(p.ok){const a=Math.min(q.c,S.save);S.save-=a;S.pts+=a;addLog(S,ts,"Took from save jar",a)}else addLog(S,ts,"Save jar: not this time",0)}break}
 case "jar":{const a=Math.min(num(p.a),S.pts);if(!a||!["save","give"].includes(p.to))break;S.pts-=a;S[p.to]+=a;addLog(S,ts,"Moved to "+p.to+" jar",-a);break}
 case "ask_withdraw":{const a=Math.min(num(p.a),S.save);if(!a)break;S.req.push({id:e.id,type:"withdraw",t:"Take "+a+" stars out of the save jar",c:a,ts});addLog(S,ts,"Asked to take "+a+" from save jar",0);break}
 case "withdraw":{const a=Math.min(num(p.a),S.save);if(!a)break;S.save-=a;S.pts+=a;addLog(S,ts,"Took from save jar",a);break}
 case "use_give":if(S.give>=100){S.give-=100;addLog(S,ts,"Give jar: good deed chosen",0)}break;
 case "interest":{if(bad(p.week)||S.intWeek==p.week||S.save<1)break;const i=Math.ceil(S.save*.1);S.save+=i;S.intWeek=p.week;addLog(S,ts,"Save jar interest",i);break}
 case "note":{const t=String(p.t||"");if(!t)break;const m=p.k=="msg",n={id:e.id,ts,t,p:m?0:num(p.p),...(m?{m:1}:{}),...(p.by?{by:String(p.by).slice(0,40)}:{}),...S.opened[e.id]};
  S.notes.unshift(n);earn(S,n.p);addLog(S,ts,noteLog(n),n.p);break} // all of them stay, so a yearly archive can be built later
 // take notes back: with their stars, or hide the words and leave him the stars
 case "unnote":{const ns=S.notes.filter(n=>n.id&&!n.gone&&Array.isArray(p.ids)&&p.ids.includes(n.id)),sum=ns.reduce((a,n)=>a+num(n.p),0);
  if(!ns.length||(p.stars&&S.pts<sum))break;
  for(const n of ns){const i=S.log.findIndex(l=>l.ts==n.ts&&l.t==noteLog(n));
   if(p.stars||!n.p){S.notes=S.notes.filter(x=>x!=n);if(i>=0)S.log.splice(i,1)}
   else{n.gone=1;if(i>=0)S.log[i].t="Stars from Mom or Dad"}}
  if(p.stars)earn(S,-sum);break}
 case "graduate":{const t=find(S.tasks,p.task);if(!t)break;t.kind="grow";t.grad=true;addLog(S,ts,"Habit graduated: "+t.t,0);break}
 }
 return S;
}
export function build(events){
 const order=e=>e.seq??e.ts,list=[...events].sort((a,b)=>order(a)-order(b)||a.ts-b.ts||a.id.localeCompare(b.id));
 let S=DEF();
 for(const e of list){if(order(e)>=HEALTH_FROM)S=addHealth(S);if(order(e)>=LEVELS_FROM)S=starLevels(S);try{S=apply(S,e)}catch(x){}
  const lv=levelOf(S.earned);if(lv>S.lvTop){S.lvTop=lv;S.lvAt=/^(import|reset)/.test(e.type)?0:e.at||e.ts}}
 return mathsOnly(starLevels(addHealth(S)));
}

export {R_,G_,LABTASK,GAMETASK,REWARDS,uid,key,addD,monday,weekKey,isWk,dayset,onDay,dayTasks,dayOk,goodDays,goodTotal,minus60,mustDone,rate,fmt12,DEF,migrate,weekStars};
