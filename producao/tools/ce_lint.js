// ce_lint.js SQ — roda o lint de composição em TODOS os planos de uma história (meio do plano e a 25% / 75%): sobreposição, rosto coberto, cabeça cortada, rosto na zona da legenda
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.error('PAGEERROR',e.message));
await p.goto('file:///home/user/ANIMA-O_2D/producao/engine/main_ce.html?s='+(process.argv[2]||'c1'));
const out=await p.evaluate(()=>{const W=[];let prevScale=null,run=0;for(const s of STORYX.SHOTS){for(const f of [0.25,0.6,0.9]){const t=s.t0+(s.t1-s.t0)*f; CE.REG=[]; CE.CAMV=null; try{ s.draw(t,t-s.t0); }catch(e){ W.push(s.id+': ERRO '+e.message); break; } CE.lint(s.id).forEach(w=>{ if(!W.includes(w)) W.push(w); }); } }
 return W;});
console.log(out.length+' avisos'); out.forEach(w=>console.log(w)); await b.close();})()
