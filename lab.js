// The math lab: ten kinds of math game, a short daily mission, a rocket that grows, and a report for parents.
import {T} from "./words.js";
import * as X from "./maths.js";
import * as G from "./grade2.js";
import {key,FLOWS,labPlan,labFull,labLevel,missions,skillState,isSkill,focusOn} from "./logic.js";

const F={
 quick:["⚡","Quick five","Five sums. No clock. The tricky ones come back."],
 catch:["🔍","Catch the mistake","{F} did some sums. Which ones are wrong, and why?"],
 story:["📖","Story math","Read a tale. Find the picture that fits. Solve it."],
 line:["🐸","Jump the line","Find the hidden place, then jump to it."],
 balance:["⚖️","Balance it","Make both sides weigh the same."],
 detective:["🕵️","Number detective","Follow the clues to the secret number."],
 pyramid:["🧱","Number pyramid","Every brick is the two below it, added."],
 rows:["🌱","Equal rows","Plant the seeds in rows. Find every way."],
 race:["🏁","Race to 21","Add 1, 2 or 3. Land on 21 to win."],
 stump:["✍️","Stump Mom or Dad","Write your own math story for them."]};
Object.assign(F,{
 build:["🔢","Build the number","Hundreds, tens and ones, up to 1,000."],
 clock:["⏰","Clock time","Read the clock, and set it yourself."],
 shop:["🪙","At the store","Count coins and pay the exact price."],
 measure:["📏","Measure it","Rulers, and graphs that tell you things."],
 shapes:["🍕","Shapes and shares","Name the shape. Share the pizza fairly."]});
// a game, or one single skill
const info=f=>isSkill(f)?[G.SKILL[f.slice(2)].icon,G.SKILL[f.slice(2)].name,"Five questions about one thing."]:F[f].map(x=>T(x));
const topic=f=>G.GAMES.includes(f)||isSkill(f);
const SLOT=["Warm-up","Main game","Puzzle: you pick"];
const EXTRA=3; // games allowed after the mission, then his friend gets sleepy
const TRY={
 quick:"Roll two dice and say the total. Ask \"How did you get it?\", even when it's right.",
 catch:"Make a mistake on purpose when you count the plates. See if he catches you.",
 story:"At dinner, turn something real into a story: \"We had 12 rolls and ate 7.\" Ask him to draw it before he answers.",
 line:"Think of a number from 0 to 100. He guesses, you say only \"higher\" or \"lower\".",
 balance:"Put 8 and 5 Lego bricks in one hand, 10 in the other. Ask how many more make it fair.",
 detective:"Play 20 questions with a secret number: \"Is it even? Is it more than 50?\"",
 pyramid:"Draw a 3-brick pyramid on paper and hide one number. Then he makes one for you.",
 rows:"Set out 12 coins. Ask for every way to make equal rows.",
 race:"Play Race to 21 out loud, with no screen. Let him find out which numbers are safe."};
Object.assign(TRY,{
 build:"Say a number like \"three hundred five\". He writes it. Zeros are the tricky part.",
 clock:"Ask \"What time is it?\" at a real clock with hands, two or three times this evening.",
 shop:"Tip some coins on the table. Ask him to make 48¢, then to do it with fewer coins.",
 measure:"Find a ruler. Guess how long a spoon is, then measure it. Who was closer?",
 shapes:"Let him cut the toast or the pizza into fair fourths. Ask \"Are they equal? How do you know?\""});
const TRYG={"Numbers to 1,000":TRY.build,"Add and subtract":"Ask 27 + 15 at dinner. Let him say the tens first, then the ones.","Word problems":TRY.story,Time:TRY.clock,Money:TRY.shop,Measuring:TRY.measure,Graphs:"Count forks, spoons and cups. He draws a bar graph of them on paper.","Shapes and shares":TRY.shapes};
// one part of the rocket and one chapter for every two missions
const EVERY=2,STORY=[
 ["The box in the attic","legs","Something was snoring under a dusty blanket. The blanket sneezed. \"I am {F},\" said a small voice. \"I was on my way somewhere important. I have forgotten where.\" Beside the box lay half a drawing: four metal legs, and the words STAND FIRM."],
 ["The other half","body","The second half of the drawing was inside a library book, used as a bookmark. Put together, the two halves made a rocket. \"Oh!\" said {F}. \"Up. I was going up.\" Then, very quietly, \"But I am not good at sums.\""],
 ["Measure twice","window","{F} cut the window too small. Then too big. Then the table lost a corner. \"Stop,\" said a small bird on the roof. \"You guess. Then you hope. Try looking.\" {F} measured once, measured again, and the window went in with a click."],
 ["The bird has a name","nose","The bird was called Seven. She had six brothers and sisters and was tired of explaining it. \"The top must be pointed,\" said Seven, \"or the sky will push you back.\" {F} asked how she knew. \"I have fallen off many roofs,\" said Seven."],
 ["The crash","left fin","It fell over in the night. All of it. In the morning {F} sat in the middle of the pieces and did not speak. Seven landed close by. She did not say \"never mind\". She said, \"Which piece fell first?\" It was the left side. There was nothing there to hold it up."],
 ["Two sides","right fin","\"If I add a fin on the left,\" said {F} slowly, \"it will fall to the right.\" Seven said nothing, but she looked pleased. {F} built the second fin before it was needed. Nobody had ever seen {F} fix a mistake that had not happened yet."],
 ["Somebody knocks","door","Three knocks. Outside stood an old traveller with a long scarf. \"I heard hammering,\" said the traveller. \"I built one of those once. I forgot the door. I stood outside my own rocket for a whole winter.\" {F} wrote DOOR at the top of the list."],
 ["The color argument","stripes","{F} wanted red. Seven wanted blue. They argued until dinner. Then they counted what they had: a little red and a little blue, and not enough of either. The stripes were the traveller's idea. Everyone else said it had been theirs."],
 ["A voice in the wire","antenna","The antenna crackled. A voice said, \"...anyone... numbers wrong... cannot land...\" and then it was gone. {F} looked at the moon. Somebody was up there, going round and round, with a sum they could not solve."],
 ["The hardest night","engine","The engine needed forty-two small parts in the right order. {F} got it wrong eleven times. \"I used to think wrong meant stop,\" {F} told Seven. \"Now I think it means not that way.\" On the twelfth try, something deep inside began to hum."],
 ["Look first","flag","Everything was ready. {F} reached for the big button, and stopped. One more look. The legs were good. The door was good. The sum on the wall was wrong by ten. {F} fixed the sum, and then hung up a flag that said LOOK FIRST."],
 ["Up","fire","The voice near the moon belonged to a tiny mouse in a tiny ship. \"I kept getting it wrong,\" said the mouse. \"I nearly stopped.\" {F} sat down close by. \"Show me what you tried,\" said {F}. And then {F} remembered the important thing. It was not flying. It was this."]];

let api,M=null,typedFor=null;
const today=()=>key(new Date());
// the friend he chose; until then a parent sees these
const FACES="🦊 🦉 🐯 🐲 🐼 🐙 🦁 🐧 🦖 🦄 🐢 🐬".split(" ");
const friend=()=>api.state().friend||{face:"🦊",name:"Pip"};
const named=h=>{const p=friend();return h.replaceAll("{F}",()=>esc(p.name)).replaceAll("{E}",()=>esc(p.face))};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const btn=(a,txt,cls="")=>`<button type="button" class="${cls}" data-a="${a}">${txt}</button>`;
// in the middle of a game, on the page he is looking at
export const busy=()=>!!M&&api.el.offsetParent!==null&&!["friend","skills"].includes(M.flow);
export const leave=()=>{M=null};
export function init(a){api=a;const el=api.el;
 el.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const d=b.dataset.a,i=d.indexOf(":");act(i<0?d:d.slice(0,i),i<0?undefined:d.slice(i+1))});
 el.addEventListener("change",e=>{if(e.target.id=="focusSel")api.focus(e.target.value)});
 el.addEventListener("submit",e=>{e.preventDefault();act("enter")});
 el.addEventListener("input",e=>{if(M&&e.target.dataset.k)M.vals[e.target.dataset.k]=e.target.value});
 const drag=e=>{const s=e.target.closest?.("#nline");if(!s||!M||M.step!="ask"||(e.type=="pointermove"&&!e.buttons))return;e.preventDefault();
  const r=s.getBoundingClientRect();point(Math.round(Math.min(1,Math.max(0,((e.clientX-r.left)/r.width*640-24)/592))*q().max))};
 el.addEventListener("pointerdown",drag);el.addEventListener("pointermove",drag);
 el.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d||!e.target.closest("#nline")||M?.step!="ask")return;e.preventDefault();const m=q().max;point(Math.min(m,Math.max(0,(M.at??m/2)+d*m/100)))});
 render()}
const q=()=>M.qs[M.i];
const val=k=>{const v=String(M.vals[k]??"").trim();return /^\d{1,5}$/.test(v)?+v:null};

// ---------- running a game ----------
const MAKE={
 quick:(lv,S)=>X.quick(lv,Object.keys(S.fix)),catch:lv=>X.mission(5,Math.random,lv),line:lv=>X.line(lv),balance:lv=>X.balance(lv),
 pyramid:(lv,S)=>[0,1].map(i=>X.pyramid(lv,Math.random,(S.lab.pyramid?.runs||0)+i)),rows:lv=>X.rowsGame(lv)};
function start(flow){const S=api.state(),lv=labLevel(S,flow);
 M={flow,lv,i:0,right:0,total:0,missed:[],got:[],by:{},vals:{},msg:"",step:"ask",tries:0,qs:[]};
 if(flow=="story"){M.tale=X.tale(lv,Math.random,S.lab.story?.runs||0);M.qs=M.tale.qs;M.step="pick";M.no=[]}
 else if(flow=="detective"){const d=X.detective(lv);M.d=d;M.qs=d.clues;M.gone=[];M.tap=[]}
 else if(topic(flow))M.qs=isSkill(flow)?G.round(Array(5).fill(flow.slice(2)),lv):G.game(flow,lv);
 else if(flow=="race"){M.qs=[1,2];M.step="who"}
 else if(flow=="stump")M.pic=X.seed(Math.max(lv,Math.min(3,labLevel(S,"story"))));
 else M.qs=MAKE[flow](lv,S);
 fresh();draw();api.el.scrollIntoView({block:"start"})}
// what a new question needs
function fresh(){M.vals={};M.msg="";M.tries=0;M.gaveUp=0;const x=M.qs[M.i];
 if(M.flow=="story"){M.step="pick";M.no=[]}
 else if(M.flow=="catch"){M.step="look";M.choice=null;M.blocks=false}
 else if(M.flow=="line"){M.step=x.t=="jump"?"jump":"ask";M.at=null;M.path=[x.from]}
 else if(M.flow=="rows"){M.step="ask";M.r=2;M.c=2;M.found=[];M.slip=0}
 else if(M.flow=="pyramid"){M.step="ask";M.badB=[]}
 else if(M.flow!="race"){M.step="ask";M.no=[];M.b=[0,0,0];M.t=0;M.tray=[]}}
// only the first try counts, and nobody is told off for the second
function score(ok,label,skill){if(skill)(M.by[skill]=M.by[skill]||[]).push(ok?1:0);M.total++;if(ok)M.right++;else if(label)M.missed.push(label);M.ok=ok}
function next(){M.i++;if(M.i<M.qs.length){fresh();return draw()}finish()}
function finish(){const {flow,right,total,missed,got,two,by}=M,S=api.state(),was=labLevel(S,flow),k=today(),had=(S.labDay[k]||[]).length;
 const chapters=()=>Math.min(STORY.length,Math.floor(missions(api.state())/EVERY)),ch=chapters();
 M.step="end";M.extra=[];
 if(api.tryOnly())M.extra.push("You were trying it out. Nothing was saved.");
 else{api.save({lab:flow,sk:flow,name:info(flow)[1],first:right,day:k,right,total,missed,got,by,...(two?{two:1}:{})});
  const now=api.state();if(!two&&labLevel(now,flow)>was)M.extra.push(`⬆️ Level ${labLevel(now,flow)}! The next ${info(flow)[1]} will be a bit harder.`);
  if(chapters()>ch)M.extra.push(`🚀 New rocket part: the <b>${STORY[ch][1]}</b>! And a new chapter to read.`)}
 draw()}

function act(a,v){
 if(a=="start"){const S=api.state();if(!api.tryOnly()&&!may(S,v))return;return start(v)}
 if(a=="home"){M=null;return draw()}
 if(a=="skills"){M={flow:"skills",vals:{},step:"list",i:0,qs:[]};draw();return api.el.scrollIntoView({block:"start"})}
 if(a=="friend"){const p=api.state().friend;M={flow:"friend",face:p?.face||"",vals:{n:p?.name||""},msg:"",step:"ask",i:0,qs:[]};return draw()}
 if(!M)return;
 if(a=="next")return next();
 if(a=="replay"){fresh();return draw()}
 (ON[M.flow]||ON.topic)(a,v);if(M&&M.step!="end")draw()}
// before the mission is done: its games only. After it: a few more, until his friend is sleepy
function may(S,f){const k=today(),did=S.labDay[k]||[],plan=labPlan(S,k);
 if(!labFull(S,k))return plan.some(s=>!s.done&&(s.f?s.f==f:s.all.includes(f)));
 return f=="stump"?!did.includes(f):left(did)>0}
// writing a question uses no energy
const left=did=>Math.max(0,3+EXTRA-did.filter(f=>f!="stump").length);

// which 2nd grade skill a quick sum or a story belongs to
const fs=x=>x.op=="×"?"":x.op=="+"?(x.answer<21?"as.facts":"as.add2"):x.a<21?"as.facts":"as.sub2",ss=x=>x.kind=="two"?"st.two":["join","take","miss","compare","fewer","start"].includes(x.kind)?"st.one":"";
const ON={
 // every 2nd grade question works the same way: try, get a hint, try again, then see all the steps
 topic(a,v){if(M.step!="ask")return;const x=q(),nm=G.SKILL[x.id].name;let ok,why="";
  if(x.type=="pick"&&a=="opt"){ok=+v==x.a;if(!ok)M.no.push(+v)}
  else if(x.type=="num"&&a=="enter"){const n=val("a");if(n==null)return;ok=n==x.a;if(!ok&&!M.tries)M.vals={}}
  else if(x.type=="build"){if(a=="put"){const [i,d]=v.split(",").map(Number);M.b[i]=Math.min(9,Math.max(0,M.b[i]+d));M.msg="";return}
   if(a!="check")return;const n=M.b[0]*100+M.b[1]*10+M.b[2];ok=n==x.a;why=`You built ${n}. `}
  else if(x.type=="clock"){if(a=="turn"){M.t=(M.t+ +v+720)%720;M.msg="";return}if(a!="check")return;ok=M.t==x.a}
  else if(x.type=="pay"){if(a=="coin"){if(M.tray.length<16)M.tray.push(+v);M.msg="";return}if(a=="back"){M.tray.splice(+v,1);M.msg="";return}
   if(a!="check")return;const n=M.tray.reduce((s,c)=>s+c,0);ok=n==x.a;why=n?`You put down ${n}¢, and it costs ${x.a}¢. `:"Tap the coins to pay. "}
  else return;
  if(ok){score(!M.tries,nm,x.id);M.step="told";M.msg=""}
  else if(!M.tries&&!(x.type=="pick"&&x.opts.length<3)){M.tries=1;M.msg="Not yet. "+why+x.hint}
  else{score(false,nm,x.id);M.gaveUp=1;M.step="told"}},
 skills(){},
 friend(a,v){if(a=="face"){M.face=v;M.msg="";return}
  if(a!="enter")return;const n=String(M.vals.n||"").trim().replace(/\s+/g," ");
  if(!M.face){M.msg="Pick a picture first.";return}
  if(!/^[\p{L}\p{M}][\p{L}\p{M} '-]{1,11}$/u.test(n)){M.msg="Use 2 to 12 letters for the name.";return}
  if(X.TAKEN.includes(n.toLowerCase())){M.msg="Someone in the tales already has that name. Try another one.";return}
  api.save({lab:"friend",day:today(),face:M.face,name:n});M=null;draw()},
 quick(a){const x=q(),v=val("a");if(a!="enter"||M.step!="ask"||v==null)return;
  if(v==x.answer){if(!M.tries){score(true,"",fs(x));M.got.push(x.k)}else score(false,x.k,fs(x));M.step="told"}
  else if(!M.tries){M.tries=1;M.vals={};M.msg=x.hint}
  else{score(false,x.k,fs(x));M.step="told"}},
 balance(a){const x=q(),v=val("a");if(a!="enter"||M.step!="ask"||v==null)return;M.put=v;
  if(v==x.answer){score(!M.tries,"balance");M.step="told"}
  else if(M.tries<2){M.tries++;M.msg=v>x.answer?"The right side is too heavy. Try a smaller number.":"The right side is too light. Try a bigger number."}
  else{score(false,"balance");M.step="told"}},
 story(a,v){const x=q();
  if(a=="pic"&&M.step=="pick"){if(x.pics[+v]===x.pic){score(!M.no.length,X.KINDS[x.kind]);M.step="ask";M.tries=0;M.msg=""}
   else{M.no.push(+v);M.msg="Read it once more. What do you already know, and what is the \"?\"?"}return}
  const n=val("a");if(a!="enter"||M.step!="ask"||n==null)return;
  if(n==x.answer){score(!M.tries,X.KINDS[x.kind],ss(x));M.step="told"}
  else if(!M.tries){M.tries=1;M.vals={};M.msg=X.howTo(x.pic)}
  else{score(false,X.KINDS[x.kind],ss(x));M.step="told"}},
 catch(a,v){const x=q();
  if(a=="blocks")M.blocks=true;
  else if(a=="say"&&M.step=="look")M.choice=v;
  else if(a=="sure"&&M.step=="look"&&M.choice){M.sure=v=="1";score((M.choice=="yes")==!x.why,X.SKILLS[x.skill]);M.spot=M.ok;M.step=x.why?"fix":"told"}
  else if(a=="enter"&&M.step=="fix"){const n=val("a");if(n==null)return;if(n!=x.answer)M.msg="Not yet. Count the blocks again, one row at a time.";else{M.msg="";M.step="why"}}
  else if(a=="why"&&M.step=="why"){M.saidWhy=v;M.step="told"}},
 line(a,v){const x=q();
  if(x.t=="place"){if(a!="enter"||M.step!="ask")return;if(M.at==null){M.msg="Tap the line first.";return}
   const ok=Math.abs(M.at-x.n)<=x.near;
   if(ok||M.tries){score(ok&&!M.tries,"placing numbers");M.hit=ok;M.step="told"}
   else{M.tries=1;M.msg=`The middle is ${x.max/2}. Is ${x.n} before it or after it? Is it closer to the middle or to the end?`}return}
  const at=M.path.at(-1);
  if(a=="hop"&&M.step=="jump"){const n=at+ +v;if(n<0||n>x.max||M.path.length>30)return;M.path.push(n);if(n==x.to){score(M.path.length-1<=x.few+2,"jumping in few steps");M.step="gap";M.msg=""}}
  else if(a=="undo"&&M.step=="jump"&&M.path.length>1)M.path.pop();
  else if(a=="enter"&&M.step=="gap"){const n=val("a");if(n==null)return;
   if(n==x.answer){score(!M.tries,"finding the gap");M.step="told"}else if(!M.tries){M.tries=1;M.vals={};M.msg="Add up all your jumps. Jumps back count as taking away."}else{score(false,"finding the gap");M.step="told"}}},
 detective(a,v){const x=q();
  if(a=="card"&&M.step=="ask"&&!M.gone.includes(+v)){M.tap=M.tap.includes(+v)?M.tap.filter(n=>n!=+v):[...M.tap,+v];M.msg=""}
  else if(a=="check"&&M.step=="ask"){const over=M.tap.filter(n=>!x.out.includes(n)),left=x.out.filter(n=>!M.tap.includes(n)),ok=!over.length&&!left.length;
   if(!ok&&M.tries<2){M.tries++;M.msg=over.length&&left.length?"Look again. Some you crossed out do fit, and some that are left do not.":over.length?"Careful: you crossed out a number that fits the clue.":`Some numbers still don't fit this clue. Check every card.`;return}
   score(ok&&!M.tries,"number clues");M.fixed=!ok;M.gone=[...M.gone,...x.out];M.tap=[];M.step="told"}},
 pyramid(a){const x=q();if(a!="enter"||M.step!="ask")return;const holes=x.open.flatMap((r,y)=>r.map((o,i)=>o?y+"-"+i:null)).filter(Boolean);
  if(holes.some(h=>val(h)==null)){M.msg="Fill in every empty brick first.";return}
  M.badB=holes.filter(h=>{const [y,i]=h.split("-");return val(h)!=x.rows[y][i]});
  if(!M.badB.length){score(!M.tries,"number pyramids");M.msg="";M.step="told"}
  else if(M.tries<2){M.tries++;M.msg=M.badB.length==1?"One brick is not right yet. It has a red edge.":`${M.badB.length} bricks are not right yet. They have a red edge.`}
  else{score(false,"number pyramids");M.gaveUp=true;M.step="told"}},
 rows(a,v){const x=q();if(M.step!="ask")return;
  if(a=="r"||a=="c"){M[a]=Math.min(12,Math.max(2,M[a]+ +v));M.msg="";return}
  if(a=="plant"){const w=M.r+"×"+M.c,n=M.r*M.c;
   if(n!=x.n)M.msg=n>x.n?`That needs ${n} seeds. You only have ${x.n}.`:`That plants ${n} seeds. You still have ${x.n-n} in your hand.`;
   else if(M.found.includes(w))M.msg="You found that one already. Try turning it.";else{M.found.push(w);M.msg=`Yes! ${M.r} rows of ${M.c}.`}return}
  if(a=="all"){const left=x.ways.length-M.found.length;
   if(!left||M.slip>1){score(!left&&!M.slip,"equal rows");M.step="told"}
   else{M.slip++;M.msg=left==1?"So close. There is one more way.":`There are ${left} more ways to find.`}}},
 race(a,v){
  if(a=="who"&&M.step=="who"){if(v=="two"){M.two=true;M.qs=[1];M.step="play";M.turn=0;M.n=0;M.log=[]}else M.step="first";return}
  if(a=="first"){M.step="play";M.n=0;M.log=[];M.turn=v=="me"?0:1;if(M.turn)reply();return}
  if(a=="add"&&M.step=="play"){const s=+v;if(s>X.most(M.n))return;M.n+=s;M.log.push([M.turn,M.n]);
   if(M.n==X.GOAL)return over(M.turn);M.turn=1-M.turn;if(!M.two&&M.turn)reply()}
  function reply(){M.n+=X.friendStep(M.n,M.lv);M.log.push([1,M.n]);M.turn=0;if(M.n==X.GOAL)over(1)}
  function over(w){M.won=w;score(M.two||w==0,"race to 21");M.step="over"}
  if(a=="again"){M.i++;M.step="first"}
  if(a=="done")finish()},
 stump(a){if(a!="enter"||M.step!="ask")return;const t=String(M.vals.q||"").trim(),v=val("a");
  if(t.length<15||!t.includes("?")){M.msg="Write a story and end it with a question. Don't forget the question mark.";return}
  if(v==null){M.msg="Now work out the answer yourself, so you can check them.";return}
  if(v!=X.solve(M.pic)){M.msg="Look at the picture again. "+X.howTo(M.pic);return}
  M.sent={q:t,a:v};if(!api.tryOnly())api.save({lab:"stump",sk:"stump",name:F.stump[1],first:0,day:today(),q:t,a:v});
  M.step="end";M.extra=[api.tryOnly()?"You were trying it out. Nothing was sent.":T("Sent! Mom or Dad will find it on their phone.")];draw()}};
function point(n){n=Math.round(n);M.at=n;const m=api.el.querySelector("#nmark"),x=24+n/q().max*592;if(m){m.setAttribute("transform",`translate(${x} 0)`);m.style.display=""}}

// ---------- pictures ----------
// bar pictures for stories; "?" is always the part to find
export function pic({m,p}){const w=(n,all)=>Math.max(13,n/all*100),seg=(t,n,all,c="")=>`<i class="${c}" style="flex:${w(n,all)}">${t}</i>`,all=t=>`<div class="whole"><span>${t}</span></div>`,bar=x=>`<div class="bar4">${x}</div>`;
 const boxes=(n,t)=>Array.from({length:n},()=>`<i class="b1" style="flex:1">${t}</i>`).join("");
 if(m=="join"){const s=p.reduce((a,b)=>a+b,0);return `<div class="pic">${all("?")}${bar(p.map((n,i)=>seg(n,n,s,"b"+(i+1))).join(""))}</div>`}
 if(m=="take")return `<div class="pic">${all(p[0])}${bar(seg(p[1],p[1],p[0],"b1")+seg("?",p[0]-p[1],p[0],"bq"))}</div>`;
 if(m=="gap")return `<div class="pic">${bar(seg(p[0],1,1,"b1"))}${bar(seg(p[1],p[1],p[0],"b2")+seg("?",p[0]-p[1],p[0],"bq"))}</div>`;
 if(m=="groups")return `<div class="pic">${all("?")}${bar(boxes(p[0],p[1]))}</div>`;
 if(m=="share")return `<div class="pic">${all(p[0])}${bar(boxes(p[1],"?"))}</div>`;
 if(m=="two")return `<div class="pic">${bar(seg(p[0],p[0],p[0]+p[1],"b1")+seg(p[1],p[1],p[0]+p[1],"b2"))}${bar(seg("?",p[0]+p[1]-p[2],p[0]+p[1],"bq")+seg(p[2]+" gone",p[2],p[0]+p[1],"bx"))}</div>`;
 return `<div class="pic">${all("?")}${bar(boxes(p[0],p[1])+`<i class="b2" style="flex:1">${p[2]}</i>`)}</div>`}
// blocks in rows of ten
function blocks(x){const run=(n,c)=>Array(n).fill(c),row=a=>{let h="";for(let i=0;i<a.length;i+=10)h+=`<div class="blk">${a.slice(i,i+10).map(c=>`<i class="${c}"></i>`).join("")}</div>`;return h};
 const s=x.skill;if(s=="add"||s=="add2")return row([...run(x.a,"one"),...run(x.b,"two")]);
 if(s=="sub"||s=="sub2")return row([...run(x.a-x.b,"one"),...run(x.b,"gone")]);
 if(s=="miss")return row([...run(x.a,"one"),...run(x.b-x.a,"gap")]);
 return run(x.b,0).map(()=>row(run(x.a,"one"))).join('<div class="split"></div>')}
const KEY={add:"Blue, then orange.",add2:"Blue, then orange. Every full row is ten.",sub:"The crossed blocks are taken away.",sub2:"The crossed blocks are taken away. Every full row is ten.",miss:"The empty boxes are the missing part.",times:"Each set is one group."};
function placeLine(x,told){const X0=n=>24+n/x.max*592,tick=(n,l=n)=>`<line x1="${X0(n)}" x2="${X0(n)}" y1="44" y2="64" class="ln"/><text x="${X0(n)}" y="84">${l}</text>`;
 return `<svg id="nline" viewBox="0 0 640 92" tabindex="0" role="slider" aria-label="Number line from 0 to ${x.max}" aria-valuemin="0" aria-valuemax="${x.max}" aria-valuenow="0"><line x1="24" x2="616" y1="54" y2="54" class="ln"/>${tick(0)}${tick(x.max)}${M.lv<3||M.tries||told?tick(x.max/2):""}${told?`<g transform="translate(${X0(x.n)} 0)"><path d="M0 50L-9 32H9Z" fill="#13a38a"/><text y="24" class="good">${x.n}</text></g>`:""}<g id="nmark" transform="translate(${X0(M.at??0)} 0)" style="${M.at==null?"display:none":""}"><circle cy="54" r="11" fill="#ff7a2f" stroke="#17203a" stroke-width="2"/></g></svg>`}
function jumpLine(x){const pts=[...M.path,x.to],lo0=Math.min(...pts),hi0=Math.max(...pts),pad=Math.max(1,(hi0-lo0)*.08),lo=lo0-pad,hi=hi0+pad,X0=n=>24+(n-lo)/(hi-lo)*592,at=M.path.at(-1);
 const arcs=M.path.slice(1).map((n,i)=>{const a=X0(M.path[i]),b=X0(n),h=Math.min(46,10+Math.abs(b-a)*.45),d=n-M.path[i];return `<path d="M${a} 72Q${(a+b)/2} ${72-h*2} ${b} 72" class="arc${d<0?" back":""}"/>${Math.abs(b-a)>26?`<text x="${(a+b)/2}" y="${66-h}" class="sm">${d>0?"+":"−"}${Math.abs(d)}</text>`:""}`}).join("");
 return `<svg id="jline" viewBox="0 0 640 116" role="img" aria-label="{F} is on ${at}. The flag is on ${x.to}."><line x1="10" x2="630" y1="72" y2="72" class="ln"/>${arcs}<text x="${X0(x.to)}" y="${at==x.to?20:62}" class="flag">🚩</text><line x1="${X0(x.to)}" x2="${X0(x.to)}" y1="64" y2="80" class="ln"/><text x="${X0(x.to)}" y="106">${x.to}</text><line x1="${X0(x.from)}" x2="${X0(x.from)}" y1="64" y2="80" class="ln"/><text x="${X0(x.from)}" y="106">${x.from}</text><circle cx="${X0(at)}" cy="72" r="11" fill="#ff7a2f" stroke="#17203a" stroke-width="2"/>${at!=x.from&&at!=x.to&&Math.abs(X0(at)-X0(x.to))>34&&Math.abs(X0(at)-X0(x.from))>34?`<text x="${X0(at)}" y="106" class="good">${at}</text>`:""}</svg>`}
function scale(x,put,told){const d=put==null?-1:put-x.answer,a=told?0:d<0?-7:d>0?7:0,rad=a*Math.PI/180,L=[160-120*Math.cos(rad)+40,74-120*Math.sin(rad)],R=[200+120*Math.cos(rad),74+120*Math.sin(rad)];
 const pan=(c,t,cl)=>`<path d="M${c[0]} ${c[1]}l-52 50h104Z" fill="none" class="ln"/><rect x="${c[0]-66}" y="${c[1]+50}" width="132" height="42" rx="12" class="${cl}"/><text x="${c[0]}" y="${c[1]+79}" class="pan">${t}</text>`;
 return `<svg class="scale" viewBox="0 0 400 190" role="img" aria-label="${told?"The scale is level":"The scale is tilted"}"><path d="M200 74V176M160 180h80" class="ln"/><line x1="${L[0]}" y1="${L[1]}" x2="${R[0]}" y2="${R[1]}" class="ln"/><circle cx="200" cy="74" r="7" fill="#ffc93c" class="ln"/>${pan(L,x.left,"pa")}${pan(R,`${x.known} + ${told?x.answer:put??"?"}`,"pb")}</svg>`}
// what he has not earned yet is only an outline
const PARTS=[["legs",'<path d="M62 176L44 202M118 176l18 26" stroke="#8b93ab" stroke-width="9" stroke-linecap="round"/>'],["body",'<path d="M58 84h64v88q-32 12-64 0Z" fill="#b9c8ee"/>'],["window",'<circle cx="90" cy="108" r="15" fill="#3f7be0"/><path d="M80 104q6-8 14-6" stroke="#fff" stroke-width="3" fill="none"/>'],["nose",'<path d="M58 84Q64 40 90 24q26 16 32 60Z" fill="#ff5a5f"/>'],["left fin",'<path d="M58 128L30 176l28-8Z" fill="#ff7a2f"/>'],["right fin",'<path d="M122 128l28 48-28-8Z" fill="#ff7a2f"/>'],["door",'<path d="M78 172v-26q12-12 24 0v26Z" fill="#13a38a"/><circle cx="97" cy="160" r="2" fill="#17203a"/>'],["stripes",'<path d="M58 128h64v5H58Z" fill="#ff5a5f"/><path d="M58 135h64v5H58Z" fill="#2a6df4"/>'],["antenna",'<path d="M90 24V8" stroke="#17203a" stroke-width="3"/><circle cx="90" cy="7" r="5" fill="#ffc93c"/>'],["engine",'<path d="M74 178h32l7 14H67Z" fill="#566080"/>'],["flag",'<path d="M122 92h34l-9 9 9 9h-34Z" fill="#ffc93c"/>'],["fire",'<path d="M72 194q18 40 36 0q-18 9-36 0Z" fill="#ff9d2e"/>']];
const rocket=n=>`<svg class="rocket" viewBox="20 0 145 224" role="img" aria-label="{F}'s rocket: ${n} of ${PARTS.length} parts">${PARTS.map((p,i)=>`<g class="${i<n?"":"todo"}">${p[1]}</g>`).join("")}</svg>`;

// ---------- screens ----------
const ask=(label,go="Check",extra="")=>`<form class="mrow ans"><label for="labA">${label}</label><input id="labA" data-k="a" inputmode="numeric" autocomplete="off" maxlength="5">${extra}<button class="go">${go}</button></form>`;
const good=["You worked that out.","Yes. You looked carefully.","That's it.","Yes, and you took your time."];
const fb=(ok,t)=>`<div class="fb ${ok?"y":"n"}">${t}</div>`;
const say=()=>M.msg?`<div class="fb hint">💡 ${M.msg}</div>`:"";
const nextB=()=>`<div class="row">${btn("next",M.i==M.qs.length-1?"Finish":"Next","go")}</div>`;
const yes=()=>good[(M.i+M.total)%good.length];
const steps=x=>`<ol class="steps">${x.steps.map(s=>`<li>${s}</li>`).join("")}</ol>`;
const VIEW={
 topic(){const x=q(),told=M.step=="told";let h=`<p class="ask">${x.q}</p>`;
  if(x.pic)h+=x.pic;if(x.bar&&(M.tries||told))h+=pic(x.bar);
  if(x.type=="pick")h+=`<div class="opts${x.pics?" picsq":x.signs?" signs":""}">${x.opts.map((o,i)=>`<button type="button" data-a="opt:${i}" class="${told&&i==x.a?"right":""}" ${told||M.no.includes(i)?"disabled":""} ${x.pics?`aria-label="Picture ${i+1}"`:""}>${o}</button>`).join("")}</div>`;
  if(x.type=="build"){const b=told?[Math.floor(x.a/100),Math.floor(x.a/10)%10,x.a%10]:M.b,st=(i,t)=>`<div class="step">${btn(`put:${i},-1`,"−")}<b>${M.b[i]}</b>${btn(`put:${i},1`,"+")}<span>${t}</span></div>`;
   h+=`<div class="tray">${G.blocks10(...b)}</div>`+(told?"":`<div class="row">${x.big?st(0,"hundreds"):""}${st(1,"tens")}${st(2,"ones")}</div>`)}
  if(x.type=="clock"){const t=told?x.a:M.t;h+=G.clock(Math.floor(t/60)||12,t%60);if(!told)h+=`<div class="row"><div class="step">${btn("turn:-60","−")}<span>Hour</span>${btn("turn:60","+")}</div><div class="step">${btn("turn:-"+x.step,"−")}<span>${x.step} minutes</span>${btn("turn:"+x.step,"+")}</div></div>`}
  if(x.type=="pay"){const tr=told&&M.gaveUp?G.change(x.a):M.tray;h+=`<div class="tray coins">${tr.length?tr.map((c,i)=>`<button type="button" class="cn" data-a="back:${i}" ${told?"disabled":""} aria-label="Take back a ${G.COIN[c][0]}">${G.coin(c)}</button>`).join(""):`<span class="note">Tap a coin to put it here. Tap it again to take it back.</span>`}</div>`;
   if(!told)h+=`<div class="coins">${[25,10,5,1].map(c=>`<button type="button" class="cn" data-a="coin:${c}" aria-label="Add a ${G.COIN[c][0]}">${G.coin(c)}</button>`).join("")}</div>`}
  if(!told)return h+say()+(x.type=="num"?`<form class="mrow ans"><label for="labA">Answer</label><input id="labA" data-k="a" inputmode="numeric" autocomplete="off" maxlength="5">${x.unit?`<b>${x.unit}</b>`:""}<button class="go">Check</button></form>`:x.type=="pick"?"":`<div class="row">${btn("check","Check","go")}</div>`);
  const few=x.type=="pay"&&!M.gaveUp?(M.tray.length==x.few?" And with the fewest coins!":` You used ${M.tray.length} coins. It can be done with ${x.few}.`):"";
  if(x.type=="num")h+=`<div class="mq sm">${x.a}${x.unit=="¢"?"¢":x.unit?" "+x.unit:""}</div>`;
  h+=M.ok?fb(1,yes()+few)+`<details class="how2"><summary>Show me how it works</summary>${steps(x)}</details>`:fb(0,M.gaveUp?"Not this time. Here is how it works:":"You got it on the second try."+few+" Here is how it works:")+(x.pic2||"")+steps(x);
  return h+nextB()},
 skills(){const S=api.state();return `<p>Pick one thing to practice. Five questions each.</p>${G.GROUPS.map(g=>`<h3>${g[0]} ${g[1]}</h3><div class="skills">${g[2].map(([id,n])=>`<button type="button" data-a="start:s:${id}">${S.skill[id]?.star?"⭐ ":""}${n}</button>`).join("")}</div>`).join("")}<p class="note">⭐ means you were right on the first try, again and again.</p>`},
 friend(){return `<p>You will have a friend in the lab. This friend makes mistakes, and needs your help.</p><form class="stump"><b>1. Pick a picture</b><div class="faces">${FACES.map(f=>`<button type="button" data-a="face:${f}" class="${M.face==f?"on":""}" aria-pressed="${M.face==f}">${f}</button>`).join("")}</div><label for="labN">2. Give your friend a name</label><input id="labN" data-k="n" maxlength="12" autocomplete="off" autocapitalize="words" style="max-width:260px">${say()}<button class="go">${api.state().friend?"Save":"Let's start"}</button></form>`},
 quick(){const x=q();return M.step=="ask"?`<div class="mq">${x.text}</div>${say()}${ask("Answer")}`:`<div class="mq">${x.text} = ${x.answer}</div>${M.ok?fb(1,yes()):fb(0,(M.tries&&val("a")==x.answer?"Yes, on the second try. ":"Not this time. ")+esc(x.hint)+" This one will come back another day.")}${nextB()}`},
 balance(){const x=q(),told=M.step=="told",a=x.left.match(/^(\d+) \+ (\d+)$/),d=a&&x.known-a[1];
  return `<p>Which number makes the scale level?</p>${scale(x,M.tries||told?M.put:null,told)}${told?fb(M.ok,`${x.left} is ${x.L}, and ${x.known} + ${x.answer} is ${x.L} too.${d&&Math.abs(d)<3?` See the trick? ${x.known} is ${Math.abs(d)} ${d>0?"more":"less"} than ${a[1]}, so the other number is ${Math.abs(d)} ${d>0?"less":"more"} than ${a[2]}.`:""}`)+nextB():say()+ask("The missing number")}`},
 story(){const x=q();let h=M.i==0?`<p class="tale">${M.tale.open}</p>`:"";h=`<h3>${M.tale.title}</h3>`+h+`<p class="tale">${x.beat} <b>${x.text} ${x.q}</b></p>`;
  if(M.step=="pick")return h+`<p><b>Which picture fits the story?</b></p>${say()}<div class="pics">${x.pics.map((p,i)=>`<button type="button" data-a="pic:${i}" ${M.no.includes(i)?"disabled":""} aria-label="Picture ${i+1}">${pic(p)}</button>`).join("")}</div>`;
  return h+pic(x.pic)+(M.step=="ask"?say()+ask("So, the answer is"):fb(M.ok,(M.ok?yes()+" ":"")+`The answer is <b>${x.answer} ${x.unit}</b>.${M.ok?"":" "+X.howTo(x.pic)}`)+(M.i==3?`<p class="tale">${M.tale.end}</p>`:"")+nextB())},
 catch(){const x=q(),miss=x.skill=="miss";let h="";
  if(M.step=="look"){h=`<p>${miss?"{F} filled in the missing number:":"{F} says:"}</p><div class="mq">${miss?x.text.replace("?",x.claim):`${x.text} = ${x.claim}`}</div>${M.blocks?blocks(x)+`<p class="note">${KEY[x.skill]}</p>`:`<div class="row">${btn("blocks","Show blocks")}</div>`}
   <div class="row">${btn("say:yes","{F} is right",M.choice=="yes"?"on":"")}${btn("say:no","{F} is wrong",M.choice=="no"?"on":"")}</div>`;if(M.choice)h+=`<div class="row">${btn("sure:1","I'm sure","go")}${btn("sure:0","Not sure")}</div>`}
  if(M.step=="fix")h=`<p>${M.spot?"<b>You caught it!</b>":"<b>Look closer.</b> {F} made a mistake."} ${M.sure?"":M.spot?"You weren't sure, and you were right.":"Good that you said you weren't sure."}</p><div class="mq">${x.text}${miss?"":" = ?"}</div>${blocks(x)}<p class="note">${KEY[x.skill]}</p>${say()}${ask(miss?"The missing number":"The right answer")}`;
  if(M.step=="why")h=`<p><b>Yes, it's ${x.answer}.</b> {F} said ${x.claim}. What did {F} do?</p><div class="row">${x.choices.map(c=>btn("why:"+c,X.MISTAKES[c])).join("")}</div>`;
  if(M.step=="told")h=(x.why?`<p><b>${M.saidWhy==x.why?"That's it!":"Good try."}</b> ${X.MISTAKES[x.why]}. "Now I see," says {F}.</p>`:`<p><b>${M.spot?"Yes, {F} got this one right!":"{F} was right this time."}</b> ${miss?x.text.replace("?",x.answer):`${x.text} = ${x.answer}`}.</p>${blocks(x)}`)+nextB();
  return h},
 line(){const x=q();
  if(x.t=="place")return `<p>Where does <b class="big">${x.n}</b> live? Tap or slide on the line.</p>${placeLine(x,M.step=="told")}${M.step=="ask"?say()+`<form class="row"><button class="go">Check</button></form>`:fb(M.hit,M.hit?(M.at==x.n?"Exactly there!":`Very close. You put it on ${M.at}.`):`You put it on ${M.at}. The green arrow shows ${x.n}.`)+nextB()}`;
  const n=M.path.length-1;let h=`<p>{F} is on <b class="big">${M.path.at(-1)}</b>. Help {F} land on <b class="big">${x.to}</b> in as few jumps as you can.</p>${jumpLine(x)}<p class="note">Jumps: ${n}</p>`;
  if(M.step=="jump")h+=`<div class="row">${x.steps.map(s=>btn("hop:"+s,(s>0?"+":"−")+Math.abs(s),"hop")).join("")}${btn("undo","Undo")}</div>`;
  else h+=(M.step=="gap"?fb(1,n==x.few?`${n} jumps. That is the shortest way there is!`:`You got there in ${n} jumps. It can be done in ${x.few}.`)+`<p><b>How far is it from ${x.from} to ${x.to}?</b></p>${say()}${ask("The distance")}`:fb(M.ok,`From ${x.from} to ${x.to} is ${x.answer}. So ${x.to} − ${x.from} = ${x.answer}, and ${x.from} + ${x.answer} = ${x.to}.`)+nextB());return h},
 detective(){const x=q(),told=M.step=="told",last=told&&M.i==M.qs.length-1;
  return `<p>A secret number is hiding. Tap every card that does <b>not</b> fit the clue.</p><p class="clue">"${x.text}"</p><div class="cards">${M.d.cards.map(n=>`<button type="button" data-a="card:${n}" class="${M.gone.includes(n)?"gone":M.tap.includes(n)?"tap":last?"hit":""}" aria-pressed="${M.gone.includes(n)||M.tap.includes(n)}" ${told||M.gone.includes(n)?"disabled":""}>${n}</button>`).join("")}</div>${told?fb(M.ok,(M.fixed?"I crossed out the right ones for you. ":yes()+" ")+(last?`The secret number is <b>${M.d.secret}</b>. Case closed!`:`${M.d.cards.length-M.gone.length} numbers left.`))+nextB():say()+`<div class="row">${btn("check","Check this clue","go")}</div>`}`},
 pyramid(){const x=q(),told=M.step=="told";
  return `<p>Every brick is the two bricks below it, added together. Fill in the empty bricks.</p><form class="pyr">${x.rows.map((r,y)=>`<div>${r.map((n,i)=>x.open[y][i]?told?`<b class="mine">${n}</b>`:`<input data-k="${y}-${i}" class="${M.badB.includes(y+"-"+i)?"bad":""}" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Empty brick, row ${y+1}, number ${i+1}">`:`<b>${n}</b>`).join("")}</div>`).join("")}${told?"":say()+`<button class="go">Check</button>`}</form>${told?fb(M.ok,M.gaveUp?"Here is the finished pyramid. Try to see how each brick was made.":M.ok?yes()+" Every brick fits.":"You kept going until every brick fitted.")+nextB():""}`},
 rows(){const x=q(),told=M.step=="told",st=(k,l)=>`<div class="step"><span>${l}</span>${btn(k+":-1","−")}<b>${M[k]}</b>${btn(k+":1","+")}</div>`;
  return `<p>You have <b class="big">${x.n}</b> seeds. Plant them all in equal rows. Find <b>every</b> way.</p>${told?"":`<div class="row">${st("r","Rows")}${st("c","In each row")}</div><div class="dots" style="grid-template-columns:repeat(${M.c},minmax(0,22px))" role="img" aria-label="${M.r} rows of ${M.c}">${"<i></i>".repeat(M.r*M.c)}</div>`}
   <p>${M.found.length?`Found: <b>${M.found.map(w=>w.replace("×"," rows of ")).join(", ")}</b>`:"Nothing found yet. Some numbers can't be done at all!"}</p>${told?fb(M.ok,x.ways.length?`All the ways: ${x.ways.map(w=>w.replace("×"," × ")).join(", ")}. They come in pairs, because you can turn the garden.`:`${x.n} can't make equal rows. A number like that is called a <b>prime number</b>.`)+nextB():say()+`<div class="row">${btn("plant","Plant it","go")}${btn("all","I found every way")}</div>`}`},
 race(){const track=()=>`<div class="track">${Array.from({length:21},(_,i)=>{const l=M.log.find(z=>z[1]==i+1);return `<i class="${l?"p"+l[0]:""}${i==20?" end":""}">${i+1}</i>`}).join("")}</div>`,name=M.two?["Player 1","Player 2"]:["You","{F}"];
  if(M.step=="who")return `<p>Take turns. Add 1, 2 or 3 each time. Whoever lands exactly on <b class="big">21</b> wins.</p><p><b>Who are you playing?</b></p><div class="row">${btn("who:friend","{E} {F}, 2 rounds","go")}${btn("who:two",T("👪 Mom or Dad, on this device"),"sun")}</div>`;
  if(M.step=="first")return `<p><b>Round ${M.i+1} of 2. Who goes first?</b></p><p class="note">Think: does it matter?</p><div class="row">${btn("first:me","I go first","go")}${btn("first:friend","{F} goes first")}</div>`;
  const last=M.log.at(-1);
  if(M.step=="play")return `${track()}<p>${last?`${name[last[0]]} landed on <b class="big">${last[1]}</b>.`:"Start from 0."} <b>${M.two?name[M.turn]+", your":"Your"} turn.</b></p><div class="row">${[1,2,3].map(s=>`<button type="button" class="hop" data-a="add:${s}" ${s>X.most(M.n)?"disabled":""}>+${s}</button>`).join("")}</div>`;
  const w=M.won,tip=["Think back: who landed on 17? What could the other player do from there?","Try this: 21, 17, 13… what comes next? Those are the safe numbers."][Math.min(M.i,1)];
  return `${track()}${fb(M.two||!w,M.two?`${name[w]} wins!`:w?"{F} got there first this time.":"You won!")}<p class="clue">🔎 ${tip}</p><div class="row">${!M.two&&!M.i?btn("again","Round 2","go"):btn("done","Finish","go")}</div>`},
 stump(){return T`<p>Now <b>you</b> are the teacher. Write a story that fits this picture. Mom or Dad has to solve it.</p>${pic(M.pic)}<form class="stump"><label for="labQ">My story and question</label><textarea id="labQ" data-k="q" maxlength="300" rows="4" placeholder="A dragon had some eggs…"></textarea><label for="labA">The answer (secret)</label><input id="labA" data-k="a" inputmode="numeric" autocomplete="off" maxlength="5">${say()}<button class="go">Send it</button></form>`}};
function endView(){const f=M.flow,S=api.state(),talk=f=="stump"?"Don't tell them the answer!":M.missed.length&&f!="quick"&&f!="race"?`one thing that was tricky in ${info(f)[1]}`:{quick:"your favorite trick for a sum",catch:"how you check if a sum is right",story:"the tale, and let them solve one part",line:"how you find the shortest jumps",balance:"why = means \"the same as\"",detective:"which clue helped the most",pyramid:"how you found a missing brick",rows:"which number had the most ways",race:"which numbers are safe to land on",build:"what the 0 does in 305",clock:"what time it is, on a real clock",shop:"how you pay with the fewest coins",measure:"something you can measure together",shapes:"why fourths are smaller than halves"}[f]||`how ${info(f)[1].toLowerCase()} works`;
 return `${f=="stump"?`<p class="clue">"${esc(M.sent.q)}"</p>`:M.two?`<p><b>Good game!</b></p>`:`<p class="big2">${M.right} of ${M.total} on the first try.</p><p>${M.right==M.total?"You looked carefully every time.":"The ones you had to try again are the ones that made your brain grow."}</p>`}${M.extra.map(x=>`<div class="fb y">${x}</div>`).join("")}
  <p class="dinner">${f=="stump"?talk:T`At dinner, tell Mom or Dad: <b>${talk}</b>.`}</p><div class="row">${btn("home",!api.tryOnly()&&!labFull(S,today())?"Back to my mission":"Back to the lab","go")}</div>`}

function home(){const S=api.state();
 if(!S.friend&&!api.tryOnly()){act("friend");M.auto=1;return null}
 const k=today(),plan=labPlan(S,k),did=S.labDay[k]||[],full=labFull(S,k),n=missions(S),got=Math.min(STORY.length,Math.floor(n/EVERY)),open=Math.min(STORY.length,got+1),togo=EVERY-n%EVERY;
 const card=(f,cls="",state="")=>`<button type="button" class="game ${cls}" data-a="start:${f}"><span class="ico" aria-hidden="true">${info(f)[0]}</span><span><b>${info(f)[1]}</b><small>${info(f)[2]}</small>${state}</span></button>`;
 const fresh=f=>S.lab[f]?.runs||f=="stump"?"":'<em class="new">New</em>';
 let h=`<div class="labtop"><div><h2>{E} {F}'s math lab</h2><p>${got==STORY.length?"The rocket is finished!":`${togo} more mission${togo>1?"s":""} for the next rocket part.`}</p></div>${rocket(got)}</div>`;
 if(api.tryOnly())h+=(S.friend?"":T`<p class="note">He will pick this friend's picture and name. ${friend().name} is only an example.</p>`)+report(S)+T`<h3>Try his games</h3><p class="note">He gets one mission a day: a warm-up, a main game and a puzzle. You can play any game here, at his level. Yours is not saved.</p><div class="games"><button type="button" class="game pickS" data-a="skills"><span class="ico" aria-hidden="true">🎯</span><span><b>Pick a skill</b><small>All of 2nd grade in one list. Choose what you want to get better at.</small></span></button>${FLOWS.map(f=>card(f)).join("")}</div>`;
 else if(!full)h+=`<h3>Today's mission</h3><div class="slots">${plan.map((s,i)=>`<div class="slot ${s.done?"ok":""}"><span class="tag">${i+1}. ${SLOT[i]}${s.school?" · 🏫 this week at school":""}</span>${s.done?`<div class="game done"><span class="ico" aria-hidden="true">✓</span><span><b>${info(s.f)[1]}</b><small>Done</small></span></div>`:s.f?card(s.f,"",fresh(s.f)):`<div class="games">${s.all.map(f=>card(f,"",fresh(f))).join("")}</div>`}</div>`).join("")}</div>`;
 else{const bat=left(did);h+=`<div class="fb y"><b>Mission done!</b> ${bat?`{F} has energy for ${bat} more game${bat>1?"s":""}, if you want.`:"{F} is sleepy now. Time to go and play. See you tomorrow!"}</div><div class="batt" role="img" aria-label="Energy: ${bat} of ${3+EXTRA}">${Array.from({length:3+EXTRA},(_,i)=>`<i class="${i<bat?"on":""}"></i>`).join("")}</div>`;
  const more=FLOWS.filter(f=>may(S,f));if(more.length)h+=`<h3>${bat?"Pick any game":"One more thing you can do"}</h3><div class="games">${bat?`<button type="button" class="game pickS" data-a="skills"><span class="ico" aria-hidden="true">🎯</span><span><b>Pick a skill</b><small>All of 2nd grade in one list. Choose what you want to get better at.</small></span></button>`:""}${more.map(f=>card(f,"",fresh(f))).join("")}</div>`}
 const st=S.stump.slice(0,3);if(st.length)h+=T`<h3>My questions for Mom and Dad</h3>`+st.map(x=>`<div class="req"><span>${esc(x.q)}<br><b>${x.reply==null?"Waiting for their answer…":x.reply==x.a?`They said ${esc(x.reply)}. That's right!`:`They said ${esc(x.reply)}, you said ${esc(x.a)}. Show them how you did it!`}</b></span></div>`).join("");
 h+=`<details class="story"><summary>{F}'s story: chapter ${open} of ${STORY.length}</summary>${STORY.slice(0,open).map((c,i)=>`<h3>${i+1}. ${c[0]}</h3><p class="tale">${c[2]}</p>`).reverse().join("")}</details>`;
 h+=S.friend?`<div class="row">${btn("friend","Change my friend","sm")}</div>`:"";
 return h+(api.kid()||api.tryOnly()?"":report(S))}

function report(S){const played=[...FLOWS,...Object.keys(S.lab).filter(isSkill)].filter(f=>S.lab[f]?.hist?.length),sumr=a=>a.reduce((x,h)=>[x[0]+h.right,x[1]+h.total],[0,0]);let h=T`<div class="rep"><h3>For parents: how his math is going</h3>`;
 h+=school(S);if(!played.length)return h+T`<p class="note">Nothing yet. After his first mission you will see each game, his level and what to practice.</p></div>`;
 const rows=played.map(f=>{const L=S.lab[f],last=L.hist.slice(0,5),[r,t]=sumr(last),pc=Math.round(r/t*100),m={};last.forEach(x=>x.missed.forEach(z=>m[z]=(m[z]||0)+1));const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);return {f,L,pc,top}});
 h+=rows.map(({f,L,pc,top})=>`<div class="bar3 lr"><span>${info(f)[0]} ${info(f)[1]}<br><small>Level ${L.lv} of ${X.MAXLV} · played ${L.runs}</small></span><div class="bar"><i style="width:${pc}%;--c:${pc>=80?"var(--leaf)":pc>=50?"var(--sun)":"var(--coral)"}"></i></div><b>${pc}%</b></div>${top.length&&(["story","catch","line"].includes(f)||G.GAMES.includes(f))?`<p class="note">Tricky lately: ${top.map(esc).join(", ")}</p>`:""}`).join("");
 h+=T`<p class="note">The bar is how often he is right on the first try, over his last 5 games. 70 to 90% is ideal: hard enough to learn from. The app makes each game harder or easier by itself. Levels 1 to 3 are 2nd grade; level 4 is a first look at 3rd grade.</p>`;
 const fix=Object.keys(S.fix);if(fix.length)h+=T`<p><b>Sums that keep coming back until he knows them:</b> ${fix.slice(0,12).map(k=>esc(X.fact(k).text)).join(" · ")}</p>`;
 const w=[...rows].sort((a,b)=>a.pc-b.pc)[0];
 return h+`<div class="ok"><b>Try tonight, no screen (${info(w.f)[1]}):</b> ${isSkill(w.f)?T(TRYG[G.SKILL[w.f.slice(2)].group]):T(TRY[w.f])}</div></div>`}
// what school is teaching now, and a map of all 2nd grade skills
const STATE={strong:["✓","Strong"],learning:["◐","Learning"],help:["!","Needs help"],new:["○","Not tried yet"]};
function school(S){const now=focusOn(S,today()),all=Object.keys(G.SKILL),n=k=>all.filter(i=>skillState(S.skill[i])==k).length;
 return `<div class="q"><label for="focusSel">🏫 What is school teaching this week?</label><select id="focusSel"><option value="">Nothing special</option>${G.GROUPS.map(g=>`<optgroup label="${g[1]}">${g[2].map(([id,nm])=>`<option value="${id}"${id==now?" selected":""}>${nm}</option>`).join("")}</optgroup>`).join("")}</select></div><p class="note">${now?T`His main game is <b>${G.SKILL[now].name}</b> for 7 days from the day you picked it.`:T("Pick a skill, and it becomes his main game for 7 days.")}</p>
 <details class="story"${n("new")<all.length?" open":""}><summary>2nd grade map: ${n("strong")} of ${all.length} skills strong</summary><p class="note">${Object.entries(STATE).map(([k,s])=>`<span class="chip ${k}">${s[0]} ${s[1]}</span>`).join(" ")}</p>${G.GROUPS.map(g=>`<h4>${g[0]} ${g[1]}</h4><div>${g[2].map(([id,nm])=>{const k=skillState(S.skill[id]);return `<span class="chip ${k}" title="${STATE[k][1]}">${STATE[k][0]} ${nm}</span>`}).join(" ")}</div>`).join("")}</details>`}

// redraw only when something changed, so a sync never wipes what he is typing
function show(h){h=named(h);const el=api.el;if(el._h===h)return;const open=el.querySelector(".story")?.open,f=el.contains(document.activeElement)?document.activeElement.dataset.k:null;el._h=h;el.innerHTML=h;
 if(open&&el.querySelector(".story"))el.querySelector(".story").open=true;
 if(M)for(const i of el.querySelectorAll("[data-k]"))if(M.vals[i.dataset.k]!=null)i.value=M.vals[i.dataset.k];
 const key=M?M.flow+M.i+M.step:"";if(f)el.querySelector(`[data-k="${f}"]`)?.focus();else if(M&&key!=typedFor&&matchMedia("(pointer:fine)").matches)el.querySelector("form input,form textarea")?.focus();typedFor=key}
function draw(){if(!M){const h=home();return h==null?0:show(h)}
 // the picker opened by itself, but his choice has just arrived, or this is a parent
 if(M.auto&&(api.state().friend||api.tryOnly())){M=null;return draw()}
 const n=M.qs.length,head=`<div class="row labhead"><b>${M.flow=="friend"?"🧮 My math friend":M.flow=="skills"?"🎯 Pick a skill":info(M.flow)[0]+" "+info(M.flow)[1]}</b>${M.step!="end"&&n>1?`<span class="pips" role="img" aria-label="${M.i+1} of ${n}">${Array.from({length:n},(_,i)=>`<i class="${i<M.i?"on":i==M.i?"now":""}"></i>`).join("")}</span>`:""}${M.step=="end"||(M.flow=="friend"&&!api.state().friend)?"":btn("home",["friend","skills"].includes(M.flow)?"Back":"Stop","sm")}</div>`;
 show(head+(M.step=="end"?endView():(VIEW[M.flow]||VIEW.topic)()))}
export const render=()=>{if(api)draw()};
