const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:1500,height:700}}); const p=await c.newPage(); p.on('pageerror',e=>console.error('PAGEERROR',e.message));
 await p.goto('file:///home/user/ANIMA-O_2D/producao/engine/regua_elenco.html'); await p.waitForTimeout(300); await p.evaluate(()=>render()); await p.waitForTimeout(200); await p.screenshot({path:process.argv[2]||'/tmp/regua.png'}); await b.close(); })();
