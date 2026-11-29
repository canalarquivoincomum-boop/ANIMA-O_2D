// Fonologia da aldeia: cada mundo sorteia seus próprios sons. Por enquanto só gera nomes;
// na fase de linguagem, as palavras ganham significado e tradução.
const CONS = ['k', 't', 'm', 'n', 'r', 'l', 's', 'v', 'b', 'd', 'g', 'z', 'h', 'p', 'j', 'sh', 'th'];
const VOW = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ou'];

export class Phonology {
  constructor(rng) {
    this.rng = rng;
    this.cons = rng.shuffle([...CONS]).slice(0, rng.int(8, 11));
    this.vows = rng.shuffle(VOW.slice(0, 5)).concat(rng.chance(0.4) ? [rng.pick(VOW.slice(5))] : []).slice(0, rng.int(4, 6));
    this.codas = rng.shuffle(['n', 'r', 'l', 's', 'k', 'm'].filter((c) => this.cons.includes(c))).slice(0, 2);
  }
  syllable(allowCoda = true) {
    const r = this.rng;
    let s = r.pick(this.cons) + r.pick(this.vows);
    if (allowCoda && this.codas.length && r.chance(0.22)) s += r.pick(this.codas);
    return s;
  }
  word(n) {
    n = n ?? this.rng.int(2, 3);
    let w = '';
    for (let i = 0; i < n; i++) w += this.syllable(i === n - 1);
    return w;
  }
  name() { const w = this.word(); return w[0].toUpperCase() + w.slice(1); }
}
