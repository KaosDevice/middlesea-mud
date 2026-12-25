// Runs sim/group-skills.js for every boss that fits the fight, for each number of
// players, several at a time (design/archive/boss-gear-draft.md):
//   node sim/tune-bosses.js check <at once> <which> [seed] [fights]
//     how often teams win, with the target in brackets: check 8 "keep/" 1 150
//   node sim/tune-bosses.js find <at once> <which> [seed] [fights]
//     the share of its Hits, as it is now, that would meet the target
// <which> is part of a monster's id, or "." for all 36. WORN=0 for plain gear.
const {spawn}=require('child_process');const [,,mode,par,filter,seed='1',fights='150',extra='']=process.argv;
const LEVEL=+process.env.LEVEL||0; // LEVEL=38: a dungeon that matches levels, at another one
const {loadWorld}=require('../server/areas');const {monsters}=loadWorld(require('path').join(__dirname, '..', 'areas'));
const way={'hill-fort':['fort-path',25],ruin:['ice-track',50],keep:['inlet-path',75],sewer:['sawn-grate',15],park:['park-notice',35],'north-pass':['saddle',100]};
const last=/grell$|ruin\/captain|vigmar|krupa/,lesser=/dead-keeper|hetman-jorunn|gull-catcher|expedition-leader|vane|varn-thole|speaker|skarn|ozrek|hessik/;
const G = { 'fallen-coast/scaled-ritualist': 'fallen-coast/scaled-guard', 'fallen-coast/drowned-captain': 'fallen-coast/drowned-crewman' }; // fought first, no rest between
// How often teams should win (design/archive/boss-gear-draft.md).
const jobs=[];for(const m of Object.values(monsters)){if(m.kind!=='named'||!m.fits||!new RegExp(filter).test(m.id))continue;
 const K=m.id==='north-pass/kethis';for(let s=1;s<=(K?10:4);s++){let args,goal;
  if(m.lair){const [w,L]=way[m.area];args=['--boss',fights,seed,LEVEL||L,`${m.area}/${w}`,m.lair.split('/').pop(),s];goal=m.id==='park/shu'?50:K?[30,47,46,46,48,48,48,48,48,51][s-1]:last.test(m.id)?70:/ruin|keep/.test(m.area)?90:85;}
  else{args=['--named',fights,seed,m.level,(G[m.id]?G[m.id]+',':'')+m.id,s,...(mode==='find'?[]:['--brief'])];goal=s===1?30:lesser.test(m.id)?85:70;}
  if(m.id==='park/shu')jobs.push({id:'park/shu, calf out',s,goal:72,args:[...args,'--calf',`--worn=${process.env.WORN || 6}`,...(mode==='find'?['--find=72']:[])].map(String)});
  jobs.push({id:m.id,s,goal,args:[...args,`--worn=${process.env.WORN || 6}`,...(mode==='find'?[`--find=${goal}`]:[]),...extra.split(' ').filter(Boolean)].map(String)});}}
jobs.sort((a,b)=>b.s-a.s);const out=[];let run=0;const t0=Date.now();
const next=()=>{const j=jobs.shift();if(!j){if(!run){out.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:a.s-b.s);const by={};for(const o of out)(by[o.id]??=[]).push(mode==='find'?`x${o.v}`:`${o.v}(${o.goal})`);for(const k in by)console.log(k.padEnd(34),by[k].join(' '));console.log(((Date.now()-t0)/1000).toFixed(0)+'s')}return;}
 run++;let b='';const p=spawn(process.execPath,['sim/group-skills.js',...j.args]);p.stdout.on('data',d=>b+=d);p.stderr.on('data',d=>b+=d);p.on('close',()=>{run--;const m=mode==='find'?/(\d+)% of its/.exec(b):/average (\d+)%/.exec(b);out.push({id:j.id,s:j.s,goal:j.goal,v:m?+m[1]:'ERR '+b.slice(0,200)});next();});};
for(let i=0;i<+par;i++)next();
