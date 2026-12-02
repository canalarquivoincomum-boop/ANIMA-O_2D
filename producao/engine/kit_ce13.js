// kit_ce13.js — PROPORÇÕES (a partir do ep.4; ?s=c6 em diante). Medido com a régua do elenco (docs/canais/cidade_esquisita/marca/elenco_proporcao.png).
// Antes: Théo (1,10) era o mais alto, o diretor (adulto, 1,02) ficava MENOR que o Théo e a professora (1,12) quase igual a uma criança; Manu 0,95.
// Regra: crianças de 12 anos ficam em 0,96–1,04 (meninos ≤ +6% sobre meninas); adultos ≥ +22%, com cabeça menor (headS) e pernas mais longas (legExt) = proporção de adulto.
(function (G) {
  if (typeof SQ !== 'undefined' && SQ < 'c6') return;
  const CE = G.CE, CAST = G.CH.CAST;
  Object.assign(CE.HT, { manu: 0.97, bia: 1.0, dudu: 1.0, theo: 1.03, leo: 1.04, x1: 1.0, x2: 0.97, x3: 1.02, x4: 0.98, x5: 1.02, x6: 0.97, x7: 1.04, x8: 0.96, x9: 1.0, profa: 1.22, diretor: 1.26 });
  if (CAST.profa) { CAST.profa.headS = 0.9; CAST.profa.legExt = 10; }
  if (CAST.diretor) { CAST.diretor.headS = 0.88; CAST.diretor.legExt = 12; }
  G.CE = CE;
})(window);
