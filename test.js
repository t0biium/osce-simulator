const o=require("./engine.js");require("./model.js");for(const f of["neuro","neuro-2","obgyn","obgyn-2","primary","primary-2","primary-3"])if(require("fs").existsSync(__dirname+"/stations-"+f+".js"))require("./stations-"+f+".js");
let bad=0;const all=new Set(o.ORDER),ex=new Set(o.EX.map(x=>x[0])),ts=new Set(o.TS.map(x=>x[0]));
for(const s of ST){const xi=new Set((s.x||[]).map(x=>x[0]));const ck=(w,k)=>{const y=k.startsWith("e:")?ex.has(k.slice(2)):k.startsWith("t:")?ts.has(k.slice(2)):all.has(k)||xi.has(k);if(!y){bad++;console.log(s.id,w,"unknown",k)}};
 for(const k in s.h||{})if(!all.has(k)&&!xi.has(k)){console.log("  note",s.id,"unused answer",k)}
 for(const k in s.ex||{})ck("ex","e:"+k);for(const k in s.ts||{})ck("ts","t:"+k);for(const l of s.list.concat(s.commOnly||[]))l[1].split(/[|&]/).forEach(k=>ck("list",k));
 for(const q of s.qs){const m=o.markQ(q,q.a);if(m<1){bad++;console.log(s.id,"model answer scores",m.toFixed(2),q.q)}if(o.markQ(q,"I do not know")>0.34)console.log("  weak key",s.id,q.q,o.markQ(q,"I do not know"))}}
// every checklist item must be reachable with one natural sentence
const T=o.SAY;
for(const[k,q]of Object.entries(T)){if(!all.has(k)){for(const s of ST){const x=(s.x||[]).find(x=>x[0]===k);if(x&&!x[1].test(o.fix(o.norm(q)))){bad++;console.log('MISS own',s.id,k,q)}}continue}const r=o.intents(o.fix(o.norm(q)));if(!r.includes(k)){bad++;console.log("MISS",k,"<=",q,r.join(" "))}else if(r.length>2)console.log("  many",k,"<=",q,r.join(" "))}
console.log(ST.length,"stations, problems:",bad);
if(process.argv[2])for(const id of process.argv[2].split(",")){const s=ST.find(x=>x.id===id),g=o.create(s);console.log("\n==",id,s.t);for(const q of process.argv.slice(3)){const a=g.patient(q);console.log("  >",q,"\n    ",a.say.join(" "),a.cards.map(c=>"["+c.label+": "+c.text+"]").join(" "),"  {"+a.ids.join(",")+"}")}}
