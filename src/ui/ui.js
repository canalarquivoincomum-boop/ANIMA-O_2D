import * as THREE from 'three';
import { bus } from '../core/events.js';
import { ERAS } from '../people/personMesh.js';
import { gene } from '../people/genome.js';

const TOOLS = [
  { group: 'Observar', items: [['observe', '👁️', 'Observar']] },
  { group: 'Terreno', items: [['raise', '⛰️', 'Subir'], ['lower', '🕳️', 'Baixar'], ['flatten', '➖', 'Nivelar'], ['smooth', '🌊', 'Suavizar']] },
  { group: 'Natureza', items: [['tree', '🌲', 'Árvore'], ['rock', '🪨', 'Pedra'], ['remove', '🧹', 'Remover']] },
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

const $ = (s) => document.querySelector(s);
const pct = (v) => Math.round(v * 100);

export class UI {
  constructor(game) {
    this.game = game;
    this.bubbles = [];
    this.tagEl = document.createElement('div'); this.tagEl.className = 'nameTag'; this.tagEl.style.display = 'none';
    $('#bubbles').appendChild(this.tagEl);
    this.buildClock(); this.buildTools();
    this.logEl = $('#log'); this.logEl.innerHTML = '<h1>Diário do mundo</h1><div id="logItems"></div>';
    bus.on('log', (e) => this.addLog(e));
    bus.on('bubble', (e) => this.addBubble(e));
    this.acc = 0; this.selId = null;
  }

  buildClock() {
    const el = $('#clock');
    el.innerHTML = `<h1>ANIMA-O 3D</h1>
      <div class="date" id="cDate"></div><div class="sub" id="cSub"></div>
      <div class="row" id="speeds"></div>
      <h2>Era (roupas)</h2><select id="era" style="width:100%"></select>
      <div class="muted" id="cStat" style="margin-top:8px;font-size:11.5px"></div>`;
    const sp = $('#speeds');
    [[0, '⏸'], [1, '1×'], [4, '4×'], [16, '16×'], [64, '64×']].forEach(([v, t]) => {
      const b = document.createElement('button'); b.textContent = t; b.dataset.v = v;
      b.onclick = () => this.game.setSpeed(v); sp.appendChild(b);
    });
    const era = $('#era');
    ERAS.forEach((e, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${i + 1}. ${e}`; era.appendChild(o); });
    era.onchange = () => this.game.setEra(+era.value);
  }

  buildTools() {
    const el = $('#tools');
    let html = '<h1>Mão de Deus</h1>';
    for (const g of TOOLS) {
      html += `<h2>${g.group}</h2><div class="grid">` + g.items.map(([id, ic, nm]) => `<button data-tool="${id}" title="${nm}"><span>${ic}</span>${nm}</button>`).join('') + '</div>';
    }
    html += '<h2>Clima e sinais</h2><div class="grid">' + WEATHER.map(([id, ic, nm]) => `<button data-w="${id}" title="${nm}"><span>${ic}</span>${nm}</button>`).join('') + '</div>';
    html += `<h2>Pincel: <span id="brushV">8</span> m</h2><input id="brush" type="range" min="2" max="30" value="8">
             <h2>Força</h2><input id="power" type="range" min="1" max="10" value="4">`;
    el.innerHTML = html;
    el.querySelectorAll('[data-tool]').forEach((b) => (b.onclick = () => this.game.setTool(b.dataset.tool)));
    el.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => this.game.events.trigger(b.dataset.w)));
    $('#brush').oninput = (e) => this.game.setBrush(+e.target.value);
    $('#power').oninput = (e) => (this.game.power = +e.target.value / 4);
  }

  setTool(t) { document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === t)); }
  setBrush(r) { $('#brush').value = r; $('#brushV').textContent = Math.round(r); }

  addLog(e) {
    const wrap = $('#logItems');
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `${e.icon || '•'} ${e.text}<small>${e.stamp}</small>`;
    wrap.prepend(d);
    while (wrap.children.length > 9) wrap.lastChild.remove();
  }

  addBubble({ person, text, dur }) {
    if (this.game.speed > 8) return;
    const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text;
    $('#bubbles').appendChild(el);
    this.bubbles = this.bubbles.filter((b) => { if (b.person === person) { b.el.remove(); return false; } return true; });
    this.bubbles.push({ person, el, life: dur, total: dur });
  }

  project(v, out) {
    out.copy(v).project(this.game.camera);
    return out.z < 1 && out.z > -1 ? { x: (out.x * 0.5 + 0.5) * innerWidth, y: (-out.y * 0.5 + 0.5) * innerHeight } : null;
  }

  frame(dt) {
    const g = this.game, v = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.life -= dt;
      if (b.life <= 0) { b.el.remove(); this.bubbles.splice(i, 1); continue; }
      v.set(b.person.x, b.person.body.y + b.person.phen.heightM + 0.55 + (1 - b.life / b.total) * 0.35, b.person.z);
      const p = this.project(v, o);
      if (p) { b.el.style.display = 'block'; b.el.style.left = p.x + 'px'; b.el.style.top = p.y + 'px'; b.el.style.opacity = Math.min(1, b.life * 2); } else b.el.style.display = 'none';
    }
    const tp = g.hovered || g.selected;
    if (tp) {
      v.set(tp.x, tp.body.y + tp.phen.heightM + 0.25, tp.z);
      const p = this.project(v, o);
      if (p) { this.tagEl.style.display = 'block'; this.tagEl.style.left = p.x + 'px'; this.tagEl.style.top = p.y + 'px'; this.tagEl.textContent = `${tp.moodEmoji()} ${tp.fullName}`; } else this.tagEl.style.display = 'none';
    } else this.tagEl.style.display = 'none';

    this.acc += dt;
    if (this.acc > 0.25) { this.acc = 0; this.refresh(); }
  }

  refresh() {
    const g = this.game, c = g.clock;
    $('#cDate').textContent = `Ano ${c.year + 1} · dia ${c.dayOfYear + 1}`;
    $('#cSub').textContent = `${String(Math.floor(c.hour)).padStart(2, '0')}:${String(Math.floor((c.hour % 1) * 60)).padStart(2, '0')} · ${SEASON_ICON[c.season]} ${c.seasonName} · ${g.env.weatherName()}`;
    document.querySelectorAll('#speeds button').forEach((b) => b.classList.toggle('on', +b.dataset.v === (g.paused ? 0 : g.speed)));
    $('#era').value = g.ctx.era;
    $('#cStat').textContent = `${g.people.length} pessoas · ${g.props.statics.length} árvores/pedras · ${g.fps} fps · semente ${g.seed}`;
    this.refreshInspector();
  }

  refreshInspector() {
    const el = $('#inspector'), p = this.game.selected;
    if (!p) { el.hidden = true; this.selId = null; return; }
    el.hidden = false;
    const ph = p.phen, age = p.age, t = p.traits;
    const bar = (label, v, color) => `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${pct(v)}%;${color ? `background:${color}` : ''}"></i></div><span class="muted">${pct(v)}</span></div>`;
    const link = (q) => (q ? `<span class="link" data-sel="${q.id}">${q.name}</span>` : '—');
    const kin = [];
    if (p.partner) kin.push(`${p.sex === 'F' ? 'Casada' : 'Casado'} com ${link(p.partner)}`);
    if (p.parents.length) kin.push(`${p.sex === 'F' ? 'Filha' : 'Filho'} de ${p.parents.map(link).join(' e ')}`);
    if (p.children.length) kin.push(`Filhos: ${p.children.map(link).join(', ')}`);
    const stage = ph.isChild ? 'criança' : ph.isElder ? 'idoso(a)' : age < 18 ? 'jovem' : 'adulto(a)';
    const html = `<div class="name">${p.moodEmoji()} ${p.fullName}${p.genome.genius ? '<span class="tag">✨ gênio</span>' : ''}</div>
      <div class="muted">${p.sex === 'F' ? 'Mulher' : 'Homem'} · ${age.toFixed(1)} anos (${stage})</div>
      <div style="margin:4px 0">${p.activity}</div>
      <div class="muted">${kin.join('<br>') || 'Sem parentes conhecidos'}</div>
      <h2>Corpo</h2>
      <div class="muted">${Math.round(ph.heightM * 100)} cm · ${Math.round(ph.mass)} kg · cabelo ${HAIR_LABEL[p.look.hairStyle]} · barba ${BEARD_LABEL[p.look.beard]}</div>
      ${bar('Força', ph.strength / 100, '#ff9b6b')}${bar('Agilidade', ph.agility, '#ffd36b')}${bar('Compleição', ph.build, '#8fb6ff')}
      <h2>Personalidade (herdável)</h2>
      ${Object.keys(TRAIT_LABEL).map((k) => bar(TRAIT_LABEL[k], t[k])).join('')}
      <div class="row" style="margin-top:8px"><button id="followBtn">${this.game.following ? 'Parar de seguir' : 'Seguir (F)'}</button><button id="closeBtn">Fechar</button></div>`;
    if (html === this._last && this.selId === p.id) return; // não recriar à toa: clique perdido
    this._last = html; this.selId = p.id; el.innerHTML = html;
    el.querySelectorAll('[data-sel]').forEach((a) => (a.onclick = () => this.game.select(this.game.people.find((q) => q.id === +a.dataset.sel))));
    $('#followBtn').onclick = () => this.game.toggleFollow();
    $('#closeBtn').onclick = () => this.game.select(null);
  }

  hideBanner() { $('#banner').classList.add('hide'); }
}
