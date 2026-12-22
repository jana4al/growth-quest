// Small chess rules for Bolt's missions. Squares are 0..63, a8 first. Capitals are white (Bolt), lower case black.
const RAYS={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};
RAYS.q=[...RAYS.r,...RAYS.b];
const JUMPS={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],k:RAYS.q};
const at=(r,c)=>r>=0&&r<8&&c>=0&&c<8?r*8+c:-1;

// squares a piece attacks
export function reach(board,from){
 const p=board[from],t=p.toLowerCase(),r=from>>3,c=from&7,out=[];
 if(t=="p"){const d=p=="p"?1:-1;for(const dc of[-1,1]){const s=at(r+d,c+dc);if(s>=0)out.push(s)}return out}
 if(JUMPS[t]){for(const[dr,dc]of JUMPS[t]){const s=at(r+dr,c+dc);if(s>=0)out.push(s)}return out}
 for(const[dr,dc]of RAYS[t])for(let i=1;i<8;i++){const s=at(r+dr*i,c+dc*i);if(s<0)break;out.push(s);if(board[s])break}
 return out;
}
const isWhite=p=>p==p.toUpperCase();
// which black pieces could take whatever stands on "to" after the piece on "from" moves there
export function attackers(board,from,to){
 const b={...board};b[to]=b[from];delete b[from];
 return Object.keys(b).map(Number).filter(s=>!isWhite(b[s])&&reach(b,s).includes(to));
}
export const moves=(board,from)=>reach(board,from).filter(s=>!board[s]);

const pick=(a,rnd)=>a[Math.floor(rnd()*a.length)];
// level 0..2 adds more black pieces. danger=false gives a move that really is safe.
export function puzzle(level,danger,rnd=Math.random){
 for(let tries=0;tries<5000;tries++){
  const board={},free=()=>{let s;do s=Math.floor(rnd()*64);while(board[s]);return s};
  const hero=pick(level<1?["Q","R"]:["Q","Q","R","B","N"],rnd),from=free();board[from]=hero;
  board[free()]="K";board[free()]="k";
  for(let i=0,n=1+level+(rnd()<.5?1:0);i<n;i++){const p=pick(["n","b","r","p","q"],rnd),s=free();if(p=="p"&&(s<8||s>55))continue;board[s]=p}
  const wk=+Object.keys(board).find(s=>board[s]=="K"),bk=+Object.keys(board).find(s=>board[s]=="k");
  if(Math.abs((wk>>3)-(bk>>3))<2&&Math.abs((wk&7)-(bk&7))<2)continue;
  // nobody in check, and Bolt's piece starts out safe
  if(Object.keys(board).map(Number).some(s=>isWhite(board[s])?reach(board,s).includes(bk):reach(board,s).some(x=>x==wk||x==from)))continue;
  const all=moves(board,from),bad=all.filter(s=>attackers(board,from,s).length==1),good=all.filter(s=>!attackers(board,from,s).length);
  if(danger?!bad.length||!good.length:!good.length)continue;
  return {board,from,to:pick(danger?bad:good,rnd),hero};
 }
 throw new Error("no puzzle");
}
