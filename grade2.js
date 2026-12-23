// US 2nd grade math (Common Core list), one maker per skill. No screens here, so it can be tested alone.
// A question is {id, q, pic, type, a, opts, unit, steps, hint}. steps explain the answer one move at a time.
import {fact,problem,TALES,solve,howTo} from "./maths.js";
const int=(a,b,r)=>a+Math.floor(r()*(b-a+1)),pick=(a,r)=>a[Math.floor(r()*a.length)];
const mix=(a,r)=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=int(0,i,r);[x[i],x[j]]=[x[j],x[i]]}return x};
const num=(q,a,o={})=>({type:"num",q,a,...o});
// the right option is found by its place, so labels can hold any sign
function choose(q,right,wrong,r,o={}){const list=mix([right,...wrong],r);return {type:"pick",q,opts:list,a:list.indexOf(right),...o}}
const svg=(w,h,body,cls="",label="")=>`<svg viewBox="0 0 ${w} ${h}" class="g2 ${cls}" style="max-width:${w*1.5}px" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${body}</svg>`;
const parts=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
const s=(n,w)=>`${n} ${w}${n==1?"":"s"}`;

// ---------- place value ----------
export function blocks10(h,t,o){let x=0,b="";
 for(let i=0;i<h;i++){let g="";for(let k=1;k<10;k++)g+=`M${x} ${k*5}h50M${x+k*5} 0v50`;b+=`<rect x="${x}" width="50" height="50" class="hu"/><path d="${g}" class="gr"/>`;x+=56}
 if(h)x+=6;for(let i=0;i<t;i++){let g="";for(let k=1;k<10;k++)g+=`M${x} ${k*5}h6`;b+=`<rect x="${x}" width="6" height="50" class="te"/><path d="${g}" class="gr"/>`;x+=10}
 if(t)x+=8;for(let i=0;i<o;i++)b+=`<rect x="${x+Math.floor(i/5)*9}" y="${44-(i%5)*9}" width="6" height="6" class="on1"/>`;
 return svg(Math.max(60,x+Math.ceil(o/5)*9),52,`<g transform="translate(1 1)">${b}</g>`,"blk10",`${s(h,"hundred")}, ${s(t,"ten")}, ${s(o,"one")}`)}
const three=(r,lv)=>lv<2?int(11,99,r):lv<3?int(1,9,r)*100+int(1,9,r)*10+int(1,9,r):pick([()=>int(1,9,r)*100+int(1,9,r),()=>int(1,9,r)*100+int(1,9,r)*10,()=>int(101,999,r)],r)();
const ONES="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),TENS=",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
export const words=n=>n>99?ONES[Math.floor(n/100)]+" hundred"+(n%100?" "+words(n%100):""):n<20?ONES[n]:TENS[Math.floor(n/10)]+(n%10?"-"+ONES[n%10]:"");
const plus=n=>parts(n).map((d,i)=>d*[100,10,1][i]).filter(Boolean);
const NB={
 blocks(lv,r){let [h,t,o]=parts(three(r,lv));if(lv>3){h=int(1,4,r);t=int(1,5,r);o=int(11,18,r)}const a=h*100+t*10+o;
  return num("What number do the blocks show?",a,{pic:blocks10(h,t,o),hint:"A big square is 100. A stick is 10. A small one is 1.",steps:[...(h?[`${s(h,"big square")}: ${h*100}`]:[]),t?`${s(t,"stick")}: ${t*10}`:"No sticks: 0 tens",o?`${s(o,"small one")}: ${o}`:"No small ones: 0 ones",`${[h*100,t*10,o].filter(Boolean).join(" + ")} = ${a}`]})},
 build(lv,r){const a=three(r,lv),[h,t,o]=parts(a);return {type:"build",q:`Build the number <b class="big">${lv>2?words(a):a}</b>.`,a,big:lv>1,hint:lv>2?"Say it slowly. How many hundreds? Then what is left?":"Which digit is the tens? Which is the ones?",steps:[...(h?[`${h} in the hundreds place: ${s(h,"big square")}`]:[]),`${t} in the tens place: ${s(t,"stick")}`,`${o} in the ones place: ${s(o,"small one")}`,`Together: ${a}`]}},
 value(lv,r){let n,d;do{n=lv<2?int(12,98,r):int(112,987,r);d=parts(n)}while(new Set(String(n)).size<String(n).length||String(n).includes("0"));
  const i=int(lv<2?1:0,2,r),x=d[i],w=["hundreds","tens","ones"][i];return choose(`In <b class="big">${n}</b>, what is the <b>${x}</b> worth?`,String(x*[100,10,1][i]),[100,10,1].filter((_,k)=>k!=i).map(m=>String(x*m)),r,{hint:"Look at the place where the digit sits: hundreds, tens or ones?",steps:[`The ${x} is in the ${w} place.`,`${s(x,w.slice(0,-1))} is ${x*[100,10,1][i]}.`]})},
 expand(lv,r){const n=three(r,lv),p=plus(n);if(p.length<2)return NB.expand(lv,r);
  if(lv<4)return num(`${(lv>2?mix(p,r):p).join(" + ")} = ?`,n,{hint:"Hundreds, then tens, then ones. Is a place empty?",steps:[`${parts(n)[0]} hundreds, ${parts(n)[1]} tens, ${parts(n)[2]} ones`,`Write the digits in that order: ${n}`]});
  const i=int(0,p.length-1,r);return num(`${n} = ${p.map((x,k)=>k==i?"?":x).join(" + ")}`,p[i],{hint:`Break ${n} into hundreds, tens and ones.`,steps:[`${n} is ${p.join(" + ")}.`,`The missing part is ${p[i]}.`]})},
 words(lv,r){const n=three(r,lv);return num(`Write the number: <b>${words(n)}</b>`,n,{hint:"Say it slowly and write one place at a time.",steps:[...(n>99?[`Hundreds: ${parts(n)[0]}`]:[]),`Tens: ${parts(n)[1]}`,`Ones: ${parts(n)[2]}`,`So it is ${n}.`]})},
 compare(lv,r){let a=three(r,lv),b;const p=parts(a);if(r()<.12)b=a;else if(lv<2)b=r()<.5?p[2]*10+p[1]:int(11,99,r);else b=r()<.6?p[0]*100+p[2]*10+p[1]:p[0]*100+int(10,99,r);
  if(b<10)b=a+1;const right=a<b?"<":a>b?">":"=",P=parts(a),Q=parts(b),i=[0,1,2].find(k=>P[k]!=Q[k]);
  return {type:"pick",q:`<span class="big">${a}</span> ◯ <span class="big">${b}</span><br>Which sign goes in the circle?`,opts:["&lt;","=","&gt;"],a:["<","=",">"].indexOf(right),signs:1,hint:"Start with the biggest place. The open side of the sign looks at the bigger number.",steps:i==null?["Every digit is the same.",`${a} = ${b}`]:[...(i?[`The ${i==2&&a>99?"hundreds and tens are":(a>99?"hundreds":"tens")+(i==2?" are":" are")} the same.`]:[]),`Look at the ${["hundreds","tens","ones"][i]}: ${P[i]} and ${Q[i]}.`,`${Math.max(P[i],Q[i])} is more, so ${a} ${a<b?"&lt;":"&gt;"} ${b}.`]}},
 skip(lv,r){const by=pick([[5,10],[5,10,100],[5,10,100],[2,5,10,100]][lv-1],r),down=lv>2&&r()<.5;let a=lv<2?by*int(1,8,r):by==100?int(1,5,r)*100+int(0,9,r)*10:by==5||by==2?by*int(by==2?10:20,by==2?60:120,r):int(101,850,r);
  if(by==100&&a>500)a-=300;if(down)a+=by*4;const seq=[0,1,2,3].map(i=>a+(down?-by:by)*i),n=a+(down?-by:by)*4;
  return num(`<span class="big">${seq.join(", ")}, ?</span><br>What comes next?`,n,{hint:"How much does it change each time?",steps:[`Each number is ${by} ${down?"less":"more"}.`,`${seq[3]} ${down?"−":"+"} ${by} = ${n}`]})},
 more(lv,r){const by=lv<2?10:pick([10,100],r),up=r()<.5,n=lv<2?int(21,89,r):lv<3?int(2,8,r)*100+int(1,8,r)*10+int(0,9,r):lv<4?int(210,880,r):up?int(2,8,r)*100+90+int(0,9,r):int(2,8,r)*100+int(0,9,r),d=lv>3?10:by,a=up?n+d:n-d;
  return num(`What is <b>${d} ${up?"more":"less"}</b> than <b class="big">${n}</b>?`,a,{hint:`Only think about the ${d==10?"tens":"hundreds"}.`,steps:[`${d} ${up?"more":"less"} means one ${d==10?"ten":"hundred"} ${up?"more":"less"}.`,`${n} ${up?"+":"−"} ${d} = ${a}`]})},
 even(lv,r){const n=lv<2?int(5,20,r):lv<3?int(11,99,r):int(100,999,r),ev=n%2==0,dots=lv<2?svg(Math.ceil(n/2)*20+4,44,Array.from({length:n},(_,i)=>`<circle cx="${12+Math.floor(i/2)*20}" cy="${12+(i%2)*20}" r="7" class="dt"/>`).join(""),"",`${n} dots in pairs`):"";
  return {type:"pick",q:`Is <b class="big">${n}</b> even or odd?`,opts:["Even","Odd"],a:ev?0:1,pic:dots,hint:"Can everybody get a partner?",steps:[lv<2?ev?"Every dot has a partner.":"One dot has no partner.":`Look at the ones digit: ${n%10}.`,`${n} is ${ev?"even":"odd"}.`,...(ev&&n<21?[`${n} = ${n/2} + ${n/2}`]:[])]}}};

// ---------- adding and taking away ----------
export function addSteps(a,b){const A=parts(a),B=parts(b),out=[];if(a>99||b>99)out.push(`Hundreds: ${A[0]*100} + ${B[0]*100} = ${(A[0]+B[0])*100}`);
 const T=(A[1]+B[1])*10,O=A[2]+B[2],H=(A[0]+B[0])*100;out.push(`Tens: ${A[1]*10} + ${B[1]*10} = ${T}`,`Ones: ${A[2]} + ${B[2]} = ${O}`+(O>9?" (that makes a new ten)":""),`${[H,T,O].filter(Boolean).join(" + ")} = ${a+b}`);return out}
export function subSteps(a,b){const out=[];let at=a;const go=d=>{if(d){out.push(`${at} − ${d} = ${at-d}`);at-=d}},[h,t,o]=parts(b);
 go(h*100);if(at%100<t*10&&at%100){const f=at%100-at%10;go(f);go(t*10-f)}else go(t*10);if(at%10<o&&at%10){const f=at%10;go(f);go(o-f)}else go(o);return out}
const two=(r,lv)=>{let a,b;do{a=int(11,lv<2?55:68,r);b=int(11,lv<2?44:58,r)}while(a+b>100||(a%10+b%10>9)==(lv<2));return [a,b]};
const AS={
 facts(lv,r){const b=int(2,9,r),c=int(2,9,r),k=r()<.5?`${b}+${c}`:`${b+c}−${b}`,f=fact(k);return num(`<span class="big">${f.text} = ?</span>`,f.answer,{hint:f.hint,steps:[f.hint,`${f.text} = ${f.answer}`]})},
 add2(lv,r){const [a,b]=two(r,lv);return num(`<span class="big">${a} + ${b} = ?</span>`,a+b,{hint:"Add the tens. Add the ones. Then put them together.",steps:addSteps(a,b),pic2:blocks10(0,parts(a)[1],a%10)+blocks10(0,parts(b)[1],b%10)})},
 sub2(lv,r){let a,b;do{a=int(31,98,r);b=int(11,a-5,r)}while((a%10<b%10)==(lv<2)||b%10==0);return num(`<span class="big">${a} − ${b} = ?</span>`,a-b,{hint:`Take away the tens first: ${a} − ${b-b%10}. Then the ones.`,steps:subSteps(a,b)})},
 four(lv,r){const n=lv<3?3:4,x=int(1,9,r);let v;do{v=[int(1,3,r)*10+x,int(1,2,r)*10+10-x,...Array.from({length:n-2},()=>int(11,lv<3?29:24,r))]}while(v.reduce((a,b)=>a+b)>(lv<3?100:120));v=mix(v,r);
  const p=v.find((z,i)=>v.some((y,j)=>j!=i&&(z+y)%10==0)),i=v.indexOf(p),j=v.findIndex((y,k)=>k!=i&&(p+y)%10==0),rest=v.filter((_,k)=>k!=i&&k!=j);let at=v[i]+v[j];const st=[`${v[i]} + ${v[j]} = ${at}: the ones make a ten.`];rest.forEach(z=>{st.push(`${at} + ${z} = ${at+z}`);at+=z});
  return num(`<span class="big">${v.join(" + ")} = ?</span>`,at,{hint:"Find two numbers whose ones make 10. Add those first.",steps:st})},
 add3(lv,r){let a,b;do{a=int(112,lv<2?450:680,r);b=int(lv<2?101:105,lv<2?440:590,r)}while(a+b>1000||(lv<2)!=(a%10+b%10<10&&a%100+b%100<100));return num(`<span class="big">${a} + ${b} = ?</span>`,a+b,{hint:"Hundreds with hundreds, tens with tens, ones with ones.",steps:addSteps(a,b)})},
 sub3(lv,r){let a,b;do{a=int(230,990,r);b=int(101,a-20,r)}while((lv<2)!=(a%10>=b%10&&a%100>=b%100));return num(`<span class="big">${a} − ${b} = ?</span>`,a-b,{hint:"Take away the hundreds, then the tens, then the ones.",steps:subSteps(a,b)})},
 rows(lv,r){const R=int(2,5,r),C=int(2,5,r),sq=lv>1&&r()<.5,list=Array(R).fill(C).join(" + "),pic=svg(C*26+4,R*26+4,Array.from({length:R*C},(_,i)=>sq?`<rect x="${2+i%C*26}" y="${2+Math.floor(i/C)*26}" width="26" height="26" class="sqr"/>`:`<circle cx="${15+i%C*26}" cy="${15+Math.floor(i/C)*26}" r="9" class="dt"/>`).join(""),"",`${R} rows of ${C}`);
  if(lv>2&&r()<.5&&R!=C&&C*C!=R*C)return choose("Which addition matches the picture, row by row?",list,[Array(R+1).fill(C).join(" + "),`${R} + ${C}`],r,{pic,hint:"How many in one row? How many rows?",steps:[`Each row has ${C}.`,`There are ${R} rows, so add ${C} exactly ${R} times: ${list}`]});
  return num(sq?"How many small squares make this rectangle?":"How many dots are there?",R*C,{pic,hint:"Count one row. Then add that number once for every row.",steps:[`Each row has ${C}. There are ${R} rows.`,`${list} = ${R*C}`]})}};

// ---------- story problems ----------
function story(kinds,lv,r){const T=pick(TALES,r),x=problem(pick(kinds,r),Math.min(lv,4),T,r);return num(x.text+" <b>"+x.q+"</b>",x.answer,{unit:x.unit,bar:x.pic,hint:howTo(x.pic),steps:[howTo(x.pic),...(x.pic.m=="two"?[`${x.pic.p[0]} + ${x.pic.p[1]} = ${x.pic.p[0]+x.pic.p[1]}`,`${x.pic.p[0]+x.pic.p[1]} − ${x.pic.p[2]} = ${x.answer}`]:x.pic.m=="join"?[`${x.pic.p.join(" + ")} = ${x.answer}`]:[`${x.pic.p[0]} − ${x.pic.p[1]} = ${x.answer}`])]})}
const ST={
 one:(lv,r)=>story(["join","take","miss","compare","fewer","start"],lv,r),
 two:(lv,r)=>story(["two"],Math.max(2,lv),r),
 length(lv,r){const u=pick(["inches","feet","centimeters","meters"],r),a=int(12,lv<2?30:58,r),b=int(5,Math.min(40,a-3),r),[x,y]=pick([["red ribbon","blue ribbon"],["long rope","short rope"],["brown snake","green snake"]],r);
  if(r()<.5)return num(`The ${x} is ${a} ${u} long. The ${y} is ${b} ${u} long. <b>How many ${u} longer is the ${x}?</b>`,a-b,{unit:u,bar:{m:"gap",p:[a,b]},hint:howTo({m:"gap"}),steps:["Longer by how much? Find the difference.",...subSteps(a,b)]});
  return num(`The ${x} is ${a} ${u} long. The ${y} is ${b} ${u} long. They are put end to end. <b>How long are they together?</b>`,a+b,{unit:u,bar:{m:"join",p:[a,b]},hint:howTo({m:"join"}),steps:["End to end means put together.",...addSteps(a,b)]})}};

// ---------- time ----------
const hm=(h,m)=>`${h}:${String(m).padStart(2,"0")}`;
export function clock(h,m){const at=(d,l)=>[60+Math.sin(d*Math.PI/180)*l,60-Math.cos(d*Math.PI/180)*l],line=(d,l,c)=>{const [x,y]=at(d,l);return `<line x1="60" y1="60" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="${c}"/>`};
 return svg(120,120,`<circle cx="60" cy="60" r="56" class="face"/>${Array.from({length:60},(_,i)=>{const [a,b]=at(i*6,54),[c,d]=at(i*6,i%5?51:48);return `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" class="tk"/>`}).join("")}${Array.from({length:12},(_,i)=>{const [x,y]=at(i*30+30,40);return `<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}">${i+1}</text>`}).join("")}${line(h%12*30+m/2,25,"hh")}${line(m*6,43,"mh")}<circle cx="60" cy="60" r="3"/>`,"clock","A clock")}
const timeSteps=(h,m)=>[m?`The short red hand is past the ${h} and not yet at the ${h%12+1}. The hour is ${h}.`:`The short red hand points right at ${h}. The hour is ${h}.`,m?`The long blue hand points at ${m/5}. Count by fives: ${Array.from({length:m/5},(_,i)=>(i+1)*5).join(", ")}.`:"The long blue hand points at 12. That means :00.",`It is ${hm(h,m)}.`];
const minutes=(lv,r)=>pick(lv<2?[0,30]:lv<3?[0,15,30,45]:[5,10,15,20,25,35,40,45,50,55],r);
function readTime(lv,r){const h=int(1,12,r),m=minutes(lv,r),bad=new Set([hm(h%12+1,m),hm(m?m/5:12,h%12*5),hm(h,(m+30)%60),hm((h+10)%12+1,m)]);bad.delete(hm(h,m));return choose("What time is it?",hm(h,m),mix([...bad],r).slice(0,3),r,{pic:clock(h,m),hint:"The short red hand tells the hour. The long blue hand tells the minutes: count by fives.",steps:timeSteps(h,m)})}
const DAY=[["You eat breakfast before school at 7:15",0],["The sun comes up at 6:30",0],["School starts at 8:00",0],["Soccer practice after school is at 4:30",1],["Dinner is at 6:15",1],["You brush your teeth before bed at 8:10",1],["You have a snack after school at 3:45",1],["You put on your shoes for school at 7:40",0],["The stars come out at 9:20",1],["Lunch at school is at 12:10",1],["Morning recess is at 10:20",0],["The family watches the sunset at 5:55",1]];
const TM={
 half:(lv,r)=>readTime(1,r),quarter:(lv,r)=>readTime(2,r),five:(lv,r)=>readTime(3,r),
 set(lv,r){const h=int(1,12,r),m=minutes(lv,r);if(h==12&&!m)return TM.set(lv,r); // the clock starts at 12:00
  return {type:"clock",q:`Set the clock to <b class="big">${hm(h,m)}</b>.`,a:h%12*60+m,step:lv<2?30:lv<3?15:5,hint:"Move the hour first. Then count by fives for the minutes.",steps:[`Hour: the short red hand goes to ${h}${m?", and a little past it":""}.`,`Minutes: the long blue hand goes to ${m?m/5:12}.`]}},
 ampm(lv,r){const [t,p]=pick(DAY,r);return {type:"pick",q:`${t}. Is that a.m. or p.m.?`,opts:["a.m.","p.m."],a:p,hint:"a.m. is from midnight to noon. p.m. is from noon to midnight.",steps:[p?"That happens after 12 noon.":"That happens in the morning, before 12 noon.",`So it is ${p?"p.m.":"a.m."}`]}}};

// ---------- money ----------
export const COIN={25:["quarter",21],10:["dime",15],5:["nickel",18],1:["penny",16]};
export const coin=(v,lab)=>v==100||v>100?`<svg viewBox="0 0 74 40" class="g2 bill" aria-hidden="true"><rect x="1" y="1" width="72" height="38" rx="4"/><circle cx="37" cy="20" r="12"/><text x="37" y="26">$${v/100}</text></svg>`
 :`<svg viewBox="0 0 48 48" class="g2 coin c${v}" aria-hidden="true"><circle cx="24" cy="24" r="${COIN[v][1]}"/><circle cx="24" cy="24" r="${COIN[v][1]-3}" class="rim"/><text x="24" y="${lab?28:27.5}" ${lab?"":'class="nm"'}>${lab?v+"¢":COIN[v][0]}</text></svg>`;
const row=(cs,lab)=>`<div class="coins" role="img" aria-label="${cs.map(v=>v>99?`$${v/100} bill`:COIN[v][0]).join(", ")}">${cs.map(v=>coin(v,lab)).join("")}</div>`;
export const change=n=>{const out=[];for(const c of[100,25,10,5,1])while(n>=c){out.push(c);n-=c}return out};
const running=(cs,f=n=>n+"¢")=>{let t=0;return [...cs].sort((a,b)=>b-a).map(c=>f(t+=c)).join(", ")};
const VAL="Quarter 25¢, dime 10¢, nickel 5¢, penny 1¢.";
const MO={
 count(lv,r){let cs;const all=lv<2?[10,5,1]:[25,10,5,1];do cs=Array.from({length:int(3,lv<2?5:7,r)},()=>pick(all,r));while(cs.reduce((a,b)=>a+b)>100||new Set(cs).size<2);if(lv<3)cs.sort((a,b)=>b-a);const a=cs.reduce((x,y)=>x+y);
  return num("How much money is this?",a,{unit:"¢",pic:row(cs,lv<2),hint:VAL+" Start with the biggest coins.",steps:[VAL,`Biggest first, and count on: ${running(cs)}`]})},
 pay(lv,r){const a=lv<2?int(6,39,r):lv<3?int(26,79,r):int(41,99,r);return {type:"pay",q:`Pay exactly <b class="big">${a}¢</b>.`,a,hint:VAL,few:change(a).length,steps:["Use the biggest coin that fits, again and again.",`${change(a).map(c=>COIN[c][0]).join(", ")}`,`Count on: ${running(change(a))}`]}},
 bills(lv,r){const cs=Array.from({length:int(3,lv<3?4:6,r)},()=>pick(lv<2?[1,5]:[1,5,10,20],r)).sort((a,b)=>b-a),a=cs.reduce((x,y)=>x+y);return num("How many dollars is this?",a,{unit:"dollars",pic:row(cs.map(c=>c*100)),hint:"Start with the biggest bill and count on.",steps:[`Count on: ${running(cs,n=>"$"+n)}`]})},
 story(lv,r){const [x,y]=mix(["pencil","sticker","eraser","apple","postcard","balloon"],r),an=w=>(/^[aeiou]/.test(w)?"an ":"a ")+w;
  if(r()<.5){let a,b;do{a=int(3,lv<2?6:12,r)*5;b=int(2,lv<2?6:9,r)*(lv<3?5:1)+(lv<3?0:10)}while(a+b>100);const An=an(x);return num(`${An[0].toUpperCase()+An.slice(1)} costs ${a}¢. ${(z=>z[0].toUpperCase()+z.slice(1))(an(y))} costs ${b}¢. <b>How much do they cost together?</b>`,a+b,{unit:"¢",bar:{m:"join",p:[a,b]},hint:"Put the two prices together.",steps:addSteps(a,b)})}
  const have=lv<2?50:lv<3?75:100,b=lv<3?int(2,have/5-2,r)*5:int(12,88,r);return num(`You have ${have==100?"$1, which is 100¢":have+"¢"}. You buy ${an(x)} for ${b}¢. <b>How much do you have left?</b>`,have-b,{unit:"¢",bar:{m:"take",p:[have,b]},hint:"Count up from the price to what you have.",steps:subSteps(have,b)})}};

// ---------- measuring and graphs ----------
function ruler(bars,max,u){const w=26,H=bars.length*20;return svg(max*w+24,H+44,bars.map(([a,b],i)=>`<path d="M${12+a*w} ${i*20+4}H${12+b*w-9}L${12+b*w} ${i*20+10}L${12+b*w-9} ${i*20+16}H${12+a*w}Z" class="pen${i}"/>`).join("")+`<rect x="4" y="${H+4}" width="${max*w+16}" height="36" rx="4" class="rul"/>`+Array.from({length:max+1},(_,i)=>`<path d="M${12+i*w} ${H+4}v11" class="tk"/><text x="${12+i*w}" y="${H+29}">${i}</text>`).join("")+`<text x="${max*w+14}" y="${H+38}" class="un">${u}</text>`,"ruler",`Pencil on a ruler, ${bars.map(b=>b.join(" to ")).join(" and ")}`)}
const UNIT=[["a new pencil","7",["inches","feet","yards"]],["a door (how tall)","7",["feet","inches","yards"]],["a school bus","35",["feet","inches"]],["a crayon","9",["centimeters","meters"]],["a bed","2",["meters","centimeters"]],["a storybook","10",["inches","feet","yards"]],["your thumb nail (how wide)","1",["centimeter","meter"]],["a classroom","9",["meters","centimeters"]],["your shoe","8",["inches","feet","yards"]],["a swimming pool","25",["meters","centimeters"]]];
const TOPIC=[["Favorite fruit",["Apple","Banana","Grape","Orange"],["🍎","🍌","🍇","🍊"],"children picked"],["Pets on our street",["Cats","Dogs","Fish","Birds"],["🐱","🐶","🐟","🐦"],"pets are"],["Games at recess",["Soccer","Tag","Chalk","Swings"],["⚽","🏃","✏️","🎠"],"children chose"]];
function graphQ(T,v,lv,r){const [i,j]=mix([0,1,2,3],r),N=T[1],hi=v[i]>=v[j]?i:j,lo=hi==i?j:i,k=int(0,lv<2?1:lv<3?2:3,r),n=x=>N[x].toLowerCase();
 if(k==0)return ["How many "+T[3]+" "+n(i)+"?",v[i],["Find "+N[i]+" and read the number.",`${N[i]}: ${v[i]}`]];
 if(k==1&&v[hi]!=v[lo])return [`How many more ${T[3]} ${n(hi)} than ${n(lo)}?`,v[hi]-v[lo],[`${N[hi]}: ${v[hi]}. ${N[lo]}: ${v[lo]}.`,`${v[hi]} − ${v[lo]} = ${v[hi]-v[lo]}`]];
 if(k==3)return [`How many are there in all four groups?`,v.reduce((a,b)=>a+b),["Add all four numbers.",`${v.join(" + ")} = ${v.reduce((a,b)=>a+b)}`]];
 return [`How many ${T[3]} ${n(i)} or ${n(j)}, together?`,v[i]+v[j],[`${N[i]}: ${v[i]}. ${N[j]}: ${v[j]}.`,`${v[i]} + ${v[j]} = ${v[i]+v[j]}`]]}
const ME={
 ruler(lv,r){const u=pick(["inches","cm"],r),from=lv>2?int(1,4,r):0,len=int(2,lv<2?7:6,r),b=from+len;return num("How long is the pencil?",len,{unit:u,pic:ruler([[from,b]],11,u),hint:from?"Careful! It does not start at 0. Count the spaces, not the numbers.":"It starts at 0. Where does it end?",steps:from?[`It starts at ${from} and ends at ${b}.`,`${b} − ${from} = ${len}`]:["It starts at 0.",`It ends at ${b}, so it is ${len} ${u} long.`]})},
 diff(lv,r){const u=pick(["inches","cm"],r),a=int(5,10,r),b=int(2,a-1,r),sw=r()<.5;return num("How much longer is the long pencil than the short one?",a-b,{unit:u,pic:ruler(sw?[[0,b],[0,a]]:[[0,a],[0,b]],11,u),hint:"Read both ends. How far apart are they?",steps:[`Long pencil: ${a}. Short pencil: ${b}.`,`${a} − ${b} = ${a-b}`]})},
 unit(lv,r){const [t,n,us]=pick(UNIT,r);return choose(`About how long is <b>${t}</b>?`,`${n} ${us[0]}`,us.slice(1).map(x=>`${n} ${x}`),r,{hint:us[0].startsWith("inch")||us[0]=="feet"?"An inch is about as wide as a quarter. A foot is a little longer than a sheet of paper. A yard is about as high as a kitchen counter.":"A centimeter is about as wide as your little finger. A meter is about as high as a kitchen counter.",steps:[`Picture it next to you. ${n} ${us[1]} would be much too ${["inches","centimeters","centimeter"].includes(us[1])?"short":"long"}.`,`${n} ${us[0]} is about right.`]})},
 bar(lv,r){const T=pick(TOPIC,r),v=Array.from({length:4},()=>int(1,lv<2?6:9,r)),[q,a,steps]=graphQ(T,v,lv,r),y=n=>116-n*11;
  return num(q,a,{pic:svg(230,140,`<text x="115" y="11" class="ti">${T[0]}</text>${Array.from({length:10},(_,i)=>`<path d="M24 ${y(i)}H226" class="${i?"gd":"tk"}"/><text x="16" y="${y(i)+4}" class="ax">${i}</text>`).join("")}${v.map((n,i)=>`<rect x="${34+i*49}" y="${y(n)}" width="32" height="${n*11}" class="br${i}"/><text x="${50+i*49}" y="130">${T[1][i]}</text>`).join("")}`,"graph",`Bar graph: ${v.map((n,i)=>T[1][i]+" "+n).join(", ")}`),hint:"Go from the top of the bar to the numbers on the left.",steps})},
 picture(lv,r){const T=pick(TOPIC,r),v=Array.from({length:4},()=>int(1,lv<2?5:8,r)),[q,a,steps]=graphQ(T,v,lv,r);return num(q,a,{pic:`<div class="pgraph" role="img" aria-label="Picture graph: ${v.map((n,i)=>T[1][i]+" "+n).join(", ")}"><b>${T[0]}</b>${v.map((n,i)=>`<span>${T[1][i]}</span><i>${T[2][i].repeat(n)}</i>`).join("")}</div>`,hint:"Each picture counts as 1.",steps})},
 plot(lv,r){const lo=int(2,5,r),v=Array.from({length:5},()=>int(0,4,r));if(!v.some(Boolean)||v.reduce((a,b)=>a+b)<4)return ME.plot(lv,r);const i=int(0,4,r),k=lv<2?0:int(0,2,r),sum=v.reduce((a,b)=>a+b);
  const [q,a,steps]=k==0?[`How many pencils are ${lo+i} inches long?`,v[i],[`Find ${lo+i} on the line.`,`Count the X marks above it: ${v[i]}.`]]:k==1?["How many pencils were measured in all?",sum,["Each X is one pencil. Count them all.",`${v.join(" + ")} = ${sum}`]]:[`How many pencils are longer than ${lo+2} inches?`,v[3]+v[4],[`Longer than ${lo+2} means ${lo+3} or ${lo+4}.`,`${v[3]} + ${v[4]} = ${v[3]+v[4]}`]];
  return num(q,a,{pic:svg(230,110,`<text x="115" y="11" class="ti">Pencil lengths in inches</text><path d="M14 88H216" class="tk"/>${v.map((n,j)=>`<path d="M${30+j*42} 84v8" class="tk"/><text x="${30+j*42}" y="104">${lo+j}</text>${Array.from({length:n},(_,z)=>`<text x="${30+j*42}" y="${80-z*16}" class="xx">X</text>`).join("")}`).join("")}`,"graph",`Line plot: ${v.map((n,j)=>n+" at "+(lo+j)).join(", ")}`),hint:"Each X is one pencil.",steps})}};

// ---------- shapes and equal shares ----------
const NAMES={3:"triangle",4:"quadrilateral",5:"pentagon",6:"hexagon"};
export function poly(n,r,odd){const turn=r()*Math.PI*2,p=[];for(let i=0;i<n;i++){const a=turn+i/n*Math.PI*2+(odd?(r()-.5)*.9/n*2:0),d=odd?30+r()*14:42;p.push([(50+Math.cos(a)*d).toFixed(1),(50+Math.sin(a)*d).toFixed(1)])}return svg(100,100,`<polygon points="${p.map(x=>x.join()).join(" ")}" class="shp"/>`,"shape",`Shape with ${n} sides`)}
const SOLID={cube:'<path d="M14 36h46v46H14ZM14 36L34 16h46L60 36M80 16v46L60 82"/>',"rectangular prism":'<path d="M6 46h66v34H6ZM6 46L22 28h66L72 46M88 28v34L72 80"/>',sphere:'<circle cx="50" cy="50" r="36"/><path d="M14 50q36 20 72 0" class="thin"/>',cone:'<path d="M18 74L50 12L82 74"/><ellipse cx="50" cy="74" rx="32" ry="10"/>',cylinder:'<path d="M22 24v52a28 10 0 0 0 56 0V24"/><ellipse cx="50" cy="24" rx="28" ry="10"/>'};
const solid=n=>svg(100,96,`<g class="shp">${SOLID[n]}</g>`,"shape",n);
const SH={2:["half","halves"],3:["third","thirds"],4:["fourth","fourths"]},EVEN=n=>Array(n).fill(1/n),UNEVEN={2:[.28,.72],3:[.18,.27,.55],4:[.12,.38,.18,.32]};
export function shares(kind,cuts,color=0,label=""){let at=0,b="";cuts.forEach((c,i)=>{const cl=i<color?"on2":"off2";
  if(kind=="pie"){const p=t=>[50+Math.sin(t*2*Math.PI)*42,50-Math.cos(t*2*Math.PI)*42].map(x=>x.toFixed(1)).join(" ");b+=`<path d="M50 50L${p(at)}A42 42 0 ${c>.5?1:0} 1 ${p(at+c)}Z" class="${cl}"/>`}
  else b+=`<rect x="${4+at*92}" y="22" width="${c*92}" height="56" class="${cl}"/>`;at+=c});return svg(100,100,b,"shape",label)}
const cut=r=>pick(["pie","bar"],r);
const GE={
 name(lv,r){if(lv>2&&r()<.35){const w=pick(Object.keys(SOLID),r);return choose(`Which one is a <b>${w}</b>?`,solid(w),mix(Object.keys(SOLID).filter(x=>x!=w),r).slice(0,3).map(solid),r,{pics:1,hint:"A cube is like a block. A cylinder is like a can. A cone is like an ice cream cone.",steps:[w=="cube"?"A cube has 6 faces, and every face is the same square.":`This is a ${w}. Look at its faces and where it is round.`]})}
  const n=pick(lv<2?[3,4,5]:[3,4,5,6],r);return choose(`Which one is a <b>${NAMES[n]}</b>?`,poly(n,r,lv>1),[3,4,5,6].filter(x=>x!=n).map(x=>poly(x,r,lv>1)),r,{pics:1,hint:"Count the sides. Triangle 3, quadrilateral 4, pentagon 5, hexagon 6.",steps:[`A ${NAMES[n]} always has ${n} sides.`,"Turning a shape does not change its name."]})},
 sides(lv,r){if(lv>2&&r()<.4){const q=pick([["How many faces does a cube have?",6,["Top and bottom: 2.","Four around the sides: 4.","2 + 4 = 6"]],["How many corners does a cube have?",8,["4 corners on top.","4 corners at the bottom.","4 + 4 = 8"]]],r);return num(q[0],q[1],{pic:solid("cube"),hint:"Some are hidden at the back. Hold a block and count.",steps:q[2]})}
  const n=int(3,6,r);if(lv>1&&r()<.5)return choose(`I have ${n} sides and ${n} corners. What am I?`,NAMES[n],Object.values(NAMES).filter(x=>x!=NAMES[n]),r,{hint:"Triangle 3, quadrilateral 4, pentagon 5, hexagon 6.",steps:[`${n} sides means it is a ${NAMES[n]}.`]});
  return num("How many sides does this shape have?",n,{pic:poly(n,r,lv>1),hint:"Put your finger on one side. Count until you are back.",steps:[`Count around: ${Array.from({length:n},(_,i)=>i+1).join(", ")}.`,`${n} sides. It is a ${NAMES[n]}.`]})},
 equal(lv,r){const n=lv<2?pick([2,4],r):int(2,4,r),k=cut(r),o=mix([2,3,4].filter(x=>x!=n),r);return choose(`Which one is cut into equal <b>${SH[n][1]}</b>?`,shares(k,EVEN(n),0,`${n} equal parts`),[shares(k,UNEVEN[n],0,`${n} parts, not equal`),shares(cut(r),EVEN(o[0]),0,`${o[0]} equal parts`),shares(k=="pie"?"bar":"pie",UNEVEN[lv<2?n:o[1]],0,`parts, not equal`)],r,{pics:1,hint:`Equal means the same size. ${SH[n][1][0].toUpperCase()+SH[n][1].slice(1)} means ${n} parts.`,steps:[`${SH[n][1][0].toUpperCase()+SH[n][1].slice(1)} means ${n} parts.`,"All the parts must be the same size, so sharing is fair."]})},
 share(lv,r){const n=int(2,4,r),k=lv<2?1:int(1,n,r),nm=(a,b)=>a==b?`the whole: ${a} ${SH[b][1]}`:`${a} ${SH[b][a==1?0:1]}`;
  if(lv>3&&r()<.5){const [a,b]=mix([2,3,4],r),big=Math.min(a,b);return choose("Two pizzas are the same size. Which piece is bigger?",`one ${SH[big][0]}`,[`one ${SH[Math.max(a,b)][0]}`],r,{pic:`<div class="coins">${shares("pie",EVEN(a),1)}${shares("pie",EVEN(b),1)}</div>`,hint:"More people sharing: does your piece get bigger or smaller?",steps:[`One ${SH[a][0]} means ${a} people share. One ${SH[b][0]} means ${b} people share.`,`Fewer people, bigger pieces: one ${SH[big][0]} is bigger.`]})}
  const wrong=[2,3,4].flatMap(d=>Array.from({length:d},(_,i)=>[i+1,d])).filter(([a,b])=>a/b!=k/n&&(b!=n||a!=k));return choose("How much is colored?",nm(k,n),mix(wrong,r).slice(0,3).map(x=>nm(...x)),r,{pic:shares(cut(r),EVEN(n),k,`${n} equal parts, ${k} colored`),hint:"Count all the equal parts first. Then count the colored ones.",steps:[`${n} equal parts: these are ${SH[n][1]}.`,`${k} of them ${k==1?"is":"are"} colored: ${nm(k,n)}.`]})}};

// ---------- the list a parent and a child can pick from ----------
export const GROUPS=[["🔢","Numbers to 1,000",[["pv.blocks","Read the blocks",NB.blocks],["pv.build","Build a number",NB.build],["pv.value","What is the digit worth?",NB.value],["pv.expand","Expanded form",NB.expand],["pv.words","Numbers in words",NB.words],["pv.compare","Compare: < = >",NB.compare],["pv.skip","Skip counting",NB.skip],["pv.more","10 or 100 more and less",NB.more],["pv.even","Even and odd",NB.even]]],
 ["➕","Add and subtract",[["as.facts","Facts to 20",AS.facts],["as.add2","Add to 100",AS.add2],["as.sub2","Subtract to 100",AS.sub2],["as.four","Add 3 or 4 numbers",AS.four],["as.add3","Add to 1,000",AS.add3],["as.sub3","Subtract to 1,000",AS.sub3],["as.rows","Equal rows",AS.rows]]],
 ["📖","Word problems",[["st.one","One step",ST.one],["st.two","Two steps",ST.two],["st.length","About length",ST.length]]],
 ["⏰","Time",[["tm.half","Hour and half hour",TM.half],["tm.quarter","Quarter hours",TM.quarter],["tm.five","To five minutes",TM.five],["tm.set","Set the clock",TM.set],["tm.ampm","a.m. and p.m.",TM.ampm]]],
 ["🪙","Money",[["mo.count","Count coins",MO.count],["mo.pay","Pay the exact amount",MO.pay],["mo.bills","Count dollar bills",MO.bills],["mo.story","Money problems",MO.story]]],
 ["📏","Measuring",[["me.ruler","Use a ruler",ME.ruler],["me.diff","How much longer?",ME.diff],["me.unit","Inches, feet or meters?",ME.unit]]],
 ["📊","Graphs",[["gr.bar","Bar graphs",ME.bar],["gr.picture","Picture graphs",ME.picture],["gr.plot","Line plots",ME.plot]]],
 ["🍕","Shapes and shares",[["sh.name","Name the shape",GE.name],["sh.sides","Sides, corners, faces",GE.sides],["fr.equal","Equal parts",GE.equal],["fr.share","Halves, thirds, fourths",GE.share]]]];
export const SKILL=Object.assign(Object.create(null),Object.fromEntries(GROUPS.flatMap(g=>g[2].map(([id,name,make])=>[id,{id,name,group:g[1],icon:g[0],make}]))));
export function ask(id,lv,r=Math.random){return {...SKILL[id].make(lv,r),id}}
// a round of one skill, with no question twice
export function round(ids,lv,r=Math.random){const seen=new Set();return ids.map(id=>{let x,n=0;do x=ask(id,lv,r);while(seen.has(x.q+(x.pic||"")+x.a)&&n++<20);seen.add(x.q+(x.pic||"")+x.a);return x})}
// the five topic games, each a mix of its skills
const GAME={
 build:(lv,r)=>mix(lv<2?["pv.blocks","pv.build","pv.skip","pv.value","pv.more","pv.even","pv.compare"]:Object.keys(SKILL).filter(k=>k.startsWith("pv.")),r).slice(0,5),
 clock:lv=>[["tm.half","tm.set","tm.half","tm.ampm","tm.set"],["tm.quarter","tm.set","tm.quarter","tm.ampm","tm.set"],["tm.five","tm.set","tm.five","tm.ampm","tm.five"],["tm.five","tm.set","tm.five","tm.set","tm.ampm"]][lv-1],
 shop:(lv,r)=>["mo.count","mo.pay",pick(["mo.bills","mo.count"],r),"mo.pay","mo.story"],
 measure:(lv,r)=>["me.ruler",pick(["me.unit","me.diff"],r),"gr.bar",pick(["gr.picture","me.ruler"],r),lv<2?"gr.picture":"gr.plot"],
 shapes:(lv,r)=>["sh.name","fr.equal","sh.sides","fr.share",pick(["fr.equal","sh.name"],r)]};
export const game=(f,lv,r=Math.random)=>round(GAME[f](lv,r),lv,r);
export const GAMES=Object.keys(GAME);
