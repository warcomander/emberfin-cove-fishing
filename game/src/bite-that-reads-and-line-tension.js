// Feel and polish, as physics: a bite that reads in the frame, tension
// in the line, a catch that needs reading rather than mashing.
// Pure functions — wintest simulates readers vs mashers against them.

// The bobber tells the truth in dips: nibbles dip shallow, the real
// bite plunges. Strike only on the plunge (the "!") for a PERFECT hook.
export function biteTimeline(rng, lureTier){
  const nibbles = 1 + Math.floor(rng()*3);
  const events = []; let t = 900 + rng()*1400 - lureTier*250;
  for(let i=0;i<nibbles;i++){ events.push({at:t,kind:'nibble'}); t += 650+rng()*900; }
  events.push({at:t,kind:'bite'});
  return { events, biteAt:t, strikeWindowMs: 620 + lureTier*90 };
}
export function judgeStrike(msFromBite, windowMs){
  if(msFromBite < -120) return 'early';            // scared it off
  if(msFromBite <= windowMs*0.45) return 'perfect';
  if(msFromBite <= windowMs) return 'hooked';
  return 'missed';
}
// Fight: hold to lift your green zone, release to let it fall. Keep the
// fish inside it to fill the catch. Each species pattern moves the fish
// differently; a SURGE is telegraphed — holding through it strains the
// line toward snapping. Reading beats mashing, by construction.
export function newFight(species, rng){
  return { species, y:0.5, vy:0, zoneY:0.5, progress:0.12, strain:0,
           t:0, surgeAt: 2600+rng()*2600, surging:0, phase:rng()*6.28, done:null };
}
export function stepFight(f, holding, dtMs, opts){
  const dt = dtMs/1000; f.t += dtMs;
  const p = f.species.pattern;
  // fish motion by pattern
  if(p==='drift')   f.vy += Math.sin(f.t/900+f.phase)*0.25*dt;
  if(p==='erratic') f.vy += (Math.sin(f.t/310+f.phase)+Math.sin(f.t/173))*0.55*dt;
  if(p==='darter')  f.vy += (Math.floor(f.t/700)%2? 1:-1)*0.9*dt;
  if(p==='plunger') f.vy += (Math.sin(f.t/1400+f.phase)>0.55? 1.5:-0.35)*dt;
  if(p==='surger')  f.vy += Math.sin(f.t/1100+f.phase)*0.4*dt;
  // surge telegraph + run
  if(f.surging>0){ f.surging-=dtMs; f.vy += 2.6*dt; }
  else if(f.t>=f.surgeAt){ f.surging=750; f.surgeAt=f.t+3200+((f.phase*997)%1800); }
  f.vy *= Math.pow(0.12, dt);            // water drag
  f.y = Math.min(0.97, Math.max(0.03, f.y + f.vy*dt));
  // player zone: hold lifts, release falls
  f.zoneY = Math.min(0.95, Math.max(0.05, f.zoneY + (holding?-0.85:0.62)*dt));
  const inside = Math.abs(f.y-f.zoneY) <= opts.zoneWidth/2;
  if(inside) f.progress += 0.16*opts.reelRate*dt;
  else f.progress -= 0.045*dt;
  // line tension: holding through a surge (or at the very top) strains it
  if(holding && f.surging>0) f.strain += 0.55*dt;
  else if(holding && f.zoneY<=0.07) f.strain += 0.22*dt;
  else f.strain -= 0.30*dt;
  f.strain = Math.min(1.05, Math.max(0, f.strain));
  f.inside = inside; f.telegraph = f.surging<=0 && f.surgeAt-f.t<650;
  if(f.strain>=1) f.done='snapped';
  else if(f.progress>=1) f.done='landed';
  else if(f.progress<=0) f.done='escaped';
  f.progress = Math.min(1, Math.max(0, f.progress));
  return f;
}
// Scripted players for the wintest: a reader tracks the fish and lets
// go during surges; a masher just holds. The reader must win.
export function simulateFight(species, strategy, seed=1){
  let s = seed*2654435761 % 4294967296;
  const rng = ()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; };
  const f = newFight(species, rng);
  for(let i=0;i<60*45 && !f.done;i++){
    const holding = strategy==='masher' ? true
      : (f.surging>0||f.telegraph) ? false : f.zoneY > f.y-0.02;
    stepFight(f, holding, 1000/60, { zoneWidth:0.27, reelRate:1.35 });
  }
  return f.done || 'timeout';
}
