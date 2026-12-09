/* ==========================================================
   Shou'zy Games — idée 3 : Crush gourmand (pour les adultes)
   Un jeu d'alignement de 3 : objectifs, coups comptés, boosters, bonbons spéciaux.
   La touche « adulte » : une jauge des sucres ajoutés de la journée. Les douceurs la font
   monter, les fruits (fibres) la font baisser ; à 25 g (repère de l'OMS) c'est le pic de sucre.
   ========================================================== */
(function (SZ) {
  'use strict';
  const C = 8, R = 7, T = 98, M = 14;               // colonnes, rangées, taille de case, marge
  const TYPES = [
    { id: 'fraise', sp: 'c-fraise', su: 0, fruit: true, coul: ['#E5484D', '#FF9DA0', '#6DBF5B'] },
    { id: 'myrtille', sp: 'c-myrtille', su: 0, fruit: true, coul: ['#3E62D8', '#8EA7FF', '#2A3E99'] },
    { id: 'creme', sp: 'c-creme', su: 2, coul: ['#FFFFFF', '#FFF1DE', '#F3D7B8'] },
    { id: 'cupcake', sp: 'c-cupcake', su: 4, coul: ['#F7C35B', '#FF8FB1', '#E5484D'] },
    { id: 'macaron', sp: 'c-macaron', su: 3, coul: ['#FF8FB1', '#FFD0DE', '#E86A92'] },
    { id: 'etoile', sp: 'c-etoile', su: 4, coul: ['#FFD84D', '#FFF0A8', '#E2A21B'] },
    { id: 'choco', sp: 'c-choco', su: 3, coul: ['#6B3A22', '#A5683F', '#3E1E10'] }
  ];
  const NOM = { fraise: 'fraises', myrtille: 'myrtilles', creme: 'chantilly', cupcake: 'cupcakes', macaron: 'macarons', etoile: 'bonbons', choco: 'chocolats' };
  /* niveaux : objectifs, coups, nombre de sortes de pièces */
  const NIVEAUX = [
    { obj: { fraise: 9 }, coups: 18, n: 5 },
    { obj: { myrtille: 10, creme: 8 }, coups: 20, n: 5 },
    { obj: { fraise: 12, myrtille: 8 }, coups: 20, n: 6 },
    { obj: { cupcake: 10 }, coups: 16, n: 6 },
    { obj: { fraise: 14, macaron: 8 }, coups: 22, n: 6 },
    { obj: { creme: 12, etoile: 10 }, coups: 22, n: 6 },
    { obj: { myrtille: 15, choco: 10 }, coups: 22, n: 7 },
    { obj: { fraise: 12, myrtille: 12 }, coups: 20, n: 7 },
    { obj: { macaron: 12, etoile: 12 }, coups: 22, n: 7 },
    { obj: { cupcake: 14, creme: 10 }, coups: 22, n: 7 },
    { obj: { fraise: 16, choco: 12 }, coups: 22, n: 7 },
    { obj: { fraise: 15, cupcake: 12 }, coups: 20, n: 7 }
  ];
  const LIMITE = 25;
  let S = null;
  const dodo = ms => new Promise(r => setTimeout(r, ms));

  SZ.enregistrer('crush', {
    ouvrir(root, params) {
      S = { root, boosters: { marteau: 3, sucette: 3, echange: 3 }, mode: null, occupe: false, idle: 0 };
      root.appendChild(SZ.fond('crush'));
      /* panneau niveau + objectifs */
      S.pObj = SZ.el('div', { class: 'panneau creme crush-objectifs' }, [
        S.ruban = SZ.el('div', { class: 'crush-ruban', text: 'Niveau 1' }),
        SZ.el('b', { class: 'crush-sous', text: 'Objectifs' }),
        S.objs = SZ.el('div', { class: 'crush-objs' })
      ]);
      root.appendChild(S.pObj);
      S.pCoups = SZ.el('div', { class: 'panneau creme crush-coups', html: '<b>Coups restants</b><div><i class="tirets"></i><span>20</span></div>' });
      root.appendChild(S.pCoups);
      /* jauge des sucres ajoutés de la journée */
      S.pSucre = SZ.el('div', { class: 'panneau creme crush-sucre' }, [
        SZ.el('div', { class: 'lbl', html: '🍬 Sucres ajoutés aujourd\'hui' }),
        SZ.el('div', { class: 'crush-jauge' }, [S.jauge = SZ.el('i'), SZ.el('div', { class: 'oms', html: '<span>Repère OMS 25 g</span>' })]),
        S.gtxt = SZ.el('b', { class: 'val', text: '0 g' })
      ]);
      S.pSucre.onclick = () => SZ.savais('L\'OMS conseille de ne pas dépasser <b>25 g de sucres ajoutés par jour</b> (environ 6 morceaux). Les douceurs remplissent la jauge, les fruits la font redescendre : leurs fibres ralentissent le passage du sucre dans le sang.', '🩺');
      root.appendChild(S.pSucre);
      /* plateau */
      S.plateau = SZ.el('div', { class: 'panneau crush-plateau' });
      S.grille = SZ.el('div', { class: 'crush-grille' });
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) S.grille.appendChild(SZ.el('div', { class: 'crush-case' + ((r + c) % 2 ? ' b' : ''), style: { left: M + c * T + 'px', top: M + r * T + 'px', width: T - 6 + 'px', height: T - 6 + 'px' } }));
      S.plateau.appendChild(S.grille);
      root.appendChild(S.plateau);
      /* boosters */
      const pb = SZ.el('div', { class: 'panneau crush-boosters' }, SZ.el('div', { class: 'titre', text: 'Boosters' }));
      S.btnB = {};
      [['marteau', 'Marteau : écrase une pièce et ses 4 voisines'], ['sucette', 'Sucette : enlève une seule pièce'], ['echange', 'Échange : inverse deux pièces sans coûter de coup']].forEach(([b, t]) => {
        const el = SZ.el('div', { class: 'crush-booster ' + b, title: t }, [SZ.sprite('b-' + b, 104), SZ.el('span', { class: 'nb', text: '3' })]);
        el.onclick = () => choisirBooster(b);
        S.btnB[b] = el; pb.appendChild(el);
      });
      root.appendChild(pb);
      S.masc = new SZ.Mascotte(root, { x: 66, y: 486, taille: 360, z: 10 });
      S.fouet = SZ.el('div', { class: 'crush-fouet' }, SZ.sprite('fouet', 120));
      root.appendChild(S.fouet);
      root.appendChild(SZ.boutonRond('reglage', 1478, 24, () => menu()));
      /* entrées */
      S.grille.addEventListener('pointerdown', appui);
      window.addEventListener('pointermove', bouge);
      window.addEventListener('pointerup', lache);
      S.stop = SZ.chaqueImage((dt, t) => {
        if (!S) return false;
        S.fouet.style.transform = `rotate(${Math.sin(t * 3) * 10 - 8}deg)`;
        if (!S.occupe && !S.fini && !S.drag) {
          S.idle += dt;
          if (S.idle > 6 && !S.indice) montrerIndice();
        }
      });
      const n = params.niveau || SZ.save.get('crush-niveau', 1);
      lancer(Math.min(n, NIVEAUX.length));
    },
    fermer() {
      if (!S) return;
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('pointerup', lache);
      S.masc.detruire(); S = null;
    }
  });

  /* ---------- niveau ---------- */
  function lancer(n) {
    const N = NIVEAUX[n - 1];
    Object.assign(S, { niveau: n, N, coups: N.coups, reste: Object.assign({}, N.obj), sucre: 4, pics: 0, maxSucre: 4, fruits: 0, douceurs: 0, fini: false, occupe: false, mode: null, idle: 0, combo: 0, alerte15: false });
    S.types = TYPES.slice(0, N.n);
    /* toujours les pièces des objectifs dans la partie */
    Object.keys(N.obj).forEach(id => { if (!S.types.some(t => t.id === id)) S.types[S.types.length - 1] = TYPES.find(t => t.id === id); });
    S.ruban.textContent = 'Niveau ' + n;
    majObjectifs(); majCoups(); majSucre();
    /* remplir la grille sans alignement de départ */
    S.grille.querySelectorAll('.crush-piece').forEach(e => e.remove());
    S.g = [];
    for (let r = 0; r < R; r++) {
      S.g.push([]);
      for (let c = 0; c < C; c++) {
        let t;
        do { t = SZ.randi(0, S.types.length - 1); }
        while ((c >= 2 && S.g[r][c - 1].t === t && S.g[r][c - 2].t === t) || (r >= 2 && S.g[r - 1][c].t === t && S.g[r - 2][c].t === t));
        S.g[r].push(creer(t, r, c, r + R + 1));
      }
    }
    if (!chercherCoup()) return lancer(n);
    requestAnimationFrame(() => tout(p => placer(p, (C - p.c) * 30 + (R - p.r) * 40)));
    S.masc.humeur('joie', 'sourire');
    S.masc.dire(`Niveau ${n} : récolte ${Object.entries(N.obj).map(([k, v]) => `<b>${v} ${NOM[k]}</b>`).join(' et ')} !`, 3400);
    setTimeout(() => S && S.niveau === n && SZ.savais(SZ.pick(SZ.SAVOIRS_ADULTES), '🩺', 7000), 3600);
  }
  function tout(fn) { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (S.g[r][c]) fn(S.g[r][c]); }

  function creer(t, r, c, depuis = 0) {
    const p = { t, sp: '', r, c };
    p.el = SZ.el('div', { class: 'crush-piece sans-trans' }, SZ.sprite(S.types[t].sp, T - 10));
    p.el._p = p;
    pos(p, r - depuis, c);
    S.grille.appendChild(p.el);
    return p;
  }
  function pos(p, r, c) { p.el.style.transform = `translate(${M + c * T - 2}px, ${M + r * T - 2}px)`; }
  function placer(p, delai = 0) {
    p.el.style.transitionDelay = delai + 'ms';
    p.el.classList.remove('sans-trans');
    pos(p, p.r, p.c);
  }
  function centre(r, c) {
    const b = S.grille.getBoundingClientRect(), k = SZ.echelle();
    return SZ.versScene(b.left + (M + c * T + T / 2 - 4) * k, b.top + (M + r * T + T / 2 - 4) * k);
  }
  function rendreSpecial(p, sp) {
    p.sp = sp;
    p.el.classList.remove('raye-h', 'raye-v', 'bombe');
    if (sp === 'bombe') { p.t = -1; p.el.replaceChildren(SZ.sprite('c-bombe', T - 8)); p.el.classList.add('bombe'); }
    else {
      p.el.classList.add('raye-' + sp);
      if (S.types[p.t].id === 'fraise') p.el.replaceChildren(SZ.sprite('c-fraise-rayee', T - 10));
    }
    p.el.classList.add('naissance'); setTimeout(() => p.el.classList.remove('naissance'), 500);
    const q = centre(p.r, p.c); SZ.fx.etoiles(q.x, q.y, 16); SZ.son.coeur();
  }

  /* ---------- affichage des panneaux ---------- */
  function majObjectifs() {
    S.objs.replaceChildren(...Object.entries(S.reste).map(([id, n]) => SZ.el('div', { class: 'crush-obj' + (n <= 0 ? ' ok' : ''), 'data-id': id }, [SZ.sprite(TYPES.find(t => t.id === id).sp, 66), SZ.el('b', { text: n <= 0 ? '✓' : n })])));
  }
  function majCoups() {
    const s = S.pCoups.querySelector('span');
    s.textContent = S.coups;
    S.pCoups.classList.toggle('peu', S.coups <= 5);
    s.classList.remove('tic'); void s.offsetWidth; s.classList.add('tic');
  }
  function majSucre() {
    const v = Math.max(0, S.sucre);
    S.jauge.style.width = Math.min(100, v / LIMITE * 100) + '%';
    S.jauge.style.background = v < 12 ? 'var(--vert)' : v < 20 ? 'var(--doree)' : 'var(--rouge)';
    S.gtxt.textContent = Math.round(v) + ' g';
    S.pSucre.classList.toggle('alerte', v >= 20);
  }

  /* ---------- saisie : glisser ou toucher deux pièces ---------- */
  function caseDe(e) {
    const b = S.grille.getBoundingClientRect(), k = SZ.echelle();
    const x = (e.clientX - b.left) / k - M, y = (e.clientY - b.top) / k - M;
    const c = Math.floor(x / T), r = Math.floor(y / T);
    return r >= 0 && r < R && c >= 0 && c < C ? { r, c } : null;
  }
  function appui(e) {
    if (!S || S.occupe || S.fini) return;
    const k = caseDe(e); if (!k || !S.g[k.r][k.c]) return;
    S.idle = 0; enleverIndice();
    if (S.mode === 'marteau' || S.mode === 'sucette') return utiliserBooster(k);
    if (S.sel && voisins(S.sel, k)) { const a = S.sel; deselect(); return echanger(a, k); }
    deselect();
    S.sel = k; S.g[k.r][k.c].el.classList.add('choisie');
    S.drag = { x: e.clientX, y: e.clientY, k };
    SZ.son.clic();
  }
  function bouge(e) {
    if (!S || !S.drag) return;
    const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y, k = SZ.echelle();
    if (Math.hypot(dx, dy) < 34 * k) return;
    const a = S.drag.k;
    const b = Math.abs(dx) > Math.abs(dy) ? { r: a.r, c: a.c + Math.sign(dx) } : { r: a.r + Math.sign(dy), c: a.c };
    S.drag = null; deselect();
    if (b.r >= 0 && b.r < R && b.c >= 0 && b.c < C) echanger(a, b);
  }
  function lache() { if (S) S.drag = null; }
  function deselect() { if (S.sel && S.g[S.sel.r][S.sel.c]) S.g[S.sel.r][S.sel.c].el.classList.remove('choisie'); S.sel = null; }
  const voisins = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;

  /* ---------- échange ---------- */
  async function echanger(a, b) {
    if (S.occupe || S.fini) return;
    S.occupe = true;
    const pa = S.g[a.r][a.c], pb = S.g[b.r][b.c];
    const gratuit = S.mode === 'echange';
    permuter(a, b);
    SZ.son.whoosh();
    await dodo(230);
    /* combinaisons de bonbons spéciaux */
    let special = null;
    if (pa.sp === 'bombe' || pb.sp === 'bombe') special = 'bombe';
    else if (pa.sp && pb.sp) special = 'croix';
    const groupes = trouver();
    if (!special && !groupes.length && !gratuit) {
      SZ.son.faux();
      pa.el.classList.add('non'); pb.el.classList.add('non');
      permuter(a, b);
      await dodo(260);
      pa.el.classList.remove('non'); pb.el.classList.remove('non');
      S.masc.expression('plisse', 'vague'); setTimeout(() => S && S.masc.repos(), 700);
      S.occupe = false; return;
    }
    if (gratuit) { S.boosters.echange--; finBooster(); }
    else { S.coups--; majCoups(); }
    S.combo = 0;
    if (special === 'bombe') {
      const bombe = pa.sp === 'bombe' ? pa : pb, autre = bombe === pa ? pb : pa;
      await exploserBombe(bombe, autre);
    } else if (special === 'croix') {
      await detruire(new Set([cle(pa.r, pa.c), cle(pb.r, pb.c)]), { force: [pa, pb] });
    }
    await cascades(b);
    S.occupe = false;
    verifierFin();
  }
  function permuter(a, b) {
    const pa = S.g[a.r][a.c], pb = S.g[b.r][b.c];
    S.g[a.r][a.c] = pb; S.g[b.r][b.c] = pa;
    if (pa) { pa.r = b.r; pa.c = b.c; placer(pa); }
    if (pb) { pb.r = a.r; pb.c = a.c; placer(pb); }
  }

  /* ---------- alignements ---------- */
  const cle = (r, c) => r + ',' + c;
  function trouver() {
    const groupes = [];
    const memeType = (r, c, t) => S.g[r][c] && S.g[r][c].t === t && t >= 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C;) {
      const p = S.g[r][c]; let n = 1;
      if (p && p.t >= 0) while (c + n < C && memeType(r, c + n, p.t)) n++;
      if (p && p.t >= 0 && n >= 3) groupes.push({ dir: 'h', cases: Array.from({ length: n }, (_, i) => [r, c + i]) });
      c += n;
    }
    for (let c = 0; c < C; c++) for (let r = 0; r < R;) {
      const p = S.g[r][c]; let n = 1;
      if (p && p.t >= 0) while (r + n < R && memeType(r + n, c, p.t)) n++;
      if (p && p.t >= 0 && n >= 3) groupes.push({ dir: 'v', cases: Array.from({ length: n }, (_, i) => [r + i, c]) });
      r += n;
    }
    return groupes;
  }

  async function cascades(swap) {
    for (let tour = 0; tour < 30; tour++) {
      const groupes = trouver();
      if (!groupes.length) break;
      S.combo++;
      const aDetruire = new Set(), naissances = [];
      groupes.forEach(g => {
        g.cases.forEach(([r, c]) => aDetruire.add(cle(r, c)));
        if (g.cases.length >= 4) {
          /* la pièce spéciale naît là où le joueur a glissé, sinon au milieu */
          let ici = g.cases.find(([r, c]) => swap && r === swap.r && c === swap.c) || g.cases[Math.floor(g.cases.length / 2)];
          naissances.push({ r: ici[0], c: ici[1], sp: g.cases.length >= 5 ? 'bombe' : (g.dir === 'h' ? 'v' : 'h') });
        }
      });
      naissances.forEach(n => aDetruire.delete(cle(n.r, n.c)));
      await detruire(aDetruire);
      naissances.forEach(n => { const p = S.g[n.r][n.c]; if (p) { compter(p); rendreSpecial(p, n.sp); } });
      if (S.combo >= 2) {
        const mots = ['', '', 'Gourmand !', 'Délicieux !', 'Pâtissier fou !', 'Chef étoilé !'];
        SZ.fx.texte(mots[Math.min(5, S.combo)], 943, 470, '#FFD84D', 70);
        S.masc.expression('etoiles', 'rire'); S.masc.sauter(.6);
        setTimeout(() => S && S.masc.repos(), 900);
      }
      await gravite();
      swap = null;
    }
    if (!chercherCoup()) await melanger();
  }

  /* détruit un ensemble de cases ; les pièces spéciales touchées se déclenchent en chaîne */
  async function detruire(set, { force = [] } = {}) {
    const file = [...set];
    const vus = new Set(file);
    const declencher = [...force];
    for (let i = 0; i < file.length; i++) {
      const [r, c] = file[i].split(',').map(Number);
      const p = S.g[r][c];
      if (p && p.sp && !declencher.includes(p)) declencher.push(p);
    }
    for (let i = 0; i < declencher.length; i++) {
      const p = declencher[i];
      const ajouts = [];
      if (p.sp === 'h' || force.length === 2) for (let c = 0; c < C; c++) ajouts.push([p.r, c]);
      if (p.sp === 'v' || force.length === 2) for (let r = 0; r < R; r++) ajouts.push([r, p.c]);
      if (p.sp === 'h' || p.sp === 'v' || force.length === 2) rayon(p);
      ajouts.forEach(([r, c]) => {
        const k = cle(r, c);
        if (!vus.has(k)) { vus.add(k); file.push(k); const q = S.g[r][c]; if (q && q.sp && q.sp !== 'bombe' && !declencher.includes(q)) declencher.push(q); }
      });
      vus.add(cle(p.r, p.c)); if (!file.includes(cle(p.r, p.c))) file.push(cle(p.r, p.c));
    }
    let n = 0;
    file.forEach(k => {
      const [r, c] = k.split(',').map(Number);
      const p = S.g[r][c]; if (!p) return;
      S.g[r][c] = null; n++;
      compter(p);
      const q = centre(r, c);
      if (p.t >= 0) SZ.fx.eclaboussure(q.x, q.y, S.types[p.t].coul, 9);
      p.el.classList.add('pop');
      setTimeout(() => p.el.remove(), 320);
    });
    if (n) { SZ.son.pop(); if (n >= 6) SZ.son.bien(); }
    majObjectifs(); majSucre();
    await dodo(260);
    if (S.sucre >= LIMITE) await picDeSucre();
  }
  /* rayon d'une pièce rayée */
  function rayon(p) {
    const el = SZ.el('div', { class: 'crush-rayon ' + (p.sp === 'v' ? 'v' : 'h') });
    if (p.sp === 'v') { el.style.left = M + p.c * T + T / 2 - 4 - 20 + 'px'; }
    else { el.style.top = M + p.r * T + T / 2 - 4 - 20 + 'px'; }
    S.grille.appendChild(el);
    const e = SZ.el('div', { class: 'crush-eclat', style: { left: M + p.c * T - 40 + 'px', top: M + p.r * T - 40 + 'px' } }, SZ.sprite('c-eclat', 180));
    S.grille.appendChild(e);
    setTimeout(() => { el.remove(); e.remove(); }, 600);
    SZ.son.whoosh();
  }
  async function exploserBombe(bombe, autre) {
    const t = autre.t;
    const set = new Set([cle(bombe.r, bombe.c), cle(autre.r, autre.c)]);
    tout(p => { if (p.t === t || (autre.sp === 'bombe')) set.add(cle(p.r, p.c)); });
    /* éclairs de la bombe vers chaque pièce de la même sorte */
    const o = centre(bombe.r, bombe.c);
    set.forEach(k => {
      const [r, c] = k.split(',').map(Number);
      const q = centre(r, c);
      SZ.fx.etoiles(q.x, q.y, 4, 260);
      const l = SZ.el('div', { class: 'crush-eclair' });
      const dx = q.x - o.x, dy = q.y - o.y;
      Object.assign(l.style, { left: M + bombe.c * T + T / 2 + 'px', top: M + bombe.r * T + T / 2 + 'px', width: Math.hypot(dx, dy) + 'px', transform: `rotate(${Math.atan2(dy, dx)}rad)` });
      S.grille.appendChild(l); setTimeout(() => l.remove(), 500);
    });
    SZ.son.sucre(); SZ.secouer(S.plateau);
    await dodo(380);
    bombe.sp = ''; bombe.t = -1;
    await detruire(set);
  }

  /* chaque pièce détruite compte pour les objectifs et la jauge de sucre */
  function compter(p) {
    if (p.t < 0) return;
    const ty = S.types[p.t];
    if (S.reste[ty.id] > 0) {
      S.reste[ty.id]--;
      volerVersObjectif(p, ty);
    }
    if (ty.fruit) { S.fruits++; S.sucre = Math.max(0, S.sucre - .6); }
    else { S.douceurs++; S.sucre += ty.su / 3; S.maxSucre = Math.max(S.maxSucre, S.sucre); }
    if (!S.alerte15 && S.sucre >= 15) {
      S.alerte15 = true;
      S.masc.dire('Déjà <b>15 g</b> de sucres ajoutés… Aligne des <b>fruits</b> : leurs fibres font redescendre la jauge !', 4200);
    }
  }
  function volerVersObjectif(p, ty) {
    const cible = S.objs.querySelector(`[data-id="${ty.id}"]`);
    if (!cible) return;
    const a = centre(p.r, p.c), b = SZ.centre(cible);
    const part = SZ.fx.image(SZ.image(ty.sp), a.x, a.y, { s: 60, duree: 0 });
    if (!part) return;
    part.vie = 0;
    SZ.tween(600, k => { part.x = a.x + (b.x - a.x) * k; part.y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 120; part.vie = 0; }, SZ.ease.inOut).then(() => {
      part.duree = 0;
      if (!S) return;
      cible.classList.remove('tic'); void cible.offsetWidth; cible.classList.add('tic');
    });
  }

  async function picDeSucre() {
    S.pics++;
    S.coups = Math.max(0, S.coups - 2); majCoups();
    S.pSucre.classList.add('pic'); SZ.secouer(S.pSucre);
    SZ.fx.texte('Pic de sucre ! −2 coups', 943, 420, '#E5484D', 60);
    S.masc.reagir('sucre');
    S.masc.dire('<b>Pic de sucre !</b> Au-delà de 25 g de sucres ajoutés, la glycémie grimpe d\'un coup puis retombe : fatigue et fringale. Le corps met du temps à s\'en remettre (−2 coups).', 5200);
    await dodo(1400);
    S.sucre = 12; majSucre();
    setTimeout(() => S && S.pSucre.classList.remove('pic'), 800);
  }

  /* ---------- gravité et nouvelles pièces ---------- */
  async function gravite() {
    let max = 0;
    for (let c = 0; c < C; c++) {
      let vide = 0;
      for (let r = R - 1; r >= 0; r--) {
        const p = S.g[r][c];
        if (!p) { vide++; continue; }
        if (vide) { S.g[r + vide][c] = p; S.g[r][c] = null; p.r = r + vide; placer(p, (R - r) * 12); }
      }
      for (let i = 0; i < vide; i++) {
        const r = vide - 1 - i;
        const p = creer(SZ.randi(0, S.types.length - 1), r, c, vide + 1);
        S.g[r][c] = p;
        void p.el.offsetWidth;
        placer(p, 60 + i * 50);
      }
      max = Math.max(max, vide);
    }
    if (max) { await dodo(420 + max * 50); SZ.son.plop(); }
  }

  /* ---------- coups possibles, indice, mélange ---------- */
  function chercherCoup() {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (S.g[r][c] && S.g[r][c].sp === 'bombe') return [{ r, c }, { r, c: c ? c - 1 : 1 }];
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (r2 >= R || c2 >= C) continue;
        const a = S.g[r][c], b = S.g[r2][c2];
        S.g[r][c] = b; S.g[r2][c2] = a;
        const ok = trouver().length > 0;
        S.g[r][c] = a; S.g[r2][c2] = b;
        if (ok) return [{ r, c }, { r: r2, c: c2 }];
      }
    }
    return null;
  }
  function montrerIndice() {
    const m = chercherCoup(); if (!m) return;
    S.indice = m.map(k => S.g[k.r][k.c]).filter(Boolean);
    S.indice.forEach(p => p.el.classList.add('indice'));
  }
  function enleverIndice() { if (S.indice) S.indice.forEach(p => p.el.classList.remove('indice')); S.indice = null; }
  async function melanger() {
    S.masc.dire('Plus aucun coup possible : je mélange !', 2200);
    SZ.son.whoosh();
    do {
      const toutes = []; tout(p => toutes.push(p));
      const ts = SZ.melanger(toutes.map(p => p.t));
      toutes.forEach((p, i) => { if (p.t >= 0 && ts[i] >= 0) { p.t = ts[i]; p.el.replaceChildren(SZ.sprite(S.types[p.t].sp, T - 10)); p.sp = ''; p.el.classList.remove('raye-h', 'raye-v'); } });
    } while (trouver().length || !chercherCoup());
    tout(p => { p.el.classList.add('melange'); setTimeout(() => p.el.classList.remove('melange'), 600); });
    await dodo(650);
  }

  /* ---------- boosters ---------- */
  function choisirBooster(b) {
    if (S.occupe || S.fini) return;
    if (S.boosters[b] <= 0) { SZ.son.faux(); SZ.secouer(S.btnB[b]); return; }
    if (S.mode === b) return finBooster();
    finBooster(); S.mode = b; S.btnB[b].classList.add('actif'); SZ.son.clic();
    S.plateau.classList.add('vise-' + b);
    S.masc.dire({ marteau: 'Touche une pièce : le marteau l\'écrase avec ses 4 voisines.', sucette: 'Touche la pièce à enlever.', echange: 'Glisse deux pièces voisines : l\'échange est gratuit, même sans alignement.' }[b], 2600);
  }
  function finBooster() {
    if (S.mode) { S.btnB[S.mode].classList.remove('actif'); S.plateau.classList.remove('vise-' + S.mode); }
    S.mode = null;
    Object.entries(S.boosters).forEach(([b, n]) => { S.btnB[b].querySelector('.nb').textContent = n; S.btnB[b].classList.toggle('vide', n <= 0); });
  }
  async function utiliserBooster(k) {
    const b = S.mode;
    S.occupe = true;
    S.boosters[b]--;
    const outil = SZ.el('div', { class: 'crush-outil ' + b, style: { left: M + k.c * T - 20 + 'px', top: M + k.r * T - 90 + 'px' } }, SZ.sprite('b-' + b, 130));
    S.grille.appendChild(outil);
    await dodo(380);
    const set = new Set([cle(k.r, k.c)]);
    if (b === 'marteau') {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const r = k.r + dr, c = k.c + dc; if (r >= 0 && r < R && c >= 0 && c < C) set.add(cle(r, c)); });
      SZ.son.craque(); SZ.secouer(S.plateau);
    } else SZ.son.pop();
    finBooster();
    S.combo = 0;
    await detruire(set);
    setTimeout(() => outil.remove(), 200);
    await gravite();
    await cascades(null);
    S.occupe = false;
    verifierFin();
  }

  /* ---------- fin de niveau ---------- */
  function verifierFin() {
    if (!S || S.fini) return;
    const gagne = Object.values(S.reste).every(n => n <= 0);
    if (gagne) return victoire();
    if (S.coups <= 0) return defaite();
  }
  function bilanSucre() {
    return SZ.el('div', { class: 'explication ' + (S.pics ? 'attention' : 'bien'), html: `<span class="ico">${S.pics ? '🩸' : '🍓'}</span><div><b>${S.pics ? S.pics + ' pic' + (S.pics > 1 ? 's' : '') + ' de sucre' : 'Pas de pic de sucre'}</b><p>Tu as aligné <b>${S.fruits} fruits</b> et <b>${S.douceurs} douceurs</b>. ${S.pics ? 'Trop de douceurs d\'affilée font dépasser le repère des 25 g : la glycémie monte vite, puis la fatigue et l\'envie de sucre reviennent. Répété tous les jours, c\'est un facteur de risque du diabète de type 2.' : 'En mêlant fruits et douceurs, ta jauge est restée sous le repère de l\'OMS : les fibres des fruits ralentissent l\'arrivée du sucre dans le sang.'}</p></div>` });
  }
  async function victoire() {
    S.fini = true; deselect(); enleverIndice();
    SZ.son.bravo(); SZ.fx.confettis(943, 300, 120);
    S.masc.reagir('parfait');
    const et = S.pics === 0 && S.coups >= 3 ? 3 : S.pics <= 1 ? 2 : 1;
    SZ.save.etoiles('crush', 'niv' + S.niveau, et);
    if (S.niveau < NIVEAUX.length) SZ.save.set('crush-niveau', Math.max(SZ.save.get('crush-niveau', 1), S.niveau + 1));
    await dodo(1600);
    const box = SZ.el('div');
    box.innerHTML = SZ.etoilesHTML(et) + `<p style="text-align:center">Objectifs remplis avec <b>${S.coups} coup${S.coups > 1 ? 's' : ''}</b> d'avance.</p>`;
    box.appendChild(bilanSucre());
    box.appendChild(SZ.el('div', { class: 'explication', html: `<span class="ico">🩺</span><div><b>Le saviez-vous ?</b><p>${SZ.pick(SZ.SAVOIRS_ADULTES)}</p></div>` }));
    const suiv = Math.min(NIVEAUX.length, S.niveau + 1);
    SZ.modale({ ruban: 'Niveau ' + S.niveau, titre: 'Bien joué !', contenu: box, largeur: 820, fermable: false,
      actions: [{ texte: 'Rejouer', classe: 'creme', ico: 'recommencer', fn: () => lancer(S.niveau) }, { texte: S.niveau < NIVEAUX.length ? 'Niveau ' + suiv : 'Niveaux', classe: 'vert', ico: 'jouer', fn: () => S.niveau < NIVEAUX.length ? lancer(suiv) : choisirNiveau() }] });
  }
  async function defaite() {
    S.fini = true; deselect(); enleverIndice();
    SZ.son.rate(); S.masc.humeur('triste', 'triste');
    await dodo(900);
    const box = SZ.el('div');
    box.innerHTML = `<p style="text-align:center">Il manquait : ${Object.entries(S.reste).filter(([, n]) => n > 0).map(([k, n]) => `<b>${n} ${NOM[k]}</b>`).join(', ')}.</p>`;
    box.appendChild(bilanSucre());
    SZ.modale({ ruban: 'Niveau ' + S.niveau, titre: 'Plus de coups !', contenu: box, largeur: 780, fermable: false,
      actions: [{ texte: 'Niveaux', classe: 'creme', ico: 'livre', fn: () => choisirNiveau() }, { texte: 'Réessayer', classe: 'vert', ico: 'recommencer', fn: () => lancer(S.niveau) }] });
  }

  function choisirNiveau() {
    const max = SZ.save.get('crush-niveau', 1);
    const g = SZ.el('div', { class: 'crush-niveaux' });
    let M2;
    NIVEAUX.forEach((N, i) => {
      const n = i + 1, ouvert = n <= max;
      const et = SZ.save.etoiles('crush', 'niv' + n);
      const d = SZ.el('div', { class: 'crush-niv' + (ouvert ? '' : ' ferme'), html: `<b>${n}</b><span>${ouvert ? '★'.repeat(et) + '☆'.repeat(3 - et) : '🔒'}</span>` });
      if (ouvert) d.onclick = () => { SZ.son.clic(); M2.fermer(); lancer(n); };
      g.appendChild(d);
    });
    M2 = SZ.modale({ ruban: 'Crush gourmand', titre: 'Choisis un niveau', contenu: g, largeur: 760 });
  }
  function menu() {
    const box = SZ.el('div', { html: '<p style="text-align:center">Aligne 3 pièces pareilles. 4 d\'affilée donnent une <b>pièce rayée</b> (elle vide une ligne), 5 une <b>bombe gourmande</b> (elle enlève toutes les pièces de la sorte échangée).<br>Surveille la jauge des <b>sucres ajoutés</b> : les fruits la font baisser.</p>' });
    SZ.modale({ ruban: 'Pause', titre: 'Crush gourmand', contenu: box, largeur: 760,
      actions: [{ texte: 'Niveaux', classe: 'creme', ico: 'livre', fn: () => choisirNiveau() }, { texte: 'Recommencer', classe: 'creme', ico: 'recommencer', fn: () => lancer(S.niveau) }, { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }] });
  }
})(window.SZ);
