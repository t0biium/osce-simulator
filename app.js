"use strict";
const app=document.getElementById("app"),O=OSCE,KEY="osce-sim:";
const mem={};const get=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v===null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}};
const cfg=Object.assign({voice:true,time:7,course:"All"},get("cfg",{}));
function el(t,a,...c){const e=document.createElement(t);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k==="on")for(const x in v)e.addEventListener(x,v[x]);else if(k==="cls")e.className=v;else if(k==="html")e.innerHTML=v;else e.setAttribute(k,v===true?"":v)}for(const x of c.flat())if(x!=null&&x!==false)e.append(x);return e}
const btn=(t,f,c,a)=>el("button",Object.assign({type:"button",cls:c||"",on:{click:f}},a||{}),t);
const show=(...c)=>{app.replaceChildren(...c.flat().filter(Boolean));scrollTo(0,0)};
const mmss=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
/* portrait */
const SK=[["#efc9ae","#d9a686"],["#d9a47c","#bd8459"],["#a9714a","#8a5735"]];
function face(p,full){const[a,b]=SK[p.sk||0],h=p.hc,old=p.age>60,y=(p.age*37+p.name.length*11)%5,sh=p.scrubs?"#2f7f86":["#4f6d8c","#8a5a5f","#5c7a5b","#6d6189","#a07a45"][y];
 const back={long:`<path d="M52 92Q48 34 100 32q52 2 48 60l4 62q-52 16-104 0z" fill="${h}"/>`,bob:`<path d="M50 88Q48 34 100 32q52 2 50 56l2 32q-52 14-104 0z" fill="${h}"/>`,bun:`<circle cx="100" cy="30" r="17" fill="${h}"/><path d="M54 92Q50 36 100 36t46 56z" fill="${h}"/>`,short:`<path d="M56 90Q52 38 100 36t44 54z" fill="${h}"/>`,bald:`<path d="M57 100q-6-22 3-30l80 0q9 8 3 30z" fill="${h}"/>`}[p.hs]||"";
 const front={long:`<path d="M62 86Q62 48 104 46q32 4 35 40-20-8-34-26-14 20-43 26z" fill="${h}"/>`,bob:`<path d="M61 88Q60 46 98 46q40 0 41 42-8-22-30-28-26 12-48 28z" fill="${h}"/>`,bun:`<path d="M62 80Q66 46 100 46t38 34q-16-20-38-20t-38 20z" fill="${h}"/>`,short:`<path d="M61 82Q58 44 100 42q44 2 39 40-6-18-20-22-24 6-42 0-12 6-16 22z" fill="${h}"/>`,bald:""}[p.hs]||"";
 return `<svg viewBox="0 0 200 200" role="img" aria-label="Portrait of the ${p.sex==="f"?"woman":"man"}">${back}<path d="M22 200q4-42 48-48l60 0q44 6 48 48z" fill="${sh}"/><path d="M84 132h32v22q-16 16-32 0z" fill="${b}"/><path d="M62 92q0-46 38-46t38 46q0 30-16 44-11 9-22 9t-22-9Q62 122 62 92z" fill="${a}"/><ellipse cx="60" cy="98" rx="6" ry="10" fill="${a}"/><ellipse cx="140" cy="98" rx="6" ry="10" fill="${a}"/>${front}<path d="M74 84q9-5 18-1M108 83q9-4 18 1" stroke="${old?"#9a938a":h}" stroke-width="3" fill="none" stroke-linecap="round"/><g class="eye"><ellipse cx="83" cy="96" rx="6.5" ry="4.4" fill="#fff"/><circle cx="83" cy="96" r="3.4" fill="#2c2a2a"/><ellipse cx="117" cy="96" rx="6.5" ry="4.4" fill="#fff"/><circle cx="117" cy="96" r="3.4" fill="#2c2a2a"/></g><path d="M100 98q-5 12 1 13" stroke="${b}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse class="mouth" cx="100" cy="125" rx="11" ry="2.1" fill="#a2473f"/>${old?`<path d="M72 118q4 7 2 12M128 118q-4 7-2 12M76 72h48M82 66h36" stroke="${b}" stroke-width="1.5" fill="none" opacity=".75"/>`:""}</svg>`}
/* voice out */
const synth=window.speechSynthesis;let voices=[];const loadV=()=>{voices=synth?synth.getVoices().filter(v=>/^en/i.test(v.lang)):[]};if(synth){loadV();synth.onvoiceschanged=loadV}
const FEM=/female|aria|jenny|sonia|libby|michelle|zira|hazel|susan|samantha|emma|ava|clara|natasha|maisie|karen|moira|tessa|fiona|kate|serena|ana\b|heera/i,MAL=/\bmale|guy|ryan|eric|thomas|brian|christopher|andrew|david|mark|george|daniel|alex|liam|william|james|roger|steffan|connor/i;
function pickV(sex,n){const g=voices.filter(v=>sex==="f"?FEM.test(v.name):MAL.test(v.name)&&!/female/i.test(v.name)),q=g.length?g:voices,r=v=>(/natural/i.test(v.name)?0:/google/i.test(v.name)?1:2)+(/GB|IE/.test(v.lang)?0:.5);const s=[...q].sort((a,b)=>r(a)-r(b)),top=s.filter(v=>Math.floor(r(v))===Math.floor(r(s[0])));return top.length?top[n%top.length]:null}
let speaking=false,onQuiet=null;
function speak(text,p,done){const f=()=>{speaking=false;document.body.classList.remove("talk");done&&done();onQuiet&&onQuiet()};stopMic(true);
 if(!cfg.voice||!synth||!voices.length){document.body.classList.add("talk");speaking=true;setTimeout(f,Math.min(2600,300+text.length*22));return}
 synth.cancel();const u=new SpeechSynthesisUtterance(text.replace(/₂/g,"2"));const v=pickV(p.sex,p.name.length);if(v){u.voice=v;u.lang=v.lang}u.rate=p.age>65?.92:1;u.pitch=p.age>65?.92:1.02;speaking=true;let d=false;const end=()=>{if(!d){d=true;f()}};u.onstart=()=>document.body.classList.add("talk");u.onend=end;u.onerror=end;synth.speak(u);setTimeout(end,2500+text.length*110)}
/* voice in */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,wantMic=false,micCb=null,micBtn=null,micNote=null;
function micUI(){if(micBtn){micBtn.classList.toggle("on",wantMic);micBtn.textContent=wantMic?"Stop listening":"Speak";micBtn.setAttribute("aria-pressed",wantMic)}}
function startMic(){if(!SR||!wantMic||rec||speaking)return;rec=new SR();rec.lang="en-GB";rec.interimResults=true;rec.continuous=false;const me=rec;let fin="";
 me.onresult=e=>{let t="";for(const r of e.results)t+=r[0].transcript;const f=e.results[e.results.length-1].isFinal;if(f)fin=t;micCb&&micCb(t.trim(),f)};
 me.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"||e.error==="network"||e.error==="audio-capture"){wantMic=false;micUI();if(micNote){micNote.textContent=e.error==="network"?"Speech recognition could not connect. You can type instead.":e.error==="audio-capture"?"No microphone found. You can type instead.":"The microphone is blocked. Allow it in the address bar, or type instead.";micNote.hidden=false}}};
 me.onend=()=>{if(rec===me)rec=null;if(wantMic&&!speaking)setTimeout(startMic,250)};try{me.start()}catch(e){rec=null}}
function stopMic(pause){if(!pause){wantMic=false;micUI()}if(rec){const r=rec;rec=null;try{r.abort()}catch(e){}}}
function micButton(cb){if(!SR)return null;micCb=cb;wantMic=false;micBtn=btn("Speak",()=>{wantMic=!wantMic;micUI();if(wantMic){if(synth)synth.cancel();startMic()}else stopMic()},"mic",{"aria-pressed":"false"});onQuiet=()=>wantMic&&startMic();return micBtn}
const quiet=()=>{stopMic();onQuiet=null;if(synth)synth.cancel();speaking=false;document.body.classList.remove("talk")};
/* state */
let R=null,tick=null,circuit=null;
const stop=()=>{clearInterval(tick);tick=null;quiet()};
const comm=s=>s.commOnly?s.commOnly.map(x=>[x[0],x[1],x[2],"C"]):O.COMM.filter(x=>!(s.commSkip||[]).includes(x[1])).map(x=>[x[0],x[1],x[2],"C"]);
const items=s=>[...comm(s),...s.list.map(x=>[x[0],x[1],x[2],x[3]||"H"])];
const DOM={C:"Communication",H:"History",E:"Examination and tests",M:"Explanation and management",Q:"Examiner's questions"};
function home(){stop();R=null;circuit=null;const best=get("best",{}),cs=["All",...new Set(ST.map(s=>s.c))],L=ST.filter(s=>cfg.course==="All"||s.c===cfg.course);
 const set=(k,v)=>{cfg[k]=v;put("cfg",cfg);home()};
 show(el("h1",{},"OSCE Simulator"),el("p",{},"Talk to a simulated patient against the clock, ask for findings and tests, answer the examiner, and get marked feedback. No account and no AI needed."),
 el("div",{cls:"card"},el("div",{cls:"row"},cs.map(c=>btn(c,()=>set("course",c),"",{"aria-pressed":String(cfg.course===c)}))),
  el("div",{cls:"row",style:"margin-top:12px"},el("label",{},"Station time ",el("select",{on:{change:e=>set("time",+e.target.value)}},[[7,"7 minutes"],[10,"10 minutes"],[0,"No limit"]].map(([v,t])=>el("option",{value:v,selected:cfg.time===v},t)))),btn(cfg.voice?"Patient voice: on":"Patient voice: off",()=>set("voice",!cfg.voice),"",{"aria-pressed":String(cfg.voice)}),btn("Start a circuit of "+Math.min(4,L.length)+" stations",()=>startCircuit(L),"main"),btn("Random station",()=>door(L[Math.floor(Math.random()*L.length)]))),
  el("p",{cls:"muted small",style:"margin:12px 0 0"},SR?"You can speak or type. For the most natural voices, use Microsoft Edge. Edge and Chrome send your speech to their own online service to turn it into text; nothing else leaves your device.":"Your browser cannot listen, so please type. Voice input works in Chrome and Edge.")),
 cs.slice(1).filter(c=>cfg.course==="All"||c===cfg.course).map(c=>[el("h2",{},c),el("div",{cls:"list"},ST.filter(s=>s.c===c).map(s=>{const b=btn("",()=>door(s),"st");b.append(el("span",{html:face(s.p)}),el("span",{},el("b",{},s.t),el("span",{cls:"muted small"},s.id in best?"Best score "+best[s.id]+"%":"Not done yet")));return b}))]).flat(),
 el("p",{cls:"muted small",style:"margin-top:34px"},"All patients are invented. For exam practice only, not for real medical decisions. Station times, marks and topics are estimates and not official exam material."))}
function startCircuit(L){const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}circuit={q:a.slice(0,4),i:0,res:[]};door(circuit.q[0])}
function door(s){stop();let left=60;const c=el("span",{cls:"clock"},"1:00");
 show(el("div",{cls:"bar"},el("span",{},circuit?"Station "+(circuit.i+1)+" of "+circuit.q.length:s.c),el("span",{},"Reading time ",c),btn("Leave",home)),
 el("h1",{},s.t),el("div",{cls:"card"},el("p",{},s.door),el("h3",{},"Your tasks"),el("ol",{},s.tasks.map(t=>el("li",{},t)))),
 el("div",{cls:"row"},btn("Enter the room",()=>room(s),"main"),!circuit&&btn("Practise with a friend",()=>script(s)),!circuit&&btn("Prompt for your own AI",()=>prompt(s))));
 tick=setInterval(()=>{left--;c.textContent=mmss(Math.max(0,left));if(left<=0&&circuit)room(s)},1000)}
function timer(node,phase){clearInterval(tick);const f=()=>{const n=Date.now();if(!R.end){node.textContent=mmss(Math.round((n-R.t0)/1000));return}const l=Math.max(0,Math.round((R.end-n)/1000));node.textContent=mmss(l);node.classList.toggle("low",l<=60);
  if(phase==="room"&&l<=120){R.cut=true;examiner(R.s);return}if(l<=0){R.late=true;phase==="room"?examiner(R.s):finish()}};f();tick=setInterval(f,500)}
function room(s){stop();const g=O.create(s);R={s,g,t0:Date.now(),end:cfg.time?Date.now()+cfg.time*6e4:null,ans:[],hints:0};if(s.data)return examiner(s);
 const clock=el("span",{cls:"clock",role:"timer"}),log=el("div",{cls:"log",role:"log","aria-live":"polite"}),inp=el("input",{type:"text",autocomplete:"off","aria-label":"What you say"});let mode="talk";
 const add=(c,...x)=>{log.append(el("div",{cls:"m "+c},...x));log.scrollTop=log.scrollHeight};
 const cards=a=>a.forEach(c=>add("ex",el("b",{},c.label),c.text));
 const PH={talk:s.act?"Give an instruction or ask a question":"Ask or tell the patient something",ex:"Say what you examine, for example: chest",ts:"Name the test, for example: ECG"};
 const send=()=>{const t=inp.value.trim();if(!t)return;inp.value="";add("you",t);
  if(mode!=="talk"){const c=g.direct(mode,t);if(c.length)cards(c);else add("ex",mode==="ex"?"Examiner: please name the part of the body or the sign you want to check.":"Examiner: please name one specific test.");return}
  const a=g.patient(t);cards(a.cards);const say=a.say.join(" ");if(say)setTimeout(()=>{if(!R||R.g!==g||R.done)return;add("pt",say);speak(say,s.p)},350);if(a.miss===2&&note.hidden){note.textContent="Tip: one short question at a time works best.";note.hidden=false}};
 const modes=el("div",{cls:"row modes"});const setMode=m=>{mode=m;inp.placeholder=PH[m];modes.replaceChildren(...[["talk",s.act?"Talk to the team":"Talk"],["ex","Examine"],["ts","Order tests"]].map(([k,t])=>btn(t,()=>{setMode(k);inp.focus()},"",{"aria-pressed":String(k===m)})))};setMode("talk");
 const note=el("p",{cls:"note small",hidden:true,role:"status",style:"margin-top:10px"});micNote=note;
 const hint=()=>{const m=items(s).filter(x=>!O.cond(x[1],g.hits)&&x[3]!=="C");if(!m.length){note.textContent="You have covered everything on the list.";note.hidden=false;return}R.hints++;const x=m[0];note.textContent="Still open: "+x[0]+". "+example(x[1]);note.hidden=false};
 inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();send()}});
 const mic=micButton((t,f)=>{inp.value=t;if(f)send()});
 show(el("div",{cls:"bar"},el("b",{},s.t),clock,btn("Go to the examiner",()=>examiner(s),"main")),
 el("div",{cls:"room"},el("div",{cls:"card pat"},el("div",{html:face(s.p)}),el("div",{},el("b",{},s.p.name)),el("div",{cls:"extra"},el("details",{style:"text-align:left;margin-top:10px"},el("summary",{},"Your tasks"),el("p",{cls:"small"},s.door),el("ol",{cls:"small",style:"text-align:left"},s.tasks.map(t=>el("li",{},t)))),el("details",{open:innerWidth>760,style:"text-align:left"},el("summary",{},"Your notes"),el("textarea",{"aria-label":"Your notes",placeholder:"Your notes"})))),
 el("div",{},log,note,modes,el("div",{cls:"say"},inp,btn("Send",send),mic),!circuit&&el("div",{style:"margin-top:10px"},btn("Hint",hint)))));
 if(s.act)setTimeout(()=>{g.hits.add("open");add("pt",s.open);speak(s.open,s.p)},500);else add("ex","The patient is waiting. Start with your introduction.");timer(clock,"room");inp.focus()}
function example(c){const k=c.split(/[|&]/)[0],S=O.SAY;if(k.startsWith("e:")){const x=O.EX.find(x=>x[0]===k.slice(2));return"Say: “I would like to examine: "+x[1].toLowerCase()+".”"}if(k.startsWith("t:")){const x=O.TS.find(x=>x[0]===k.slice(2));return"Say: “I would like to order: "+x[1]+".”"}const q=c.split(/[|&]/).find(k=>S[k]);return q?"For example: “"+S[q]+"”":""}
function sheet(s){return s.sheet?el("div",{cls:"card"},el("p",{},s.sheet[0]),el("div",{cls:"tw"},el("table",{},s.sheet[1].map((r,i)=>el("tr",{},r.map(x=>el(i?"td":"th",{},x))))))):null}
function examiner(s){clearInterval(tick);quiet();const E={name:"Examiner",age:55,sex:s.p.sex==="f"?"m":"f"};R.q=R.q||0;const clock=el("span",{cls:"clock",role:"timer"});
 const box=el("div");const note=el("p",{cls:"note small",hidden:true,role:"status"});micNote=note;
 const draw=()=>{const q=s.qs[R.q],ta=el("textarea",{cls:"big","aria-label":"Your answer",placeholder:"Answer in key words or full sentences"});ta.value=R.ans[R.q]||"";ta.addEventListener("input",()=>{R.ans[R.q]=ta.value});let base="";
  const mic=micButton((t,f)=>{if(f){base=((R.ans[R.q]||"")+" "+t).trim();R.ans[R.q]=base;ta.value=base}else ta.value=((R.ans[R.q]||"")+" "+t).trim()});const last=R.q===s.qs.length-1;
  box.replaceChildren(el("div",{cls:"card"},el("p",{cls:"muted small"},"Question "+(R.q+1)+" of "+s.qs.length),el("p",{style:"font-size:19px"},q.q),ta,el("div",{cls:"row",style:"margin-top:10px"},mic,btn(last?"Finish the station":"Next question",()=>{quiet();if(last)finish();else{R.q++;draw()}},"main"))));speak(q.q,E);ta.focus()};
 show(el("div",{cls:"bar"},el("b",{},"Examiner"),clock,btn("Finish now",finish)),R.cut&&el("p",{cls:"note"},"Two minutes left. The examiner takes over."),sheet(s),note,box);draw();timer(clock,"exam")}
function finish(){if(!R||R.done)return;R.done=true;stop();const s=R.s,res={s,hits:R.g.hits,ans:R.ans,log:R.g.log,late:R.late,hints:R.hints,on:items(s).map(x=>O.cond(x[1],R.g.hits)),qp:s.qs.map((q,i)=>Math.round(O.markQ(q,R.ans[i])*q.m)),sec:Math.round((Date.now()-R.t0)/1000)};
 if(circuit){circuit.res.push(res);save(res);circuit.i++;if(circuit.i<circuit.q.length)door(circuit.q[circuit.i]);else circuitEnd();return}feedback(res)}
function total(r){const I=items(r.s),d={};const a=(k,g,m)=>{d[k]=d[k]||[0,0];d[k][0]+=g;d[k][1]+=m};I.forEach((x,i)=>a(x[3],r.on[i]?x[2]:0,x[2]));r.s.qs.forEach((q,i)=>a("Q",r.qp[i],q.m));let g=0,m=0;for(const k in d){g+=d[k][0];m+=d[k][1]}return{d,g,m,p:Math.round(g/m*100)}}
function save(r){const b=get("best",{}),p=total(r).p;if(!(r.s.id in b)||p>b[r.s.id]){b[r.s.id]=p;put("best",b)}}
function circuitEnd(){const c=circuit;const av=Math.round(c.res.reduce((a,r)=>a+total(r).p,0)/c.res.length);show(el("h1",{},"Circuit finished"),el("div",{cls:"card"},el("div",{cls:"score"},av+"%"),el("p",{style:"margin-top:10px"},"Average of "+c.res.length+" stations")),el("div",{cls:"list"},c.res.map(r=>{const b=btn("",()=>feedback(r,()=>{circuit=c;circuitEnd()}),"st");b.append(el("span",{html:face(r.s.p)}),el("span",{},el("b",{},r.s.t),el("span",{cls:"muted small"},total(r).p+"%, see feedback")));return b})),el("p",{style:"margin-top:20px"},btn("Back to all stations",home,"main")))}
function feedback(r,back){stop();const s=r.s,I=items(s);const top=el("div");
 const draw=()=>{const t=total(r);save(r);top.replaceChildren(el("div",{cls:"card"},el("div",{cls:"score"},t.p+"%"),el("p",{style:"margin:10px 0 16px"},t.g+" of "+t.m+" points in "+mmss(r.sec)+(r.late?". Time ran out.":".")+(r.hints?" Hints used: "+r.hints+".":"")),Object.keys(DOM).filter(k=>t.d[k]).map(k=>el("div",{},el("div",{cls:"row",style:"justify-content:space-between"},el("span",{},DOM[k]),el("span",{},t.d[k][0]+" / "+t.d[k][1])),el("div",{cls:"meter"},el("i",{style:"width:"+t.d[k][0]/t.d[k][1]*100+"%"}))))))};draw();
 const grp=k=>{const x=I.map((v,i)=>[v,i]).filter(([v])=>v[3]===k);return x.length?[el("h3",{},DOM[k]),x.map(([v,i])=>{const cb=el("input",{type:"checkbox",checked:r.on[i]});const row=el("label",{cls:"it"+(r.on[i]?"":" miss")},cb,el("span",{},el("b",{},v[0]),r.on[i]?null:el("small",{},example(v[1]))),el("i",{},v[2]+(v[2]===1?" point":" points")));cb.addEventListener("change",()=>{r.on[i]=cb.checked;row.classList.toggle("miss",!cb.checked);draw()});return row})]:null};
 show(el("div",{cls:"bar"},el("b",{},"Feedback: "+s.t),btn(back?"Back to the circuit":"All stations",back||home)),top,el("div",{cls:"card"},el("p",{},el("b",{},"Diagnosis: "),s.dx),el("p",{},el("b",{},"Remember: "),s.teach),el("p",{cls:"muted small",style:"margin:0"},"Revise: "+s.lect)),
 I.length?el("div",{cls:"card"},el("h2",{style:"margin-top:0"},"Checklist"),el("p",{cls:"muted small"},"The simulator ticks what it recognised. If it missed something you did say, tick it yourself."),["C","H","E","M"].map(grp).flat(2).filter(Boolean)):null,
 el("div",{cls:"card"},el("h2",{style:"margin-top:0"},"Examiner's questions"),el("p",{cls:"muted small"},"Points come from key words. Compare your answer with the model answer and correct the points if needed."),s.qs.map((q,i)=>el("div",{style:"margin-bottom:22px"},el("h3",{},q.q),el("p",{cls:"own"},r.ans[i]&&r.ans[i].trim()||"No answer"),el("p",{},el("b",{},"Model answer: "),q.a),el("label",{},"Points ",el("select",{on:{change:e=>{r.qp[i]=+e.target.value;draw()}}},Array.from({length:q.m+1},(_,n)=>el("option",{value:n,selected:n===r.qp[i]},n+" of "+q.m))))))),
 r.log.length?el("details",{cls:"card"},el("summary",{},"Read the whole conversation"),r.log.map(x=>el("p",{},el("b",{},"You: "),x.q,el("br"),x.a.say.length?[el("b",{},s.p.name.split(",")[0]+": "),x.a.say.join(" "),el("br")]:null,x.a.cards.map(c=>[el("b",{},c.label+": "),c.text,el("br")]).flat()))):null,
 el("div",{cls:"row"},!back&&btn("Repeat this station",()=>door(s),"main"),btn(back?"Back to the circuit":"All stations",back||home)))}
/* two-person script */
const XN={"quit": "advice to stop smoking", "diary": "a headache diary", "lifestyle": "weight and exercise", "help": "calling for help", "carbo": "carboprost", "reassurept": "reassuring the patient", "bleedexpl": "bleeding risk of the blood thinner", "lessalc": "drinking less alcohol"};
function rows(s){const S=O.SAY,h=s.h||{},out=[];for(const k in h){const v=h[k];out.push([S[k]||k,Array.isArray(v)?v.join(" / "):v])}for(const[id,,say]of s.x||[]){if(id in h)continue;const it=s.list.find(x=>x[1].split(/[|&]/).includes(id));if(say)out.push(["When the doctor covers: "+(it?it[0]:XN[id]||id),say])}return out}
function finds(s){return[...Object.entries(s.ex||{}).map(([k,v])=>[O.EX.find(x=>x[0]===k)[1],v]),...Object.entries(s.ts||{}).map(([k,v])=>[O.TS.find(x=>x[0]===k)[1],v])]}
function script(s){stop();const c=el("span",{cls:"clock"},mmss((cfg.time||7)*60));let left=(cfg.time||7)*60;const go=btn("Start the clock",()=>{if(tick){clearInterval(tick);tick=null;go.textContent="Continue the clock";return}go.textContent="Pause the clock";tick=setInterval(()=>{left=Math.max(0,left-1);c.textContent=mmss(left);c.classList.toggle("low",left<=60)},1000)});const tb=(r,a,b)=>el("div",{cls:"tw"},el("table",{},el("tr",{},el("th",{},a),el("th",{},b)),r.map(x=>el("tr",{},el("td",{},x[0]),el("td",{},x[1])))));
 let got=0;const I=items(s),m=I.reduce((a,x)=>a+x[2],0),sc=el("b",{},"0 of "+m+" points");
 show(el("div",{cls:"bar"},btn("Back",()=>door(s)),c,go),el("h1",{},"Partner script: "+s.t),el("p",{},"One person is the candidate and does not look at this page. The other plays the patient, gives findings when asked, and ticks the checklist."),el("div",{cls:"card"},el("h3",{style:"margin-top:0"},"Read aloud to the candidate"),el("p",{},s.door),el("ol",{},s.tasks.map(t=>el("li",{},t)))),sheet(s),
 !s.data&&el("div",{cls:"card"},el("h3",{style:"margin-top:0"},"You are "+s.p.name+", "+s.p.age),el("p",{},"Start with: “"+s.open+"”"),s.cue&&el("p",{},"After a few minutes, ask: “"+s.cue+"”"),el("p",{cls:"muted small"},"Answer only what is asked. If a topic is not listed, say no."),tb(rows(s),"If asked, for example","You say")),
 !s.data&&el("div",{cls:"card"},el("h3",{style:"margin-top:0"},"Findings, only when asked"),tb(finds(s),"Examination or test","Result")),
 I.length?el("div",{cls:"card"},el("h3",{style:"margin-top:0"},"Checklist"),I.map(x=>{const cb=el("input",{type:"checkbox"});cb.addEventListener("change",()=>{got+=cb.checked?x[2]:-x[2];sc.textContent=got+" of "+m+" points"});return el("label",{cls:"it"},cb,el("span",{},x[0]),el("i",{},x[2]))}),el("p",{style:"margin-top:12px"},sc)):null,
 el("div",{cls:"card"},el("h3",{style:"margin-top:0"},"Examiner's questions"),s.qs.map(q=>el("div",{},el("p",{},el("b",{},q.q+" ("+q.m+" points)")),el("p",{},q.a)))),el("div",{cls:"card"},el("p",{},el("b",{},"Diagnosis: "),s.dx),el("p",{style:"margin:0"},s.teach)),btn("Print",()=>print()))}
function promptText(s){const I=items(s);return`You run one OSCE practice station with me. I am a medical student and the candidate. Speak English and use voice mode if it is on.

${s.data?`This is a results station. Act only as the examiner. Read me the information, then ask the questions one by one.\nINFORMATION: ${s.sheet[0]} ${s.sheet[1].slice(1).map(r=>r[0]+": "+r[1]).join("; ")}.`:`PART 1: You play ${s.p.name}, ${s.p.age}. Stay in the role. Answer only what I ask, in one or two short, natural sentences, with realistic emotion. Never name the diagnosis and never give information I did not ask for. If I ask about something not listed, answer in a way that fits and does not matter medically.
Opening line, when I ask an open question: "${s.open}"
After some minutes, ask me: "${s.cue||""}"
FACTS:
${rows(s).map(r=>"- "+r[0]+" -> "+r[1]).join("\n")}
When I say what I examine or which test I order, switch briefly to the examiner and give only that finding:
${finds(s).map(r=>"- "+r[0]+": "+r[1]).join("\n")}`}

PART 2: When I say "examiner", or after ${cfg.time||7} minutes, act as the examiner and ask one at a time, without helping:
${s.qs.map((q,i)=>`${i+1}. ${q.q} (${q.m} points; model answer: ${q.a})`).join("\n")}

PART 3: Then mark me strictly with this list, and give the total, what I missed, and three concrete tips with better wording:
${I.map(x=>`- ${x[0]} (${x[2]})`).join("\n")}

Tell me the following and then wait for me to begin: "${s.door} Tasks: ${s.tasks.join("; ")}."`}
function prompt(s){stop();const ta=el("textarea",{cls:"big",style:"min-height:320px",readonly:true,"aria-label":"Prompt"});ta.value=promptText(s);const m=el("span",{role:"status"});show(el("div",{cls:"bar"},el("b",{},"Prompt for your own AI: "+s.t),btn("Back",()=>door(s))),el("p",{},"Optional. If you have ChatGPT, Claude or Gemini, paste this into a new chat and switch on voice mode for a freer conversation. It contains the answers, so do not read it first."),el("div",{cls:"row",style:"margin-bottom:12px"},btn("Copy the prompt",async()=>{try{await navigator.clipboard.writeText(ta.value)}catch(e){ta.select();document.execCommand("copy")}m.textContent="Copied"},"main"),m),el("details",{},el("summary",{},"Show the text (contains the answers)"),ta))}
home();
