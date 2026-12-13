// Emberfin Cove — Mina and the Festival Leviathan.
// The complete fishing loop: choose a spot, charge the cast, read the
// bite, fight the tension, land it counted, sell it in the shop, and
// finish the festival quest before night. Keyboard + mouse, offline.
import { SPOTS, SPECIES, GEAR, biteTable, pickSpecies, weighAndPrice,
         basketCapacity, sweetZoneWidth, reelRate, questProgress }
  from './spots-times-and-gear.js';
import { biteTimeline, judgeStrike, newFight, stepFight }
  from './bite-that-reads-and-line-tension.js';
import { drawScene, rodTip, splash, W, H, WATER_Y } from './water-sky-and-mood.js';
import { drawFish } from './fish-that-look-like-species.js';
import { drawHud, drawBanner, drawFightBar, drawCatchCard, drawShopAndLog }
  from './catch-counted-log-and-shop.js';

const ctx=document.getElementById('game').getContext('2d');
const params=new URLSearchParams(location.search);
let seed=Number(params.get('seed')||7);
const rng=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
const byId=id=>SPECIES.find(s=>s.id===id);

const st={ mode:'idle', day:1, hour:15.4, coins:120, spot:1,
  gear:{rod:1,reel:1,lure:1,basket:1}, log:[], basket:[],
  charge:0, castT:0, bobber:null, bite:null, fight:null, lastCatch:null,
  banner:null, bannerUntil:0, shop:false, muted:false, particles:[],
  zoneWidth:0.27, hooked:null, waitStart:0, leap:null };
try{ const save=JSON.parse(localStorage.getItem('emberfin')||'null');
  if(save&&!params.get('shot')) Object.assign(st,save,{mode:'idle',shop:false,fight:null,bobber:null});
}catch(e){}
function persist(){ try{ localStorage.setItem('emberfin',JSON.stringify(
  {day:st.day,hour:st.hour,coins:st.coins,gear:st.gear,log:st.log,basket:st.basket})); }catch(e){} }
function banner(text,sub,color,ms=2600){ st.banner={text,sub,color}; st.bannerUntil=performance.now()+ms; }
function burst(x,y,n,col){ for(let i=0;i<n;i++) st.particles.push(
  {x,y,vx:(rng()-0.5)*7,vy:-rng()*6-1,life:1,col,r:2+rng()*3.4}); }

// ---------- input: hold to cast / hold to lift, release to drop ----------
let holding=false;
function press(){
  if(st.shop) return;
  if(st.mode==='idle'){ st.mode='charging'; st.charge=0; }
  else if(st.mode==='waiting') strike();
  else if(st.mode==='caught'){ st.mode='idle'; st.lastCatch=null; }
  holding=true;
}
function release(){
  holding=false;
  if(st.mode==='charging') cast();
}
addEventListener('keydown',e=>{
  if(e.repeat) return;
  if(e.code==='Space'){ e.preventDefault(); press(); }
  if(e.key>='1'&&e.key<='3'&&st.mode==='idle') st.spot=Number(e.key)-1;
  if(e.key==='e'||e.key==='E'||e.key==='Tab'){ e.preventDefault(); st.shop=!st.shop; }
  if(e.key==='m'||e.key==='M') st.muted=!st.muted;
  if(st.shop&&e.key>='1'&&e.key<='4') buyGear(Number(e.key)-1);
  if(st.shop&&(e.key==='s'||e.key==='S')) sellBasket();
});
addEventListener('keyup',e=>{ if(e.code==='Space') release(); });
const canvas=document.getElementById('game');
canvas.addEventListener('pointerdown',e=>{
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;
  if(st.shop){ shopClick(x,y); return; }
  if(y>676&&x<780){ st.spot=Math.min(2,Math.floor(x/252)); return; }
  press();
});
addEventListener('pointerup',release);
function shopClick(x,y){
  if(x>156&&x<456&&y>576&&y<624) return sellBasket();
  if(x>976&&x<1124&&y>576&&y<624){ st.shop=false; return; }
  GEAR.forEach((g,i)=>{ const gy=214+i*86;
    if(x>1006&&x<1108&&y>gy+38&&y<gy+68) buyGear(i); });
}
function buyGear(i){ const g=GEAR[i], tier=st.gear[g.id];
  if(tier>=2) return; const price=g.price[tier+1];
  if(st.coins<price){ banner('Not enough coins',`the ${g.tiers[tier+1]} costs ${price}`,'#ff8a7a',1800); return; }
  st.coins-=price; st.gear[g.id]++; tone(880,0.12,'triangle'); persist(); }
function sellBasket(){ if(!st.basket.length) return;
  const v=st.basket.reduce((a,e)=>a+e.coins,0);
  st.coins+=v; st.basket=[]; tone(1320,0.16,'triangle'); persist(); }

// ---------- the loop ----------
function cast(){
  const spot=SPOTS[st.spot];
  const reach=0.75+st.gear.rod*0.16;
  const tx=W*Math.min(0.94,spot.x+(st.charge-0.55)*0.16*reach);
  st.bobber={x:tx,y:WATER_Y+4,from:rodTip(st),t:0};
  st.mode='casting'; tone(520,0.1,'sine');
}
function landCast(){
  st.mode='waiting'; st.waitStart=performance.now();
  st.bite=biteTimeline(rng,st.gear.lure);
  const table=biteTable(SPOTS[st.spot].id,st.hour,st.gear.lure);
  st.hooked=pickSpecies(table,rng);
  splashFx(st.bobber.x,WATER_Y+6,0.7);
}
function strike(){
  const ms=performance.now()-st.waitStart-st.bite.biteAt;
  const verdict=judgeStrike(ms,st.bite.strikeWindowMs);
  if(verdict==='early'){ banner('Too soon!','that was only a nibble — it spooked','#ff8a7a'); endCast(); return; }
  if(verdict==='missed'){ banner('It slipped the hook','strike on the plunge, the big !','#ff8a7a'); endCast(); return; }
  st.fight=newFight(st.hooked,rng);
  if(verdict==='perfect'){ st.fight.progress=0.30; banner('PERFECT HOOK!','now read the surge — release when it runs','#5adc82',1700); }
  st.zoneWidth=sweetZoneWidth(st.gear.rod);
  st.mode='fight'; tone(980,0.14,'square'); splashFx(st.bobber.x,WATER_Y+6,1.2);
}
function endCast(){ st.mode='idle'; st.bobber=null; st.fight=null;
  st.hour+=0.32; if(st.hour>=22.2) nextDay(); persist(); }
function nextDay(){ const q=questProgress(st.log);
  banner(q.done?'🎆 FESTIVAL SAVED!':'The festival lanterns dim…',
    q.done?'Mina lands the glowing catch of the year':'tomorrow the cove tries again',
    q.done?'#5adc82':'#ffb37a',5200);
  st.day++; st.hour=14.6; st.log=[]; st.basket=[]; }
function landFish(){
  const species=st.fight.species, {kg,coins,stars}=weighAndPrice(species,rng);
  const entry={species,speciesId:species.id,kg,coins,stars,glow:species.glow};
  st.log.push(entry);
  if(st.basket.length<basketCapacity(st.gear.basket)) st.basket.push(entry);
  st.lastCatch={...entry,verdict:stars===3?'PERFECT!':stars===2?'A beauty!':'Counted!'};
  st.leap={species,x:st.bobber.x,y:WATER_Y-150,t:0};
  st.mode='caught'; burst(st.bobber.x,WATER_Y-120,42,'#ffd76e');
  tone(784,0.14,'triangle'); setTimeout(()=>tone(1175,0.2,'triangle'),130);
  const q=questProgress(st.log);
  if(q.done) banner('🎆 FESTIVAL QUEST COMPLETE!','3 glowing species + 500 coins — Mina did it','#5adc82',4600);
  st.fight=null; st.hour+=0.32; if(st.hour>=22.2) nextDay(); persist();
}
function splashFx(x,y,s){ burst(x,y,18,'#dff2ff'); st.splashAt={x,y,s,t:performance.now()}; }

// ---------- tiny synth: plips, splashes, coin chimes ----------
let AC=null;
function tone(freq,dur,type='sine',gain=0.05){ if(st.muted) return;
  try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(), g=AC.createGain();
    o.type=type; o.frequency.value=freq;
    g.gain.setValueAtTime(gain,AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+dur);
    o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+dur);
  }catch(e){} }

// ---------- update + draw ----------
let last=performance.now();
function frame(now){
  const dt=Math.min(50,now-last); last=now;
  update(dt,now); draw(now);
  requestAnimationFrame(frame);
}
function update(dt,now){
  if(st.mode==='charging'){ st.charge=Math.min(1,st.charge+dt/1100);
    if(st.charge>=1) cast(); }
  if(st.mode==='casting'){ st.bobber.t+=dt/620;
    if(st.bobber.t>=1) landCast(); }
  if(st.mode==='waiting'){
    const elapsed=now-st.waitStart;
    for(const ev of st.bite.events)
      if(!ev.fired&&elapsed>=ev.at){ ev.fired=true;
        if(ev.kind==='nibble'){ tone(660,0.07,'sine',0.03); splashFx(st.bobber.x,WATER_Y+6,0.35); }
        else { tone(1240,0.12,'square',0.06); splashFx(st.bobber.x,WATER_Y+6,0.9); } }
    if(elapsed>st.bite.biteAt+st.bite.strikeWindowMs+1400){
      banner('It got away…','strike the moment the bobber plunges','#ffb37a'); endCast(); } }
  if(st.mode==='fight'){
    stepFight(st.fight,holding,dt,{zoneWidth:st.zoneWidth,reelRate:reelRate(st.gear.reel)});
    if(st.fight.done==='landed') landFish();
    else if(st.fight.done==='snapped'){ banner('💥 LINE SNAPPED!','release the instant it SURGES','#ff5a4e'); endCast(); }
    else if(st.fight.done==='escaped'){ banner('It shook free…','keep the fish inside the green zone','#ffb37a'); endCast(); } }
  if(st.leap){ st.leap.t+=dt/1400; if(st.leap.t>1.6) st.leap=null; }
  st.particles=st.particles.filter(p=>p.life>0);
  for(const p of st.particles){ p.x+=p.vx; p.y+=p.vy; p.vy+=0.22; p.life-=dt/900; }
}
function drawLine(toX,toY,sag,strain=0){
  const tip=rodTip(st);
  ctx.strokeStyle=strain>0.7?'#ff5a4e':'rgba(255,255,255,0.92)';
  ctx.lineWidth=strain>0.7?3.4:2.2;
  ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
  ctx.quadraticCurveTo((tip.x+toX)/2,Math.max(tip.y,toY)+sag,toX,toY); ctx.stroke();
}
function draw(now){
  drawScene(ctx,st,now);
  const tip=rodTip(st);
  if(st.mode==='charging'){ // cast power arc toward the chosen spot
    const spot=SPOTS[st.spot], tx=W*spot.x;
    ctx.strokeStyle='rgba(255,215,110,0.8)'; ctx.setLineDash([8,8]); ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
    ctx.quadraticCurveTo((tip.x+tx)/2,120,tx,WATER_Y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='rgba(16,24,48,0.85)'; ctx.beginPath(); ctx.roundRect(520,600,240,26,13); ctx.fill();
    ctx.fillStyle=st.charge>0.85?'#ff8a7a':'#5adc82';
    ctx.beginPath(); ctx.roundRect(524,604,232*st.charge,18,9); ctx.fill();
    ctx.fillStyle='#fff7e8'; ctx.font='800 17px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(`CAST POWER → ${spot.name}`,640,592); ctx.textAlign='left';
  }
  if(st.mode==='casting'&&st.bobber){ const b=st.bobber,u=b.t;
    const x=b.from.x+(b.x-b.from.x)*u, y=b.from.y+(b.y-b.from.y)*u-Math.sin(u*Math.PI)*190;
    drawLine(x,y,26); drawBobber(x,y); }
  if(st.mode==='waiting'&&st.bobber){
    const elapsed=now-st.waitStart; let dip=0,mark=null;
    for(const ev of st.bite.events){ const d=elapsed-ev.at;
      if(d>0&&d<420){ dip=Math.sin(d/420*Math.PI)*(ev.kind==='bite'?30:11);
        if(ev.kind==='bite') mark='!'; } }
    const bx=st.bobber.x, by=WATER_Y+4+Math.sin(now/480)*2.4+dip;
    drawLine(bx,by,44);
    // the hooked fish shadows in under the bobber
    const approach=Math.min(1,elapsed/st.bite.biteAt);
    const fishLen=st.hooked.id==='leviathan'?320:120+st.hooked.kg[1]*7;
    drawFish(ctx,st.hooked,bx-130+approach*105,WATER_Y+66,fishLen,0,1,now,0.55+approach*0.45);
    drawBobber(bx,by);
    ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(bx,WATER_Y+6,34+Math.sin(now/300)*6,7,0,0,7); ctx.stroke();
    if(mark){ ctx.fillStyle='#ff5a4e'; ctx.font='900 64px Georgia,serif'; ctx.textAlign='center';
      ctx.fillText('!',bx,by-46); ctx.textAlign='left'; }
    else if(!(st.banner&&now<st.bannerUntil)) { ctx.fillStyle='rgba(255,247,232,0.92)'; ctx.font='700 20px Georgia,serif';
      ctx.textAlign='center';
      ctx.fillText('watch the bobber… nibbles lie, the plunge tells the truth',640,120);
      ctx.textAlign='left'; }
  }
  if(st.mode==='fight'&&st.fight){
    const f=st.fight, fx=st.bobber.x, fy=WATER_Y+70+f.y*180;
    drawLine(fx,fy,10,f.strain);
    drawFish(ctx,f.species,fx,fy,190,f.vy*0.35,-1,now);
    if(now%90<16) splashFx(fx,WATER_Y+8,0.8);
    if(f.surging>0) drawBanner(ctx,'SURGE — RELEASE!','holding now snaps the line','#ff5a4e');
    else if(f.telegraph) drawBanner(ctx,'It coils…','a surge is coming — get ready to let go','#ffb347');
    drawFightBar(ctx,st);
  }
  if(st.mode==='caught'&&st.leap){
    const l=st.leap, u=Math.min(1,l.t);
    const x=l.x-40-u*180, y=WATER_Y-40-Math.sin(u*Math.PI)*230;
    drawLine(x+120,y+6,18);
    drawFish(ctx,l.species,x,y,300,-0.5+u*0.9,1,now);
    splash(ctx,l.x-40,WATER_Y+8,now,1.35);
    drawCatchCard(ctx,st,now);
  }
  if(st.splashAt&&now-st.splashAt.t<520)
    splash(ctx,st.splashAt.x,st.splashAt.y,now,st.splashAt.s);
  for(const p of st.particles){ ctx.globalAlpha=Math.max(0,p.life);
    ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); }
  ctx.globalAlpha=1;
  if(st.mode==='idle'&&!st.shop){
    ctx.fillStyle='rgba(16,24,48,0.82)'; ctx.beginPath(); ctx.roundRect(430,86,560,64,18); ctx.fill();
    ctx.strokeStyle='rgba(255,215,110,0.6)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#ffd76e'; ctx.font='800 27px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(`🎣 ${SPOTS[st.spot].name} — ${SPOTS[st.spot].blurb}`,710,114);
    ctx.fillStyle='#fff7e8'; ctx.font='600 19px Georgia,serif';
    ctx.fillText('hold SPACE to charge your cast · 1/2/3 change spot',710,140);
    ctx.textAlign='left';
  }
  drawHud(ctx,st);
  if(st.banner&&now<st.bannerUntil&&st.mode!=='fight')
    drawBanner(ctx,st.banner.text,st.banner.sub,st.banner.color);
  if(st.shop) drawShopAndLog(ctx,st);
}
function drawBobber(x,y){
  ctx.fillStyle='#e8452e'; ctx.beginPath(); ctx.arc(x,y,10,Math.PI,0); ctx.fill();
  ctx.fillStyle='#fff7e8'; ctx.beginPath(); ctx.arc(x,y,10,0,Math.PI); ctx.fill();
  ctx.strokeStyle='#3a2a10'; ctx.lineWidth=2.4; ctx.beginPath();
  ctx.moveTo(x,y-10); ctx.lineTo(x,y-22); ctx.stroke();
  ctx.fillStyle='#ffd76e'; ctx.beginPath(); ctx.arc(x,y-24,4,0,7); ctx.fill();
}

// ---------- screenshot staging: real states, seeded, for the dossier ----------
function stageShot(name){
  const logSpec=[['minnow',0.6,8],['perch',1.8,24],['snapper',3.4,66],
    ['eel',2.6,78],['carp',5.1,84],['koi',6.8,128],['grouper',9.4,92]];
  st.log=logSpec.map(([id,kg,coins])=>{ const species=byId(id);
    return {species,speciesId:id,kg,coins,stars:2,glow:species.glow}; });
  st.basket=st.log.slice(-3); st.coins=342;
  st.gear={rod:2,reel:2,lure:2,basket:2};
  if(name==='cover'){ st.hour=18.4; st.spot=1; st.mode='caught';
    const species=byId('koi');
    st.lastCatch={species,speciesId:'koi',kg:6.8,coins:128,stars:3,glow:true,verdict:'PERFECT!'};
    st.bobber={x:900,y:WATER_Y}; st.leap={species,x:920,y:WATER_Y-150,t:0.30}; }
  if(name==='fight'){ st.hour=18.1; st.spot=2; st.mode='fight';
    st.bobber={x:930,y:WATER_Y};
    st.fight=newFight(byId('tuna'),rng);
    Object.assign(st.fight,{y:0.30,zoneY:0.42,progress:0.68,strain:0.62,surging:60000,inside:false});
    st.zoneWidth=sweetZoneWidth(2); }
  if(name==='shop'){ st.hour=18.6; st.shop=true; st.mode='idle'; }
  if(name==='night'){ st.hour=21.2; st.spot=2; st.mode='waiting';
    st.bobber={x:1050,y:WATER_Y};
    st.hooked=byId('leviathan');
    st.bite={events:[{at:1e9,kind:'bite'}],biteAt:1e9,strikeWindowMs:800};
    st.waitStart=performance.now()-4.6e8; // approach shadow fully in
    banner('Something enormous reads your lantern…','the Festival Leviathan is under the bobber','#ffd76e',1e9); }
}
if(params.get('shot')) stageShot(params.get('shot'));
window.__emberfinCove=st; // playtest handle: mode, log, coins, fight
requestAnimationFrame(frame);
