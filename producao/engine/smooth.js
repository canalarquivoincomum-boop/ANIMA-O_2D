// smooth.js — carregado logo após lib.js: ?sm=0 desliga o ruído do rig/câmera; ?sm=1 mantém. (teste de tremor)
(function (G) { const q = new URLSearchParams(location.search).get('sm'); if (q === '0') { G.L.noise1 = () => 0; } })(window);
