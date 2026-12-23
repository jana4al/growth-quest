// Speak instead of typing. The phone or browser turns the voice into text; we only ever see and keep the text.
// Some phones do not allow this in an app opened from the Home Screen, or listen and never answer. Then we point to the keyboard's own mic.
const KEYS="Tap the note box, then tap the 🎤 on your keyboard and speak.";
export function mic(btn,box,help){let rec=null,timer=0,broken=false;
 const idle=btn.textContent,say=t=>{help.textContent=t;help.hidden=!t};
 const off=()=>{clearTimeout(timer);const r=rec;rec=null;btn.textContent=idle;btn.setAttribute("aria-pressed","false");return r};
 const stop=()=>{const r=off();if(r)try{r.abort()}catch(e){}};
 const useKeys=(why="")=>{stop();broken=true;say((why?why+" ":"")+KEYS)};
 btn.onclick=()=>{
  if(rec){const r=rec;say("");btn.disabled=true;setTimeout(()=>{btn.disabled=false;if(rec==r)stop()},1500);try{r.stop()}catch(e){stop()}return} // the last words may still arrive
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R||broken){box.focus();say(KEYS);return}
  const r=new R(),base=box.value.trim();let heard=false;
  r.lang=/^en/i.test(navigator.language)?navigator.language:"en-US";r.interimResults=true;r.continuous=!/android/i.test(navigator.userAgent);
  r.onresult=e=>{if(rec!=r)return;heard=true;clearTimeout(timer);
   let t=Array.from(e.results,x=>x[0].transcript.trim()).filter(Boolean).join(" ");if(!base)t=t.charAt(0).toUpperCase()+t.slice(1);
   box.value=(base?base+" ":"")+t;box.scrollTop=box.scrollHeight};
  r.onerror=e=>{if(rec!=r)return;
   if(e.error=="no-speech"){stop();say("I didn't hear anything. Tap the button and try again.")}
   else if(e.error=="network"){stop();say("Voice needs the internet. You can type the note.")}
   else if(e.error=="not-allowed")useKeys("The microphone is not allowed for this app.");
   else if(e.error!="aborted")useKeys("Voice does not work in this app on this device.")};
  r.onend=()=>{if(rec!=r)return;off();btn.disabled=false;say(heard?"Check the words, then tap Send note.":"I didn't hear anything. Tap the button and try again.")};
  rec=r;btn.textContent="⏹ Stop";btn.setAttribute("aria-pressed","true");say("Listening… speak now.");
  timer=setTimeout(()=>{if(rec==r&&!heard)useKeys("No words came through.")},12000);
  try{r.start()}catch(e){useKeys("Voice does not work in this app on this device.")}};
 // typing, or leaving the page, ends the listening
 box.addEventListener("input",stop);
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&rec){stop();say("")}});
 return ()=>{stop();say("")}}
