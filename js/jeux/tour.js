/* ==========================================================
   Shou'zy Games — idée 5 : Tour gourmande
   Jeu d'équilibre : on choisit une pâtisserie, elle se balance au-dessus de la tour,
   on la lâche. Si le centre de gravité des étages du dessus sort de leur appui,
   la tour s'écroule. Chaque palier de hauteur débloque une vraie recette expliquée.
   ========================================================== */
(function (SZ) {
  'use strict';
  const PX = 862, PY = 652, PL = 300;        // assiette du décor : centre, dessus, largeur utile
  const DUREE = 60;
  const G = 2600;
  let S = null;

  SZ.enregistrer('tour', {
    ouvrir(root) {
      S = { root, vacille: new SZ.Ressort(0, 40, 2.2), tour: [], chutes: [], main: null, chute: null, temps: DUREE, lance: false, pause: false, fini: false, record: SZ.save.get('tour-record', 0), max: 0, zoom: 1, timers: [], t: 0 };
      /* le décor, puis la tour (qui recule quand elle grandit) */
      S.monde = SZ.el('div', { class: 'tr-monde' });
      S.monde.appendChild(SZ.fond('tour'));
      S.ligne = SZ.el('div', { class: 'tr-record' }, SZ.el('span'));
      S.pile = SZ.el('div', { class: 'tr-pile' });
      S.couche = SZ.el('div', { class: 'tr-couche' });
      S.viseur = SZ.el('div', { class: 'tr-viseur cache' });
      S.zoomEl = SZ.el('div', { class: 'tr-zoom' });
      S.zoomEl.append(S.ligne, S.pile, S.viseur, S.couche);
      S.monde.append(S.zoomEl);   /* seul le groupe de la tour recule, le décor reste fixe */
      root.appendChild(S.monde);
      S.monde.addEventListener('pointerdown', (e) => { if (e.target.closest('.deco')) return; lacher(); });

      /* interface (maquette) */
      root.appendChild(SZ.titreJeu('Tour Gourmande'));
      S.hHaut = SZ.el('div', { class: 'panneau creme tr-carte tr-hauteur', html: '<span class="tr-ico">🏆</span><div><small>Hauteur actuelle :</small><b>0 étage</b></div>' });
      S.hRec = SZ.el('div', { class: 'panneau creme tr-carte tr-meilleur', html: SZ.etoile('tr-etoile') + '<div><small>Meilleur score :</small><b>' + etages(S.record) + '</b></div>' });
      S.chrono = SZ.el('div', { class: 'compteur tr-chrono', html: SZ.ICO.sablier + '<span>' + DUREE + ' s</span>' });
      root.append(S.hHaut, S.hRec, S.chrono);
      root.appendChild(SZ.boutonRond('pause', 1490, 24, () => menuPause()));
      root.appendChild(SZ.boutonRond('retour', 44, 776, () => SZ.retourHub()));
      S.masc = new SZ.Mascotte(root, { x: 96, y: 388, taille: 360, z: 12 });
      S.masc.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); setTimeout(conseil, 350); });
      S.bulle = SZ.el('div', { class: 'tr-bulle', html: 'Construis la plus <b>haute tour</b> possible !' });
      root.appendChild(S.bulle);
      S.panneauR = SZ.el('div', { class: 'panneau creme tr-recette' });
      root.appendChild(S.panneauR);
      majRecette(null);

      /* plateau de pâtisseries */
      S.plateau = SZ.el('div', { class: 'panneau tr-plateau' });
      S.cases = [];
      for (let i = 0; i < 6; i++) {
        const c = SZ.el('button', { class: 'tr-case' });
        c.onclick = (e) => { e.stopPropagation(); prendre(i); };
        S.plateau.appendChild(c); S.cases.push({ el: c, def: null });
        remplir(i, true);
      }
      S.btnLacher = SZ.el('button', { class: 'tr-case tr-lacher', html: '<svg viewBox="0 0 48 48"><path d="M24 6v30M12 26l12 12 12-12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'aria-label': 'Lâcher' });
      S.btnLacher.onclick = (e) => { e.stopPropagation(); lacher(); };
      S.plateau.appendChild(S.btnLacher);
      root.appendChild(S.plateau);

      S.clavier = (e) => { if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); lacher(); } const n = parseInt(e.key, 10); if (n >= 1 && n <= 6) prendre(n - 1); };
      window.addEventListener('keydown', S.clavier);
      S.stop = SZ.chaqueImage(boucle);
      majHauteur(); majRecord();
      S.masc.humeur('joie', 'rire');
      plus(() => S && dire('Choisis une <b>pâtisserie</b> en bas, puis <b>lâche-la</b> au bon moment !'), 2600);
    },
    fermer() {
      if (!S) return;
      S.timers.forEach(clearTimeout); S.stop && S.stop();
      window.removeEventListener('keydown', S.clavier);
      S.masc.detruire(); S = null;
    }
  });
  SZ._tour = { get S() { return S; }, prendre: (i) => prendre(i), lacher: () => lacher(), finir: () => finir() };
  const plus = (f, ms) => { const t = setTimeout(f, ms); S && S.timers.push(t); return t; };
  const etages = (n) => n + (n > 1 ? ' étages' : ' étage');
  function dire(html) {
    S.bulle.innerHTML = html;
    S.bulle.classList.remove('pop'); void S.bulle.offsetWidth; S.bulle.classList.add('pop');
  }

  /* ---------------- plateau ---------------- */
  function remplir(i, init) {
    const deja = S.cases.map(c => c.def && c.def.id);
    const choix = SZ.TOUR_PIECES.filter(p => !deja.includes(p.id));
    const def = SZ.pick(choix.length ? choix : SZ.TOUR_PIECES);
    const C = S.cases[i]; C.def = def;
    C.el.innerHTML = ''; C.el.appendChild(SZ.sprite(def.id, 96));
    C.el.title = (SZ.ITEMS[def.id] || {}).nom || def.id;
    if (!init) C.el.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
  }
  function prendre(i) {
    if (S.fini || S.pause || S.chute) return;
    if (!S.lance) demarrer();
    const C = S.cases[i];
    S.cases.forEach((c, k) => c.el.classList.toggle('choisi', k === i));
    SZ.son.pop();
    if (S.main) S.main.el.remove();
    const el = piece(C.def);
    S.couche.appendChild(el);
    S.main = { def: C.def, el, l: C.def.l, h: C.def.h, x: PX, y: 0, caseI: i, t0: S.t, entree: 0 };
    S.viseur.classList.remove('cache');
    el.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)' }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' });
    /* petite leçon d'équilibre selon la pièce choisie */
    const top = S.tour[S.tour.length - 1];
    if (top && C.def.l > top.l + 25 && !S.ditLarge) { S.ditLarge = 1; dire('Une pièce <b>plus large</b> sur une petite : attention, elle déborde et fait pencher la tour !'); }
  }
  function piece(def) {
    const el = SZ.el('div', { class: 'tr-piece' });
    el.style.width = def.l + 'px'; el.style.height = def.h + 'px';
    const img = SZ.sprite(def.id, def.l * 1.22);
    img.classList.add('tr-img');
    el.appendChild(img);
    return el;
  }

  /* ---------------- partie ---------------- */
  function demarrer() {
    S.lance = true;
    S.chronoStop = SZ.chaqueImage((dt) => {
      if (!S || S.pause || S.fini) return;
      S.temps -= dt;
      const s = Math.max(0, Math.ceil(S.temps));
      if (s !== S.sAff) { S.sAff = s; S.chrono.querySelector('span').textContent = s + ' s'; S.chrono.classList.toggle('urgent', s <= 10); if (s <= 5 && s > 0) SZ.son.tic(); }
      if (S.temps <= 0) { S.chronoStop(); finir(); }
    });
  }
  function hautTour() { return S.tour.length ? S.tour[S.tour.length - 1].y - S.tour[S.tour.length - 1].h : PY; }
  function topX() { return S.tour.length ? S.tour[S.tour.length - 1].x : PX; }

  function lacher() {
    if (!S.main || S.chute || S.pause || S.fini) return;
    const M = S.main; S.main = null;
    S.viseur.classList.add('cache');
    S.chute = Object.assign(M, { vy: 0 });
    SZ.son.whoosh();
    S.cases[M.caseI].el.classList.remove('choisi');
    remplir(M.caseI);
  }

  function poser(P) {
    S.chute = null;
    const top = S.tour[S.tour.length - 1];
    const appuiX = top ? top.x : PX, appuiL = top ? top.l : PL;
    const dx = P.x - appuiX;
    /* posée complètement à côté : elle glisse et tombe */
    if (Math.abs(dx) > appuiL / 2 + P.l * .18) {
      SZ.son.faux();
      tomber([Object.assign(P, { y: P.y })], dx > 0 ? 1 : -1);
      S.masc.expression('surpris', 'o'); plus(() => S && S.masc.repos(), 900);
      dire('Raté, à côté ! Vise bien le <b>milieu</b> de la pâtisserie du dessus.');
      return;
    }
    P.m = P.l * P.h;
    S.tour.push(P);
    S.pile.appendChild(P.el);
    placer(P);
    P.el.animate([{ transform: 'scale(1.18, .72)' }, { transform: 'scale(.94, 1.08)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out', transformOrigin: '50% 100%' });
    SZ.son.plop();
    /* la tour vacille d'autant plus que la pièce est décalée */
    S.vacille.impulsion(-dx * .9);
    const c = ecran(P.x, P.y);
    /* équilibre : centre de gravité de chaque groupe d'étages au-dessus de son appui */
    const k = verifier();
    if (k >= 0) return ecrouler(k);
    const prec = Math.abs(dx);
    if (prec < 9) { SZ.son.bien(); SZ.fx.etoiles(c.x, c.y - 10, 10); SZ.fx.texte('Parfait !', c.x, c.y - 70, '#FFD84D', 46); S.masc.expression('etoiles', 'rire'); S.masc.sauter(.5); }
    else if (prec > appuiL * .3) { S.masc.expression('surpris', 'o'); S.masc.sueur(true); dire('Ouh là, <b>ça penche</b> ! Le poids n\'est plus au-dessus du milieu.'); }
    else { SZ.fx.eclaboussure(c.x, c.y, ['#FFF', '#FFD9A0'], 6); S.masc.expression('joie', 'sourire'); }
    plus(() => { if (S) { S.masc.repos(); S.masc.sueur(false); } }, 1000);
    SZ.flottant('+1', c.x + 70, c.y - 40, '#3E8F3A');
    majHauteur();
  }
  function placer(P) { SZ.pos(P.el, P.x - P.l / 2, P.y - P.h); }
  function ecran(x, y) {
    /* coordonnées monde → scène (zoom autour du bas de l'assiette) */
    return { x: PX + (x - PX) * S.zoom, y: PY + (y - PY) * S.zoom };
  }

  /* renvoie l'indice de l'étage qui lâche (le groupe au-dessus bascule), ou -1 */
  function verifier() {
    const T = S.tour;
    for (let j = T.length - 2; j >= -1; j--) {
      let m = 0, mx = 0;
      for (let i = j + 1; i < T.length; i++) { m += T[i].m; mx += T[i].m * T[i].x; }
      const cg = mx / m;
      const ax = j < 0 ? PX : T[j].x, al = j < 0 ? PL : T[j].l;
      /* l'appui réel = recouvrement entre l'étage j et l'étage j+1 */
      const b = T[j + 1];
      const g0 = Math.max(ax - al / 2, b.x - b.l / 2), g1 = Math.min(ax + al / 2, b.x + b.l / 2);
      if (cg < g0 - 2 || cg > g1 + 2) { S.cgFaute = { cg, g0, g1 }; return j + 1; }
    }
    return -1;
  }

  function ecrouler(k) {
    const tombent = S.tour.splice(k);
    const sens = Math.sign(S.cgFaute.cg - (S.cgFaute.g0 + S.cgFaute.g1) / 2) || 1;
    SZ.son.tombe(); SZ.secouer();
    tomber(tombent, sens);
    S.masc.reagir('decu');
    plus(() => S && dire(`Patatras ! Le <b>centre de gravité</b> des ${tombent.length > 1 ? tombent.length + ' étages du dessus' : 'dernier étage'} est sorti de son appui. Empile bien <b>au milieu</b> !`), 500);
    majHauteur();
  }
  function tomber(liste, sens) {
    liste.forEach((P, i) => {
      if (!P.el.isConnected || P.el.parentNode !== S.couche) S.couche.appendChild(P.el);
      Object.assign(P, { vx: sens * SZ.rand(140, 320) * (1 + i * .15), vy: SZ.rand(-260, -80), rot: 0, vr: sens * SZ.rand(120, 360), vie: 3 });
      S.chutes.push(P);
    });
  }

  function majHauteur() {
    const n = S.tour.length;
    S.hHaut.querySelector('b').textContent = etages(n);
    S.hHaut.classList.remove('tic'); void S.hHaut.offsetWidth; S.hHaut.classList.add('tic');
    if (n > S.max) S.max = n;
    if (n > S.record) { S.record = n; SZ.save.set('tour-record', n); majRecord(true); }
    /* recettes débloquées */
    SZ.TOUR_RECETTES.forEach(R => {
      if (n >= R.hauteur && SZ.save.debloquer('tour-recettes', R.id)) debloquer(R);
    });
    if (!S.nouvelle) majRecette(null);
  }
  function majRecord(nouveau) {
    S.hRec.querySelector('b').textContent = etages(S.record);
    if (nouveau) { S.hRec.classList.remove('tic'); void S.hRec.offsetWidth; S.hRec.classList.add('tic'); }
  }

  /* panneau de droite : prochaine recette à débloquer, ou celle qu'on vient de gagner */
  function majRecette(R) {
    const P = S.panneauR;
    const prochaine = SZ.TOUR_RECETTES.find(r => !SZ.save.a('tour-recettes', r.id));
    if (!R && !prochaine) {
      P.innerHTML = '<div class="tr-ruban">Toutes les recettes !</div><div class="tr-rec-corps"><p class="tr-fini">Tu as débloqué les 6 recettes. Ouvre le <b>carnet</b> pour les relire.</p></div>';
      P.appendChild(boutonCarnet());
      return;
    }
    const r = R || prochaine;
    const ok = !!R;
    P.className = 'panneau creme tr-recette' + (ok ? ' debloquee' : ' verrou');
    P.innerHTML = `<div class="tr-ruban">${ok ? 'Nouvelle recette débloquée !' : 'Prochaine recette'}</div>`;
    const corps = SZ.el('div', { class: 'tr-rec-corps' });
    const vis = SZ.el('div', { class: 'tr-rec-visuel' }, SZ.sprite(r.id, 150));
    if (!ok) vis.appendChild(SZ.el('span', { class: 'tr-cadenas', html: '🔒' }));
    corps.append(vis, SZ.el('div', { class: 'tr-rec-nom', text: ok ? r.nom : '???' }));
    if (ok) {
      corps.append(SZ.el('h4', { text: 'Comment la préparer ?' }), SZ.el('ol', null, r.etapes.slice(0, 3).map(e => SZ.el('li', { text: e.split(' : ')[0].replace(/ \(.+\)/, '') }))));
      const b = SZ.el('button', { class: 'btn-rouge petit tr-voir', html: SZ.ICO.livre + '<span>Voir la recette</span>' });
      b.onclick = (e) => { e.stopPropagation(); voirRecette(r); };
      corps.append(b);
    } else {
      corps.append(SZ.el('p', { class: 'tr-objectif', html: `Atteins <b>${etages(r.hauteur)}</b> pour la débloquer !` }));
      const j = SZ.el('div', { class: 'jauge tr-jauge' }, SZ.el('i', { style: { width: Math.min(100, S.tour.length / r.hauteur * 100) + '%' } }));
      corps.append(j);
      corps.append(boutonCarnet());
    }
    P.appendChild(corps);
  }
  function boutonCarnet() {
    const n = SZ.TOUR_RECETTES.filter(r => SZ.save.a('tour-recettes', r.id)).length;
    const b = SZ.el('button', { class: 'tr-carnet', html: `📖 Mon carnet (${n}/${SZ.TOUR_RECETTES.length})` });
    b.onclick = (e) => { e.stopPropagation(); carnet(); };
    return b;
  }
  function debloquer(R) {
    S.nouvelle = R;
    majRecette(R);
    const c = SZ.centre(S.panneauR);
    SZ.fx.confettis(c.x, c.y - 120, 70); SZ.son.bravo();
    S.panneauR.animate([{ transform: 'translateX(420px) rotate(8deg)' }, { transform: 'translateX(-20px) rotate(-2deg)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    S.masc.expression('coeur', 'rire'); S.masc.sauter(1);
    dire(`Bravo ! Tu as débloqué la recette : <b>${R.nom}</b> !`);
    plus(() => { if (S) { S.nouvelle = null; S.masc.repos(); } }, 9000);
  }
  function voirRecette(R, retour) {
    S.pause = true;
    const box = SZ.el('div', { class: 'tr-fiche' });
    box.append(SZ.el('div', { class: 'tr-fiche-visuel' }, SZ.sprite(R.id, 180)),
      SZ.el('div', null, [SZ.el('ol', null, R.etapes.map(e => SZ.el('li', { text: e }))),
        SZ.el('div', { class: 'explication bien', html: `<span class="ico">💡</span><div><b>Le secret du chef</b><p>${R.astuce}</p></div>` }),
        SZ.el('p', { class: 'tr-adulte', text: 'Pour le four et les couteaux, demande toujours à un adulte.' })]));
    SZ.modale({ ruban: R.nom, titre: null, contenu: box, largeur: 980, fermable: false,
      actions: [{ texte: retour ? 'Retour au carnet' : 'Continuer', classe: 'vert', ico: 'jouer', fn: () => { if (retour) retour(); else S.pause = false; } }] });
  }
  function carnet() {
    S.pause = true;
    const g = SZ.el('div', { class: 'choix-modes tr-carnet-grille' });
    let M;
    SZ.TOUR_RECETTES.forEach(R => {
      const ok = SZ.save.a('tour-recettes', R.id);
      const d = SZ.el('div', { class: 'mode' + (ok ? '' : ' verrou') }, [SZ.sprite(R.id, 100), SZ.el('b', { text: ok ? R.nom : '???' }), SZ.el('span', { text: ok ? 'Voir la recette' : 'À ' + etages(R.hauteur) })]);
      if (ok) d.onclick = () => { SZ.son.clic(); M.fermer(); voirRecette(R, carnet); };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Mon carnet', titre: 'Les recettes de la tour', contenu: g, largeur: 960, fermable: false,
      actions: [{ texte: 'Fermer', classe: 'creme', ico: 'jouer', fn: () => { if (S) S.pause = false; } }] });
  }

  function menuPause() {
    if (S.fini) return;
    S.pause = true;
    SZ.modale({ ruban: 'Pause', titre: 'La tour t\'attend…', contenu: `<p style="text-align:center">Hauteur : <b>${etages(S.tour.length)}</b> · Temps restant : <b>${Math.ceil(S.temps)} s</b></p>`, largeur: 760, fermable: false,
      actions: [{ texte: 'Reprendre', classe: 'vert', ico: 'jouer', fn: () => { if (S) S.pause = false; } },
        { texte: 'Recommencer', classe: 'creme', ico: 'recommencer', fn: () => SZ.ouvrir('tour') },
        { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }] });
  }

  function conseil() {
    if (!S) return;
    dire(SZ.pick([
      'Les pâtisseries <b>larges et plates</b> font de bonnes fondations.',
      'Plus la tour est haute, plus elle <b>vacille</b> : prends ton temps pour viser.',
      'Si le poids du haut dépasse le bord de l\'étage du dessous… <b>patatras</b> !',
      'Lâche la pâtisserie quand elle passe <b>au-dessus du milieu</b>.'
    ]));
    S.masc.sauter(.4);
  }

  function finir() {
    S.fini = true;
    if (S.main) { S.main.el.remove(); S.main = null; }
    S.viseur.classList.add('cache');
    const n = S.tour.length, et = n >= 12 ? 3 : n >= 7 ? 2 : n >= 3 ? 1 : 0;
    SZ.save.etoiles('tour', 'partie', et);
    SZ.son.sonnette();
    if (et >= 2) { SZ.fx.confettis(800, 260, 90); S.masc.reagir('parfait'); } else S.masc.reagir(et ? 'bon' : 'decu');
    const recs = SZ.TOUR_RECETTES.filter(r => SZ.save.a('tour-recettes', r.id));
    const box = SZ.el('div');
    box.innerHTML = SZ.etoilesHTML(et) + `<p style="text-align:center;font-size:24px">Ta tour finit à <b>${etages(n)}</b> (plus haute : ${etages(S.max)}). Record : <b>${etages(S.record)}</b>.</p>`;
    box.appendChild(SZ.el('div', { class: 'explication bien', html: '<span class="ico">⚖️</span><div><b>À retenir</b><p>Une tour tient tant que le <b>centre de gravité</b> de ce qui est au-dessus reste au-dessus de son appui. C\'est pour ça qu\'on met les gros étages en bas d\'une pièce montée !</p></div>' }));
    const l = SZ.el('div', { class: 'tr-fin-recettes' });
    SZ.TOUR_RECETTES.forEach(r => l.appendChild(SZ.el('div', { class: SZ.save.a('tour-recettes', r.id) ? '' : 'verrou', title: r.nom }, [SZ.sprite(r.id, 64), SZ.el('small', { text: SZ.save.a('tour-recettes', r.id) ? r.nom : r.hauteur + ' ét.' })])));
    box.appendChild(l);
    plus(() => SZ.modale({ ruban: 'Temps écoulé !', titre: recs.length + ' recette' + (recs.length > 1 ? 's' : '') + ' dans ton carnet', contenu: box, largeur: 920, fermable: false,
      actions: [{ texte: 'Rejouer', classe: 'vert', ico: 'recommencer', fn: () => SZ.ouvrir('tour') }, { texte: 'Mon carnet', classe: 'dore', ico: 'livre', garder: true, fn: () => carnet() }, { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }] }), 1600);
  }

  /* ---------------- boucle ---------------- */
  function boucle(dt, t) {
    if (!S) return;
    if (S.pause) return;
    S.t += dt;
    /* zoom de caméra : le haut de la tour reste visible */
    const h = PY - hautTour();
    const zc = SZ.clamp(380 / Math.max(1, h + 40), .42, 1);
    S.zoom += (zc - S.zoom) * Math.min(1, dt * 2.5);
    S.zoomEl.style.transform = `scale(${S.zoom})`;
    /* la tour vacille (ressort) ; plus elle est haute, plus elle bouge */
    const v = S.vacille.pas(dt) + Math.sin(t * 1.7) * Math.min(1.2, S.tour.length * .08);
    S.pile.style.transform = `rotate(${(v * .03).toFixed(3)}deg)`;
    /* ligne du record */
    if (S.record > 0) {
      const yR = PY - S.record * 62;
      S.ligne.style.top = yR + 'px'; S.ligne.style.display = '';
      S.ligne.querySelector('span').textContent = 'Record : ' + etages(S.record);
    } else S.ligne.style.display = 'none';
    /* pièce en main : elle se balance au-dessus de la tour */
    if (S.main) {
      const M = S.main, n = S.tour.length;
      const A = 130 + Math.min(110, n * 9), w = 1.6 + Math.min(1.8, n * .12);
      M.x = topX() + Math.sin((S.t - M.t0) * w) * A;
      M.y = hautTour() - 200 / S.zoom;
      placer(M);
      M.el.style.transform = `rotate(${Math.cos((S.t - M.t0) * w) * 6}deg)`;
      SZ.pos(S.viseur, M.x - 2, M.y, 4, hautTour() - M.y);
    }
    /* pièce qui tombe */
    if (S.chute) {
      const P = S.chute;
      P.vy += G * dt; P.y += P.vy * dt;
      P.el.style.transform = '';
      const sol = hautTour();
      if (P.y >= sol) { P.y = sol; placer(P); poser(P); }
      else placer(P);
    }
    /* pièces qui dégringolent */
    S.chutes = S.chutes.filter(P => {
      P.vy += G * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.rot += P.vr * dt;
      if (P.y > 1040) { P.vy *= -.35; P.vx *= .6; P.vr *= .5; P.y = 1040; if (!P.boum) { P.boum = 1; SZ.son.plop(); } }
      P.vie -= dt;
      placer(P);
      P.el.style.transform = `rotate(${P.rot}deg)`; P.el.style.opacity = Math.min(1, P.vie);
      if (P.vie <= 0) { P.el.remove(); return false; }
      return true;
    });
  }
})(window.SZ);
