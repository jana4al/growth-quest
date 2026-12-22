// Bolt's sums. Each wrong claim comes from a named, real kind of mistake.
export const MISTAKES={
 less:"Bolt counted one too few",more:"Bolt counted one too many",
 minus:"Bolt took away instead of adding",plus:"Bolt added instead of taking away",
 both:"Bolt added the two numbers instead of finding the gap",
 sum:"Bolt added the numbers instead of making groups",fewer:"Bolt missed a whole group",extra:"Bolt counted a group twice"};
export const SKILLS={add:"adding",sub:"taking away",miss:"missing numbers",times:"groups (times)"};
const int=(a,b,rnd)=>a+Math.floor(rnd()*(b-a+1));
const pick=(a,rnd)=>a[Math.floor(rnd()*a.length)];
export function sum(skill,wrong,rnd=Math.random){
 let a,b,answer,text,cases;
 if(skill=="add"){a=int(4,9,rnd);b=int(3,9,rnd);answer=a+b;text=`${a} + ${b}`;cases={less:answer-1,more:answer+1,minus:Math.abs(a-b)}}
 else if(skill=="sub"){a=int(11,17,rnd);b=int(3,9,rnd);answer=a-b;text=`${a} − ${b}`;cases={less:answer-1,more:answer+1,plus:a+b}}
 else if(skill=="miss"){a=int(3,9,rnd);const c=a+int(3,9,rnd);b=c;answer=c-a;text=`${a} + ? = ${c}`;cases={less:answer-1,more:answer+1,both:a+c}}
 else{do{a=pick([2,3,5,10],rnd);b=int(2,5,rnd)}while(a==2&&b==2);answer=a*b;text=`${b} groups of ${a}`;cases={sum:a+b,fewer:a*(b-1),extra:a*(b+1)}}
 const why=wrong?pick(Object.keys(cases),rnd):null,claim=why?cases[why]:answer;
 // the other choice offered must describe a different number, so only one explanation fits
 const other=why?pick(Object.keys(cases).filter(k=>cases[k]!=claim),rnd):null;
 return {skill,a,b,answer,claim,why,text,choices:why?(rnd()<.5?[why,other]:[other,why]):[]};
}
export function mission(total,rnd=Math.random){
 const right=int(0,total-1,rnd),skills=["add","sub","miss","times"].sort(()=>rnd()-.5);
 return Array.from({length:total},(_,i)=>sum(skills[i%4],i!=right,rnd));
}
