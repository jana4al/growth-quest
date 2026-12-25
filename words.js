// The app's own words are written as "he" and "Mom and Dad". T changes them to fit each family.
// As a tag, T`He read ${title}` changes only our words, never what is put in: a parent's note or a child's name stays as typed.
let who="he",grown=["Mom","Dad"];
export const PRON=[["he","he / him"],["she","she / her"],["they","they / them"]];
// what the child calls the grown-ups: letters only, so it is safe to show anywhere
export const cleanGrown=v=>String(v??"").replace(/&/g," and ").replace(/[^\p{L}\p{M}\s,.'’-]/gu,"").replace(/\s+/g," ").trim().slice(0,40);
export function setWords(o){
 who=["she","they"].includes(o?.who)?o.who:"he";
 const g=cleanGrown(o?.grown).split(/\s*,\s*|\s+(?:and|or)\s+/i).map(x=>x.trim()).filter(Boolean).slice(0,4);
 grown=g.length?g:["Mom","Dad"]}
export const names=()=>[...grown]; // each grown-up, to sign a note
const join=w=>grown.length<2?grown[0]:grown.slice(0,-1).join(", ")+" "+w+" "+grown.at(-1);
const cap=(from,to)=>/^[A-Z]/.test(from)?to[0].toUpperCase()+to.slice(1):to;
// he wants -> they want
const verb=v=>({is:"are",was:"were",has:"have",does:"do","isn't":"aren't","wasn't":"weren't","hasn't":"haven't","doesn't":"don't"})[v]||(/ies$/.test(v)?v.slice(0,-3)+"y":/(ss|sh|ch|x|z|o)es$/.test(v)?v.slice(0,-2):/[^s]s$/.test(v)?v.slice(0,-1):v);
function fit(s){
 s=s.replace(/Mom or Dad/g,()=>join("or")).replace(/Mom and Dad/g,()=>join("and")).replace(/Mom (&amp;|&) Dad/g,(_,a)=>join(a));
 if(who=="he")return s;
 const she=who=="she";
 s=s.replace(/\bas his\b/g,she?"as hers":"as theirs").replace(/\b(he)( always| often| never| still)? ([a-z']+)/gi,(m,h,a="",v)=>she?cap(h,"she")+a+" "+v:cap(h,"they")+a+" "+verb(v));
 return s.replace(/\b(he|him|his|himself)\b/gi,m=>cap(m,{he:she?"she":"they",him:she?"her":"them",his:she?"her":"their",himself:she?"herself":"themselves"}[m.toLowerCase()]))}
export const T=(s,...v)=>typeof s=="string"?fit(s):s.reduce((a,x,i)=>a+fit(x)+(i<v.length?v[i]:""),"");
