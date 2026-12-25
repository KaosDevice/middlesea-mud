// Draws the area map, design/world-map.html, from the area files. Run it
// after adding or changing an area: node scripts/world-map.js
// A new area also needs a line in ORDER, SUG, N (its box in the overview),
// nb (its color) and E (the ways between areas).
const path=require('path');const P=path.join(__dirname,'..')+path.sep;const fs=require('fs');
const {loadWorld}=require(P+'server/areas');const {layoutWorld,exitsOf,floorName}=require(P+'server/map');
const w=loadWorld(P+'areas',require(P+'server/config').START_ROOM);if(w.errors.length)throw Error('area errors');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const BANDS=[['1-4',1,'#bfe3b4','#14260f'],['5-9',5,'#f3e27c','#2b2503'],['10-14',10,'#f8bd62','#2e1b00'],['15-19',15,'#ee8552','#2b0d00'],['20-29',20,'#c9406f','#fff'],['30-39',30,'#6f3a9c','#fff'],['40-49',40,'#1d3f8f','#fff'],['50-59',50,'#0c6b5e','#fff'],['60-69',60,'#33373d','#fff'],['70-79',70,'#8a1f1f','#fff'],['80-89',80,'#5c3d14','#fff'],['90-100',90,'#0b0b0b','#fff']];
const SAFE=['safe',0,'#eceae4','#26251f'];
const band=l=>l?[...BANDS].reverse().find(b=>l>=b[1]):SAFE;
// What's in each room: {lo,hi,named,notes}
const info={};for(const id in w.rooms)info[id]={ls:[],named:false,n:new Set()};
const add=(r,l,kind,note)=>{const i=info[r];i.ls.push(l);if(kind==='named')i.named=true;if(note)i.n.add(note);};
for(const s of w.spawns){const m=w.monsters[s.monster];const l=s.band||m.level;
  if(m.patrol){const rooms=m.patrol.rooms||m.patrol;for(const r of rooms)add(r.includes('/')?r:m.area+'/'+r,l,m.kind,'patrol');}
  else add(s.room,l,m.kind,s.band?'war band':null);}
for(const r of Object.values(w.rooms)){if(r.wanders){add(r.id,r.wanders.min,'','wanderers');add(r.id,r.wanders.max);}
  if(r.each){add(r.id,r.each.min);add(r.id,r.each.max,'','one per player');}
  if(r.door)for(const a of r.door.adventures)for(const x of a.monsters){if(x.pool){add(x.room,x.min);add(x.room,x.max);}for(const f of x.fixed||[]){const m=w.monsters[f.id];add(x.room,m.level,m.kind);}}}
for(const m of Object.values(w.monsters))if(m.lair)for(const l of m.fits&&m.fits.levels||[m.level])add(m.lair,l,m.kind);
const rng=ls=>{if(!ls.length)return '';const a=Math.min(...ls),b=Math.max(...ls);return a===b?`${a}`:`${a}-${b}`;};
const ORDER=['grey','west-square','west-road','near-tundra','fallen-coast','sewer','old-mines','tribe-lands','hill-fort','keelrest','beast-wastes','park','northern-sea','ruin','deep-ice','below','rampart','keep','north-pass','border','last-door'];
const SUG={grey:'1-5','west-square':'city',  'west-road':'5-10','near-tundra':'10-15','fallen-coast':'10-18',sewer:'15 to 20, one to four players','old-mines':'15-25','tribe-lands':'20-30','hill-fort':'25, one to four players',keelrest:'25-30','beast-wastes':'30-40',park:'35 to 40, one to four players','northern-sea':'40-50',ruin:'50, one to four players','deep-ice':'50-60',below:'60-70',rampart:'70-80',keep:'75, one to four players','north-pass':'100',border:'80-90','last-door':'90-100'};
const lay=layoutWorld(w.rooms);const areaName=a=>Object.values(w.rooms).find(r=>r.area===a).areaName;
const BW=152,BH=88,GX=182,GY=116;
const wrap=(t,n)=>{const o=[''];for(const x of t.split(' ')){if((o.at(-1)+' '+x).trim().length>n&&o.at(-1))o.push(x);else o[o.length-1]=(o.at(-1)+' '+x).trim();}return o;};
let count=0;
function floorSvg(area,z){const L=lay[area];const ids=Object.keys(L).filter(i=>L[i][2]===z);
  const xs=ids.map(i=>L[i][0]),ys=ids.map(i=>L[i][1]);const x0=Math.min(...xs),y0=Math.min(...ys);
  const W=(Math.max(...xs)-x0)*GX+BW+8,H=(Math.max(...ys)-y0)*GY+BH+8;
  const c=i=>[(L[i][0]-x0)*GX+BW/2+4,(L[i][1]-y0)*GY+BH/2+4];
  let lines='',boxes='';const done=new Set();
  for(const i of ids){const ex=exitsOf(w.rooms[i]);const [x,y]=c(i);
    for(const [d,t] of Object.entries(ex)){if(!L[t]||L[t][2]!==z||['up','down','in','out'].includes(d))continue;
      const k=[i,t].sort().join();if(done.has(k))continue;done.add(k);const [a,b]=c(t);
      const back=Object.values(exitsOf(w.rooms[t])).includes(i);
      lines+=`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}"${back?'':' stroke-dasharray="5 4"'}/>`;}
    const f=info[i],r=w.rooms[i],lo=f.ls.length?Math.max(...f.ls):0,b=band(lo);
    const name=wrap(r.name,21);if(name.length>2)throw Error('long '+r.name);
    const ways=[];for(const [d,t] of Object.entries(ex)){if(L[t]&&L[t][2]===z&&!['up','down','in','out'].includes(d))continue;
      ways.push(L[t]?`${d}: ${w.rooms[t].name.replace(/^The /,"")}`:`${d} to ${areaName(w.rooms[t].area).replace(/^The /,'').replace(/^West Square.*/,'the city')}`);}
    for(const j of r.journeys)ways.push(`travel ${j.word}`);
    const tag=[f.ls.length?`${f.named?'★ ':''}Level ${rng(f.ls)}`:'',...f.n,r.menhir?'menhir':'',r.rest||'',r.shop?'shop':'',r.trainer?`${r.trainer} trainer`:''].filter(Boolean).join(', ');
    count++;
    const T=(yy,s,cls)=>`<text x="${x}" y="${yy}" class="${cls}"${s.length*(cls==='n'?6.4:4.9)>BW-2?` textLength="${BW-10}" lengthAdjust="spacingAndGlyphs"`:''}>${esc(s)}</text>`;
    const rows=[...name.map(s=>[s,'n']),...(tag?[[tag,'t']]:[]),...(ways.length?ways.flatMap(x=>wrap(x,29)).map(x=>[x,'w']):[])];
    const st=y-(rows.length*14)/2+11;
    boxes+=`<g fill="${b[3]}"><rect x="${x-BW/2}" y="${y-BH/2}" width="${BW}" height="${BH}" rx="6" fill="${b[2]}"/>${rows.map(([s,k],n)=>T(st+n*14,s,k)).join('')}</g>`;}
  return `<figure><figcaption>${esc(floorName(z)?floorName(z)[0].toUpperCase()+floorName(z).slice(1):'Main level')}</figcaption><div class="scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(areaName(area))} rooms"><g class="e">${lines}</g>${boxes}</svg></div></figure>`;}
const sections=ORDER.map(a=>{const zs=[...new Set(Object.values(lay[a]).map(p=>p[2]))].sort((p,q)=>(p!==0)-(q!==0)||q-p);
  const all=Object.keys(lay[a]).flatMap(i=>info[i].ls);
  return `<section id="${a}"><h2>${esc(areaName(a))}</h2><p>${a==='west-square'?'Safe streets, with level '+rng(all)+' monsters in the cellars and under the docks.':`Made for levels ${SUG[a]}. Monsters are level ${rng(all)}${a==='sewer'?' for a group of level 15, and go up with the group':a==='park'?' for a group of level 35, and go up with the group':''}.`} ${Object.keys(lay[a]).length} rooms.</p>${zs.map(z=>floorSvg(a,z)).join('')}</section>`;}).join('');
// Overview: hand placed, west to the left.
const N={grey:[900,50],'west-square':[900,215],'west-road':[620,215],'near-tundra':[340,215],'tribe-lands':[340,50],'hill-fort':[620,50],'fallen-coast':[620,390],lighthouse:[340,390],sewer:[900,390],'old-mines':[1190,50],keelrest:[620,540],'beast-wastes':[1190,390],park:[1190,540],'northern-sea':[60,50],ruin:[60,215],'deep-ice':[60,-110],below:[340,-110],rampart:[620,-110],keep:[900,-110],border:[1480,390],'last-door':[340,-270],'north-pass':[1480,-270]};
const nb={grey:1,'west-square':0,'west-road':5,'near-tundra':10,'fallen-coast':10,lighthouse:15,sewer:15,'old-mines':15,'tribe-lands':20,'hill-fort':20,keelrest:20,'beast-wastes':30,park:35,'northern-sea':40,ruin:40,'deep-ice':50,below:60,rampart:70,keep:70,border:80,'last-door':90,'north-pass':90};
const label={park:['The Prefect\'s Park','a dungeon, levels 35-40','one to four players'],'north-pass':['The North Pass','a short cut at level 100','a dragon, one to ten players'],keep:['Shut-Gate Keep','a dungeon, level 75','one to four players'],ruin:['The Ruin','a dungeon, level 50','one to four players'],sewer:['The smugglers\' den','a dungeon, levels 15-20','one to four players'],'hill-fort':['The hill fort','a dungeon, level 25','one to four players'],'west-square':['Iron Torvah','the city: safe streets','cellar rats 7, docks 7-10'],lighthouse:['The lighthouse','door opens at level 16','monsters 16-18']};
const E=[['grey','west-square','through the fog, one way',1],['west-square','west-road','West Gate'],['west-road','near-tundra','travel tundra'],['near-tundra','tribe-lands','travel tribes'],['west-road','fallen-coast','southwest from the Serpent Stones'],['fallen-coast','lighthouse','enter'],['west-square','sewer','under the docks'],['west-square','old-mines','Gate Lane, north'],['west-square','beast-wastes','guards\' rope, east wall',0,'right'],['old-mines','beast-wastes','the Beast Tunnel'],['tribe-lands','northern-sea','travel sea'],['tribe-lands','hill-fort','east, from the slope'],['northern-sea','deep-ice','travel ice, or north'],['northern-sea','ruin','from the Pressure Ridge'],['deep-ice','below','travel below, or down'],['west-square','rampart','travel rampart, by ship',0,'right'],['west-square','keelrest','travel keelrest, by whaler\'s boat'],['rampart','keep','south, from the landing'],['beast-wastes','park','from the Mastodon Ground'],['beast-wastes','border','on foot, or by pony from the east wall'],['below','last-door','travel door, from the Wardens\' Post or by boat from the city\'s docks']];
// Ways that go round the others: the North Pass, from both its ends.
const ROUND='<path d="M-43 50H-75V-350H1480V-313" marker-end="url(#a)" marker-start="url(#a)"/><text x="700" y="-357" class="el">level 100: east from the Sled Landing, along the back of the mountains</text><path d="M1480 -227V310H1250V347" marker-end="url(#a)" marker-start="url(#a)"/><text x="1470" y="-60" class="el" style="text-anchor:end">level 100: west from the Frozen Flats</text>';
const OW=196,OH=76;
const edge=([a,b,t,one,right])=>{let [x1,y1]=N[a],[x2,y2]=N[b];const dx=x2-x1,dy=y2-y1;const cut=(x,y,s)=>{const k=Math.min(dx?(OW/2+5)/Math.abs(dx):9,dy?(OH/2+5)/Math.abs(dy):9);return[x+s*dx*k,y+s*dy*k]};
  const [p,q]=cut(x1,y1,1),[r,s]=cut(x2,y2,-1);const mx=(p+r)/2,my=(q+s)/2;const vert=Math.abs(dx)<5;
  const words=wrap(t,vert?40:dy?20:11);
  // "right": the words go to the right of the line, near its top end.
  const bg=right?words.map((o,i)=>`<text x="${Math.min(p,r)+(Math.abs(r-p))*0.2+14}" y="${Math.min(q,s)+Math.abs(s-q)*0.2+i*14}" class="el" style="text-anchor:start">${esc(o)}</text>`).join(''):words.map((o,i)=>`<text x="${one?mx-8:vert?mx+8:dy?mx-8:mx}" y="${vert?my+4+i*14:(dy>0?my+18:my-6-(words.length-1)*14)+i*14}" class="el"${vert&&!one?' style="text-anchor:start"':one||(dy&&!vert)?' style="text-anchor:end"':''}>${esc(o)}</text>`).join('');
  return `<path d="M${p} ${q}L${r} ${s}" marker-end="url(#a)"${one?'':' marker-start="url(#a)"'}/>${bg}`;};
const over=`<svg viewBox="-90 -380 1680 975" role="img" aria-label="How the areas connect, coloured by level"><defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><g class="o">${E.map(edge).join('')}${ROUND}</g>${Object.entries(N).map(([k,[x,y]])=>{const b=band(nb[k]);const l=label[k]||[areaName(k),`levels ${SUG[k]}`,`${Object.keys(lay[k]).length} rooms`];
 return `<a href="#${k==='lighthouse'?'fallen-coast':k}"><g fill="${b[3]}"><rect x="${x-OW/2}" y="${y-OH/2}" width="${OW}" height="${OH}" rx="8" fill="${b[2]}"/><text x="${x}" y="${y-13}" class="on">${esc(l[0])}</text><text x="${x}" y="${y+7}" class="ot">${esc(l[1])}</text><text x="${x}" y="${y+25}" class="ot">${esc(l[2])}</text></g></a>`}).join('')}</svg>`;
const css=`:root{color-scheme:light dark;--bg:light-dark(#fbfaf7,#191816);--ink:light-dark(#22211d,#ecebe6);--line:light-dark(#77756d,#98958a)}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Segoe UI",system-ui,sans-serif}main{max-width:1320px;margin:auto;padding:24px 20px 60px}h1{font-size:34px;line-height:1.1;margin:0 0 6px}h2{font-size:24px;margin:44px 0 4px}p{margin:0 0 10px;max-width:75ch}.key{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.key span{padding:4px 12px;border-radius:5px;font-size:14px;font-weight:600}.scroll{overflow-x:auto;padding-bottom:6px}figure{margin:10px 0 20px}figcaption{font-weight:600;font-size:14px;margin-bottom:6px}svg{display:block}section svg{max-width:100%;min-width:min(100%,var(--m,0px));height:auto}.ov svg{width:100%;min-width:1190px;height:auto}text{text-anchor:middle;font-family:inherit}.n{font-size:12.5px;font-weight:650}.t{font-size:11px;font-weight:600}.w{font-size:10.5px;font-style:italic}.e line{stroke:var(--line);stroke-width:2}.o path{stroke:var(--line);stroke-width:2;fill:none}.o .el{font-size:13px;fill:var(--ink)}marker path{fill:var(--line)!important;stroke:none!important}.on{font-size:17px;font-weight:700}.ot{font-size:13px}@media print{section{break-inside:avoid}}`;
fs.writeFileSync(P+'design/world-map.html',`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Iron Torvah area map</title><style>${css}</style></head><body><main>
<h1>Iron Torvah area map</h1><p>Every area players can reach, colored by monster level. Click an area to jump to its rooms. The hidden GM test area is left out.</p>
<div class="key">${[SAFE,...BANDS].map(b=>`<span style="background:${b[2]};color:${b[3]}">${b[0]==='safe'?'No monsters':'Level '+b[0]}</span>`).join('')}</div>
<div class="scroll ov">${over}</div>
<p>In the room maps below, a room takes the color of its toughest monster. ★ marks a named monster. Italic words are ways to another floor or area.</p>
${sections}</main></body></html>
`);console.log(count,'rooms drawn of',Object.values(w.rooms).filter(r=>r.area!=='proving-ground').length);
