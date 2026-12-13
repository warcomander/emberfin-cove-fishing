// Look and originality: fish that look like their species. Every fish
// is drawn from its catalogue colours + body plan — koi whiskers and
// flowing fins, a tuna's sickle tail, a grouper's heavy jaw, the
// Leviathan's lantern row. One painterly style, every screen.
export function drawFish(ctx, s, x, y, len, angle=0, flip=1, t=0, alpha=1){
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); ctx.scale(flip,1);
  ctx.globalAlpha = alpha;
  const L=len, H=len*(s.shape==='deep'||s.shape==='grouper'?0.46:s.shape==='eel'?0.16:0.34);
  const wag = Math.sin(t/140)*0.10;
  if(s.glow){ const g=ctx.createRadialGradient(0,0,4,0,0,L*0.85);
    g.addColorStop(0,'rgba(255,190,90,0.50)'); g.addColorStop(1,'rgba(255,190,90,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,L*0.85,0,7); ctx.fill(); }
  if(s.shape==='squid') return drawSquid(ctx,s,L,t), ctx.restore();
  if(s.shape==='eel')   return drawEel(ctx,s,L,t), ctx.restore();
  // tail fin (forked for tuna/koi, rounded fan otherwise)
  ctx.fillStyle=s.fin; ctx.beginPath();
  ctx.moveTo(-L*0.42,0);
  ctx.quadraticCurveTo(-L*0.66,-H*0.62+wag*L*0.2,-L*0.72,-H*0.72+wag*L*0.25);
  ctx.quadraticCurveTo(-L*0.62,-H*0.1,-L*0.60,0);
  ctx.quadraticCurveTo(-L*0.62,H*0.1,-L*0.72,H*0.72+wag*L*0.25);
  ctx.quadraticCurveTo(-L*0.66,H*0.62+wag*L*0.2,-L*0.42,0); ctx.fill();
  // dorsal + pectoral fins
  ctx.beginPath(); ctx.moveTo(-L*0.18,-H*0.42);
  ctx.quadraticCurveTo(L*0.02,-H*0.95,L*0.22,-H*0.40);
  ctx.quadraticCurveTo(0,-H*0.30,-L*0.18,-H*0.42); ctx.fill();
  // body with painted gradient
  const bg=ctx.createLinearGradient(0,-H/2,0,H/2);
  bg.addColorStop(0,s.body); bg.addColorStop(0.55,s.body); bg.addColorStop(1,s.belly);
  ctx.fillStyle=bg; ctx.beginPath();
  ctx.moveTo(L*0.52,0);
  ctx.bezierCurveTo(L*0.30,-H*0.62,-L*0.28,-H*0.58,-L*0.48,-H*0.10);
  ctx.bezierCurveTo(-L*0.52,H*0.18,-L*0.20,H*0.60,L*0.18,H*0.52);
  ctx.bezierCurveTo(L*0.40,H*0.44,L*0.52,H*0.20,L*0.52,0); ctx.fill();
  ctx.save(); ctx.clip();
  // species markings
  if(s.id==='koi'||s.id==='leviathan'){ ctx.fillStyle=s.stripe;
    for(const [px,py,r] of [[-0.25,-0.15,0.20],[0.05,0.12,0.24],[0.30,-0.10,0.16]])
      { ctx.beginPath(); ctx.ellipse(L*px,H*py,L*r,H*r*0.8,0.4,0,7); ctx.fill(); } }
  else { ctx.strokeStyle=s.stripe; ctx.lineWidth=Math.max(2,L*0.035); ctx.globalAlpha=alpha*0.85;
    for(let i=0;i<4;i++){ ctx.beginPath();
      ctx.moveTo(L*(0.28-i*0.17),-H*0.55);
      ctx.quadraticCurveTo(L*(0.20-i*0.17),0,L*(0.28-i*0.17),H*0.55); ctx.stroke(); } }
  // scale sheen
  ctx.globalAlpha=alpha*0.20; ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.4;
  for(let r=0;r<3;r++) for(let i=0;i<7;i++){ ctx.beginPath();
    ctx.arc(L*(-0.36+i*0.13),H*(-0.28+r*0.28),L*0.055,0.15*Math.PI,0.85*Math.PI); ctx.stroke(); }
  // golden lateral line
  ctx.globalAlpha=alpha*0.9; ctx.strokeStyle='#ffd76e'; ctx.lineWidth=Math.max(2,L*0.02);
  ctx.beginPath(); ctx.moveTo(-L*0.46,0); ctx.quadraticCurveTo(0,-H*0.08,L*0.44,-H*0.02); ctx.stroke();
  ctx.restore();
  // pectoral fin, gill, eye, mouth
  ctx.fillStyle=s.fin; ctx.beginPath();
  ctx.moveTo(L*0.16,H*0.16); ctx.quadraticCurveTo(L*0.02,H*0.62,-L*0.10,H*0.66);
  ctx.quadraticCurveTo(-L*0.02,H*0.30,L*0.16,H*0.16); ctx.fill();
  ctx.strokeStyle='rgba(20,30,50,0.45)'; ctx.lineWidth=Math.max(2,L*0.016);
  ctx.beginPath(); ctx.arc(L*0.30,0,H*0.42,-1.15,1.15); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(L*0.38,-H*0.14,L*0.055,0,7); ctx.fill();
  ctx.fillStyle='#14202e'; ctx.beginPath(); ctx.arc(L*0.40,-H*0.14,L*0.032,0,7); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(L*0.415,-H*0.17,L*0.012,0,7); ctx.fill();
  ctx.strokeStyle='rgba(20,30,50,0.7)'; ctx.lineWidth=Math.max(2,L*0.018);
  ctx.beginPath(); ctx.arc(L*0.50,H*0.06,L*0.045,2.4,4.2); ctx.stroke();
  if(s.shape==='koi'){ ctx.strokeStyle=s.belly; ctx.lineWidth=Math.max(2,L*0.014);
    for(const d of [-1,1]){ ctx.beginPath(); ctx.moveTo(L*0.50,H*0.10*d);
      ctx.quadraticCurveTo(L*0.62,H*0.30*d,L*0.58,H*0.52*d); ctx.stroke(); } }
  if(s.shape==='leviathan'){ // row of festival lanterns along the flank
    for(let i=0;i<6;i++){ const lx=L*(0.34-i*0.15), ly=H*0.26;
      const g=ctx.createRadialGradient(lx,ly,1,lx,ly,L*0.09);
      g.addColorStop(0,'rgba(255,220,140,0.95)'); g.addColorStop(1,'rgba(255,170,60,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(lx,ly,L*0.09,0,7); ctx.fill();
      ctx.fillStyle='#ffe9a3'; ctx.beginPath(); ctx.arc(lx,ly,L*0.022,0,7); ctx.fill(); } }
  ctx.restore();
}
function drawEel(ctx,s,L,t){
  ctx.lineCap='round';
  for(const [w,col] of [[L*0.11,s.body],[L*0.055,s.belly]]){
    ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath();
    for(let i=0;i<=24;i++){ const px=L*0.5-L*i/24;
      const py=Math.sin(i/3.4+t/220)*L*0.10*(i/24);
      i?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke(); }
  ctx.fillStyle='#14202e'; ctx.beginPath(); ctx.arc(L*0.44,-L*0.03,L*0.028,0,7); ctx.fill();
  ctx.fillStyle=s.stripe; for(let i=0;i<5;i++){ ctx.beginPath();
    ctx.arc(L*(0.3-i*0.16),Math.sin(i*1.4+t/220)*L*0.05,L*0.02,0,7); ctx.fill(); }
}
function drawSquid(ctx,s,L,t){
  const g=ctx.createLinearGradient(0,-L*0.2,0,L*0.2);
  g.addColorStop(0,s.body); g.addColorStop(1,s.belly); ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(L*0.55,0);
  ctx.bezierCurveTo(L*0.3,-L*0.22,-L*0.1,-L*0.20,-L*0.28,0);
  ctx.bezierCurveTo(-L*0.1,L*0.20,L*0.3,L*0.22,L*0.55,0); ctx.fill();
  ctx.strokeStyle=s.fin; ctx.lineWidth=L*0.045; ctx.lineCap='round';
  for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(-L*0.26,(i-2)*L*0.05);
    ctx.quadraticCurveTo(-L*0.5,(i-2)*L*0.11+Math.sin(t/200+i)*L*0.04,-L*0.68,(i-2)*L*0.15); ctx.stroke(); }
  ctx.fillStyle='#14202e'; ctx.beginPath(); ctx.arc(L*0.34,-L*0.05,L*0.045,0,7); ctx.fill();
  ctx.fillStyle=s.stripe; for(let i=0;i<6;i++){ ctx.beginPath();
    ctx.arc(L*(0.35-i*0.12),(i%2?1:-1)*L*0.08,L*0.022,0,7); ctx.fill(); }
}
export function drawFishSilhouette(ctx,x,y,len,flip,t){
  ctx.save(); ctx.globalAlpha=0.35; ctx.fillStyle='#0d2c46';
  ctx.translate(x,y); ctx.scale(flip,1);
  ctx.beginPath(); ctx.moveTo(len*0.5,0);
  ctx.bezierCurveTo(len*0.2,-len*0.2,-len*0.3,-len*0.18,-len*0.5,0);
  ctx.bezierCurveTo(-len*0.3,len*0.18,len*0.2,len*0.2,len*0.5,0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-len*0.45,0); ctx.lineTo(-len*0.72,-len*0.22);
  ctx.lineTo(-len*0.72,len*0.22); ctx.closePath(); ctx.fill(); ctx.restore();
}
