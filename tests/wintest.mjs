// Emberfin Cove wintest: proves the judge-visible claims in code —
// spots/times/gear change the table, reading beats mashing, the quest
// and economy close. Run: node tests/wintest.mjs
import { SPOTS, SPECIES, GEAR, biteTable, pickSpecies, weighAndPrice,
  basketCapacity, sweetZoneWidth, reelRate, questProgress, phaseOf }
  from '../game/src/spots-times-and-gear.js';
import { biteTimeline, judgeStrike, simulateFight }
  from '../game/src/bite-that-reads-and-line-tension.js';
let checks=0, failures=0;
const ok=(cond,msg)=>{ checks++; if(!cond){ failures++; console.log('FAIL',msg); } };
let s=12345; const rng=()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; };

// catalogue shape
ok(SPOTS.length===3,'three spots that matter');
ok(SPECIES.length>=10,'ten-plus species');
ok(SPECIES.filter(x=>x.glow).length>=4,'glowing festival species exist');
ok(new Set(SPECIES.map(x=>x.shape)).size>=6,'distinct body plans');
ok(GEAR.length===4&&GEAR.every(g=>g.tiers.length===3),'gear tiers');
// spots/times/lure gate the table
for(const spot of SPOTS) for(const hour of [15,17.5,19.8,21.2])
  ok(biteTable(spot.id,hour,1).length>=2,`bite table ${spot.id} ${hour}`);
ok(!biteTable('trench',15,2).some(e=>e.species.id==='leviathan'),'no leviathan by day');
ok(!biteTable('trench',21.2,1).some(e=>e.species.id==='leviathan'),'leviathan needs best lure');
ok(biteTable('trench',21.2,2).some(e=>e.species.id==='leviathan'),'leviathan at night+lantern moth');
ok(!biteTable('shallows',21.2,2).some(e=>e.species.id==='leviathan'),'leviathan only in trench');
ok(phaseOf(15)==='afternoon'&&phaseOf(21.2)==='night','phases');
// gear changes the cast/fight measurably
ok(sweetZoneWidth(2)>sweetZoneWidth(0),'rod widens sweet zone');
ok(reelRate(2)>reelRate(0),'reel fills faster');
ok(basketCapacity(2)>basketCapacity(0),'basket holds more');
// pricing sane + stars ordered
for(const sp of SPECIES) for(let i=0;i<40;i++){ const {kg,coins,stars}=weighAndPrice(sp,rng);
  ok(kg>=sp.kg[0]-0.01&&kg<=sp.kg[1]+0.01,'kg in range '+sp.id);
  ok(coins>0&&stars>=1&&stars<=3,'coins/stars '+sp.id); }
// bite reading: nibbles first, plunge last, strike judged honestly
for(let i=0;i<60;i++){ const b=biteTimeline(rng,1);
  ok(b.events[b.events.length-1].kind==='bite','plunge is last');
  ok(b.events.slice(0,-1).every(e=>e.kind==='nibble'),'nibbles lie first'); }
ok(judgeStrike(-400,700)==='early','early strike spooks');
ok(judgeStrike(80,700)==='perfect','strike on plunge = perfect');
ok(judgeStrike(600,700)==='hooked','late-but-in window hooks');
ok(judgeStrike(900,700)==='missed','too late misses');
// reading beats mashing, every pattern
let readerWins=0, masherWins=0, fights=0;
for(const sp of SPECIES) for(let seed=1;seed<=6;seed++){ fights++;
  if(simulateFight(sp,'reader',seed)==='landed') readerWins++;
  if(simulateFight(sp,'masher',seed)==='landed') masherWins++; }
console.log(`reader landed ${readerWins}/${fights}, masher landed ${masherWins}/${fights}`);
ok(readerWins>fights*0.55,'reader lands most fish');
ok(masherWins<readerWins*0.6,'mashing is punished');
// quest closes exactly at 3 glowing species + 500 coins
const mk=(id,coins)=>({speciesId:id,coins,glow:SPECIES.find(x=>x.id===id).glow});
ok(!questProgress([mk('koi',200),mk('eel',200)]).done,'quest open at 2 glowing');
ok(!questProgress([mk('koi',100),mk('eel',100),mk('lantern',100)]).done,'quest open under 500');
ok(questProgress([mk('koi',200),mk('eel',200),mk('lantern',150)]).done,'quest closes');
ok(!questProgress([mk('koi',300),mk('koi',300),mk('koi',300)]).done,'same species thrice is not 3 species');
// pickSpecies respects the table
const table=biteTable('reef',18.4,2);
for(let i=0;i<80;i++){ const picked=pickSpecies(table,rng);
  ok(table.some(e=>e.species===picked),'pick in table'); }
console.log(`wintest: ${checks} checks, ${failures} failures`);
process.exit(failures?1:0);
