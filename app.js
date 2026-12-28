"use strict";
const app=document.getElementById("app"),O=OSCE,KEY="osce-sim:";
const mem={};const get=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v===null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}};
const cfg=Object.assign({voice:true,time:7,course:"All"},get("cfg",{}));
function el(t,a,...c){const e=document.createElement(t);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k==="on")for(const x in v)e.addEventListener(x,v[x]);else if(k==="cls")e.className=v;else if(k==="html")e.innerHTML=v;else e.setAttribute(k,v===true?"":v)}for(const x of c.flat())if(x!=null&&x!==false)e.append(x);return e}
const btn=(t,f,c,a)=>el("button",Object.assign({type:"button",cls:c||"",on:{click:f}},a||{}),t);
const CO={"Neurology":"neu","OB & GYN":"obg","Primary Care":"pri"};
const show=(v,s,...c)=>{document.body.className=v+(s?" "+(CO[s.c]||""):"");app.replaceChildren(...c.flat().filter(Boolean));document.documentElement.style.setProperty("--c",getComputedStyle(document.body).getPropertyValue("--field"));scrollTo(0,0)};
const part=(t,...c)=>el("section",{cls:"part"},el("h2",{},t),el("div",{},...c));
const mmss=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const seg=(label,opts,get,set)=>{const b=opts.map(([v,t])=>btn(t,()=>{set(v);up()})),g=el("div",{cls:"seg",role:"group","aria-label":label,style:"--n:"+opts.length},b),up=()=>b.forEach((x,i)=>{const on=opts[i][0]===get();x.setAttribute("aria-pressed",String(on));if(on)g.style.setProperty("--i",i)});up();return el("div",{cls:"ctrl"},label&&el("span",{cls:"g s"},label),g)};
const IC={mic:"<rect x='8.5' y='2.5' width='7' height='12' rx='3.5'/><path d='M5 11.5a7 7 0 0 0 14 0M12 18.5v3'/>",send:"<path d='M12 19.5v-15M5.5 11L12 4.5l6.5 6.5'/>"};
const icon=k=>el("span",{cls:"ic","aria-hidden":"true",html:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>"+IC[k]+"</svg>"});
const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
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
function micUI(){if(micBtn){micBtn.classList.toggle("on",wantMic);micBtn.lastChild.textContent=micBtn.title=wantMic?"Stop listening":"Speak";micBtn.setAttribute("aria-pressed",wantMic)}}
function startMic(){if(!SR||!wantMic||rec||speaking)return;rec=new SR();rec.lang="en-GB";rec.interimResults=true;rec.continuous=false;const me=rec;let fin="";
 me.onresult=e=>{let t="";for(const r of e.results)t+=r[0].transcript;const f=e.results[e.results.length-1].isFinal;if(f)fin=t;micCb&&micCb(t.trim(),f)};
 me.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"||e.error==="network"||e.error==="audio-capture"){wantMic=false;micUI();if(micNote){micNote.textContent=e.error==="network"?"Speech recognition could not connect. You can type instead.":e.error==="audio-capture"?"No microphone found. You can type instead.":"The microphone is blocked. Allow it in the address bar, or type instead.";micNote.hidden=false}}};
 me.onend=()=>{if(rec===me)rec=null;if(wantMic&&!speaking)setTimeout(startMic,250)};try{me.start()}catch(e){rec=null}}
function stopMic(pause){if(!pause){wantMic=false;micUI()}if(rec){const r=rec;rec=null;try{r.abort()}catch(e){}}}
function micButton(cb){if(!SR)return null;micCb=cb;wantMic=false;micBtn=btn("",()=>{wantMic=!wantMic;micUI();if(wantMic){if(synth)synth.cancel();startMic()}else stopMic()},"mic u",{"aria-pressed":"false",title:"Speak"});micBtn.append(icon("mic"),el("span",{cls:"tx"},"Speak"));onQuiet=()=>wantMic&&startMic();return micBtn}
const quiet=()=>{stopMic();onQuiet=null;if(synth)synth.cancel();speaking=false;document.body.classList.remove("talk")};
/* state */
let R=null,tick=null,circuit=null;
const stop=()=>{clearInterval(tick);tick=null;quiet()};
// ideas, concerns and expectations (ICE) are taught in Primary Care only; the other subjects get one point for worries and feelings
const ICE={ideas:"ICE, ideas: asks what the patient thinks it is",concerns:"ICE, concerns: asks about worries",expect:"ICE, expectations: asks what the patient hopes for"};
const talk=c=>c==="Primary Care"?O.COMM.map(x=>[ICE[x[1]]||x[0],x[1],x[2]]):O.COMM.filter(x=>!["ideas","expect","empathy"].includes(x[1])).map(x=>x[1]==="concerns"?["Reacts to worries and feelings","concerns|empathy",x[2]]:x);
const comm=s=>s.commOnly?s.commOnly.map(x=>[x[0],x[1],x[2],"C"]):talk(s.c).filter(x=>!(s.commSkip||[]).includes(x[1])).map(x=>[x[0],x[1],x[2],"C"]);
const items=s=>[...comm(s),...s.list.map(x=>[x[0],x[1],x[2],x[3]||"H"])];
const DOM={C:"Communication",H:"History",E:"Examination and tests",M:"Explanation and management",Q:"Examiner's questions"};
let homeQ="";
function home(){stop();R=null;circuit=null;const best=get("best",{}),cs=[...new Set(ST.map(s=>s.c))],pool=()=>ST.filter(s=>cfg.course==="All"||s.c===cfg.course);
 const set=(k,v)=>{cfg[k]=v;put("cfg",cfg)};
 const box=el("div"),find=el("input",{type:"search",id:"find",autocomplete:"off","aria-label":"Find a topic",placeholder:"Find a topic",value:homeQ,on:{input:()=>{homeQ=find.value;draw()}}});
 const draw=fade=>{const w=homeQ.toLowerCase().split(/\s+/).filter(Boolean),M=pool().filter(s=>{const x=[s.t,s.dx,s.lect,s.c].join(" ").toLowerCase();return w.every(k=>x.includes(k))});
  box.replaceChildren(...cs.map(c=>{const m=M.filter(s=>s.c===c);if(!m.length)return[];return el("section",{cls:"sec"},el("div",{cls:"side"},el("h2",{},c),el("p",{cls:"g"},m.filter(s=>s.id in best).length+" of "+m.length+" done")),el("div",{cls:"idx"},m.map(s=>{const b=btn("",()=>door(next(s)),"st");b.append(el("span",{cls:"t"},s.t),cfg.dx?el("small",{},s.dx):"",el("i",s.id in best?{"aria-label":"Best score "+best[s.id]+" percent"}:{"aria-hidden":"true",cls:"go"},s.id in best?best[s.id]+"%":"→"));return b})))}).flat());if(!M.length)box.append(el("p",{cls:"wrap",style:"padding-top:40px"},"No station matches. Try another word."));
  if(fade&&!still()&&box.animate)box.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.7,.1,1)"})};
 const circ=btn("",()=>startCircuit(pool()),"main");
 const F=cs.map(c=>{const b=btn("",()=>course(cfg.course===c?"All":c),"field "+CO[c]);b.append(el("span",{cls:"n"},String(ST.filter(s=>s.c===c).length)),el("span",{cls:"c"},c));return b});
 const mark=()=>{F.forEach((b,i)=>b.setAttribute("aria-pressed",String(cfg.course===cs[i])));circ.textContent="Start a circuit of "+Math.min(4,pool().length)};
 const course=c=>{set("course",c);mark();draw(1)};mark();
 show("home",null,el("header",{cls:"top"},el("h1",{},"OSCE Simulator")),el("div",{cls:"fields"},F),
 el("div",{cls:"ctl"},el("div",{cls:"row"},seg("Station time",[[7,"7 min"],[10,"10 min"],[0,"No limit"]],()=>cfg.time,v=>set("time",v)),seg("Patient voice",[[true,"On"],[false,"Off"]],()=>cfg.voice,v=>set("voice",v)),seg("Diagnoses",[[false,"Hidden"],[true,"Shown"]],()=>!!cfg.dx,v=>{set("dx",v);draw(1)})),
  el("div",{cls:"row"},btn("Random station",()=>{const L=pool();door(next(L[Math.floor(Math.random()*L.length)]))},"u"),circ)),
 el("div",{cls:"find"},find),box,el("div",{cls:"end"}));draw()}
// every visit to a station brings its next patient
function next(s){const L=PATIENTS.patients(ST.find(x=>x.id===s.id)),n=get("seen",{}),i=s.id in n?(n[s.id]+1)%L.length:0;n[s.id]=i;put("seen",n);return L[i]}
function startCircuit(L){const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}circuit={q:a.slice(0,4).map(next),i:0,res:[]};door(circuit.q[0])}
function door(s){stop();let left=60;const c=el("span",{cls:"clock"},"1:00");
 show("door",s,el("div",{cls:"bar"},el("span",{},circuit?"Station "+(circuit.i+1)+" of "+circuit.q.length:s.c),el("span",{},"Reading time ",c),btn("Leave",home,"u")),
 el("div",{cls:"poster"},el("h1",{},s.t),el("div",{},el("div",{cls:"duo"},el("p",{},s.door),el("ol",{"aria-label":"Your tasks"},s.tasks.map(t=>el("li",{},t)))),
 el("div",{cls:"row",style:"margin-top:34px"},btn("Enter the room",()=>room(s),"main"),!circuit&&btn("Practise with a friend",()=>script(s),"u"),!circuit&&btn("Prompt for your own AI",()=>prompt(s),"u")))));
 tick=setInterval(()=>{left--;c.textContent=mmss(Math.max(0,left));if(left<=0&&circuit)room(s)},1000)}
function timer(node,phase){clearInterval(tick);const f=()=>{const n=Date.now();if(!R.end){node.textContent=mmss(Math.round((n-R.t0)/1000));return}const l=Math.max(0,Math.round((R.end-n)/1000));node.textContent=mmss(l);node.classList.toggle("low",l<=60);
  if(phase==="room"&&l<=120){R.cut=true;examiner(R.s);return}if(l<=0){R.late=true;phase==="room"?examiner(R.s):finish()}};f();tick=setInterval(f,500)}
function room(s){stop();const g=O.create(s);R={s,g,t0:Date.now(),end:cfg.time?Date.now()+cfg.time*6e4:null,ans:[],hints:0};if(s.data)return examiner(s);
 const clock=el("span",{cls:"clock",role:"timer"}),log=el("div",{cls:"log",role:"log","aria-live":"polite"}),inp=el("input",{type:"text",autocomplete:"off","aria-label":"What you say"});let cur="talk";
 const WHO={you:"You: ",pt:s.p.name.split(",")[0]+": "},add=(c,...x)=>{log.append(el("div",{cls:"m "+c},WHO[c]&&el("span",{cls:"sr"},WHO[c]),...x));log.scrollTo({top:log.scrollHeight,behavior:still()?"auto":"smooth"})};
 const cards=a=>a.forEach(c=>add("ex",el("b",{},c.label),el("span",{},c.text)));
 const PH={talk:s.act?"Give an instruction":"Type your question",ex:"For example, chest",ts:"For example, ECG"};
 const alt=a=>{const b=el("div",{cls:"alt",role:"group","aria-label":"Did you mean"},el("span",{},"Did you mean"),...a.map(x=>btn(x.text,()=>{send(x.text);if(matchMedia("(hover:hover)").matches)inp.focus()},"u")));log.append(b);log.scrollTo({top:log.scrollHeight,behavior:still()?"auto":"smooth"})};
 const send=q=>{const own=typeof q!=="string",t=(own?inp.value:q).trim();if(!t)return;if(own)inp.value="";log.querySelectorAll(".alt").forEach(x=>x.remove());const mode=own?cur:"talk";add("you",(mode==="ex"?"Examine: ":mode==="ts"?"Order: ":"")+t);
  if(mode!=="talk"){const c=g.direct(mode,t);if(c.length)cards(c);else add("ex one",mode==="ex"?"Examiner: please name the part of the body or the sign you want to check.":"Examiner: please name one specific test.");return}
  const a=g.patient(t);cards(a.cards);const say=a.say.join(" ");if(say)setTimeout(()=>{if(!R||R.g!==g||R.done)return;add("pt",say);if(a.suggest&&a.suggest.length)alt(a.suggest);speak(say,s.p)},350);if(a.miss===2&&note.hidden){note.textContent="Tip: one short question at a time works best.";note.hidden=false}};
 const modes=el("div",{cls:"modes"});const setMode=m=>{cur=m;inp.placeholder=PH[m]};setMode("talk");modes.append(seg("",[["talk","Talk"],["ex","Examine"],["ts","Tests"]],()=>cur,m=>{setMode(m);inp.focus()}));if(!circuit)modes.append(btn("Hint",()=>hint(),"u"));
 const note=el("p",{cls:"note",hidden:true,role:"status"});micNote=note;
 const hint=()=>{const m=items(s).filter(x=>!O.cond(x[1],g.hits)&&x[3]!=="C");if(!m.length){note.textContent="You have covered everything on the list.";note.hidden=false;return}R.hints++;const x=m[0];note.textContent="Still open: "+x[0]+". "+example(x[1]);note.hidden=false};
 inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();send()}});
 const mic=micButton((t,f)=>{inp.value=t;if(f)send()});
 show("room",s,el("div",{cls:"bar"},el("span",{},s.t),clock,btn("Go to the examiner",()=>examiner(s),"u")),
 el("div",{cls:"scene"},el("div",{cls:"who"},el("h2",{},s.p.name),el("details",{open:innerWidth>820},el("summary",{},"Your tasks"),el("p",{},s.door),el("ol",{},s.tasks.map(t=>el("li",{},t)))),el("details",{open:innerWidth>820},el("summary",{},"Your notes"),el("textarea",{"aria-label":"Your notes",placeholder:"Write here"}))),
 el("div",{cls:"stage"},log,note,modes,el("div",{cls:"say"},inp,mic,(()=>{const b=btn("",send,"main send",{title:"Send"});b.append(icon("send"),el("span",{cls:"tx"},"Send"));return b})()))));
 if(s.act)setTimeout(()=>{g.hits.add("open");add("pt",s.open);speak(s.open,s.p)},500);else add("ex one","The patient is waiting. Start with your introduction.");timer(clock,"room");inp.focus()}
function example(c){const k=c.split(/[|&]/)[0],S=O.SAY;if(k.startsWith("e:")){const x=O.EX.find(x=>x[0]===k.slice(2));return"Say: “I would like to examine: "+x[1].toLowerCase()+".”"}if(k.startsWith("t:")){const x=O.TS.find(x=>x[0]===k.slice(2));return"Say: “I would like to order: "+x[1]+".”"}const q=c.split(/[|&]/).find(k=>S[k]);return q?"For example: “"+S[q]+"”":""}
function sheet(s){return s.sheet?el("div",{cls:"wrap"},el("p",{style:"margin-bottom:14px"},s.sheet[0]),el("div",{cls:"tw"},el("table",{},s.sheet[1].map((r,i)=>el("tr",{},r.map(x=>el(i?"td":"th",{},x))))))):null}
function examiner(s){clearInterval(tick);quiet();const E={name:"Examiner",age:55,sex:s.p.sex==="f"?"m":"f"};R.q=R.q||0;const clock=el("span",{cls:"clock",role:"timer"});
 const box=el("div",{cls:"quiz"});const note=el("p",{cls:"note",hidden:true,role:"status"});micNote=note;
 const draw=()=>{const q=s.qs[R.q],ta=el("textarea",{"aria-label":"Your answer",placeholder:"Your answer. Key words are enough."});ta.value=R.ans[R.q]||"";ta.addEventListener("input",()=>{R.ans[R.q]=ta.value});let base="";
  const mic=micButton((t,f)=>{if(f){base=((R.ans[R.q]||"")+" "+t).trim();R.ans[R.q]=base;ta.value=base}else ta.value=((R.ans[R.q]||"")+" "+t).trim()});const last=R.q===s.qs.length-1;
  box.replaceChildren(el("div",{},el("p",{cls:"g"},"Question "+(R.q+1)+" of "+s.qs.length),el("h1",{},q.q)),el("div",{},ta,el("div",{cls:"row"},btn(last?"Finish the station":"Next question",()=>{quiet();if(last)finish();else{R.q++;draw()}},"main"),mic),note));speak(q.q,E);ta.focus({preventScroll:true})};
 show("exam",s,el("div",{cls:"bar"},el("span",{},"Examiner"),clock,btn("Finish now",finish,"u")),R.cut&&el("p",{cls:"wrap"},"Two minutes left. The examiner takes over."),sheet(s),box);draw();timer(clock,"exam")}
function finish(){if(!R||R.done)return;R.done=true;stop();const s=R.s,res={s,hits:R.g.hits,ans:R.ans,log:R.g.log,late:R.late,hints:R.hints,on:items(s).map(x=>O.cond(x[1],R.g.hits)),qp:s.qs.map((q,i)=>Math.round(O.markQ(q,R.ans[i])*q.m)),sec:Math.round((Date.now()-R.t0)/1000)};
 if(circuit){circuit.res.push(res);save(res);circuit.i++;if(circuit.i<circuit.q.length)door(circuit.q[circuit.i]);else circuitEnd();return}feedback(res)}
function total(r){const I=items(r.s),d={};const a=(k,g,m)=>{d[k]=d[k]||[0,0];d[k][0]+=g;d[k][1]+=m};I.forEach((x,i)=>a(x[3],r.on[i]?x[2]:0,x[2]));r.s.qs.forEach((q,i)=>a("Q",r.qp[i],q.m));let g=0,m=0;for(const k in d){g+=d[k][0];m+=d[k][1]}return{d,g,m,p:Math.round(g/m*100)}}
function save(r){const b=get("best",{}),p=total(r).p;if(!(r.s.id in b)||p>b[r.s.id]){b[r.s.id]=p;put("best",b)}}
const mark=p=>el("div",{cls:"mark","aria-label":p+" percent"},String(p),el("sup",{},"%"));
function circuitEnd(){const c=circuit;const av=Math.round(c.res.reduce((a,r)=>a+total(r).p,0)/c.res.length);show("fb",null,el("div",{cls:"bar"},el("span",{},"Circuit finished"),el("span"),btn("All stations",home,"u")),el("div",{cls:"wrap"},mark(av),el("p",{},"Average of "+c.res.length+" stations")),part("Stations",c.res.map(r=>{const b=btn("",()=>feedback(r,()=>{circuit=c;circuitEnd()}),"st");b.append(el("span",{cls:"t"},r.s.t),el("i",{},total(r).p+"%"));return b})),el("div",{cls:"foot"},btn("Back to all stations",home,"main")))}
function feedback(r,back){stop();const s=r.s,I=items(s);const top=el("div",{cls:"wrap"});
 const t0=total(r),num=mark(t0.p),line=el("p",{cls:"line"}),cell={};for(const k of Object.keys(DOM).filter(k=>t0.d[k]))cell[k]=el("div",{},el("b"),el("span",{},DOM[k]));top.append(num,line,el("div",{cls:"dom"},Object.values(cell)));
 const draw=()=>{const t=total(r);save(r);num.firstChild.data=String(t.p);num.setAttribute("aria-label",t.p+" percent");line.textContent=t.g+" of "+t.m+" points in "+mmss(r.sec)+(r.late?". Time ran out.":".")+(r.hints?" Hints used: "+r.hints+".":"");for(const k in cell){cell[k].style.setProperty("--w",t.d[k][0]/t.d[k][1]*100+"%");cell[k].firstChild.textContent=t.d[k][0]+" / "+t.d[k][1]}};draw();
 const grp=k=>{const x=I.map((v,i)=>[v,i]).filter(([v])=>v[3]===k);return x.length?[el("h3",{},DOM[k]),x.map(([v,i])=>{const cb=el("input",{type:"checkbox",checked:r.on[i]});const row=el("label",{cls:"it"+(r.on[i]?"":" miss")},cb,el("span",{},v[0],r.on[i]?null:el("small",{},example(v[1]))),el("i",{},(r.on[i]?v[2]:0)+" / "+v[2]));cb.addEventListener("change",()=>{r.on[i]=cb.checked;row.classList.toggle("miss",!cb.checked);row.lastChild.textContent=(cb.checked?v[2]:0)+" / "+v[2];draw()});return row})]:null};
 show("fb",s,el("div",{cls:"bar"},el("span",{},s.t),el("span"),btn(back?"Back to the circuit":"All stations",back||home,"u")),top,
 part("Diagnosis",el("p",{cls:"big"},s.dx),el("p",{},s.teach),el("p",{cls:"g s"},"Revise: "+s.lect)),
 I.length?part("Checklist",el("p",{cls:"g s",style:"margin-bottom:26px"},"Ticked means recognised. If the simulator missed something you did say, tick it yourself."),["C","H","E","M"].map(grp).flat(2).filter(Boolean)):null,
 part("Examiner's questions",el("p",{cls:"g s",style:"margin-bottom:26px"},"Points come from key words. Compare your answer with the model answer and correct the points if needed."),s.qs.map((q,i)=>el("div",{cls:"qa"},el("h3",{},q.q),el("div",{cls:"own"},el("b",{},"Your answer"),el("p",{},r.ans[i]&&r.ans[i].trim()||"No answer")),el("div",{cls:"mod"},el("b",{},"Model answer"),el("p",{},q.a)),el("label",{},el("span",{},"Points "),el("select",{on:{change:e=>{r.qp[i]=+e.target.value;draw()}}},Array.from({length:q.m+1},(_,n)=>el("option",{value:n,selected:n===r.qp[i]},n+" of "+q.m))))))),
 r.log.length?part("Conversation",el("details",{},el("summary",{},"Read the whole conversation"),el("div",{cls:"log old"},r.log.map(x=>[el("div",{cls:"m you"},x.q),x.a.cards.map(c=>el("div",{cls:"m ex"},el("b",{},c.label),el("span",{},c.text))),x.a.say.length?el("div",{cls:"m pt"},x.a.say.join(" ")):null].flat())))):null,
 el("div",{cls:"foot row"},!back&&btn("Repeat this station",()=>door(next(s)),"main"),btn(back?"Back to the circuit":"All stations",back||home,"u")))}
/* two-person script */
const XN={"nodrive": "not driving for now", "pain": "pain", "freq": "how often it happens", "chew": "chewing or touching the face", "surg": "an operation", "closeq": "closing the eye", "burr": "the operation", "support": "help and support", "ivig": "immunoglobulin treatment", "inj": "an injection", "op": "an operation", "snoreq": "snoring", "cpap": "a mask for the night", "thiam": "thiamine", "cancer": "the possibility of cancer", "ster": "steroid treatment", "antid": "the anti-D injection", "mag": "magnesium", "toco": "medicine to stop contractions", "antiem": "medicine against vomiting", "mole": "a molar pregnancy", "epis": "an episiotomy", "bf": "breastfeeding", "notake": "nobody taking the baby away", "vacc": "vaccinations", "pit": "the pituitary gland", "cab": "treatment with tablets", "preg2": "becoming pregnant later", "trigx": "avoiding triggers", "abx": "antibiotics", "oxy": "oxygen", "mental": "feeling sleepy or confused", "nsaid": "stopping ibuprofen", "goutx": "gout", "dmard": "methotrexate", "infectx": "an infection", "nil": "the last meal", "why": "why it is urgent", "psy": "psychological therapy", "trama": "changing the painkillers", "getup": "getting up from the floor", "kids": "tests for relatives", "thyr": "the thyroid", "atd": "thyroid tablets", "vaccs": "vaccinations", "vitd": "vitamin D", "quit": "advice to stop smoking", "diary": "a headache diary", "lifestyle": "weight and exercise", "help": "calling for help", "carbo": "carboprost", "reassurept": "reassuring the patient", "bleedexpl": "bleeding risk of the blood thinner", "lessalc": "drinking less alcohol"};
function rows(s){const S=O.SAY,h=s.h||{},out=[];for(const k in h){const v=h[k];out.push([S[k]||k,Array.isArray(v)?v.join(" / "):v])}for(const[id,,say]of s.x||[]){if(id in h)continue;const it=s.list.find(x=>x[1].split(/[|&]/).includes(id));if(say)out.push(["When the doctor covers: "+(it?it[0]:XN[id]||id),say])}return out}
function finds(s){return[...Object.entries(s.ex||{}).map(([k,v])=>[v.label||O.EX.find(x=>x[0]===k)[1],v.text||v]),...Object.entries(s.ts||{}).map(([k,v])=>[v.label||O.TS.find(x=>x[0]===k)[1],v.text||v])]}
function script(s){stop();const c=el("span",{cls:"clock"},mmss((cfg.time||7)*60));let left=(cfg.time||7)*60;const go=btn("Start the clock",()=>{if(tick){clearInterval(tick);tick=null;go.textContent="Continue the clock";return}go.textContent="Pause the clock";tick=setInterval(()=>{left=Math.max(0,left-1);c.textContent=mmss(left);c.classList.toggle("low",left<=60)},1000)},"u");const tb=(r,a,b)=>el("div",{cls:"tw"},el("table",{},el("tr",{},el("th",{},a),el("th",{},b)),r.map(x=>el("tr",{},el("td",{},x[0]),el("td",{},x[1])))));
 let got=0;const I=items(s),m=I.reduce((a,x)=>a+x[2],0),sc=el("b",{},"0 of "+m+" points");
 show("read",s,el("div",{cls:"bar"},btn("Back",()=>door(s),"u"),c,go),el("div",{cls:"wrap",style:"padding-top:30px"},el("h1",{},s.t),el("p",{style:"margin-top:22px;max-width:60ch"},"One person is the candidate and does not look at this page. The other plays the patient, gives findings when asked, and ticks the checklist.")),part("Read aloud",el("p",{cls:"big"},s.door),el("ol",{style:"margin-top:16px"},s.tasks.map(t=>el("li",{},t)))),sheet(s),
 !s.data&&part("You are "+s.p.name+", "+s.p.age,el("p",{},"Start with"),el("p",{cls:"big",style:"margin-top:4px"},"“"+s.open+"”"),s.cue&&el("p",{},"After a few minutes, ask"),s.cue&&el("p",{cls:"big",style:"margin-top:4px"},"“"+s.cue+"”"),el("p",{cls:"g s",style:"margin-bottom:22px"},"Answer only what is asked. If a topic is not listed, say no."),tb(rows(s),"If asked, for example","You say")),
 !s.data&&part("Findings, only when asked",tb(finds(s),"Examination or test","Result")),
 I.length?part("Checklist",I.map(x=>{const cb=el("input",{type:"checkbox"});cb.addEventListener("change",()=>{got+=cb.checked?x[2]:-x[2];sc.textContent=got+" of "+m+" points"});return el("label",{cls:"it p"},cb,el("span",{},x[0]),el("i",{},x[2]))}),el("p",{cls:"big",style:"margin-top:20px"},sc)):null,
 part("Examiner's questions",s.qs.map(q=>el("div",{cls:"qa"},el("h3",{},q.q+" ("+q.m+" points)"),el("p",{},q.a)))),part("Diagnosis",el("p",{cls:"big"},s.dx),el("p",{},s.teach)),el("div",{cls:"foot"},btn("Print",()=>print(),"main")))}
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
function prompt(s){stop();const ta=el("textarea",{style:"min-height:320px",readonly:true,"aria-label":"Prompt"});ta.value=promptText(s);const m=el("span",{role:"status"});show("read",s,el("div",{cls:"bar"},el("span",{},s.t),el("span"),btn("Back",()=>door(s),"u")),el("div",{cls:"wrap",style:"padding-top:30px"},el("h1",{},"Prompt for your own AI"),el("p",{style:"margin:22px 0 30px;max-width:60ch"},"Optional. If you have ChatGPT, Claude or Gemini, paste this into a new chat and switch on voice mode for a freer conversation. It contains the answers, so do not read it first."),el("div",{cls:"row",style:"margin-bottom:34px"},btn("Copy the prompt",async()=>{try{await navigator.clipboard.writeText(ta.value)}catch(e){ta.select();document.execCommand("copy")}m.textContent="Copied"},"main"),m),el("details",{},el("summary",{},"Show the text (contains the answers)"),ta)))}
home();
