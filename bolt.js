// Bolt, a keen but careless robot. The child catches Bolt's mistakes: chess moves one day, sums the next.
import {puzzle,attackers,moves} from "./chess.js";
import {key} from "./logic.js";
import {mission,MISTAKES,SKILLS} from "./maths.js";

const GLYPH={k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"},NAME={k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"};
const HINT=["Look along the straight lines: ♜ and ♛.","Look along the slanting lines: ♝ and ♛.","Knights jump in an L shape.","Pawns take one step slanting down."];
const STORY=[
 ["The box in the attic","Under a dusty blanket sat a small robot with one wobbly wheel. It blinked twice. \"I am Bolt,\" it said. \"I am going to be a chess champion. What is chess?\""],
 ["The first game","Bolt pushed its queen forward very fast. \"Speed!\" it cried. Then a knight took the queen. Bolt stared for a long time. \"Maybe,\" it said quietly, \"speed is not the whole plan.\""],
 ["The note on the wall","Bolt wrote a note and stuck it on the wall: LOOK FIRST. Then it forgot to look at the note. You will have to remind it."],
 ["The library visit","Bolt tried to read forty chess books at once and fell over. \"One page,\" it said from the floor. \"One page, and then I try it.\""],
 ["The knight who hides","\"Knights are sneaky,\" said Bolt. \"They jump where I am not looking.\" So it practised drawing L shapes in the sand until its arm squeaked."],
 ["The bad day","Bolt lost three games and hid in the box. After a while the lid opened. \"Losing still hurts,\" it said. \"But I saw something in game two. Want to hear it?\""],
 ["The tournament sign","A sign went up in town: CHESS DAY, ALL WELCOME. Bolt's lights flickered. \"What if I make mistakes there?\" You said, \"You will. Then what?\" Bolt thought. \"Then I look again.\""],
 ["Look first","At Chess Day, Bolt's hand hovered over the queen. Everyone waited. Bolt looked at the straight lines, the slanting lines and the knights. Then it smiled, and moved something else."]];
const TOTAL=5,EVERY=2; // moves or sums per mission; a new chapter every 2 missions

let api,M=null;
const results=g=>api.state()[g=="chess"?"bolt":"boltMaths"]||{};
const days=g=>Object.keys(results(g)).sort();
const count=()=>days("chess").length+days("maths").length;
// one mission a day, taking turns
const turn=()=>(days("maths").at(-1)||"")<(days("chess").at(-1)||"")?"maths":"chess";
export function init(a){api=a;api.el.addEventListener("click",click);api.el.addEventListener("submit",submit);render()}

function start(game){const level=Math.min(2,Math.floor(days(game).length/3));
 const safeAt=Math.floor(Math.random()*TOTAL);
 M={game,level,i:0,right:0,unsure:0,missed:[],step:"look",choice:null,msg:"",blocks:false,
  qs:game=="maths"?mission(TOTAL):Array.from({length:TOTAL},(_,i)=>puzzle(level,i!=safeAt))};render()}

function judge(sure,ok,missed){if(!sure)M.unsure++;if(ok)M.right++;else M.missed.push(missed);M.ok=ok;M.sure=sure}
function next(){M.i++;M.step="look";M.choice=null;M.saved=null;M.msg="";M.blocks=false;
 if(M.i<TOTAL)return render();
 const r={day:key(new Date()),right:M.right,total:TOTAL,unsure:M.unsure,missed:M.missed},game=M.game;M=null;
 if(api.tryOnly()){api.say(`Practice done: ${r.right} of ${r.total}. Not saved.`);return render()}
 if(!results(game)[r.day])api.save(game,r);render()}

function click(e){
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.start)return start(b.dataset.start);
 if(!M)return;
 if(b.id=="bQuit"){M=null;return render()}
 if(b.id=="bNext")return next();
 const q=M.qs[M.i];
 if(M.game=="maths"){
  if(b.id=="bBlocks")M.blocks=true;
  else if(M.step=="look"&&b.dataset.say){M.choice=b.dataset.say;M.msg=""}
  else if(M.step=="look"&&b.dataset.sure!=null&&M.choice){judge(b.dataset.sure=="1",(M.choice=="yes")==!q.why,SKILLS[q.skill]);M.step=q.why?"fix":"told"}
  else if(M.step=="why"&&b.dataset.why){M.saidWhy=b.dataset.why;M.step="told"}
  else return;
  return render();
 }
 const bad=attackers(q.board,q.from,q.to);
 if(M.step=="look"){
  if(b.dataset.sq!=null){const s=+b.dataset.sq,p=q.board[s];if(!p||p==p.toUpperCase()){M.msg="Tap a black piece, or choose \"It's safe\".";return render()}M.choice=s;M.msg=""}
  else if(b.id=="bSafe"){M.choice="safe";M.msg=""}
  else if(b.dataset.sure!=null&&M.choice!=null){
   judge(b.dataset.sure=="1",M.choice=="safe"?!bad.length:bad.includes(M.choice),bad.length?NAME[q.board[bad[0]]]:"safe move");M.step=bad.length?"fix":"told"}
  else return;
 }else if(M.step=="fix"){
  if(b.dataset.sq==null)return;const s=+b.dataset.sq;if(!moves(q.board,q.from).includes(s))return;
  if(attackers(q.board,q.from,s).length){M.msg="A black piece can still reach that square. Look again.";return render()}
  M.msg="";M.step="told";M.saved=s;
 }else return;
 render();
}
function submit(e){e.preventDefault();if(!M||M.game!="maths"||M.step!="fix")return;const q=M.qs[M.i],v=api.el.querySelector("#bAns").value.trim();if(!v)return;
 if(+v!==q.answer){M.msg="Not yet. Count the blocks again, one row at a time.";return render()}
 M.msg="";M.step="why";render()}

function board(q){
 const bad=attackers(q.board,q.from,q.to),legal=M.step=="fix"?moves(q.board,q.from):[];
 let h="";
 for(let s=0;s<64;s++){const p=q.board[s],cls=["sq",((s>>3)+(s&7))%2?"d":"l"];
  if(s==q.from)cls.push("from");if(s==q.to&&M.step!="told")cls.push("to");if(s===M.choice)cls.push("sel");
  if(M.step!="look"&&bad.includes(s))cls.push("danger");if(legal.includes(s))cls.push("can");if(M.step=="told"&&s===M.saved)cls.push("saved");
  const label=`${"abcdefgh"[s&7]}${8-(s>>3)}${p?" "+(p==p.toUpperCase()?"Bolt's ":"black ")+NAME[p.toLowerCase()]:""}${s==q.to?", Bolt wants to move here":""}`;
  h+=`<button type="button" class="${cls.join(" ")}" data-sq="${s}" aria-label="${label}">${p?`<span class="${p==p.toUpperCase()?"w":"k"}">${GLYPH[p.toLowerCase()]}\uFE0E</span>`:""}</button>`}
 return `<div class="board">${h}</div>`;
}

// blocks in rows of ten
function blocks(q){
 const run=(n,c)=>Array(n).fill(c),row=a=>{let h="";for(let i=0;i<a.length;i+=10)h+=`<div class="blk">${a.slice(i,i+10).map(c=>`<i class="${c}"></i>`).join("")}</div>`;return h};
 if(q.skill=="add")return row([...run(q.a,"one"),...run(q.b,"two")]);
 if(q.skill=="sub")return row([...run(q.a-q.b,"one"),...run(q.b,"gone")]);
 if(q.skill=="miss")return row([...run(q.a,"one"),...run(q.b-q.a,"gap")]);
 return run(q.b,0).map(()=>row(run(q.a,"one"))).join('<div class="split"></div>');
}
const KEY={add:"Blue, then orange.",sub:"The crossed blocks are taken away.",miss:"The empty boxes are the missing part.",times:"Each set is one group."};

function sumView(q){
 let h="";
 if(M.step=="look"){h+=`<p>${q.skill=="miss"?"Bolt filled in the missing number:":"Bolt says:"}</p><div class="mq">${q.skill=="miss"?q.text.replace("?",q.claim):`${q.text} = ${q.claim}`}</div><p>Is Bolt right?</p>`;
  h+=M.blocks?blocks(q)+`<p class="note">${KEY[q.skill]}</p>`:`<div class="row"><button type="button" id="bBlocks">Show blocks</button></div>`;
  h+=`<div class="row"><button type="button" class="${M.choice=="yes"?"on":""}" data-say="yes" aria-pressed="${M.choice=="yes"}">Bolt is right</button><button type="button" class="${M.choice=="no"?"on":""}" data-say="no" aria-pressed="${M.choice=="no"}">Bolt is wrong</button></div>`;
  if(M.choice)h+=`<div class="row"><button type="button" class="go" data-sure="1">I'm sure</button><button type="button" data-sure="0">Not sure</button></div>`}
 if(M.step=="fix")h+=`<p>${M.ok?"<b>You caught it!</b>":"<b>Look closer.</b> Bolt made a mistake."} ${M.ok&&!M.sure?"You weren't sure, and you were right.":!M.ok&&!M.sure?"Good that you said you weren't sure.":""}</p><div class="mq">${q.text}${q.skill=="miss"?"":" = ?"}</div>${blocks(q)}<p class="note">${KEY[q.skill]}</p>
  <form class="row"><label for="bAns">${q.skill=="miss"?"The missing number":"The right answer"}</label><input id="bAns" inputmode="numeric" autocomplete="off" style="width:90px"><button class="go">Check</button></form>`;
 if(M.step=="why")h+=`<p><b>Yes, it's ${q.answer}.</b> Bolt said ${q.claim}. What did Bolt do?</p><div class="row">${q.choices.map(c=>`<button type="button" data-why="${c}">${MISTAKES[c]}</button>`).join("")}</div>`;
 if(M.step=="told"){h+=q.why?`<p><b>${M.saidWhy==q.why?"That's it!":"Good try."}</b> ${MISTAKES[q.why]}. "Now I see," says Bolt.</p>`
   :`<p><b>${M.ok?"Yes, Bolt got this one right!":"Bolt was right this time."}</b> ${q.skill=="miss"?q.text.replace("?",q.answer):`${q.text} = ${q.answer}`}.</p>${blocks(q)}`;
  h+=`<div class="row"><button type="button" class="go" id="bNext">${M.i==TOTAL-1?"Finish":"Next sum"}</button></div>`}
 return h;
}

// redraw only when something changed, and keep the story open
function show(h){if(api.el._h===h)return;const open=api.el.querySelector(".story")?.open;api.el._h=h;api.el.innerHTML=h;if(open&&api.el.querySelector(".story"))api.el.querySelector(".story").open=true}

export function render(){
 if(!api)return;
 const box=api.el.querySelector("#bAns"),typed=box?.value,had=box&&box===document.activeElement; // a sync must not wipe his typing
 const n=count(),today=key(new Date()),ch=Math.min(STORY.length,Math.floor(n/EVERY)+1);
 const done=["chess","maths"].find(g=>results(g)[today]);
 const story=`<details class="story"><summary>Bolt's story: chapter ${ch} of ${STORY.length}</summary>${STORY.slice(0,ch).reverse().map(c=>`<h3>${c[0]}</h3><p>${c[1]}</p>`).join("")}</details>`;
 let h=`<h2>🤖 Help Bolt</h2>`;
 if(!M){
  if(api.tryOnly())h+=`<p>He gets one mission a day, maths and chess taking turns. You can try either one; yours is not saved.</p><div class="row"><button type="button" data-start="chess">Try chess</button><button type="button" data-start="maths">Try maths</button></div>`+(done?`<p class="note">Today he did the ${done} mission: ${results(done)[today].right} of ${results(done)[today].total}.</p>`:"");
  else if(done){const r=results(done)[today],hard=r.missed.filter(x=>x!="safe move");
   h+=`<p><b>Mission done!</b> You spotted ${r.right} of ${r.total}.${r.unsure?` You said "not sure" ${r.unsure} time${r.unsure>1?"s":""}: that is good thinking.`:""}</p>
    <p class="dinner">At dinner, teach Mom or Dad: <b>${done=="maths"?(hard.length?`one of Bolt's mistakes in ${hard[0]}`:"how you check if a sum is right"):(hard.length?`how a ${hard[0]} can catch a piece`:"how you check a move before you make it")}</b>.</p><p class="note">Bolt is resting. Tomorrow: a ${turn()=="maths"?"maths":"chess"} mission.</p>`}
  else{const g=turn();h+=(g=="chess"?`<p>Bolt moves too fast. Before each move, find the black piece that could catch it, or say it's safe. Bolt's pieces are in blue circles.</p>`:`<p>Bolt has been doing sums. Some are right and some are wrong. Can you catch the mistakes?</p>`)+`<button type="button" class="go" data-start="${g}">Start ${g} mission</button>`}
  h+=story;
  if(!api.kid())for(const g of["chess","maths"]){const last=days(g).slice(-7).map(d=>results(g)[d]);if(!last.length)continue;const m={};
   last.forEach(x=>x.missed.forEach(p=>m[p]=(m[p]||0)+1));const w=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
   h+=`<p class="note">For parents, ${g}: last ${last.length} mission${last.length>1?"s":""}, ${last.reduce((a,x)=>a+x.right,0)} of ${last.reduce((a,x)=>a+x.total,0)} spotted${w?`; most often missed: ${w[0]}`:""}.</p>`}
  show(h);return}
 const q=M.qs[M.i];
 h+=`<div class="row" style="justify-content:space-between"><span class="tag">${M.game=="maths"?"Sum":"Move"} ${M.i+1} of ${TOTAL}</span>${api.tryOnly()?'<button type="button" class="sm" id="bQuit">Stop</button>':""}</div>`;
 if(M.game=="maths"){show(h+sumView(q)+(M.msg?`<p class="note">${M.msg}</p>`:""));const now=api.el.querySelector("#bAns");if(now&&typed!=null){now.value=typed;if(had)now.focus()}return}
 const piece=NAME[q.hero.toLowerCase()],bad=attackers(q.board,q.from,q.to);
 if(M.step=="look")h+=`<p>Bolt wants to move the <b>${piece}</b> to the <b>flashing square</b>. Who could catch it there? Tap that black piece.</p>${days("chess").length<3?`<p class="note">${HINT[M.i%HINT.length]}</p>`:""}`;
 if(M.step=="fix")h+=`<p>${M.ok?"<b>You caught it!</b>":`<b>Not this time.</b> Look at the red piece.`} The ${NAME[q.board[bad[0]]]} can take the ${piece}. ${M.ok&&!M.sure?"You weren't sure, and you were right.":!M.ok&&!M.sure?"Good that you said you weren't sure.":""} Now tap a <b>safe</b> square (a dot) for Bolt.</p>`;
 if(M.step=="told")h+=`<p>${bad.length?`<b>Bolt is safe.</b> "Thank you!" says Bolt.`:M.ok?"<b>Right, that move is safe.</b>":"<b>That one was safe.</b> No black piece can reach the square."}</p>`;
 h+=board(q);
 if(M.step=="look")h+=M.choice==null?`<div class="row"><button type="button" id="bSafe">It's safe</button></div>`
  :`<div class="row"><b>${M.choice=="safe"?"You think it's safe.":"You picked the "+NAME[q.board[M.choice]]+"."}</b><button type="button" class="go" data-sure="1">I'm sure</button><button type="button" data-sure="0">Not sure</button></div>`;
 if(M.step=="told")h+=`<div class="row"><button type="button" class="go" id="bNext">${M.i==TOTAL-1?"Finish":"Next move"}</button></div>`;
 if(M.msg)h+=`<p class="note">${M.msg}</p>`;
 show(h);
}
