// Bolt, a keen but careless robot. The child stops Bolt's unsafe chess moves.
import {puzzle,attackers,moves} from "./chess.js";
import {key} from "./logic.js";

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
const TOTAL=5,EVERY=2; // moves per mission; a new chapter every 2 missions

let api,M=null;
const days=()=>Object.keys(api.state().bolt||{}).sort();
export function init(a){api=a;api.el.addEventListener("click",click);render()}

function start(){const n=days().length,level=Math.min(2,Math.floor(n/3));
 const safeAt=Math.floor(Math.random()*TOTAL);
 M={level,i:0,right:0,unsure:0,missed:[],qs:Array.from({length:TOTAL},(_,i)=>puzzle(level,i!=safeAt)),step:"look",choice:null,msg:""};render()}

function click(e){
 const b=e.target.closest("button");if(!b)return;
 if(b.id=="bStart")return start();
 if(!M)return;
 const q=M.qs[M.i],bad=q&&attackers(q.board,q.from,q.to);
 if(M.step=="look"){
  if(b.dataset.sq!=null){const s=+b.dataset.sq,p=q.board[s];if(!p||p==p.toUpperCase()){M.msg="Tap a black piece, or choose \"It's safe\".";return render()}M.choice=s;M.msg=""}
  else if(b.id=="bSafe"){M.choice="safe";M.msg=""}
  else if(b.dataset.sure!=null&&M.choice!=null){
   const sure=b.dataset.sure=="1",ok=M.choice=="safe"?!bad.length:bad.includes(M.choice);
   if(!sure)M.unsure++;if(ok)M.right++;else M.missed.push(bad.length?NAME[q.board[bad[0]]]:"safe move");
   M.ok=ok;M.sure=sure;M.step=bad.length?"fix":"told"}
  else return;
 }else if(M.step=="fix"){
  if(b.dataset.sq==null)return;const s=+b.dataset.sq;if(!moves(q.board,q.from).includes(s))return;
  if(attackers(q.board,q.from,s).length){M.msg="A black piece can still reach that square. Look again.";return render()}
  M.msg="";M.step="told";M.saved=s;
 }else if(b.id=="bNext"){M.i++;M.step="look";M.choice=null;M.saved=null;M.msg="";
  if(M.i>=TOTAL){const r={day:key(new Date()),right:M.right,total:TOTAL,unsure:M.unsure,missed:M.missed};const done=M;M=null;
   if(!api.state().bolt?.[r.day])api.save(r);api.el.dataset.last=done.right;return render()}}
 else return;
 render();
}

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

export function render(){
 if(!api)return;
 const S=api.state(),done=S.bolt||{},n=days().length,today=done[key(new Date())],ch=Math.min(STORY.length,Math.floor(n/EVERY)+1);
 const story=`<details class="story"><summary>Bolt's story: chapter ${ch} of ${STORY.length}</summary>${STORY.slice(0,ch).reverse().map(c=>`<h3>${c[0]}</h3><p>${c[1]}</p>`).join("")}</details>`;
 let h=`<h2>🤖 Save Bolt's pieces</h2>`;
 if(!M){
  if(today){const hard=today.missed.filter(x=>x!="safe move");
   h+=`<p><b>Mission done!</b> You spotted ${today.right} of ${today.total}.${today.unsure?` You said "not sure" ${today.unsure} time${today.unsure>1?"s":""}: that is good thinking.`:""}</p>
    <p class="dinner">At dinner, teach Mom or Dad: <b>${hard.length?`how a ${hard[0]} can catch a piece`:"how you check a move before you make it"}</b>.</p><p class="note">Bolt is resting. A new mission is ready tomorrow.</p>`}
  else h+=`<p>Bolt moves too fast. Before each move, find the black piece that could catch it, or say it's safe. Bolt's pieces are in blue circles. ${TOTAL} moves, then you're done for today.</p><button type="button" class="go" id="bStart">Start mission</button>`;
  h+=story;
  if(!api.kid()&&n){const last=days().slice(-7).map(d=>done[d]),r=last.reduce((a,x)=>a+x.right,0),t=last.reduce((a,x)=>a+x.total,0),m={};
   last.forEach(x=>x.missed.forEach(p=>m[p]=(m[p]||0)+1));const w=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
   h+=`<p class="note">For parents: last ${last.length} mission${last.length>1?"s":""}, ${r} of ${t} spotted${w?`; most often missed: ${w[0]}`:""}.</p>`}
  api.el.innerHTML=h;return}
 const q=M.qs[M.i],piece=NAME[q.hero.toLowerCase()],bad=attackers(q.board,q.from,q.to);
 h+=`<p class="tag">Move ${M.i+1} of ${TOTAL}</p>`;
 if(M.step=="look")h+=`<p>Bolt wants to move the <b>${piece}</b> to the <b>flashing square</b>. Who could catch it there? Tap that black piece.</p>${n<3?`<p class="note">${HINT[M.i%HINT.length]}</p>`:""}`;
 if(M.step=="fix")h+=`<p>${M.ok?"<b>You caught it!</b>":`<b>Not this time.</b> Look at the red piece.`} The ${NAME[q.board[bad[0]]]} can take the ${piece}. ${M.ok&&!M.sure?"You weren't sure, and you were right.":!M.ok&&!M.sure?"Good that you said you weren't sure.":""} Now tap a <b>safe</b> square (a dot) for Bolt.</p>`;
 if(M.step=="told")h+=`<p>${bad.length?`<b>Bolt is safe.</b> "Thank you!" says Bolt.`:M.ok?"<b>Right, that move is safe.</b>":"<b>That one was safe.</b> No black piece can reach the square."}</p>`;
 h+=board(q);
 if(M.step=="look")h+=M.choice==null?`<div class="row"><button type="button" id="bSafe">It's safe</button></div>`
  :`<div class="row"><b>${M.choice=="safe"?"You think it's safe.":"You picked the "+NAME[q.board[M.choice]]+"."}</b><button type="button" class="go" data-sure="1">I'm sure</button><button type="button" data-sure="0">Not sure</button></div>`;
 if(M.step=="told")h+=`<div class="row"><button type="button" class="go" id="bNext">${M.i==TOTAL-1?"Finish":"Next move"}</button></div>`;
 if(M.msg)h+=`<p class="note">${M.msg}</p>`;
 api.el.innerHTML=h;
}
