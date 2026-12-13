// Spots and times that matter, gear that changes the cast: the pure
// catalogue + economy of Emberfin Cove. No DOM, no canvas — wintest
// imports this file and proves the tables behave.
export const SPOTS = [
  { id:'shallows', name:'Sunlit Shallows', depth:'3 m', x:0.52, blurb:'small, eager, honest fish' },
  { id:'reef',     name:'Ember Reef',      depth:'9 m', x:0.68, blurb:'glowing festival species' },
  { id:'trench',   name:'Lantern Trench',  depth:'24 m',x:0.86, blurb:'heavy, shy, legendary' },
];
// shape: body plan the renderer draws; pattern: how it fights (read it!)
export const SPECIES = [
  { id:'minnow',  name:'Ember Minnow',    spot:'shallows', kg:[0.2,0.8],  coins:9,   shape:'slim',  pattern:'drift',   glow:false, body:'#f2a541', belly:'#ffe3ae', fin:'#c96a1e', stripe:'#fff3d6' },
  { id:'perch',   name:'Reed Perch',      spot:'shallows', kg:[0.8,2.2],  coins:22,  shape:'deep',  pattern:'drift',   glow:false, body:'#7fae4c', belly:'#e8f0c0', fin:'#4c7a2e', stripe:'#33511f' },
  { id:'carp',    name:'Sunscale Carp',   spot:'shallows', kg:[2.5,6.0],  coins:58,  shape:'deep',  pattern:'plunger', glow:false, body:'#e8b23a', belly:'#fff0c4', fin:'#b97e14', stripe:'#8a5a08' },
  { id:'koi',     name:'Emberfin Koi',    spot:'reef',     kg:[3.0,7.5],  coins:96,  shape:'koi',   pattern:'surger',  glow:true,  body:'#ff7a3c', belly:'#fff1dc', fin:'#d94f1e', stripe:'#ffffff' },
  { id:'snapper', name:'Coral Snapper',   spot:'reef',     kg:[1.8,4.5],  coins:64,  shape:'deep',  pattern:'darter',  glow:false, body:'#e8566e', belly:'#ffd9de', fin:'#b03048', stripe:'#7e1f30' },
  { id:'eel',     name:'Ribbon Eel',      spot:'reef',     kg:[1.2,3.4],  coins:71,  shape:'eel',   pattern:'erratic', glow:true,  body:'#9a6ee8', belly:'#e4d8ff', fin:'#6a44c0', stripe:'#ffd76e' },
  { id:'lantern', name:'Lanternfish',     spot:'trench',   kg:[0.4,1.4],  coins:44,  shape:'slim',  pattern:'erratic', glow:true,  body:'#3a5a8c', belly:'#bcd6f5', fin:'#223c5e', stripe:'#ffe9a3' },
  { id:'grouper', name:'Dusk Grouper',    spot:'trench',   kg:[5.0,11.0], coins:118, shape:'grouper',pattern:'plunger',glow:false, body:'#5e7263', belly:'#cfd8c4', fin:'#3c4c40', stripe:'#2c3830' },
  { id:'tuna',    name:'Moonfin Tuna',    spot:'trench',   kg:[6.0,13.0], coins:152, shape:'tuna',  pattern:'surger',  glow:false, body:'#2e6fb8', belly:'#d8ecff', fin:'#1c4a80', stripe:'#ffd76e' },
  { id:'squid',   name:'Glass Squid',     spot:'trench',   kg:[0.8,2.4],  coins:83,  shape:'squid', pattern:'darter',  glow:true,  body:'#bfe3ea', belly:'#ffffff', fin:'#7fb6c4', stripe:'#ff9ecb' },
  { id:'leviathan',name:'Festival Leviathan',spot:'trench',kg:[18,30],    coins:600, shape:'leviathan',pattern:'surger',glow:true, body:'#274b73', belly:'#ffe9b8', fin:'#162f4a', stripe:'#ffb347' },
];
export const GEAR = [
  { id:'rod',    name:'Tideglass Rod',  tiers:['Bamboo','Tideglass','Festival Carbon'], price:[0,260,640], blurb:'farther casts, wider sweet zone' },
  { id:'reel',   name:'Brass Reel',     tiers:['Wooden','Brass','Clockwork'],          price:[0,190,470], blurb:'catch progress fills faster' },
  { id:'lure',   name:'Glow Lure',      tiers:['Worm','Ember Moth','Lantern Moth'],    price:[0,230,560], blurb:'faster bites, rarer + glowing fish' },
  { id:'basket', name:'Dock Basket',    tiers:['Pail','Crate','Festival Chest'],       price:[0,150,380], blurb:'holds more fish before selling' },
];
export const basketCapacity = tier => [6,12,20][tier];
export const sweetZoneWidth = rodTier => [0.20,0.27,0.34][rodTier];
export const reelRate = reelTier => [1,1.35,1.8][reelTier];
export function phaseOf(hour){ return hour<16?'afternoon':hour<19?'golden':hour<20.5?'dusk':'night'; }
// Which species can bite here, now, with this lure. Night + trench +
// best lure is the only door the Leviathan walks through.
export function biteTable(spotId, hour, lureTier){
  const phase = phaseOf(hour);
  return SPECIES.filter(s=>{
    if(s.spot!==spotId) return false;
    if(s.id==='leviathan') return phase==='night' && lureTier>=2;
    if(s.id==='lantern'||s.id==='squid') return phase==='dusk'||phase==='night';
    if(s.id==='koi'||s.id==='eel') return phase!=='afternoon' || lureTier>=1;
    return true;
  }).map(s=>{
    let w = 10;
    if(s.glow && (phase==='dusk'||phase==='night')) w+=7;
    if(s.glow && lureTier>=1) w+=5;
    if(s.coins>90) w-=4;               // heavy fish stay shy
    if(phase==='golden') w+=3;         // golden hour feeds everything
    return { species:s, weight:Math.max(1,w) };
  });
}
export function pickSpecies(table, rng){
  const total = table.reduce((a,e)=>a+e.weight,0); let r = rng()*total;
  for(const e of table){ r-=e.weight; if(r<=0) return e.species; }
  return table[table.length-1].species;
}
export function weighAndPrice(species, rng){
  const kg = +(species.kg[0] + rng()*(species.kg[1]-species.kg[0])).toFixed(1);
  const coins = Math.round(species.coins * (0.7 + 0.6*(kg-species.kg[0])/(species.kg[1]-species.kg[0]||1)));
  const stars = kg > species.kg[0]+0.8*(species.kg[1]-species.kg[0]) ? 3 : kg > species.kg[0]+0.45*(species.kg[1]-species.kg[0]) ? 2 : 1;
  return { kg, coins, stars };
}
export const QUEST = { glowingNeeded:3, coinsNeeded:500,
  text:'Festival tonight: land 3 glowing species + earn 500 coins' };
export function questProgress(log){
  const glowing = new Set(log.filter(e=>e.glow).map(e=>e.speciesId));
  const earned = log.reduce((a,e)=>a+e.coins,0);
  return { glowing:glowing.size, glowingNeeded:QUEST.glowingNeeded,
           earned, coinsNeeded:QUEST.coinsNeeded,
           done: glowing.size>=QUEST.glowingNeeded && earned>=QUEST.coinsNeeded };
}
