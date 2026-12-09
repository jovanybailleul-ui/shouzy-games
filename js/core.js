/* ==========================================================
   Shou'zy Games — noyau : scène, écrans, sauvegarde, sons, outils
   Scripts classiques (pas de modules) : le jeu s'ouvre aussi en double-cliquant index.html
   ========================================================== */
window.SZ = window.SZ || {};
(function (SZ) {
  'use strict';

  const W = 1600, H = 900;
  SZ.W = W; SZ.H = H;

  /* ---------- outils ---------- */
  SZ.rand = (a, b) => a + Math.random() * (b - a);
  SZ.randi = (a, b) => Math.floor(SZ.rand(a, b + 1));
  SZ.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  SZ.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  SZ.lerp = (a, b, t) => a + (b - a) * t;
  SZ.melanger = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  SZ.attendre = (ms) => new Promise(r => setTimeout(r, ms));
  SZ.ease = {
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  };

  /* ressort amorti (pour les rebonds « physiques ») */
  SZ.Ressort = class {
    constructor(val = 0, raideur = 180, amorti = 12) { this.x = val; this.v = 0; this.cible = val; this.k = raideur; this.c = amorti; }
    pas(dt) { const f = -this.k * (this.x - this.cible) - this.c * this.v; this.v += f * dt; this.x += this.v * dt; return this.x; }
    impulsion(v) { this.v += v; }
  };

  /* fabrique d'éléments */
  SZ.el = function (tag, attrs, enfants) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    if (enfants != null) [].concat(enfants).forEach(c => { if (c == null || c === false) return; e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
    return e;
  };
  SZ.pos = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; return e; };

  /* ---------- icônes ---------- */
  const ic = (d, vb = '0 0 48 48') => `<svg viewBox="${vb}" aria-hidden="true">${d}</svg>`;
  SZ.ICO = {
    maison: ic('<path d="M24 6 4 23h6v18h11V30h6v11h11V23h6z"/>'),
    retour: ic('<path d="M19 9 6 20l13 11v-7c9 0 15 2 19 11 0-12-6-20-19-21z" transform="translate(0 4)"/>'),
    reglage: ic('<path d="M27.5 4h-7l-1.2 5.3a16 16 0 0 0-3.8 2.2l-5.2-1.6-3.5 6 4 3.8a16 16 0 0 0 0 4.4l-4 3.8 3.5 6 5.2-1.6a16 16 0 0 0 3.8 2.2L20.5 44h7l1.2-5.3a16 16 0 0 0 3.8-2.2l5.2 1.6 3.5-6-4-3.8a16 16 0 0 0 0-4.4l4-3.8-3.5-6-5.2 1.6a16 16 0 0 0-3.8-2.2zM24 17a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/>'),
    pause: ic('<rect x="11" y="8" width="9" height="32" rx="4"/><rect x="28" y="8" width="9" height="32" rx="4"/>'),
    jouer: ic('<path d="M14 7v34l28-17z"/>'),
    ok: ic('<path d="M6 25l11 11L42 11" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'),
    livre: ic('<path d="M4 9c7-2 14-1 19 3v29c-5-4-12-5-19-3zM44 9c-7-2-14-1-19 3v29c5-4 12-5 19-3z"/>'),
    recommencer: ic('<path d="M24 8a16 16 0 1 0 15.5 20h-5.2A11 11 0 1 1 24 13v6l10-8.5L24 2z"/>'),
    fleche: ic('<path d="M8 20h22V9l14 15-14 15V28H8z"/>'),
    gomme: ic('<path d="M28 6 6 28l10 10h14l12-12zM16 38l-6-6 10-10 12 12-4 4z"/>'),
    pinceau: ic('<path d="M40 4c-6 2-18 14-22 20l6 6c6-4 18-16 20-22zM14 28c-5 0-8 4-8 8 0 3-2 5-4 6 8 2 16 0 17-8z"/>'),
    tache: ic('<path d="M24 6c5 0 6 6 10 6s8-2 9 3-5 6-4 10 6 7 2 11-7-1-10 2-3 9-8 8-3-7-7-8-9 4-11-1 4-7 3-11-7-5-4-9 7 0 10-3S19 6 24 6z"/>'),
    sablier: ic('<path d="M10 4h28v6c0 6-6 10-10 14 4 4 10 8 10 14v6H10v-6c0-6 6-10 10-14-4-4-10-8-10-14z"/>'),
    loupe: ic('<circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="6"/><path d="M30 30l12 12" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'),
    son: ic('<path d="M6 18h8l12-10v32L14 30H6z"/><path d="M32 16c4 4 4 12 0 16M37 11c7 7 7 19 0 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
    muet: ic('<path d="M6 18h8l12-10v32L14 30H6z"/><path d="M33 18l10 12M43 18 33 30" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>')
  };
  SZ.etoile = (cls = '') => `<svg class="${cls}" viewBox="0 0 100 100"><path class="etoile-svg" d="M50 6l12.6 27.6 30 3.3-22.4 20.3 6.3 29.6L50 71.6 23.5 86.8l6.3-29.6L7.4 36.9l30-3.3z"/></svg>`;

  /* réglage système « réduire les animations » */
  const mqCalme = window.matchMedia('(prefers-reduced-motion: reduce)');
  SZ.calme = mqCalme.matches;
  mqCalme.addEventListener && mqCalme.addEventListener('change', e => { SZ.calme = e.matches; });

  /* ---------- mise à l'échelle de la scène ---------- */
  let echelle = 1;
  function ajuster() {
    const st = document.getElementById('stage');
    if (!st) return;
    /* tablette d'abord : la scène prend toute la largeur ou la hauteur, sans cadre ;
       le décor flouté du jeu en cours remplit les bandes restantes (voir #viewport::before) */
    const tactile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 1400;
    document.documentElement.classList.toggle('tactile', tactile);
    echelle = Math.min(window.innerWidth / W, window.innerHeight / H) * (tactile ? 1 : 0.985);
    st.style.transform = `translate(-50%, -50%) scale(${echelle})`;
    st.style.transformOrigin = '50% 50%';
    st.style.left = '50%'; st.style.top = '50%';
    st.style.marginLeft = '0'; st.style.marginTop = '0';
    st.style.translate = '';
  }
  SZ.echelle = () => echelle;
  /* coordonnées écran → coordonnées scène 1600×900 */
  SZ.versScene = function (cx, cy) {
    const r = document.getElementById('stage').getBoundingClientRect();
    return { x: (cx - r.left) / echelle, y: (cy - r.top) / echelle };
  };
  /* centre d'un élément en coordonnées scène */
  SZ.centre = function (e) {
    const r = e.getBoundingClientRect();
    return SZ.versScene(r.left + r.width / 2, r.top + r.height / 2);
  };
  window.addEventListener('resize', ajuster);

  /* ---------- boucle d'animation partagée ---------- */
  const abonnes = new Set();
  let tPrec = performance.now();
  function boucle(t) {
    const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
    abonnes.forEach(f => { try { f(dt, t / 1000); } catch (e) { console.error(e); abonnes.delete(f); } });
    requestAnimationFrame(boucle);
  }
  SZ.chaqueImage = (f) => { abonnes.add(f); return () => abonnes.delete(f); };

  /* ---------- tween simple ---------- */
  SZ.tween = function (duree, maj, easing = SZ.ease.outCubic) {
    return new Promise(res => {
      const t0 = performance.now();
      const stop = SZ.chaqueImage(() => {
        const t = Math.min(1, (performance.now() - t0) / duree);
        maj(easing(t), t);
        if (t >= 1) { stop(); res(); }
      });
    });
  };

  /* ---------- sauvegarde ---------- */
  const CLE = 'shouzy-games-v1';
  let donnees = {};
  try { donnees = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { donnees = {}; }
  SZ.save = {
    get: (k, def) => (k in donnees ? donnees[k] : def),
    set: (k, v) => { donnees[k] = v; try { localStorage.setItem(CLE, JSON.stringify(donnees)); } catch (e) { } },
    /* étoiles : garde le meilleur score par épreuve */
    etoiles(jeu, epreuve, n) {
      const t = SZ.save.get('etoiles', {});
      const k = jeu + ':' + epreuve;
      if (n != null && (!(k in t) || t[k] < n)) { t[k] = n; SZ.save.set('etoiles', t); }
      return t[k] || 0;
    },
    totalEtoiles(jeu) {
      const t = SZ.save.get('etoiles', {}); let s = 0;
      for (const k in t) if (!jeu || k.startsWith(jeu + ':')) s += t[k];
      return s;
    },
    debloquer(liste, id) {
      const l = SZ.save.get(liste, []);
      if (!l.includes(id)) { l.push(id); SZ.save.set(liste, l); return true; }
      return false;
    },
    a(liste, id) { return SZ.save.get(liste, []).includes(id); }
  };

  /* ---------- sons de synthèse (Web Audio, aucun fichier) ---------- */
  let ctx = null, maitre = null;
  SZ.muet = SZ.save.get('muet', false);
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC(); maitre = ctx.createGain(); maitre.gain.value = 0.55; maitre.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function osc(type, f0, f1, duree, vol = 0.3, retard = 0) {
    const a = audio(); if (!a || SZ.muet) return;
    const t = a.currentTime + retard;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g); g.connect(maitre); o.start(t); o.stop(t + duree + 0.05);
  }
  function bruit(duree, vol = 0.25, filtre = 1200, retard = 0, q = 1, glisse) {
    const a = audio(); if (!a || SZ.muet) return;
    const t = a.currentTime + retard;
    const n = Math.floor(a.sampleRate * duree);
    const buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(filtre, t); f.Q.value = q;
    if (glisse) f.frequency.exponentialRampToValueAtTime(glisse, t + duree);
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(f); f.connect(g); g.connect(maitre); s.start(t);
  }
  const notes = (liste, type = 'triangle', vol = .22, ecart = .09) => liste.forEach((f, i) => osc(type, f, f * 1.01, .22, vol, i * ecart));
  SZ.son = {
    clic: () => osc('sine', 700, 1100, .08, .18),
    pop: () => { osc('sine', 300, 900, .12, .3); },
    plop: () => { osc('sine', 500, 160, .14, .3); },
    tic: () => osc('square', 1800, 1700, .03, .05),
    ding: () => notes([880, 1320], 'sine', .25, .08),
    bien: () => notes([660, 880, 1100], 'triangle', .2, .07),
    faux: () => { osc('sawtooth', 220, 150, .25, .12); osc('sawtooth', 165, 110, .3, .1, .12); },
    bravo: () => notes([523, 659, 784, 1046, 1318], 'triangle', .22, .1),
    rate: () => { notes([392, 370, 349], 'triangle', .2, .28); osc('triangle', 330, 250, .7, .2, .84); },
    miam: () => { for (let i = 0; i < 3; i++) { bruit(.07, .3, 900, i * .16, 2); osc('sine', 180, 120, .08, .2, i * .16); } },
    beurk: () => { osc('sawtooth', 160, 70, .6, .14); bruit(.5, .12, 400, 0, 1); },
    boing: () => { osc('sine', 150, 600, .18, .3); osc('sine', 600, 200, .3, .2, .18); },
    feu: () => { bruit(1.2, .35, 600, 0, .7, 2500); osc('sawtooth', 90, 60, 1, .06); },
    pschitt: () => bruit(.5, .3, 3000, 0, .8, 800),
    toux: () => { for (let i = 0; i < 3; i++) bruit(.12, .35, 500, i * .22, 1.5); },
    atchoum: () => { osc('sine', 500, 900, .5, .12); bruit(.35, .5, 1500, .55, .8, 400); },
    glouglou: () => { for (let i = 0; i < 5; i++) osc('sine', SZ.rand(200, 400), SZ.rand(500, 800), .08, .2, i * .1); },
    splash: () => { bruit(.35, .35, 900, 0, .6, 300); osc('sine', 400, 120, .2, .15); },
    whoosh: () => bruit(.35, .25, 500, 0, .6, 2500),
    eau: () => { for (let i = 0; i < 8; i++) osc('sine', SZ.rand(600, 1200), SZ.rand(1200, 1800), .05, .08, i * .05); },
    four: () => { osc('sine', 120, 120, .6, .1); bruit(.6, .05, 200); },
    sonnette: () => { notes([1568, 1318, 1568, 1318], 'sine', .18, .12); },
    fouet: () => { for (let i = 0; i < 4; i++) bruit(.06, .2, 2500, i * .07, 3); },
    gonfle: () => osc('sine', 200, 700, .8, .18),
    degonfle: () => { osc('sawtooth', 700, 80, 1, .1); bruit(1, .1, 1500, 0, 2, 300); },
    craque: () => { bruit(.15, .4, 2000, 0, 1); bruit(.2, .3, 900, .1, 1); },
    tombe: () => { osc('sine', 600, 80, .6, .2); bruit(.3, .35, 300, .55, .8); },
    coeur: () => notes([784, 988, 1175, 1568], 'sine', .18, .07),
    sucre: () => { for (let i = 0; i < 10; i++) osc('square', SZ.rand(800, 2000), null, .05, .04, i * .05); },
    poudre: () => bruit(.32, .16, 1400, 0, .5, 500),
    gargouille: () => { osc('sawtooth', 70, 55, .5, .07); osc('sine', 110, 60, .6, .1, .15); },
    goutte: () => osc('sine', SZ.rand(500, 700), SZ.rand(900, 1300), .07, .12),
    zzz: () => { osc('sine', 120, 90, 1.2, .12); }
  };
  /* musique d'ambiance douce (synthèse, aucun fichier) : une petite ritournelle de cuisine */
  SZ.musique = {
    t: null,
    lancer() {
      if (this.t) return;
      const mel = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 440, 523, 0, 587, 659, 0, 698, 0, 659, 587, 0, 523, 494, 0, 523, 0, 0, 0, 392, 0, 440, 0];
      const basse = [131, 131, 110, 110, 147, 147, 98, 131];
      let i = 0;
      this.t = setInterval(() => {
        if (SZ.muet || document.hidden) { i++; return; }
        const n = mel[i % mel.length]; if (n) osc('sine', n, n * 1.002, .42, .028);
        if (i % 4 === 0) osc('triangle', basse[(i >> 2) % basse.length], null, 1.1, .022);
        i++;
      }, 300);
    },
    arreter() { clearInterval(this.t); this.t = null; }
  };
  SZ.basculerSon = () => { SZ.muet = !SZ.muet; SZ.save.set('muet', SZ.muet); return SZ.muet; };
  /* la lecture audio ne démarre qu'après un premier geste */
  window.addEventListener('pointerdown', () => audio(), { once: true });

  /* ---------- sprites (images générées, sinon emoji de repli) ---------- */
  SZ.SPRITES = SZ.SPRITES || {}; // rempli par js/sprites-manifest.js
  SZ.sprite = function (id, taille = 84, emoji) {
    const s = SZ.el('div', { class: 'sprite', 'data-id': id });
    s.style.width = s.style.height = taille + 'px';
    const def = SZ.ITEMS && SZ.ITEMS[id];
    const src = SZ.SPRITES[id];
    if (src) {
      const img = SZ.el('img', { src, alt: def ? def.nom : id, draggable: 'false' });
      img.onerror = () => { img.remove(); s.appendChild(SZ.el('span', { class: 'emoji', text: emoji || (def && def.emoji) || '❓' })); s.style.fontSize = taille + 'px'; };
      s.appendChild(img);
    } else {
      s.style.fontSize = taille + 'px';
      s.appendChild(SZ.el('span', { class: 'emoji', text: emoji || (def && def.emoji) || '❓' }));
    }
    return s;
  };
  /* charge une image pour canvas (null si absente) */
  const cacheImg = {};
  SZ.image = function (id) {
    if (cacheImg[id] !== undefined) return cacheImg[id];
    const src = SZ.SPRITES[id];
    if (!src) return (cacheImg[id] = null);
    const im = new Image(); im.src = src; cacheImg[id] = im;
    im.onerror = () => { cacheImg[id] = null; };
    return im;
  };
  SZ.fond = function (id) {
    const d = SZ.el('div', { class: 'decor' });
    const src = SZ.SPRITES['fond-' + id];
    if (src) {
      d.style.backgroundImage = `url("${src}")`;
      /* le même décor prolonge la scène dans les bandes de l'écran (tablette 4:3) */
      const vp = document.getElementById('viewport');
      if (vp) vp.style.setProperty('--decor-bandes', `url("${new URL(src, location.href).href}")`);
    }
    return d;
  };

  /* ---------- interface commune ---------- */
  SZ.titreJeu = function (texte, sous) {
    const t = SZ.el('div', { class: 'titre-jeu' }, [
      SZ.mascotteMini ? SZ.mascotteMini('toque-mini') : null,
      SZ.el('span', { html: texte + (sous ? `<small>${sous}</small>` : '') })
    ]);
    return t;
  };
  SZ.boutonRond = function (ico, x, y, fn, classe = '') {
    const b = SZ.el('button', { class: 'btn-rond ' + classe, html: SZ.ICO[ico], 'aria-label': ico, onclick: (e) => { SZ.son.clic(); fn(e); } });
    return SZ.pos(b, x, y);
  };

  /* bulle de dialogue positionnée dans la scène */
  SZ.bulle = function (parent, html, x, y, opts = {}) {
    const b = SZ.el('div', { class: 'bulle' + (opts.haut ? ' haut' : ''), html });
    b.style.left = x + 'px'; b.style.top = y + 'px';
    if (opts.largeur) b.style.maxWidth = opts.largeur + 'px';
    if (opts.queue) b.style.setProperty('--qx', opts.queue);
    parent.appendChild(b);
    if (opts.duree !== 0) setTimeout(() => SZ.fermerBulle(b), opts.duree || 3200);
    return b;
  };
  SZ.fermerBulle = (b) => { if (!b || !b.isConnected) return; b.classList.add('sortie'); setTimeout(() => b.remove(), 260); };

  SZ.flottant = function (texte, x, y, couleur) {
    const f = SZ.el('div', { class: 'flottant', text: texte });
    f.style.left = x + 'px'; f.style.top = y + 'px';
    if (couleur) f.style.color = couleur;
    document.getElementById('stage').appendChild(f);
    setTimeout(() => f.remove(), 1200);
  };

  let savaisEl = null;
  SZ.savais = function (texte, ico = '💡', duree = 6500) {
    if (savaisEl) savaisEl.remove();
    savaisEl = SZ.el('div', { class: 'savais', html: `<span class="ico">${ico}</span><div><b>Le savais-tu ?</b> ${texte}</div>` });
    document.getElementById('stage').appendChild(savaisEl);
    const e = savaisEl;
    setTimeout(() => { if (e.isConnected) { e.style.transition = 'opacity .4s, transform .4s'; e.style.opacity = 0; e.style.transform = 'translate(-50%,-40px)'; setTimeout(() => e.remove(), 420); } }, duree);
  };

  SZ.secouer = function (el) {
    if (SZ.calme) return;
    el = el || document.getElementById('stage');
    el.classList.remove('secousse'); void el.offsetWidth; el.classList.add('secousse');
    setTimeout(() => el.classList.remove('secousse'), 500);
  };

  /* fenêtre modale */
  SZ.modale = function ({ ruban, titre, contenu, actions = [], largeur, fermable = true }) {
    const stage = document.getElementById('stage');
    const voile = SZ.el('div', { class: 'voile' });
    const m = SZ.el('div', { class: 'modale' });
    if (largeur) m.style.width = largeur + 'px';
    if (ruban) m.appendChild(SZ.el('div', { class: 'ruban', text: ruban }));
    if (ruban) m.style.marginTop = '30px';
    if (titre) m.appendChild(SZ.el('h2', { html: titre }));
    const corps = SZ.el('div', { class: 'modale-contenu' });
    if (typeof contenu === 'string') corps.innerHTML = contenu;
    else if (contenu) corps.appendChild(contenu);
    m.appendChild(corps);
    const zone = SZ.el('div', { class: 'actions' });
    const fermer = () => { voile.style.transition = 'opacity .25s'; voile.style.opacity = 0; setTimeout(() => voile.remove(), 260); };
    actions.forEach(a => {
      const b = SZ.el('button', { class: 'btn-rouge ' + (a.classe || ''), html: (a.ico ? SZ.ICO[a.ico] : '') + `<span>${a.texte}</span>` });
      b.onclick = () => { SZ.son.clic(); if (a.garder !== true) fermer(); a.fn && a.fn(); };
      zone.appendChild(b);
    });
    if (actions.length) m.appendChild(zone);
    voile.appendChild(m);
    if (fermable) voile.addEventListener('pointerdown', e => { if (e.target === voile) fermer(); });
    stage.appendChild(voile);
    return { voile, m, fermer };
  };

  SZ.etoilesHTML = function (n, total = 3) {
    let h = '<div class="etoiles-res">';
    for (let i = 0; i < total; i++) h += SZ.etoile(i < n ? 'pop' : 'eteinte').replace('<svg', `<svg style="animation-delay:${.25 + i * .22}s"`);
    return h + '</div>';
  };

  /* ---------- écrans ---------- */
  SZ.JEUX = {};          // modules de jeux enregistrés
  let ecranActuel = null, moduleActuel = null;
  SZ.enregistrer = (id, module) => { SZ.JEUX[id] = module; };
  SZ.ouvrir = function (id, params) {
    const stage = document.getElementById('stage');
    if (moduleActuel && moduleActuel.fermer) { try { moduleActuel.fermer(); } catch (e) { console.error(e); } }
    if (SZ.fx) SZ.fx.vider();
    stage.querySelectorAll('.voile, .savais, .flottant').forEach(e => e.remove());
    if (ecranActuel) ecranActuel.remove();
    const mod = SZ.JEUX[id];
    const ecran = SZ.el('section', { class: 'screen actif entree', id: 'ecran-' + id });
    stage.insertBefore(ecran, document.getElementById('fx'));
    ecranActuel = ecran; moduleActuel = mod;
    mod.ouvrir(ecran, params || {});
    location.hash = id === 'hub' ? '' : id;
  };
  SZ.retourHub = () => { SZ.son.whoosh(); SZ.ouvrir('hub'); };

  /* ---------- démarrage ---------- */
  SZ.demarrer = function () {
    ajuster();
    requestAnimationFrame(boucle);
    const ch = document.getElementById('chargement');
    const depart = (location.hash || '').slice(1);
    SZ.ouvrir(SZ.JEUX[depart] ? depart : 'hub');
    setTimeout(() => ch && ch.classList.add('fini'), 350);
    setTimeout(() => ch && ch.remove(), 1100);
  };
})(window.SZ);
