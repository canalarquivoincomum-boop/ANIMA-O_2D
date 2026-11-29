import * as THREE from 'three';
import { bus } from '../core/events.js';
import { ERAS } from '../people/personMesh.js';
import { SKILLS } from '../people/skills.js';
import { bondLabel, kinLabel } from '../people/relations.js';
import { CONCEPTS } from '../language/language.js';

const TOOLS = [
  { group: 'Observar', items: [['observe', '👁️', 'Observar']] },
  { group: 'Terreno', items: [['raise', '⛰️', 'Subir'], ['lower', '🕳️', 'Baixar'], ['flatten', '➖', 'Nivelar'], ['smooth', '🌊', 'Suavizar']] },
  { group: 'Natureza', items: [['tree', '🌲', 'Árvore'], ['bush', '🫐', 'Arbusto'], ['rock', '🪨', 'Pedra'], ['remove', '🧹', 'Remover']] },
  { group: 'Objetos', items: [['ball', '⚽', 'Bola'], ['log', '🪵', 'Tronco'], ['boulder', '🗿', 'Rochedo']] },
  { group: 'Divino', items: [['push', '👋', 'Empurrão'], ['lightning', '⚡', 'Raio']] },
];
const WEATHER = [['clear', '☀️', 'Limpar'], ['rain', '🌧️', 'Chuva'], ['storm', '⛈️', 'Tempestade'], ['fog', '🌫️', 'Neblina'], ['wind', '💨', 'Vento'], ['star', '🌠', 'Estrela'], ['eclipse', '🌑', 'Eclipse']];
const SEASON_ICON = ['🌱', '☀️', '🍂', '❄️'];
const TRAIT_LABEL = {
  laziness: 'Preguiça', temper: 'Temperamento', empathy: 'Empatia', ambition: 'Ambição', curiosity: 'Curiosidade',
  sociability: 'Sociabilidade', humor: 'Humor', courage: 'Coragem', intellect: 'Intelecto', wanderlust: 'Vontade de explorar',
};
const HAIR_LABEL = { bald: 'careca', short: 'curto', long: 'longo', bun: 'coque', curly: 'cacheado', braid: 'trança' };
const BEARD_LABEL = { none: '—', full: 'barba cheia', goatee: 'cavanhaque' };
const NEEDS = [['food', 'Saciedade', '#ff9b6b'], ['energy', 'Energia', '#ffd36b'], ['social', 'Companhia', '#8fb6ff'], ['fun', 'Diversão', '#c39bff']];

const $ = (s) => document.querySelector(s);
const pct = (v) => Math.round(v * 100);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export class UI {
  constructor(game) {
    this.game = game;
    this.bubbles = []; this.translate = true; this.tab = 'sum'; this.feedTab = 'log'; this._last = ''; this.selId = null;
    this.tagEl = document.createElement('div'); this.tagEl.className = 'nameTag'; this.tagEl.style.display = 'none';
    $('#bubbles').appendChild(this.tagEl);
    this.buildClock(); this.buildTools(); this.buildFeed(); this.buildDict();
    bus.on('log', (e) => this.addLog(e));
    bus.on('bubble', (e) => this.addBubble(e));
    bus.on('speech', (e) => this.addSpeech(e));
    this.acc = 0;
  }

  // ------------------------------------------------------------ painéis
  buildClock() {
    const el = $('#clock');
    el.innerHTML = `<h1>ANIMA-O 3D</h1>
      <div class="date" id="cDate"></div><div class="sub" id="cSub"></div>
      <div class="row" id="speeds"></div>
      <div class="row" style="margin-top:6px">
        <button id="trBtn" title="Mostrar a tradução das falas (T)">🌐 Tradução</button>
        <button id="dictBtn" title="Dicionário da língua (L)">📖 Dicionário</button>
        <select id="quality" title="Qualidade gráfica"><option value="high">Gráfico: alto</option><option value="med">médio</option><option value="low">baixo</option></select>
      </div>
      <div class="muted" id="cStat" style="margin-top:7px;font-size:11.5px"></div>`;
    const sp = $('#speeds');
    [[0, '⏸'], [0.5, '½×'], [1, '1×'], [4, '4×'], [16, '16×'], [64, '64×']].forEach(([v, t]) => {
      const b = document.createElement('button'); b.textContent = t; b.dataset.v = v;
      b.onclick = () => this.game.setSpeed(v); sp.appendChild(b);
    });
    $('#trBtn').onclick = () => this.toggleTranslate();
    $('#dictBtn').onclick = () => this.toggleDict();
    $('#quality').value = this.game.quality === 'low' ? 'low' : 'high';
    $('#quality').onchange = (e) => this.game.post.setQuality(e.target.value);
    this.villageEl = document.createElement('div'); this.villageEl.id = 'village'; this.villageEl.className = 'panel';
    el.after(this.villageEl);
  }

  buildTools() {
    const el = $('#tools');
    let html = '<h1>Mão de Deus</h1>';
    for (const g of TOOLS) html += `<h2>${g.group}</h2><div class="grid">` + g.items.map(([id, ic, nm]) => `<button data-tool="${id}" title="${nm}"><span>${ic}</span>${nm}</button>`).join('') + '</div>';
    html += '<h2>Clima e sinais</h2><div class="grid">' + WEATHER.map(([id, ic, nm]) => `<button data-w="${id}" title="${nm}"><span>${ic}</span>${nm}</button>`).join('') + '</div>';
    html += `<h2>Pincel: <span id="brushV">8</span> m</h2><input id="brush" type="range" min="2" max="30" value="8">
             <h2>Força</h2><input id="power" type="range" min="1" max="10" value="4">
             <h2>Tecnologia (testes)</h2><select id="era" style="width:100%"></select>`;
    el.innerHTML = html;
    el.querySelectorAll('[data-tool]').forEach((b) => (b.onclick = () => this.game.setTool(b.dataset.tool)));
    el.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => this.game.events.trigger(b.dataset.w)));
    $('#brush').oninput = (e) => this.game.setBrush(+e.target.value);
    $('#power').oninput = (e) => (this.game.power = +e.target.value / 4);
    const era = $('#era');
    ERAS.forEach((e, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${i + 1}. ${e}`; era.appendChild(o); });
    era.onchange = () => this.game.setEra(+era.value);
  }

  buildFeed() {
    const el = $('#log');
    el.innerHTML = `<div class="tabs"><button data-ft="log" class="on">📜 Diário</button><button data-ft="talk">💬 Conversas</button></div>
      <div id="logItems"></div><div id="talkItems" hidden></div>`;
    el.querySelectorAll('[data-ft]').forEach((b) => (b.onclick = () => {
      this.feedTab = b.dataset.ft;
      el.querySelectorAll('[data-ft]').forEach((x) => x.classList.toggle('on', x === b));
      $('#logItems').hidden = this.feedTab !== 'log'; $('#talkItems').hidden = this.feedTab !== 'talk';
    }));
  }

  buildDict() {
    const d = document.createElement('div'); d.id = 'dict'; d.hidden = true; d.className = 'panel modal';
    document.body.appendChild(d); this.dictEl = d;
  }
  toggleDict() { this.dictEl.hidden = !this.dictEl.hidden; if (!this.dictEl.hidden) this.renderDict(); }
  toggleTranslate() { this.translate = !this.translate; $('#trBtn').classList.toggle('on', this.translate); }

  renderDict() {
    const g = this.game, L = g.ctx.lang, people = g.people.filter((p) => !p.dead);
    const rows = L.consensus(people, 1e9 + Math.random());
    const gm = L.grammar;
    const order = { SVO: 'Sujeito-Verbo-Objeto', SOV: 'Sujeito-Objeto-Verbo', VSO: 'Verbo-Sujeito-Objeto' }[gm.order];
    this.dictEl.innerHTML = `<div class="row" style="justify-content:space-between"><h1 style="margin:0">📖 Língua da aldeia</h1><button id="dictClose">Fechar</button></div>
      <div class="muted" style="margin:6px 0 8px">Ninguém ensinou esta língua: ela nasce das conversas (cada um inventa palavras e todos vão se alinhando).
      Ordem das palavras: <b>${order}</b> · adjetivo ${gm.adjAfter ? 'depois' : 'antes'} do substantivo · negação ${gm.negAfter ? 'depois' : 'antes'} do verbo.
      Concordância média: <b>${pct(L.agreement(people, 1e9 + Math.random()))}%</b></div>
      <div class="dictgrid">${rows.map((r) => `<div><b>${esc(r.word)}</b> <span class="muted">= ${esc(r.pt)}</span><div class="bar"><i style="width:${pct(r.share)}%"></i></div></div>`).join('') || '<span class="muted">Ainda ninguém falou.</span>'}</div>`;
    $('#dictClose').onclick = () => this.toggleDict();
  }

  // ------------------------------------------------------------ feeds
  addLog(e) {
    const wrap = $('#logItems');
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `${e.icon || '•'} ${esc(e.text)}<small>${e.stamp}</small>`;
    wrap.prepend(d);
    while (wrap.children.length > 14) wrap.lastChild.remove();
  }
  addSpeech(e) {
    const g = this.game;
    const sel = g.selected && g.selected.id === e.id;
    const p = g.people.find((q) => q.id === e.id);
    if (!sel && (!p || Math.hypot(p.x - g.controls.target.x, p.z - g.controls.target.z) > 70)) return;
    if (g.speed > 4) return;
    const wrap = $('#talkItems');
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<b>${esc(e.name)}</b>: ${esc(e.text)}<small>${esc(e.pt)}</small>`;
    wrap.prepend(d);
    while (wrap.children.length > 12) wrap.lastChild.remove();
  }

  addBubble({ person, text, pt, dur, speech }) {
    const g = this.game;
    if (g.speed > 8) return;
    const el = document.createElement('div');
    el.className = speech ? 'bubble speech' : 'bubble';
    if (speech) el.innerHTML = `<div class="t">${esc(text)}</div><div class="pt">${esc(pt || '')}</div>`; else el.textContent = text;
    $('#bubbles').appendChild(el);
    this.bubbles = this.bubbles.filter((b) => { if (b.person === person) { b.el.remove(); return false; } return true; });
    this.bubbles.push({ person, el, life: dur, total: dur, speech });
  }

  setTool(t) { document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === t)); }
  setBrush(r) { $('#brush').value = r; $('#brushV').textContent = Math.round(r); }

  project(v, out) {
    out.copy(v).project(this.game.camera);
    return out.z < 1 && out.z > -1 ? { x: (out.x * 0.5 + 0.5) * innerWidth, y: (-out.y * 0.5 + 0.5) * innerHeight } : null;
  }

  frame(dt) {
    const g = this.game, v = new THREE.Vector3(), o = new THREE.Vector3(), cam = g.camera.position;
    $('#trBtn').classList.toggle('on', this.translate);
    const speech = [];
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.life -= dt;
      const pp = b.person;
      if (b.life <= 0 || pp.removed || pp.inside) { b.el.remove(); this.bubbles.splice(i, 1); continue; }
      const rp = pp.mesh.root.position;
      const far = cam.distanceTo(rp);
      if (far > (b.speech ? 55 : 80) && g.selected !== pp) { b.el.style.display = 'none'; continue; }
      v.set(rp.x, rp.y + pp.phen.heightM + 0.5 + (1 - b.life / b.total) * 0.3, rp.z);
      const p = this.project(v, o);
      if (!p) { b.el.style.display = 'none'; continue; }
      b.el.style.left = p.x + 'px'; b.el.style.top = p.y + 'px'; b.el.style.opacity = Math.min(1, b.life * 1.5);
      const scale = clamp01(1.15 - far / 90); b.el.style.transform = `translate(-50%, -100%) scale(${0.65 + 0.5 * scale})`;
      if (b.speech) { b.el.classList.toggle('notr', !this.translate); speech.push({ b, far: g.selected === pp ? -1 : far }); } else b.el.style.display = 'block';
    }
    // no máximo 5 falas visíveis ao mesmo tempo (as mais próximas); o resto fica só no painel de conversas
    speech.sort((a, c) => a.far - c.far).forEach((x, i) => { x.b.el.style.display = i < 5 ? 'block' : 'none'; });
    const tp = g.hovered || g.selected;
    if (tp && !tp.inside) {
      const rp = tp.mesh.root.position;
      v.set(rp.x, rp.y + tp.phen.heightM + 0.25, rp.z);
      const p = this.project(v, o);
      if (p) { this.tagEl.style.display = 'block'; this.tagEl.style.left = p.x + 'px'; this.tagEl.style.top = p.y + 'px'; this.tagEl.textContent = `${tp.moodEmoji()} ${tp.fullName}${tp.settlement?.chief === tp ? ' 👑' : ''}`; } else this.tagEl.style.display = 'none';
    } else this.tagEl.style.display = 'none';

    this.acc += dt;
    if (this.acc > 0.3) { this.acc = 0; this.refresh(); }
  }

  // ------------------------------------------------------------ atualização periódica
  refresh() {
    const g = this.game, c = g.clock;
    $('#cDate').textContent = `Ano ${c.year + 1} · dia ${c.dayOfYear + 1}`;
    $('#cSub').textContent = `${String(Math.floor(c.hour)).padStart(2, '0')}:${String(Math.floor((c.hour % 1) * 60)).padStart(2, '0')} · ${SEASON_ICON[c.season]} ${c.seasonName} · ${g.env.weatherName()}`;
    document.querySelectorAll('#speeds button').forEach((b) => b.classList.toggle('on', +b.dataset.v === (g.paused ? 0 : g.speed)));
    const alive = g.people.filter((p) => !p.dead).length;
    $('#cStat').textContent = `${alive} vivos · ${g.fps} fps · semente ${g.seed}`;
    this.refreshVillage();
    this.refreshInspector();
    if (!this.dictEl.hidden && (this._dt = (this._dt || 0) + 1) % 10 === 0) this.renderDict();
  }

  nearestSettlement() {
    const g = this.game, t = g.controls.target; let best = g.settlements[0], bd = 1e9;
    for (const s of g.settlements) { const d = Math.hypot(s.x - t.x, s.z - t.z); if (d < bd) { bd = d; best = s; } }
    return best;
  }
  refreshVillage() {
    const g = this.game, s = this.nearestSettlement(), L = g.ctx.lang;
    const alive = s.alive, kids = alive.filter((p) => p.age < 14).length, old = alive.filter((p) => p.age >= 62).length;
    const done = s.huts.filter((h) => h.done).length, proj = s.project;
    const next = !s.techs.weave ? ['Tecelagem', s.research / 2200] : !s.techs.dye ? ['Tingimento', (s.research - 0) / 8000] : null;
    const html = `<h1>${esc(s.name)}</h1>
      <div class="muted">${alive.length} pessoas · ${kids} crianças · ${old} idosos</div>
      <div class="muted">👑 ${s.chief ? esc(s.chief.fullName) : 'sem líder'}</div>
      <div class="stock"><span title="Lenha">🪵 ${Math.floor(s.stock.wood)}</span><span title="Frutas e peixes crus">🫐 ${Math.floor(s.stock.raw)}</span><span title="Comida pronta">🍲 ${Math.floor(s.stock.cooked)}</span><span title="Lenha na fogueira">🔥 ${s.fire.fuel.toFixed(1)}</span></div>
      <div class="muted">🏠 ${done} cabana(s)${proj && !proj.done ? ` · construindo ${pct(proj.progress)}%` : ''}</div>
      ${next ? `<div class="muted" style="margin-top:3px">💡 ${next[0]}: ${pct(Math.min(1, next[1]))}%</div><div class="bar"><i style="width:${pct(Math.min(1, next[1]))}%;background:#ffd36b"></i></div>` : '<div class="muted">💡 Todas as tecnologias atuais descobertas</div>'}
      <div class="muted" style="margin-top:3px">🗣️ Vocabulário em comum: ${pct(L.agreement(g.people.filter((p) => !p.dead), g.clock.t))}%</div>`;
    if (html !== this._vl) { this._vl = html; this.villageEl.innerHTML = html; }
  }

  refreshInspector() {
    const el = $('#inspector'), p = this.game.selected;
    if (!p) { el.hidden = true; this.selId = null; return; }
    el.hidden = false;
    const ph = p.phen, age = p.age, t = p.traits;
    const bar = (label, v, color, val) => `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${pct(clamp01(v))}%;${color ? `background:${color}` : ''}"></i></div><span class="muted">${val ?? pct(v)}</span></div>`;
    const link = (q, extra = '') => (q ? `<span class="link" data-sel="${q.id}">${esc(q.name)}</span>${extra}` : '—');
    const stage = p.dead ? 'falecido(a)' : ph.isChild ? (age < 2 ? 'bebê' : 'criança') : ph.isElder ? 'idoso(a)' : age < 18 ? 'jovem' : 'adulto(a)';
    const badges = [p.settlement?.chief === p ? '<span class="tag">👑 líder</span>' : '', p.genome.genius ? '<span class="tag">✨ gênio</span>' : '', p.pregnant ? '<span class="tag">🤰 gestante</span>' : '', p.partner ? '<span class="tag">💍</span>' : '', p.frail ? '<span class="tag">frágil</span>' : ''].join('');
    let body = '';
    if (this.tab === 'sum') {
      body = `<div style="margin:4px 0">${p.dead ? '🕯️ Faleceu (' + esc(p.deathCause || '') + ')' : esc(p.activity)}</div>
        <div class="muted">${esc(p.role)}${p.meaning ? ` · nome: “${esc(p.meaning)}”` : ''}</div>
        <h2>Necessidades</h2>${NEEDS.map(([k, l, c]) => bar(l, p.needs[k], c)).join('')}${bar('Saúde', p.health, '#6fd1a6')}${bar('Humor', (p.mood + 1) / 2, '#ffb454', p.moodEmoji())}
        <h2>Corpo</h2><div class="muted">${Math.round(ph.heightM * 100)} cm · ${Math.round(ph.mass)} kg · cabelo ${HAIR_LABEL[p.look.hairStyle]} · barba ${BEARD_LABEL[p.look.beard]}</div>
        ${bar('Força', ph.strength / 100, '#ff9b6b')}${bar('Agilidade', ph.agility, '#ffd36b')}${bar('Condicionamento', p.fitness, '#8fb6ff')}
        <h2>Personalidade</h2>${Object.keys(TRAIT_LABEL).map((k) => bar(TRAIT_LABEL[k], t[k])).join('')}`;
    } else if (this.tab === 'bond') {
      const rows = [...p.rel.entries()].map(([id, r]) => ({ q: this.game.people.find((x) => x.id === id), r })).filter((x) => x.q && !x.q.removed)
        .sort((a, b) => Math.abs(b.r.aff) + b.r.love - (Math.abs(a.r.aff) + a.r.love)).slice(0, 14);
      body = `<h2>Família</h2><div class="muted">${[p.partner ? `Companheiro(a): ${link(p.partner)}` : '', p.parents.length ? `Pais: ${p.parents.map((x) => link(x)).join(' e ')}` : '', p.children.length ? `Filhos: ${p.children.map((x) => link(x, ` <small class="muted">${x.dead ? '✝' : Math.floor(x.age)}</small>`)).join(', ')}` : ''].filter(Boolean).join('<br>') || 'Sem família conhecida'}</div>
        <h2>Vínculos</h2>${rows.map(({ q, r }) => `<div class="rel"><span class="link" data-sel="${q.id}">${esc(q.name)}</span><small class="muted">${esc(bondLabel(p, q))}</small><div class="bar ${r.aff < 0 ? 'neg' : ''}"><i style="width:${Math.min(100, Math.abs(r.aff))}%"></i></div><span>${r.love > 35 ? '❤️' : ''}</span></div>`).join('') || '<span class="muted">Ainda não conhece ninguém.</span>'}
        ${[...p.resent.entries()].some(([, v]) => v > 5) ? `<h2>Ressentimentos</h2>${[...p.resent.entries()].filter(([, v]) => v > 5).map(([id, v]) => { const q = this.game.people.find((x) => x.id === id); return q ? `<div class="stat"><span>${link(q)}</span><div class="bar neg"><i style="width:${pct(clamp01(v / 16))}%"></i></div><span></span></div>` : ''; }).join('')}` : ''}`;
    } else if (this.tab === 'skill') {
      body = `<h2>Habilidades (melhoram com a prática)</h2>${Object.keys(SKILLS).map((k) => bar(SKILLS[k], p.skills[k] / 100, '#6fd1a6', Math.floor(p.skills[k]))).join('')}
        <h2>Conhecimento</h2>${bar('Saber', p.knowledge / 100, '#ffd36b', Math.floor(p.knowledge))}
        <div class="muted" style="margin-top:6px">Papel que emergiu: <b>${esc(p.role)}</b><br>Força cresce com a idade e o trabalho; habilidades com a prática e com quem ensina.</div>`;
    } else {
      body = `<h2>Memórias</h2>${p.memory.map((m) => `<div class="item">${m.icon} ${esc(m.text)}<small>${m.stamp}</small></div>`).join('') || '<span class="muted">Nada ainda.</span>'}
        ${p.defects?.length ? `<h2>Saúde</h2><div class="muted">${p.defects.join(', ')}</div>` : ''}`;
    }
    const html = `<div class="name">${p.moodEmoji()} ${esc(p.fullName)} ${badges}</div>
      <div class="muted">${p.sex === 'F' ? 'Mulher' : 'Homem'} · ${age.toFixed(1)} anos (${stage}) · ${esc(p.settlement?.name || '')}</div>
      <div class="tabs"><button data-t="sum" class="${this.tab === 'sum' ? 'on' : ''}">Resumo</button><button data-t="bond" class="${this.tab === 'bond' ? 'on' : ''}">Vínculos</button><button data-t="skill" class="${this.tab === 'skill' ? 'on' : ''}">Habilidades</button><button data-t="life" class="${this.tab === 'life' ? 'on' : ''}">Vida</button></div>
      ${body}
      <div class="row" style="margin-top:8px"><button id="followBtn">${this.game.following ? 'Parar de seguir' : 'Seguir (F)'}</button><button id="closeBtn">Fechar</button></div>`;
    if (html === this._last && this.selId === p.id) return;
    const sc = el.scrollTop;
    this._last = html; this.selId = p.id; el.innerHTML = html; el.scrollTop = sc;
    el.querySelectorAll('[data-sel]').forEach((a) => (a.onclick = () => this.game.select(this.game.people.find((q) => q.id === +a.dataset.sel))));
    el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { this.tab = b.dataset.t; this._last = ''; this.refreshInspector(); }));
    $('#followBtn').onclick = () => this.game.toggleFollow();
    $('#closeBtn').onclick = () => this.game.select(null);
  }

  hideBanner() { $('#banner').classList.add('hide'); }
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
void CONCEPTS; void kinLabel;
