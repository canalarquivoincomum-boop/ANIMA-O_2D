(function (G) { const W=1024,H=576; const ART=G.ART, C3=G.C3; C3.view(1024,576,262); const SH=[];
 const sky=`<defs><linearGradient id="sx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a86"/><stop offset="1" stop-color="#9ec4f4"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sx)"/>`;
 SH.push({id:'a',t0:0,t1:3,kind:'screen',draw:(t,lt)=> sky + ART.g5Face({cx:512,cy:330,s:1.45,t,mouth:0.9,eyes:'hand'})});
 SH.push({id:'b',t0:3,t1:6,kind:'screen',draw:(t,lt)=> sky + ART.g5Face({cx:512,cy:330,s:1.45,t,mouth:0.3,eyes:'arc',tilt:-4})});
 SH.push({id:'c',t0:6,t1:9,kind:'screen',draw:(t,lt)=> `<rect width="${W}" height="${H}" fill="#3a0610"/>` + ART.grip(t,Math.min(1,(lt)/0.6),4)});
 SH.push({id:'d',t0:9,t1:12,kind:'screen',draw:(t,lt)=> ART.title(t,lt)});
 G.STORYX={SHOTS:SH}; })(window);
