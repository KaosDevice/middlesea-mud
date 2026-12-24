// The walk from the lighthouse to the West Gate with one freed captive, alone.
const R=require('./rules');const {builtPlayer,builtOpts}=require('./built');const {makeRng,fight}=require('./fight-skills');
const N=3000,CL=['warrior','rogue','scout','mage','priest:ilomadar','priest:krakatal','priest:praxas','holy warrior:ilomadar','holy warrior:krakatal','holy warrior:praxas'];
const o=l=>R.monsterAtLevel(l,'ordinary');
function walk(L,cls,god,base,rng,{hits,share,ambush,def}){
  const enc=[];
  if(rng.pct(75))enc.push([R.monsterAtLevel(15,'tough')]);
  if(rng.pct(75))enc.push([o(8),o(8),o(8)]);
  for(let k=0;k<2;k++)if(rng.pct(25)){const r=rng.range(1,100),n=r<=60?1:r<=90?2:3;enc.push(Array.from({length:n},()=>o(Math.max(10,Math.min(18,L-(n-1)+rng.range(-1,1))))));}
  if(ambush)enc.push([o(16)]);
  let c=hits;
  for(const ms of enc){const top=Math.max(...ms.map(m=>m.level));
    const r=fight(base,ms.map(m=>({...m})),rng,builtOpts(cls,L,top-L,{precast:true,god}));
    if(!r.won)return 'you';
    // foes fall one after another, so on average about (n+1)/2 of them are up
    ms.forEach((m,i)=>{const rounds=Math.max(0,Math.round(r.rounds*(i+1)/ms.length)-1);for(let q=0;q<rounds;q++)if(rng.pct(share)&&rng.pct(R.hitChance(m.attack,def)))c-=rng.range(m.min,m.max);});
    if(c<=0)return 'them';
    c=Math.min(hits,c+25); // about 3 minutes' rest at 1 Hit per 8 s
  }return 'home';}
const cases=[];for(const ambush of [0,1])for(const hits of [40,60,80])cases.push({ambush,hits,share:25,def:20});
console.log('Average of 10 classes, '+N+' walks each. home% / captive killed% / you fell%');
for(const c of cases){const out=[];for(const L of [16,18,20,22]){const t={home:0,them:0,you:0};CL.forEach((e,i)=>{const [cls,god]=e.split(':');const base=builtPlayer(cls,L,{weapon:god&&god!=='praxas'?'mace':undefined});const rng=makeRng(12345+i*1000+L);for(let k=0;k<N;k++)t[walk(L,cls,god,base,rng,c)]++;});const T=N*10;out.push(`L${L} ${['home','them','you'].map(k=>Math.round(100*t[k]/T)).join('/')}`.padEnd(16));}
console.log(`captive ${c.hits} Hits, ${c.ambush?'with':'no'} ambush: `.padEnd(34)+out.join(''));}
