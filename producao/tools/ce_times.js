const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.error('PAGEERROR',e.message));await p.goto('file:///home/user/ANIMA-O_2D/producao/engine/main_ce.html?s='+(process.argv[2]||'c1'));
const r=await p.evaluate(()=>STORYX.SHOTS.map(s=>[s.id,s.t0,s.t1]));console.log(JSON.stringify(r));await b.close();})()
