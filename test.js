const o=require("./engine.js");require("./model.js");for(const f of["neuro","neuro-2","obgyn","obgyn-2","primary","primary-2","primary-3"])if(require("fs").existsSync(__dirname+"/stations-"+f+".js"))require("./stations-"+f+".js");
const P=require("./patients.js");for(const f of["neuro","obgyn","primary"])require("./patients-"+f+".js");
let bad=0;const all=new Set(o.ORDER),ex=new Set(o.EX.map(x=>x[0])),ts=new Set(o.TS.map(x=>x[0]));
const EVERY=ST.flatMap(s=>P.patients(s).map((v,i)=>i?Object.assign(v,{id:s.id+"/"+(i+1)}):v));
for(const b of ST){const L=P.patients(b);if(L.length!==3||!b.data&&new Set(L.map(v=>v.door)).size!==3){bad++;console.log(b.id,"needs three different patients")}for(const v of L)if(v.unused&&v.unused.length){bad++;console.log(b.id,"replacement not found",v.unused)}}
for(const s of EVERY){const xi=new Set((s.x||[]).map(x=>x[0]));const ck=(w,k)=>{const y=k.startsWith("e:")?ex.has(k.slice(2)):k.startsWith("t:")?ts.has(k.slice(2)):all.has(k)||xi.has(k);if(!y){bad++;console.log(s.id,w,"unknown",k)}};
 for(const k in s.h||{})if(!all.has(k)&&!xi.has(k)){console.log("  note",s.id,"unused answer",k)}
 for(const k in s.ex||{})ck("ex","e:"+k);for(const k in s.ts||{})ck("ts","t:"+k);for(const l of s.list.concat(s.commOnly||[]))l[1].split(/[|&]/).forEach(k=>ck("list",k));
 for(const q of s.qs){const m=o.markQ(q,q.a);if(m<1){bad++;console.log(s.id,"model answer scores",m.toFixed(2),q.q)}if(o.markQ(q,"I do not know")>0.34)console.log("  weak key",s.id,q.q,o.markQ(q,"I do not know"))}}
// every checklist item must be reachable with one natural sentence
const T=o.SAY;
for(const[k,q]of Object.entries(T)){if(!all.has(k)){for(const s of ST){const x=(s.x||[]).find(x=>x[0]===k);if(x&&!x[1].test(o.fix(o.norm(q)))){bad++;console.log('MISS own',s.id,k,q)}}continue}const r=o.intents(o.fix(o.norm(q)));if(!r.includes(k)){bad++;console.log("MISS",k,"<=",q,r.join(" "))}else if(r.length>2)console.log("  many",k,"<=",q,r.join(" "))}
// the hint of every checklist item must work with every patient
for(const s of EVERY)for(const l of s.list){if(s.data)continue;let said=0;const g=o.create(s);for(const k of l[1].split(/[|&]/)){const q=k.startsWith("e:")?"I would like to examine: "+o.EX.find(x=>x[0]===k.slice(2))[1]:k.startsWith("t:")?"I would like this test: "+o.TS.find(x=>x[0]===k.slice(2))[1]:T[k];if(q){g.patient(q);said++}}if(said&&!o.cond(l[1],g.hits)){bad++;console.log(s.id,"hint does not reach",l[0],l[1])}}
console.log(ST.length,"stations,",EVERY.length,"patients, problems:",bad);
if(process.argv[2])for(const id of process.argv[2].split(",")){const s=EVERY.find(x=>x.id===id),g=o.create(s);console.log("\n==",id,s.t);for(const q of process.argv.slice(3)){const a=g.patient(q);console.log("  >",q,"\n    ",a.say.join(" "),a.cards.map(c=>"["+c.label+": "+c.text+"]").join(" "),"  {"+a.ids.join(",")+"}")}}
