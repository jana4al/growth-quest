// All the math behind the lab: makes the questions and knows the answers. {F} stands for the friend he named. No screens here, so it can be tested alone.
const int=(a,b,rnd)=>a+Math.floor(rnd()*(b-a+1));
const pick=(a,rnd)=>a[Math.floor(rnd()*a.length)];
const mix=(a,rnd)=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=int(0,i,rnd);[x[i],x[j]]=[x[j],x[i]]}return x};
export const MAXLV=4;

// ---------- quick five: number facts, each with a way to work it out ----------
const FACT=/^(\d+)([+−×])(\d+)$/;
export const isFact=k=>typeof k=="string"&&k.length<10&&FACT.test(k);
export function fact(k){const [,x,op,y]=FACT.exec(k),a=+x,b=+y;return {k,a,b,op,text:`${a} ${op} ${b}`,answer:op=="+"?a+b:op=="−"?a-b:a*b,hint:hint(a,op,b)}}
function hint(a,op,b){
 if(op=="+"){const big=Math.max(a,b),s=Math.min(a,b),one=big%10,ten=big-one,d=(10-one)%10;
  if(big==s)return `It's a double: two lots of ${big}.`;
  if(s>=10&&!one&&!(s%10))return `Only count the tens: ${big/10} tens and ${s/10} tens.`;
  if(!one)return `${big} has no ones, so nothing has to be carried. Tens and ones stay apart.`;
  if(s>=10)return `Tens first: ${ten} + ${s-s%10} = ${ten+s-s%10}. Then the ones: ${one} + ${s%10}. Put them together.`;
  if(d&&s>d)return `Go to ${big+d} first: ${big} + ${d} = ${big+d}. Then add ${s-d} more.`;
  if(d&&s==d)return `How many does ${big} need to reach the next ten?`;
  return big>=10?`Keep the ${ten}. Just add the ones: ${one} + ${s}.`:`Start at ${big} and count on ${s}.`}
 if(op=="−"){const one=a%10;
  if(b>=10)return b%10?`Take the tens first: ${a} − ${b-b%10} = ${a-b+b%10}. Then take ${b%10} more.`:`Only the tens change. Count back in tens from ${a}.`;
  if(one&&b>one)return `Go back to ${a-one} first: ${a} − ${one} = ${a-one}. Then take ${b-one} more.`;
  return `Think: ${b} and what makes ${a}? Count up from ${b}.`}
 return {2:`Double ${a}.`,3:`Double ${a}, then add one more ${a}.`,4:`Double ${a}, then double again.`,5:`Count in fives, ${a} times: 5, 10, 15…`,10:`${a} tens.`}[b]||`${a} groups of ${b}.`}
function newFact(lv,rnd){
 const add=()=>{const a=int(3,9,rnd),b=int(2,9,rnd);return `${a}+${b}`},sub=()=>{const b=int(3,9,rnd),c=int(2,9,rnd);return `${b+c}−${b}`};
 const tbl=t=>()=>`${int(2,10,rnd)}×${pick(t,rnd)}`;
 const plus=(m)=>()=>{const a=int(12,m,rnd),b=int(3,9,rnd);return `${a}+${b}`},minus=()=>{const a=int(21,49,rnd),b=int(3,9,rnd);return `${a}−${b}`};
 const add2=()=>{const a=int(12,58,rnd),b=int(11,38,rnd);return `${a}+${b}`},sub2=()=>{const a=int(41,95,rnd),b=int(11,38,rnd);return `${a}−${b}`};
 return pick([[add,sub],[add,sub,plus(39),minus],[sub,plus(69),minus,add2,sub2],[add2,sub2,tbl([2,5,10]),tbl([3,4])]][lv-1],rnd)()}
// facts he missed before come first, then new ones
export function quick(lv,due=[],rnd=Math.random,total=5){const ks=mix(due.filter(isFact),rnd).slice(0,3);
 while(ks.length<total){const k=newFact(lv,rnd);if(!ks.includes(k))ks.push(k)}
 return ks.map(fact)}

// ---------- catch the mistake: each wrong claim comes from a named, real kind of mistake ----------
export const MISTAKES={
 less:"{F} counted one too few",more:"{F} counted one too many",
 minus:"{F} took away instead of adding",plus:"{F} added instead of taking away",
 both:"{F} added the two numbers instead of finding the gap",
 sum:"{F} added the numbers instead of making groups",fewer:"{F} missed a whole group",extra:"{F} counted a group twice",
 carry:"{F} forgot the extra ten",swap:"{F} took the ones the wrong way round"};
export const SKILLS={add:"adding",sub:"taking away",miss:"missing numbers",times:"groups (times)",add2:"adding big numbers",sub2:"taking away big numbers"};
export function sum(skill,wrong,rnd=Math.random){
 let a,b,answer,text,cases;
 if(skill=="add"){a=int(4,9,rnd);b=int(3,9,rnd);answer=a+b;text=`${a} + ${b}`;cases={less:answer-1,more:answer+1,minus:Math.abs(a-b)}}
 else if(skill=="sub"){a=int(11,17,rnd);b=int(3,9,rnd);answer=a-b;text=`${a} − ${b}`;cases={less:answer-1,more:answer+1,plus:a+b}}
 else if(skill=="miss"){a=int(3,9,rnd);const c=a+int(3,9,rnd);b=c;answer=c-a;text=`${a} + ? = ${c}`;cases={less:answer-1,more:answer+1,both:a+c}}
 else if(skill=="add2"){const x=int(3,9,rnd),y=int(10-x+1,9,rnd);a=int(1,3,rnd)*10+x;b=int(1,2,rnd)*10+y;answer=a+b;text=`${a} + ${b}`;cases={carry:answer-10,less:answer-1,more:answer+1}}
 else if(skill=="sub2"){const x=int(1,5,rnd),y=int(x+1,9,rnd),t=int(1,3,rnd),u=t+int(1,2,rnd);a=u*10+x;b=t*10+y;answer=a-b;text=`${a} − ${b}`;cases={swap:(u-t)*10+y-x,plus:a+b}}
 else{do{a=pick([2,3,5,10],rnd);b=int(2,5,rnd)}while(a==2&&b==2);answer=a*b;text=`${b} groups of ${a}`;cases={sum:a+b,fewer:a*(b-1),extra:a*(b+1)}}
 const why=wrong?pick(Object.keys(cases),rnd):null,claim=why?cases[why]:answer;
 // the other choice offered must describe a different number, so only one explanation fits
 const other=why?pick(Object.keys(cases).filter(k=>cases[k]!=claim),rnd):null;
 return {skill,a,b,answer,claim,why,text,choices:why?(rnd()<.5?[why,other]:[other,why]):[]};
}
export function mission(total,rnd=Math.random,lv=1){
 const right=int(0,total-1,rnd),skills=mix(lv<3?["add","sub","miss","times"]:["add2","sub2","times","miss"],rnd);
 return Array.from({length:total},(_,i)=>sum(skills[i%4],i!=right,rnd));
}

// ---------- story math ----------
// Every tale has a beginning, four moments and an end. A math problem sits inside each moment.
export const TALES=[
 {title:"The midnight market",who:"{F}",pal:"Mia",place:"shop",box:"boxes",one:"box",job:"shop window",th:["springs","wheels","batteries","lamps"],gone:"are sold",open:"{F} has opened a tiny shop that sells things only at night. The sign says EVERYONE WELCOME. It is a little crooked.",beats:["The first customer knocks twice.","Then a very tall giraffe bumps its head on the sign.","A line! {F} has never seen a line before.","It is almost closing time."],end:"{F} turns the sign to CLOSED and straightens it at last. \"Good counting, partner.\""},
 {title:"The island with no name",who:"Captain Zoe",pal:"{F}",place:"cave",box:"chests",one:"chest",job:"treasure map",th:["shells","coins","maps","pearls"],gone:"are washed away",open:"The boat bumps onto the sand. No footprints. No flag. Only a trail of old bottles.",beats:["Inside the first bottle is a note: COUNT CAREFULLY.","A parrot copies everything the captain says.","The tide is coming in, quickly.","At last, something shines in the dark."],end:"The captain writes a name on the map: Counting Island."},
 {title:"Night at the library",who:"Omar",pal:"{F}",place:"reading room",box:"shelves",one:"shelf",job:"big display",th:["books","comics","bookmarks","puzzles"],gone:"are borrowed",open:"The lights go out and the library door clicks shut. Omar is not scared. Not very.",beats:["Something is moving behind the tall shelves.","It is only {F}, reading under a blanket with a flashlight.","The clock strikes eight. A page turns all by itself.","Footsteps! Somebody has a key."],end:"The librarian laughs. \"You tidied everything? Come back any night you like.\""},
 {title:"The highest camp",who:"Ravi",pal:"Mia",place:"big tent",box:"bags",one:"bag",job:"long climb",th:["ropes","flashlights","apples","blankets"],gone:"roll down the hill",open:"The mountain is so tall that its top is always asleep in a cloud.",beats:["The path splits in two. Ravi picks the steep one.","Wind! Hold on to everything.","They stop to rest, and a goat stops too.","The cloud opens. There is the top."],end:"They sit on the highest rock and share the last apple with the goat."},
 {title:"The bakery at dawn",who:"Mia",pal:"Omar",place:"warm oven room",box:"trays",one:"tray",job:"school fair",th:["rolls","muffins","pies","cookies"],gone:"are eaten",open:"It is still dark, but the bakery window glows orange. Something smells wonderful.",beats:["Flour is everywhere. Even the cat is white.","The oven goes PING.","The first customer presses a nose to the window.","Oh no. The cat has found the butter."],end:"By sunrise the shelves are full, and so is the cat."},
 {title:"Lost moon base",who:"{F}",pal:"Zoe",place:"moon base",box:"crates",one:"crate",job:"signal tower",th:["batteries","cables","moon rocks","tools"],gone:"float away",open:"\"Hello? Moon base?\" Nobody answers. {F} lands with a very small bump.",beats:["The door opens slowly. Dust floats like snow.","A green light blinks in the corner.","The floor hums. Something is waking up.","The big screen flickers on."],end:"\"Moon base here,\" says a sleepy voice. \"We were only napping.\""},
 {title:"The jungle bridge",who:"Zoe",pal:"Ravi",place:"tree house",box:"baskets",one:"basket",job:"new bridge",th:["planks","ropes","mangoes","bamboo poles"],gone:"fall into the river",open:"The old bridge is broken, and the monkeys are on the wrong side of the river.",beats:["The smallest monkey waves with both hands.","A frog sits down on the plans.","It rains for one minute, very hard.","Only one gap is left."],end:"The monkeys cross one by one. The smallest one crosses twice, just for fun."},
 {title:"The great toy rescue",who:"Omar",pal:"Mia",place:"attic",box:"drawers",one:"drawer",job:"toy hospital",th:["marbles","buttons","blocks","toy cars"],gone:"go missing",open:"A sign on the attic door says TOY HOSPITAL. PLEASE KNOCK SOFTLY.",beats:["The first patient is a bear with one ear.","A wind-up mouse runs in circles and will not stop.","Someone is hiding under the blanket.","One last toy, right at the bottom."],end:"Every toy is mended. Omar changes the sign: TOY HOSPITAL. EVERYONE IS WELL."}];
export const KINDS={join:"putting together",take:"taking away",miss:"finding what is missing",compare:"comparing",fewer:"tricky \"fewer\" stories",groups:"equal groups",share:"sharing equally",start:"finding the start",two:"two-step stories",plus:"groups and some more"};
// levels 1 to 3 are 2nd grade; level 4 is a first look at 3rd grade
const TYPES=[["join","take","groups"],["take","miss","compare","groups","join"],["compare","fewer","start","miss","two","join"],["two","plus","fewer","start","share","two"]];
// what each picture shows; the answer is worked out from the picture, so story and picture can never disagree
export const picture={
 join:(...p)=>({m:"join",p}),            // parts, total unknown
 take:(all,out)=>({m:"take",p:[all,out]}),  // whole known, one part known
 gap:(big,small)=>({m:"gap",p:[big,small]}), // two bars, how much longer
 groups:(n,a)=>({m:"groups",p:[n,a]}),    // n boxes of a
 share:(all,n)=>({m:"share",p:[all,n]}),   // whole split into n equal boxes
 two:(a,b,c)=>({m:"two",p:[a,b,c]}),      // a and b, then c goes
 plus:(n,a,e)=>({m:"plus",p:[n,a,e]})};    // n boxes of a and e more
export const solve=({m,p})=>m=="join"?p.reduce((a,b)=>a+b,0):m=="take"||m=="gap"?p[0]-p[1]:m=="groups"?p[0]*p[1]:m=="share"?p[0]/p[1]:m=="two"?p[0]+p[1]-p[2]:p[0]*p[1]+p[2];
const HOW={join:"Put the parts together.",take:"You know the whole and one part. Find the other part.",gap:"How much longer is the long bar? Count up from the short one.",groups:"Count one group at a time.",share:"The whole is split fairly. What goes in each box?",two:"Two steps. First put the two parts together, then take away.",plus:"Two steps. First count all the groups, then add the extra."};
export const howTo=pic=>HOW[pic.m];
export function problem(kind,lv,T,rnd){
 const P=picture,t=pick(T.th,rnd),W=T.who,F=T.pal,top=lv<2?9:lv<3?14:lv<4?28:39,lo=lv<3?3:8;
 let a=int(lo,top,rnd),b=int(lo,top,rnd);while(b==a)b=int(lo,top,rnd);
 const hi=Math.max(a,b),sm=Math.min(a,b),n=int(2,5,rnd),g=pick((lv<4?[2,3,4,5]:[3,4,5,6,10]).filter(x=>x!=n),rnd);
 let pic,text,q,bad,unit=t;
 if(kind=="join"){pic=P.join(a,b);text=`${W} has ${a} ${t}. ${F} brings ${b} more.`;q=`How many ${t} are there now?`;bad=[P.take(hi,sm),P.groups(n,hi)]}
 else if(kind=="take"){pic=P.take(a+b,b);text=`There are ${a+b} ${t} in the ${T.place}. Then ${b} of them ${T.gone}.`;q=`How many ${t} are left?`;bad=[P.join(a+b,b),P.groups(n,a+b)]}
 else if(kind=="miss"){pic=P.take(a+b,a);text=`${W} needs ${a+b} ${t} for the ${T.job}. ${W} has ${a} so far.`;q=`How many more ${t} does ${W} need?`;bad=[P.join(a+b,a),P.groups(n,a)]}
 else if(kind=="compare"){pic=P.gap(hi,sm);text=`${W} finds ${hi} ${t}. ${F} finds ${sm}.`;q=`How many more ${t} does ${W} find than ${F}?`;bad=[P.join(hi,sm),P.groups(n,hi)]}
 else if(kind=="fewer"){pic=P.join(hi,sm);text=`${F} has ${hi} ${t}. That is ${sm} fewer than ${W} has.`;q=`How many ${t} does ${W} have?`;bad=[P.take(hi,sm),P.groups(n,hi)]}
 else if(kind=="groups"){pic=P.groups(n,g);text=`There are ${n} ${T.box} in the ${T.place}. Each ${T.one} has ${g} ${t}.`;q=`How many ${t} are there altogether?`;bad=[P.join(n,g),n>g?P.take(n,g):P.take(g,n)]}
 else if(kind=="share"){pic=P.share(n*g,n);text=`${W} shares ${n*g} ${t} equally between ${n} ${T.box}.`;q=`How many ${t} does each ${T.one} get?`;bad=[P.join(n*g,n),P.take(n*g,n)]}
 else if(kind=="start"){pic=P.join(b,a);text=`Some ${t} are in the ${T.place}. Then ${b} of them ${T.gone}. Now there are ${a} left.`;q=`How many ${t} were there at the start?`;bad=[P.take(hi,sm),P.groups(n,a)]}
 else if(kind=="two"){const c=int(3,Math.min(20,a+b-3),rnd);pic=P.two(a,b,c);text=`${W} has ${a} ${t}. ${F} brings ${b} more. Then ${c} of them ${T.gone}.`;q=`How many ${t} are left?`;bad=[P.join(a,b,c),a>c?P.take(a,c):P.take(a+b+c,c)]}
 else{const e=int(2,9,rnd);pic=P.plus(n,g,e);text=`There are ${n} ${T.box} with ${g} ${t} in each. ${F} brings ${e} more ${t}.`;q=`How many ${t} are there altogether?`;bad=[P.join(n,g,e),P.groups(n,g)]}
 if(solve(pic)<2||bad.some(x=>solve(x)==solve(pic)))return problem(kind,lv,T,rnd); // a wrong picture must not give the right answer by luck
 return {kind,text,q,pic,answer:solve(pic),pics:mix([pic,...bad],rnd),unit}}
export function tale(lv,rnd=Math.random,nth=0){const T=TALES[nth%TALES.length],kinds=[];
 while(kinds.length<4)kinds.push(...mix(TYPES[lv-1],rnd));
 const qs=kinds.slice(0,4).map((k,i)=>({...problem(k,lv,T,rnd),beat:T.beats[i]}));
 // from level 3, one number in the tale has nothing to do with the question, so he has to read and not grab numbers
 if(lv>2)qs[int(0,3,rnd)].text+=` ${T.pal} is ${int(7,12,rnd)} years old.`;
 return {title:T.title,open:T.open,end:T.end,qs}}

// ---------- number line ----------
export const JUMPS=[[5,1,-1],[10,1,-1,-10],[10,5,1,-1,-10],[100,10,1,-1,-10]];
// fewest jumps between two numbers
export function fewest(from,to,steps,max){let now=[from],n=0;const seen=new Set(now);
 while(now.length&&n<60){if(now.includes(to))return n;const nx=[];for(const x of now)for(const s of steps){const y=x+s;if(y>=0&&y<=max&&!seen.has(y)){seen.add(y);nx.push(y)}}now=nx;n++}return -1}
export function line(lv,rnd=Math.random){const max=[20,100,100,1000][lv-1],near=[1,5,4,50][lv-1],steps=JUMPS[lv-1];
 const place=()=>{let n;do n=lv==4?int(2,98,rnd)*10:int(2,max-2,rnd);while(n%(max/2)==0);return {t:"place",n,max,near}};
 const jump=()=>{let from,to,f;do{from=lv==1?int(1,9,rnd):int(5,lv==4?300:50,rnd);to=from+(lv==1?int(5,10,rnd):lv==4?int(101,480,rnd):int(12,45,rnd));f=fewest(from,to,steps,max)}while(f<2||f>9);return {t:"jump",from,to,max,steps,few:f,answer:to-from}};
 return [place(),jump(),place(),jump()]}

// ---------- balance ----------
export function balance(lv,rnd=Math.random,total=4){return Array.from({length:total},()=>{let left,right,L,known;
 do{const m=lv<2?9:lv<3?15:lv<4?39:0;
  if(lv<4){const a=int(3,m,rnd),b=int(2,lv<3?9:12,rnd);
   if(lv>1&&rnd()<.4&&a>b){left=`${a} − ${b}`;L=a-b}else{left=`${a} + ${b}`;L=a+b}
   // near numbers, so he can move some across instead of working it all out
   known=rnd()<.6?a+pick([1,2,-1,-2],rnd):int(2,Math.max(2,L-1),rnd)}
  else{const a=int(3,9,rnd),b=pick([2,3,4,5],rnd);left=`${a} × ${b}`;L=a*b;known=int(2,L-1,rnd)}
 }while(L-known<1||known<1||L<4);
 return {left,L,known,answer:L-known}})}

// ---------- number detective: cross out what does not fit until one number is left ----------
const digits=n=>[...String(n)].reduce((a,b)=>a+ +b,0);
function clues(lv,n,rnd){const m=n+pick([-6,-4,-3,3,4,6],rnd),near=Math.max(1,n+pick([-3,-2,2,3],rnd)),tens=Math.floor(n/10),ones=n%10;
 const c=[[n%2?"I am an odd number.":"I am an even number.",x=>x%2==n%2],
  m<1||m>n?[`I am smaller than ${n+4}.`,x=>x<n+4]:[`I am bigger than ${m}.`,x=>x>m],
  [n%5?"You don't say me when you count in fives.":"You say me when you count in fives: 5, 10, 15…",x=>(x%5==0)==(n%5==0)]];
 if(lv<2)c.push([`I am less than 4 steps away from ${near}.`,x=>Math.abs(x-near)<4]);
 else c.push([`My two digits add up to ${digits(n)}.`,x=>digits(x)==digits(n)],[ones>tens?"My ones digit is bigger than my tens digit.":"My ones digit is not bigger than my tens digit.",x=>(x%10>Math.floor(x/10))==(ones>tens)],[`I have a ${ones} in me.`,x=>String(x).includes(String(ones))]);
 if(lv>2)c.push([n%3?"You don't say me when you count in threes.":"You say me when you count in threes: 3, 6, 9…",x=>(x%3==0)==(n%3==0)]);
 if(lv>3)c.push([n%4?"I can't be shared equally between 4.":"I can be shared equally between 4.",x=>(x%4==0)==(n%4==0)]);
 return c}
export function detective(lv,rnd=Math.random){const [lo,hi]=[[1,20],[10,50],[10,99],[10,99]][lv-1];
 for(;;){const cards=new Set();while(cards.size<12)cards.add(int(lo,hi,rnd));const all=[...cards].sort((a,b)=>a-b),n=pick(all,rnd);let left=all;const out=[];
  for(const [text,fits] of mix(clues(lv,n,rnd),rnd)){const keep=left.filter(fits);if(keep.length==left.length||out.length==4)continue;out.push({text,out:left.filter(x=>!fits(x))});left=keep;if(left.length==1)break}
  if(left.length==1&&out.length>2)return {cards:all,secret:n,clues:out}}}

// ---------- number pyramid: every brick is the sum of the two bricks under it ----------
const grow=base=>{const r=[base];while(r[0].length>1)r.unshift(r[0].slice(1).map((x,i)=>x+r[0][i]));return r};
// "0" marks an empty brick, top row first. Each pattern has exactly one solution.
const HOLES=[["0/00/111"],["0/10/101","0/01/101","1/10/010"],["1/10/100","1/01/001","0/00/000/1111"],["1/00/101","0/00/000/1111","0/10/100/1001"]];
export function pyramid(lv,rnd=Math.random,nth=0){const h=HOLES[lv-1][nth%HOLES[lv-1].length].split("/"),w=h.length,top=lv<2?6:lv<3?9:w>3?9:15;
 const rows=grow(Array.from({length:w},()=>int(lv<3?1:2,top,rnd)));
 return {rows,open:h.map(r=>[...r].map(c=>c=="0"))}}

// ---------- equal rows ----------
const SEEDS=[[6,8,10],[12,15,18,16],[20,24,14,13],[24,21,17,18,11]];
export const ways=n=>{const w=[];for(let r=2;r<=12;r++)if(n%r==0&&n/r>=2&&n/r<=12)w.push(r+"×"+n/r);return w};
// at most one number per game that can't be done, or he could pass by saying "that's all" twice
export function rowsGame(lv,rnd=Math.random){const all=mix(SEEDS[lv-1],rnd).map(n=>({n,ways:ways(n)})),can=all.find(x=>x.ways.length);return mix([can,all.find(x=>x!=can)],rnd)}

// ---------- race to 21: add 1, 2 or 3; whoever lands on 21 wins ----------
export const GOAL=21,most=(at)=>Math.min(3,GOAL-at);
export const best=at=>(GOAL-at)%4; // 0 = no winning step from here
export function friendStep(at,lv,rnd=Math.random){const b=best(at),smart=GOAL-at<=3||rnd()<[0,.4,.75,1][lv-1];return b&&smart?b:int(1,most(at),rnd)}

// ---------- his own story problem ----------
export function seed(lv,rnd=Math.random){const top=[9,12,25,30][lv-1],a=int(3,top,rnd),b=int(2,top,rnd),n=int(2,5,rnd),g=pick([2,3,5,10],rnd);
 return pick([picture.join(a,b),picture.take(a+b,b),...(lv>1?[picture.groups(n,g),picture.gap(a+b,a)]:[]),...(lv>3?[picture.share(n*g,n),picture.plus(n,g,int(2,6,rnd))]:[])],rnd)}

// names already used in the tales would make a problem impossible to read
export const TAKEN=["mia","omar","ravi","zoe","captain zoe","seven","captain","mom","dad"];
