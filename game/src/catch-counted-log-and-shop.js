// A catch that is counted, and a log or a shop that shows what the day
// was worth — with an interface that stays out of the water: one slim
// strip on top, one on the bottom, panels only when you open them.
import { SPOTS, GEAR, QUEST, questProgress, basketCapacity } from './spots-times-and-gear.js';
import { drawFish } from './fish-that-look-like-species.js';
const INK='#fff7e8', GOLD='#ffd76e', PANEL='rgba(16,24,48,0.88)';
function pill(ctx,x,y,w,h,r=14){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
export function drawHud(ctx,st){
  const q=questProgress(st.log);
  ctx.fillStyle=PANEL; pill(ctx,14,12,560,58); ctx.fill();
  ctx.strokeStyle='rgba(255,215,110,0.5)'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle=GOLD; ctx.font='700 21px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('✦ FESTIVAL QUEST',30,38);
  ctx.fillStyle=INK; ctx.font='600 18px Georgia,serif';
  ctx.fillText(`glowing species ${q.glowing}/${q.glowingNeeded}   ·   earned ${q.earned}/${q.coinsNeeded} coins`,30,62);
  for(let i=0;i<q.glowingNeeded;i++){ ctx.beginPath();
    ctx.arc(508+i*24,41,8,0,7);
    ctx.fillStyle=i<q.glowing?'#ffb347':'rgba(255,255,255,0.18)'; ctx.fill(); }
  ctx.fillStyle=PANEL; pill(ctx,930,12,336,58); ctx.fill(); ctx.stroke();
  ctx.fillStyle=INK; ctx.font='700 24px Georgia,serif'; ctx.textAlign='right';
  const hh=Math.floor(st.hour), mm=Math.floor((st.hour-hh)*60);
  ctx.fillText(`Day ${st.day}  ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`,1250,40);
  ctx.font='600 19px Georgia,serif'; ctx.fillStyle=GOLD;
  ctx.fillText(`🪙 ${st.coins}   🧺 ${st.basket.length}/${basketCapacity(st.gear.basket)}   🎣 ${st.log.length} caught`,1250,64);
  ctx.textAlign='left';
  // bottom strip: spot chips + one-line help
  ctx.fillStyle=PANEL; ctx.fillRect(0,676,1280,44);
  SPOTS.forEach((s,i)=>{ const x=16+i*252;
    ctx.fillStyle=st.spot===i?'#e8563c':'rgba(255,255,255,0.12)';
    pill(ctx,x,683,240,30,15); ctx.fill();
    ctx.fillStyle=INK; ctx.font='700 17px Georgia,serif';
    ctx.fillText(`${i+1}  ${s.name} · ${s.depth}`,x+16,704); });
  ctx.fillStyle='rgba(255,247,232,0.85)'; ctx.font='600 16px Georgia,serif';
  ctx.textAlign='right';
  ctx.fillText('hold SPACE cast · strike on ! · E shop/log · M mute',1266,704);
  ctx.textAlign='left';
}
export function drawBanner(ctx,text,sub,color='#ffd76e'){
  ctx.font='800 34px Georgia,serif';
  const w=Math.max(500,ctx.measureText(text).width+72);
  ctx.fillStyle='rgba(16,24,48,0.82)'; pill(ctx,640-w/2,86,w,sub?86:58,18); ctx.fill();
  ctx.strokeStyle=color; ctx.lineWidth=2.4; ctx.stroke();
  ctx.fillStyle=color; ctx.font='800 34px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(text,640,128);
  if(sub){ ctx.fillStyle=INK; ctx.font='600 19px Georgia,serif'; ctx.fillText(sub,640,156); }
  ctx.textAlign='left';
}
export function drawFightBar(ctx,st){
  const f=st.fight, x=1176,y=120,h=430,w=64;
  ctx.fillStyle=PANEL; pill(ctx,x-12,y-52,w+24,h+118,18); ctx.fill();
  ctx.strokeStyle=f.surging>0?'#ff5a4e':'rgba(255,215,110,0.55)'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.fillStyle=INK; ctx.font='800 17px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(f.species.name.split(' ').pop().toUpperCase(),x+w/2,y-26);
  ctx.fillStyle='rgba(255,255,255,0.14)'; pill(ctx,x,y,w,h,16); ctx.fill();
  const zw=h*st.zoneWidth, zy=y+f.zoneY*h-zw/2;
  ctx.fillStyle=f.inside?'rgba(90,220,130,0.85)':'rgba(90,220,130,0.45)';
  pill(ctx,x+4,zy,w-8,zw,12); ctx.fill();
  drawFish(ctx,f.species,x+w/2,y+f.y*h,62,0,-1,performance.now());
  // catch progress + line tension
  ctx.fillStyle='rgba(255,255,255,0.18)'; pill(ctx,x,y+h+14,w,14,7); ctx.fill();
  ctx.fillStyle='#5adc82'; pill(ctx,x,y+h+14,w*f.progress,14,7); ctx.fill();
  ctx.fillStyle=INK; ctx.font='700 16px Georgia,serif';
  ctx.fillText(`${Math.round(f.progress*100)}% landed`,x+w/2,y+h+48);
  ctx.fillStyle='rgba(255,255,255,0.18)'; pill(ctx,x,y+h+56,w,10,5); ctx.fill();
  ctx.fillStyle=f.strain>0.7?'#ff5a4e':'#ffb347';
  pill(ctx,x,y+h+56,w*f.strain,10,5); ctx.fill();
  ctx.font='700 13px Georgia,serif'; ctx.fillText('LINE',x+w/2,y+h+82);
  ctx.textAlign='left';
}
export function drawCatchCard(ctx,st,t){
  const c=st.lastCatch; if(!c) return;
  const x=430,y=470,w=520,h=150;
  ctx.fillStyle=PANEL; pill(ctx,x,y,w,h,20); ctx.fill();
  ctx.strokeStyle=c.species.glow?'#ffb347':'rgba(255,215,110,0.6)'; ctx.lineWidth=3; ctx.stroke();
  drawFish(ctx,c.species,x+108,y+70,152,-0.12,1,t);
  ctx.fillStyle=INK; ctx.font='800 34px Georgia,serif';
  ctx.fillText(c.species.name,x+206,y+52);
  ctx.fillStyle=GOLD; ctx.font='700 27px Georgia,serif';
  ctx.fillText(`${c.kg} kg   ·   +${c.coins} coins`,x+206,y+92);
  ctx.font='700 22px Georgia,serif'; ctx.fillStyle='#5adc82';
  ctx.fillText(`${'★'.repeat(c.stars)}${'☆'.repeat(3-c.stars)}  ${c.verdict}  ·  catch #${st.log.length}`,x+206,y+126);
  if(c.species.glow){ ctx.fillStyle='#ffb347'; ctx.font='800 18px Georgia,serif';
    ctx.fillText('✦ GLOWING — festival species!',x+206,y+146); }
}
export function drawShopAndLog(ctx,st){
  const q=questProgress(st.log);
  ctx.fillStyle='rgba(10,16,36,0.72)'; ctx.fillRect(0,0,1280,720);
  ctx.fillStyle=PANEL; pill(ctx,120,64,1040,580,24); ctx.fill();
  ctx.strokeStyle='rgba(255,215,110,0.65)'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.fillStyle=GOLD; ctx.font='800 38px Georgia,serif';
  ctx.fillText('Dock Shop & Day Log',156,118);
  ctx.textAlign='right'; ctx.fillStyle=INK; ctx.font='700 28px Georgia,serif';
  ctx.fillText(`Day's worth: ${q.earned} coins`,1124,118); ctx.textAlign='left';
  ctx.font='600 19px Georgia,serif'; ctx.fillStyle='rgba(255,247,232,0.85)';
  ctx.fillText(QUEST.text+`   —   glowing ${q.glowing}/${q.glowingNeeded}, earned ${q.earned}/${q.coinsNeeded}`,156,148);
  // log (left)
  ctx.fillStyle=GOLD; ctx.font='800 22px Georgia,serif';
  ctx.fillText(`Today's catch (${st.log.length}) — basket ${st.basket.length}/${basketCapacity(st.gear.basket)}`,156,190);
  const rows=st.log.slice(-9);
  rows.forEach((e,i)=>{ const y=228+i*40;
    ctx.fillStyle=i%2?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.10)';
    pill(ctx,156,y-26,470,36,9); ctx.fill();
    drawFish(ctx,e.species,202,y-8,50,0,1,0);
    ctx.fillStyle=INK; ctx.font='700 19px Georgia,serif';
    ctx.fillText(e.species.name+(e.glow?' ✦':''),238,y);
    ctx.font='600 17px Georgia,serif'; ctx.fillStyle='rgba(255,247,232,0.8)';
    ctx.fillText(`${e.kg} kg`,470,y);
    ctx.fillStyle=GOLD; ctx.textAlign='right'; ctx.fillText(`+${e.coins}`,612,y);
    ctx.textAlign='left'; });
  if(!rows.length){ ctx.fillStyle=INK; ctx.font='600 19px Georgia,serif';
    ctx.fillText('Nothing yet — the cove is waiting.',156,232); }
  // gear (right)
  ctx.fillStyle=GOLD; ctx.font='800 22px Georgia,serif';
  ctx.fillText('Gear — changes the cast & the fight',672,190);
  GEAR.forEach((g,i)=>{ const y=214+i*86, tier=st.gear[g.id];
    ctx.fillStyle='rgba(255,255,255,0.07)'; pill(ctx,672,y,452,76,14); ctx.fill();
    ctx.fillStyle=INK; ctx.font='800 22px Georgia,serif';
    ctx.fillText(`${g.name} — ${g.tiers[tier]}`,692,y+30);
    ctx.font='600 17px Georgia,serif'; ctx.fillStyle='rgba(255,247,232,0.8)';
    ctx.fillText(g.blurb,692,y+56);
    for(let d=0;d<3;d++){ ctx.beginPath(); ctx.arc(1024+d*24,y+24,7,0,7);
      ctx.fillStyle=d<=tier?'#ffb347':'rgba(255,255,255,0.2)'; ctx.fill(); }
    if(tier<2){ const price=g.price[tier+1];
      ctx.fillStyle=st.coins>=price?'#2e7d6b':'rgba(255,255,255,0.16)';
      pill(ctx,1006,y+38,102,30,15); ctx.fill();
      ctx.fillStyle=INK; ctx.font='800 17px Georgia,serif'; ctx.textAlign='center';
      ctx.fillText(`Buy ${price}¢`,1057,y+59); ctx.textAlign='left'; }
    else { ctx.fillStyle=GOLD; ctx.font='800 17px Georgia,serif';
      ctx.textAlign='center'; ctx.fillText('MAX',1057,y+59); ctx.textAlign='left'; } });
  // sell + back
  const basketValue=st.basket.reduce((a,e)=>a+e.coins,0);
  ctx.fillStyle=basketValue?'#ffb347':'rgba(255,255,255,0.16)';
  pill(ctx,156,576,300,48,16); ctx.fill();
  ctx.fillStyle='#3a2a10'; ctx.font='800 21px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(`Sell basket  +${basketValue} coins`,306,607);
  ctx.fillStyle='rgba(255,255,255,0.14)'; pill(ctx,976,576,148,48,16); ctx.fill();
  ctx.fillStyle=INK; ctx.fillText('Back (E)',1050,607); ctx.textAlign='left';
  ctx.font='700 20px Georgia,serif'; ctx.fillStyle=GOLD;
  ctx.fillText(`Purse: ${st.coins} coins`,500,607);
}
