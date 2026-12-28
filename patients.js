/* More patients per station. A patient is written as the differences to the station's first patient; mix() builds the complete station. */
(function(root){
"use strict";
const MORE={};
const CAP=(a,b)=>/^[A-Z]/.test(a)?b[0].toUpperCase()+b.slice(1):b;
const TOF={he:"she",him:"her",his:"her",himself:"herself"},TOM={she:"he",hers:"his",herself:"himself"};
const toF=s=>s.replace(/\bMr\b/g,"Mrs").replace(/\b(he|him|his|himself)\b/gi,w=>w==="HE"?"SHE":CAP(w,TOF[w.toLowerCase()]));
const OBJ=/^(?=[.,;:?!)]|$)|^ (and|or|but|to|in|on|at|with|for|from|by|the|a|an|that|this|if|when|whether|is|as|about|again|today|now|so|what|how|who|why|because|feel|sit|sleep|you|off|out|up|down|before|after|every|not|taken|empty|show|there|home|first)\b/;
const toM=s=>s.replace(/\b(Mrs|Ms)\b/g,"Mr").replace(/\b(she|hers|herself)\b/gi,w=>w==="SHE"?"HE":CAP(w,TOM[w.toLowerCase()])).replace(/\bher\b/gi,(w,i,t)=>CAP(w,OBJ.test(t.slice(i+3))?"him":"his"));
const KEEP=/\b(all right|alright|right days|left lateral|(on|or|onto|to) (the |her )?left side|lower right belly|stool felt on the left|right (now|away|after|before|here|there|choice|dose|time|person|side up|to know|antibiotic|down to)|(her|his|my|their|the) right to|is right|was right|are right|be right|that right|right\?|(have|has|had|is|was|are|be|been|just) left (the|it|out|alone|work|school|home|over|behind|for)|left (work|school|home|over|behind|out|alone|untreated|ready)|i left|he left|she left|we left)\b/gi;
const SIDE={left:"right",right:"left"};
const flip=s=>{const k=[];return s.replace(KEEP,m=>"\u0001"+String.fromCharCode(57344+k.push(m)-1)+"\u0002").replace(/\b(left|right)\b/gi,w=>CAP(w,SIDE[w.toLowerCase()])).replace(/\u0001(.)\u0002/g,(_,c)=>k[c.charCodeAt(0)-57344])};
const deep=(v,f)=>typeof v==="string"?f(v):v instanceof RegExp?v:Array.isArray(v)?v.map(x=>deep(x,f)):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,k==="re"?x:deep(x,f)])):v;
const over=(b,o)=>{const r=Object.assign({},b);for(const k in o||{}){if(o[k]===null)delete r[k];else r[k]=b&&b[k]&&typeof b[k]==="object"&&!Array.isArray(b[k])&&typeof o[k]==="string"?Object.assign({},b[k],{text:o[k]}):o[k]}return r};
function mix(s,v){if(!v)return s;const who=!!s.inf||s.p.name.includes(","),hold=[],used=(v.r||[]).map(()=>0);
 const rep=t=>{(v.r||[]).forEach(([a,b],i)=>{if(t.includes(a)){used[i]=1;t=t.split(a).join("\u0003"+String.fromCharCode(57344+hold.push(b)-1)+"\u0004")}});return t},back=t=>t.replace(/\u0003(.)\u0004/g,(_,c)=>hold[c.charCodeAt(0)-57344]);
 const sex=v.g===1?toF:v.g===-1?toM:t=>t,side=v.m?flip:t=>t;
 const pa=s.inf&&(/father/.test(v.p[0])&&/mother/.test(s.p.name)?["mother","father"]:/mother/.test(v.p[0])&&/father/.test(s.p.name)?["father","mother"]:null),par=t=>pa?t.replace(new RegExp("\\b"+pa[0]+"\\b","gi"),w=>CAP(w,pa[1])):t;
 const f=(t,p)=>{t=rep(t);if(p===1)t=par(t);t=side(t);if(p)t=sex(t);return back(t)};
 const o=Object.assign({},s,{p:{name:v.p[0],age:v.p[1],sex:v.p[2]},door:v.door,first:s.p.name});
 o.tasks=v.tasks||s.tasks.map(t=>f(t,1));o.teach=v.teach||f(s.teach,1);if(v.inf)o.inf=v.inf;for(const k of["open","cue","react"])if(v[k])o[k]=v[k];
 o.h=over(deep(s.h||{},t=>f(t,who)),v.h);o.ex=over(deep(s.ex||{},t=>f(t,1)),v.ex);o.ts=over(deep(s.ts||{},t=>f(t,1)),v.ts);
 o.list=s.list.map(l=>[f(l[0],1),...l.slice(1)]);if(s.commOnly)o.commOnly=s.commOnly.map(l=>[f(l[0],1),...l.slice(1)]);
 if(s.x)o.x=s.x.map(x=>{const y=[...x];if(v.x&&x[0] in v.x)y[2]=v.x[x[0]];else if(typeof y[2]==="string")y[2]=f(y[2],who);return y});
 o.qs=s.qs.map((q,i)=>Object.assign({},q,{q:f(q.q,1),a:f(q.a,1)},v.m?{k:q.k.map(r=>new RegExp(flip(r.source),r.flags))}:{},(v.qs||{})[i]));
 if(v.sheet)o.sheet=v.sheet;o.unused=(v.r||[]).filter((_,i)=>!used[i]).map(x=>x[0]);return o}
const patients=s=>[s,...(MORE[s.id]||[]).map(v=>mix(s,v))];
const api={V:(id,...a)=>{MORE[id]=a},MORE,mix,patients};
if(typeof module!=="undefined"&&module.exports){module.exports=api}root.PATIENTS=api;
})(typeof window!=="undefined"?window:globalThis);
