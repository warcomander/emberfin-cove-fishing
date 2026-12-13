// Water and sky that carry the mood: one painterly cove from gold
// afternoon to festival night — layered mountains, a lighthouse, god
// rays under the surface, Mina's boat with its lantern string.
import { phaseOf } from './spots-times-and-gear.js';
import { drawFishSilhouette } from './fish-that-look-like-species.js';
export const W=1280, H=720, WATER_Y=408;
const SKIES={
 afternoon:['#7ec8e8','#bfe6f2','#ffe9c4'], golden:['#5a6fb8','#e88a5a','#ffd98a'],
 dusk:['#3a3f7d','#b85a7d','#ffb37a'],      night:['#0d1533','#26305c','#4a4a7d']};
export function drawScene(ctx, st, t){
  const phase=phaseOf(st.hour), sky=SKIES[phase];
  const g=ctx.createLinearGradient(0,0,0,WATER_Y);
  g.addColorStop(0,sky[0]); g.addColorStop(0.62,sky[1]); g.addColorStop(1,sky[2]);
  ctx.fillStyle=g; ctx.fillRect(0,0,W,WATER_Y+2);
  if(phase==='night'||phase==='dusk'){ ctx.fillStyle='rgba(255,255,240,0.85)';
    for(let i=0;i<70;i++){ const x=(i*173)%W, y=(i*97)%300;
      ctx.globalAlpha=0.25+0.6*Math.abs(Math.sin(i*7+t/900)); ctx.fillRect(x,y,2,2); }
    ctx.globalAlpha=1; }
  // sun / moon with halo
  const sunX=980, sunY=phase==='night'?110:300;
  const halo=ctx.createRadialGradient(sunX,sunY,8,sunX,sunY,190);
  halo.addColorStop(0,phase==='night'?'rgba(240,244,255,0.75)':'rgba(255,214,130,0.9)');
  halo.addColorStop(1,'rgba(255,190,110,0)'); ctx.fillStyle=halo;
  ctx.beginPath(); ctx.arc(sunX,sunY,190,0,7); ctx.fill();
  ctx.fillStyle=phase==='night'?'#f2f4ff':'#fff3cf';
  ctx.beginPath(); ctx.arc(sunX,sunY,phase==='night'?34:46,0,7); ctx.fill();
  if(phase==='night'){ ctx.fillStyle=sky[0]; ctx.beginPath();
    ctx.arc(sunX+20,sunY-10,30,0,7); ctx.fill(); }
  drawClouds(ctx,t,phase);
  drawMountains(ctx,phase);
  drawLighthouse(ctx,phase,t);
  drawWater(ctx,st,t,phase);
  drawUnderwater(ctx,st,t,phase);
  drawBoatAndMina(ctx,st,t,phase);
}
function drawClouds(ctx,t,phase){
  ctx.fillStyle=phase==='night'?'rgba(70,80,130,0.55)':'rgba(255,240,230,0.75)';
  for(let i=0;i<6;i++){ const x=((i*260+t/90)%(W+320))-160, y=52+i*36, s=0.7+(i%3)*0.35;
    ctx.beginPath();
    for(const [dx,dy,r] of [[0,0,44],[42,6,34],[-44,8,32],[14,-14,30]])
      ctx.ellipse(x+dx*s,y+dy*s,r*s,r*0.42*s,0,0,7);
    ctx.fill(); }
}
function drawMountains(ctx,phase){
  const layers=[['rgba(90,80,140,0.55)',250,60],['rgba(64,58,112,0.8)',310,46]];
  for(const [col,base,amp] of layers){ ctx.fillStyle=col; ctx.beginPath();
    ctx.moveTo(0,WATER_Y);
    for(let x=0;x<=W;x+=40) ctx.lineTo(x,base+Math.sin(x/210+base)*amp+Math.sin(x/73)*14);
    ctx.lineTo(W,WATER_Y); ctx.closePath(); ctx.fill(); }
}
function drawLighthouse(ctx,phase,t){
  const x=1168,y=WATER_Y;
  ctx.fillStyle='#2c3358'; ctx.beginPath();
  ctx.moveTo(x-70,y); ctx.quadraticCurveTo(x,y-46,x+78,y); ctx.closePath(); ctx.fill();
  for(let i=0;i<4;i++){ ctx.fillStyle=i%2?'#e8e2d4':'#c8453c';
    const w=30-i*3; ctx.fillRect(x-w/2,y-38-(i+1)*34,w,34); }
  ctx.fillStyle='#ffe9a3'; ctx.fillRect(x-9,y-38-4*34-16,18,16);
  ctx.fillStyle='#2c3358'; ctx.beginPath();
  ctx.moveTo(x-16,y-190); ctx.lineTo(x,y-214); ctx.lineTo(x+16,y-190); ctx.closePath(); ctx.fill();
  if(phase==='night'||phase==='dusk'){
    const a=Math.sin(t/2600)*0.35+2.6;
    const bg=ctx.createLinearGradient(x,y-198,x+Math.cos(a)*520,y-198+Math.sin(a)*520);
    bg.addColorStop(0,'rgba(255,233,163,0.35)'); bg.addColorStop(1,'rgba(255,233,163,0)');
    ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(x,y-198);
    ctx.lineTo(x+Math.cos(a-0.09)*540,y-198+Math.sin(a-0.09)*540);
    ctx.lineTo(x+Math.cos(a+0.09)*540,y-198+Math.sin(a+0.09)*540);
    ctx.closePath(); ctx.fill(); }
}
function drawWater(ctx,st,t,phase){
  const g=ctx.createLinearGradient(0,WATER_Y,0,H);
  if(phase==='night'){ g.addColorStop(0,'#1c3a5e'); g.addColorStop(1,'#081a30'); }
  else { g.addColorStop(0,'#2e7fa8'); g.addColorStop(0.25,'#1d5f88'); g.addColorStop(1,'#0d3355'); }
  ctx.fillStyle=g; ctx.fillRect(0,WATER_Y,W,H-WATER_Y);
  // sun glitter path + surface sparkle
  for(let i=0;i<90;i++){ const y=WATER_Y+6+(i*37)%(H-WATER_Y-20);
    const spread=30+(y-WATER_Y)*0.55;
    const x=980+Math.sin(i*12.9+t/700)*spread;
    ctx.strokeStyle=`rgba(255,220,150,${0.5-(y-WATER_Y)/700})`; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(x-14,y); ctx.lineTo(x+14,y); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.lineWidth=2;
  ctx.beginPath();
  for(let x=0;x<=W;x+=16) ctx.lineTo(x,WATER_Y+Math.sin(x/46+t/420)*2.6);
  ctx.stroke();
}
function drawUnderwater(ctx,st,t,phase){
  // god rays
  ctx.save(); ctx.beginPath(); ctx.rect(0,WATER_Y,W,H-WATER_Y); ctx.clip();
  for(let i=0;i<5;i++){ const x=420+i*190+Math.sin(t/3000+i)*16;
    const rg=ctx.createLinearGradient(x,WATER_Y,x-90,H);
    rg.addColorStop(0,'rgba(255,230,170,0.13)'); rg.addColorStop(1,'rgba(255,230,170,0)');
    ctx.fillStyle=rg; ctx.beginPath(); ctx.moveTo(x,WATER_Y); ctx.lineTo(x+56,WATER_Y);
    ctx.lineTo(x-30,H); ctx.lineTo(x-110,H); ctx.closePath(); ctx.fill(); }
  // ambient fish silhouettes by depth band
  for(let i=0;i<15;i++){ const depth=0.14+(i%4)*0.22;
    const x=((i*317+t/(26+i*4))%(W+240))-120;
    drawFishSilhouette(ctx,x,WATER_Y+36+depth*(H-WATER_Y-64),46+(i%3)*24,i%5===4?-1:1,t); }
  // kelp + coral foreground
  for(let i=0;i<20;i++){ const x=470+i*42, sway=Math.sin(t/800+i*1.7)*9;
    ctx.strokeStyle=i%3?'rgba(38,120,86,0.85)':'rgba(232,110,90,0.8)';
    ctx.lineWidth=6; ctx.lineCap='round'; ctx.beginPath();
    ctx.moveTo(x,H); ctx.quadraticCurveTo(x+sway,H-58,x+sway*1.7,H-104-(i%4)*16); ctx.stroke(); }
  ctx.fillStyle='rgba(10,34,58,0.9)'; ctx.beginPath();
  ctx.moveTo(0,H); for(let x=0;x<=W;x+=60) ctx.lineTo(x,H-16-Math.sin(x/130)*12);
  ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// Mina, her cat Miso, and the festival boat. Rod bend follows tension.
export function rodTip(st){
  const bend = st.mode==='fight'? 46+st.fight.strain*70 : st.mode==='caught'? 58 : 16;
  return { x:452-bend*0.35, y:196+bend*0.55, bend };
}
function drawBoatAndMina(ctx,st,t,phase){
  const bob=Math.sin(t/900)*3, baseY=WATER_Y+16+bob;
  // hull
  ctx.fillStyle='#7a4a2b'; ctx.beginPath();
  ctx.moveTo(56,baseY-52); ctx.lineTo(392,baseY-52);
  ctx.quadraticCurveTo(362,baseY+34,300,baseY+44);
  ctx.lineTo(128,baseY+44); ctx.quadraticCurveTo(74,baseY+30,56,baseY-52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#96603a'; ctx.fillRect(56,baseY-62,336,14);
  ctx.fillStyle='#5e3820'; for(let i=0;i<5;i++) ctx.fillRect(84+i*62,baseY-40,44,7);
  ctx.fillStyle='#ffd76e'; ctx.font='700 19px Georgia,serif';
  ctx.fillText('EMBERFIN',150,baseY+16);
  // mast + festival lantern string
  ctx.strokeStyle='#5e3820'; ctx.lineWidth=7; ctx.beginPath();
  ctx.moveTo(118,baseY-58); ctx.lineTo(118,baseY-252); ctx.stroke();
  for(let i=0;i<=8;i++){ const u=i/8, x=118+u*258,
      y=baseY-252+Math.sin(u*Math.PI)*34+u*66;
    if(i<8){ const u2=(i+1)/8; ctx.strokeStyle='rgba(40,30,20,0.7)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(x,y);
      ctx.lineTo(118+u2*258,baseY-252+Math.sin(u2*Math.PI)*34+u2*66); ctx.stroke(); }
    const cols=['#ffb347','#ff7a9e','#7ad0c9','#ffd76e'];
    const gl=ctx.createRadialGradient(x,y+13,1,x,y+13,26);
    gl.addColorStop(0,'rgba(255,205,110,0.85)'); gl.addColorStop(1,'rgba(255,205,110,0)');
    ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(x,y+13,26,0,7); ctx.fill();
    ctx.fillStyle=cols[i%4]; ctx.beginPath(); ctx.ellipse(x,y+13,9,12,0,0,7); ctx.fill();
    ctx.fillStyle='#7a4a1e'; ctx.fillRect(x-4,y-1,8,4); }
  drawMina(ctx,st,t,baseY);
  drawCat(ctx,t,baseY);
  // basket of counted fish on deck
  ctx.fillStyle='#a8763e'; ctx.beginPath();
  ctx.moveTo(318,baseY-58); ctx.lineTo(376,baseY-58); ctx.lineTo(366,baseY-14);
  ctx.lineTo(328,baseY-14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#7a5226'; ctx.lineWidth=3;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(322,baseY-46+i*12);
    ctx.lineTo(372,baseY-46+i*12); ctx.stroke(); }
}
function drawMina(ctx,st,t,baseY){
  const x=238, hipY=baseY-128, lean=st.mode==='fight'?0.16:st.mode==='charging'?-0.10:0.05;
  ctx.save(); ctx.translate(x,hipY); ctx.rotate(lean);
  // legs + boots
  ctx.strokeStyle='#33415e'; ctx.lineWidth=17; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-16,66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(26,62); ctx.stroke();
  ctx.fillStyle='#5e3820'; ctx.fillRect(-32,62,30,11); ctx.fillRect(14,58,30,11);
  // coat
  const cg=ctx.createLinearGradient(0,-96,0,10);
  cg.addColorStop(0,'#e8563c'); cg.addColorStop(1,'#b83a26'); ctx.fillStyle=cg;
  ctx.beginPath(); ctx.moveTo(-27,8); ctx.quadraticCurveTo(-34,-70,-14,-94);
  ctx.lineTo(24,-94); ctx.quadraticCurveTo(38,-60,30,8);
  ctx.quadraticCurveTo(0,18,-27,8); ctx.fill();
  ctx.fillStyle='#ffd76e'; ctx.fillRect(-27,-14,58,9); // sash
  // scarf flying
  ctx.strokeStyle='#ffd76e'; ctx.lineWidth=11; ctx.beginPath();
  ctx.moveTo(-6,-88); ctx.quadraticCurveTo(-52,-92+Math.sin(t/300)*6,-84,-72+Math.sin(t/260)*9);
  ctx.stroke();
  // head, hair, festival hat
  ctx.fillStyle='#f2c49b'; ctx.beginPath(); ctx.arc(6,-116,24,0,7); ctx.fill();
  ctx.fillStyle='#3a2a3e'; ctx.beginPath(); ctx.arc(-2,-122,25,Math.PI*0.75,Math.PI*1.95); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-16,-92,10,26,0.25,0,7); ctx.fill();
  ctx.fillStyle='#2e7d6b'; ctx.beginPath(); ctx.ellipse(6,-134,36,10,-0.08,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4,-142,21,14,-0.08,Math.PI,0); ctx.fill();
  ctx.fillStyle='#ffd76e'; ctx.fillRect(-16,-140,40,6);
  ctx.fillStyle='#26303e'; ctx.beginPath(); ctx.arc(17,-114,3.2,0,7); ctx.fill();
  ctx.strokeStyle='#b85a44'; ctx.lineWidth=2.6; ctx.beginPath();
  ctx.arc(18,-104,7,0.3,2.2); ctx.stroke();
  ctx.fillStyle='rgba(240,130,110,0.55)'; ctx.beginPath(); ctx.arc(10,-105,6,0,7); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle='#c8452e'; ctx.lineWidth=14;
  ctx.beginPath(); ctx.moveTo(16,-80); ctx.lineTo(58,-58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10,-66); ctx.lineTo(48,-44); ctx.stroke();
  ctx.fillStyle='#f2c49b'; ctx.beginPath(); ctx.arc(60,-57,8,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(50,-43,8,0,7); ctx.fill();
  ctx.restore();
  // rod, bent by tension
  const tip=rodTip(st), grip={x:x+62,y:hipY-56};
  ctx.strokeStyle='#4a3220'; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(grip.x-26,grip.y+16);
  ctx.quadraticCurveTo(grip.x+120,grip.y-58,tip.x,tip.y); ctx.stroke();
  ctx.strokeStyle='#ffd76e'; ctx.lineWidth=2.4; ctx.beginPath();
  ctx.moveTo(grip.x-26,grip.y+16);
  ctx.quadraticCurveTo(grip.x+120,grip.y-58,tip.x,tip.y); ctx.stroke();
  // reel
  ctx.fillStyle='#c9a24a'; ctx.beginPath(); ctx.arc(grip.x+16,grip.y+2,11,0,7); ctx.fill();
  ctx.fillStyle='#7a5c1e'; ctx.beginPath(); ctx.arc(grip.x+16,grip.y+2,5,0,7); ctx.fill();
}
function drawCat(ctx,t,baseY){
  const x=150,y=baseY-62;
  ctx.fillStyle='#2e3448'; ctx.beginPath(); ctx.ellipse(x,y-12,24,16,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(x+20,y-26,13,0,7); ctx.fill();
  for(const d of [-1,1]){ ctx.beginPath(); ctx.moveTo(x+20+d*11,y-34);
    ctx.lineTo(x+20+d*13,y-48); ctx.lineTo(x+20+d*3,y-38); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle='#2e3448'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath();
  ctx.moveTo(x-22,y-14); ctx.quadraticCurveTo(x-42,y-30+Math.sin(t/500)*6,x-36,y-48); ctx.stroke();
  ctx.fillStyle='#ffd76e'; ctx.beginPath(); ctx.arc(x+25,y-27,2.6,0,7); ctx.fill();
}
export function splash(ctx,x,y,t,scale=1){
  ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=3; ctx.lineCap='round';
  for(let i=0;i<14;i++){ const a=-Math.PI*(0.08+0.84*i/13), r=(26+((i*37)%30))*scale;
    const wob=Math.sin(t/160+i)*4;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r*0.35,y+Math.sin(a)*r*0.2);
    ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*0.75+wob); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.beginPath();
    ctx.arc(x+Math.cos(a)*(r+8),y+Math.sin(a)*(r*0.8)+wob,3.2,0,7); ctx.fill(); }
  for(let i=0;i<3;i++){ ctx.strokeStyle=`rgba(255,255,255,${0.5-i*0.14})`;
    ctx.beginPath(); ctx.ellipse(x,y+4,(46+i*34)*scale,(9+i*5)*scale,0,0,7); ctx.stroke(); }
}
