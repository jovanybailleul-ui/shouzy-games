/* ==========================================================
   Shou'zy Games — idée 6 : Mon assiette équilibrée
   On compose un repas : le bilan (fruits & légumes, féculents, protéines, sucres,
   graisses) et l'humeur de Chou'zy changent en direct. Trop de sucre → alerte diabète.
   Viandes et poisson se règlent en cuisson : trop cru ou trop cuit, c'est expliqué.
   ========================================================== */
(function (SZ) {
  'use strict';
  /* assiette du décor (fond-assiette) en coordonnées scène */
  const AX = 806, AY = 640, ARX = 232, ARY = 100;
  const MAX = 9;
  const CATS = [
    { k: 'fl', nom: 'Fruits & Légumes', ico: 'pomme', ok: [5, 10], max: 10 },
    { k: 'fe', nom: 'Féculents', ico: 'pain', ok: [2, 4.5], max: 7 },
    { k: 'pr', nom: 'Protéines', ico: 'steak', ok: [2, 4.5], max: 7 },
    { k: 'su', nom: 'Sucres', ico: 'cupcake', ok: [0, 1.5], max: 8 },
    { k: 'gr', nom: 'Graisses', ico: 'huile', ok: [0, 3], max: 7 }
  ];
  /* emplacements sur l'assiette (ellipse), remplis dans cet ordre */
  const PLACES = [[-120, -18], [110, -22], [-10, 28], [-150, 40], [150, 36], [0, -52], [-70, 62], [80, 64], [-30, -8]];
  let S = null;
  const ICO_OK = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#6DBF5B"/><path d="M11 21l6 6 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICO_X = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#E5484D"/><path d="M13 13l14 14M27 13 13 27" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  const ICO_ATT = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#F29A2E"/><path d="M20 10v13" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="30" r="3" fill="#fff"/></svg>';
  /* la goutte de sang qui prévient (alerte diabète) */
  /* lecteur de glycémie : image Tripo (planche labo-casserole) */
  const VISAGES = {
    joie: '<circle cx="30" cy="30" r="27" fill="#FFF8EE" stroke="#432617" stroke-width="3"/><path d="M17 26l6-4-6-4M43 26l-6-4 6-4" fill="none" stroke="#432617" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 35q11 13 22 0z" fill="#B8323A" stroke="#432617" stroke-width="2.5"/><ellipse cx="13" cy="34" rx="4" ry="2.5" fill="#FC8CBE"/><ellipse cx="47" cy="34" rx="4" ry="2.5" fill="#FC8CBE"/>',
    bof: '<circle cx="30" cy="30" r="27" fill="#FFF8EE" stroke="#432617" stroke-width="3"/><circle cx="21" cy="24" r="3.5" fill="#432617"/><circle cx="39" cy="24" r="3.5" fill="#432617"/><path d="M21 39h18" stroke="#432617" stroke-width="3" stroke-linecap="round"/>',
    triste: '<circle cx="30" cy="30" r="27" fill="#FFF8EE" stroke="#432617" stroke-width="3"/><path d="M16 22l8 3M44 22l-8 3" stroke="#432617" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="28" r="3" fill="#432617"/><circle cx="39" cy="28" r="3" fill="#432617"/><path d="M20 43q10-9 20 0" fill="none" stroke="#432617" stroke-width="3" stroke-linecap="round"/><path d="M45 32q-3 6 0 8 3-2 0-8z" fill="#9CD3FF"/>'
  };

  SZ.enregistrer('assiette', {
    ouvrir(root) {
      S = { root, plat: [], page: 0, timers: [], humeur: .5, humeurAff: .5, dernierAvis: '', fini: false };
      root.appendChild(SZ.fond('assiette'));
      root.appendChild(SZ.titreJeu('Mon Assiette<br>Équilibrée'));
      root.querySelector('.titre-jeu').classList.add('as-titre');
      root.appendChild(SZ.boutonRond('maison', 1488, 22, () => SZ.retourHub()));
      root.appendChild(SZ.boutonRond('retour', 22, 768, retirerDernier));
      /* jauge d'humeur de Chou'zy */
      S.jauge = SZ.el('div', { class: 'as-humeur' }, [S.visage = SZ.el('div', { class: 'as-visage', html: `<svg viewBox="0 0 60 60">${VISAGES.bof}</svg>` }), SZ.el('div', { class: 'as-barre' }, S.barreH = SZ.el('i'))]);
      root.appendChild(S.jauge);
      /* Chou'zy et sa bulle */
      S.masc = new SZ.Mascotte(root, { x: 40, y: 290, taille: 380, z: 12 });
      S.masc.el.addEventListener('pointerdown', () => setTimeout(() => avis(true), 300));
      S.bulle = SZ.el('div', { class: 'as-bulle' });
      root.appendChild(S.bulle);
      /* zone de l'assiette (dépôt) et couche des aliments posés */
      S.zone = SZ.el('div', { class: 'as-zone' }); SZ.pos(S.zone, AX - ARX - 30, AY - ARY - 60, (ARX + 30) * 2, (ARY + 50) * 2);
      S.couche = SZ.el('div', { class: 'as-couche' });
      root.append(S.zone, S.couche);
      construireBilan(root);
      construirePlateau(root);
      S.btnValider = SZ.el('button', { class: 'btn-rouge as-valider', html: SZ.ICO.ok + '<span>Valider<br>mon assiette</span>', onclick: valider });
      root.appendChild(S.btnValider);
      S.stop = SZ.chaqueImage(boucle);
      majBilan(true);
      dire('Compose ton <b>repas</b> : glisse les aliments sur l\'assiette !');
    },
    fermer() { if (!S) return; S.timers.forEach(clearTimeout); S.stop && S.stop(); S.masc.detruire(); S = null; }
  });
  SZ._assiette = { get S() { return S; }, ajouter: (id) => ajouter(id), valider: () => valider() };
  const plus = (f, ms) => { const t = setTimeout(f, ms); S && S.timers.push(t); return t; };
  const nut = (id) => (SZ.ITEMS[id] && SZ.ITEMS[id].n) || {};
  function dire(html) {
    if (html === S.dernierAvis) return;
    S.dernierAvis = html;
    S.bulle.innerHTML = html;
    S.bulle.classList.remove('pop'); void S.bulle.offsetWidth; S.bulle.classList.add('pop');
  }

  /* ---------------- bilan (panneau de droite) ---------------- */
  function construireBilan(root) {
    const P = SZ.el('div', { class: 'panneau creme as-bilan' });
    P.appendChild(SZ.el('div', { class: 'as-ruban', text: 'Bilan de ton assiette' }));
    S.lignes = {};
    CATS.forEach(C => {
      const l = SZ.el('div', { class: 'as-ligne' }, [SZ.sprite(C.ico, 50), SZ.el('div', { class: 'as-l-txt' }, [SZ.el('b', { text: C.nom }), SZ.el('div', { class: 'as-l-barre' }, SZ.el('i'))]), SZ.el('span', { class: 'as-statut' })]);
      P.appendChild(l); S.lignes[C.k] = l;
    });
    S.alerte = SZ.el('div', { class: 'as-alerte' }, [SZ.el('div', { class: 'as-goutte' }, SZ.sprite(SZ.SPRITES['i-glycemie'] ? 'i-glycemie' : 'sucre', 70)), SZ.el('div', null, [SZ.el('b', { text: 'Attention au diabète !' }), SZ.el('p', { text: 'Trop de sucre fait monter la glycémie (le sucre dans le sang) et, à force, c\'est mauvais pour la santé.' })])]);
    P.appendChild(S.alerte);
    S.astuce = SZ.el('div', { class: 'as-astuce', html: '<b>La bonne assiette :</b> ½ légumes, ¼ féculents, ¼ protéines, et de l\'eau !' });
    P.appendChild(S.astuce);
    root.appendChild(P);
  }
  function totaux() {
    const t = { fl: 0, fe: 0, pr: 0, su: 0, gr: 0 };
    S.plat.forEach(A => { const n = nut(A.id); for (const k in t) t[k] += n[k] || 0; if (A.id === 'frites' || (A.cuisson != null && A.cuisson >= 4)) t.gr += 0; });
    return t;
  }
  function statut(C, v) {
    if (C.k === 'su') return v <= C.ok[1] ? 'ok' : v < 4 ? 'att' : 'non';
    if (C.k === 'gr') return v <= C.ok[1] ? 'ok' : v <= 5 ? 'att' : 'non';
    if (v < C.ok[0]) return 'non';
    if (v > C.ok[1]) return 'att';
    return 'ok';
  }
  function majBilan(init) {
    const t = totaux();
    let score = 0;
    CATS.forEach(C => {
      const l = S.lignes[C.k], v = t[C.k], st = S.plat.length ? statut(C, v) : (C.k === 'su' || C.k === 'gr' ? 'ok' : 'non');
      const i = l.querySelector('i');
      i.style.width = Math.min(100, v / C.max * 100) + '%';
      i.className = st;
      const ico = { ok: ICO_OK, att: ICO_ATT, non: ICO_X }[st];
      const s = l.querySelector('.as-statut');
      if (s.dataset.st !== st) { s.innerHTML = ico; s.dataset.st = st; if (!init) s.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
      score += st === 'ok' ? 1 : st === 'att' ? .5 : 0;
    });
    /* cuissons ratées : elles comptent aussi */
    const rates = S.plat.filter(A => A.cuisson != null && !cuissonOk(A)).length;
    S.humeur = SZ.clamp(score / CATS.length - rates * .15, 0, 1);
    const alerte = t.su >= 4;
    if (alerte && !S.alerte.classList.contains('on')) { S.alerte.classList.add('on'); if (!init) { SZ.son.sonnette(); SZ.secouer(S.alerte); } }
    if (!alerte) S.alerte.classList.remove('on');
    S.astuce.classList.toggle('on', !alerte);
    S.t = t;
  }

  /* ---------------- plateau d'aliments ---------------- */
  function construirePlateau(root) {
    S.plateau = SZ.el('div', { class: 'panneau as-plateau' });
    root.appendChild(S.plateau);
    remplirPlateau();
  }
  function remplirPlateau() {
    const P = S.plateau; P.innerHTML = '';
    const par = 9, liste = SZ.ASSIETTE.slice(S.page * par, S.page * par + par);
    liste.forEach((id, k) => {
      const c = SZ.el('div', { class: 'as-case', title: SZ.ITEMS[id].nom, style: { animationDelay: k * 35 + 'ms' } }, SZ.sprite(id, 74));
      c.addEventListener('pointerdown', (e) => attraper(id, c, e));
      P.appendChild(c);
    });
    const n = Math.ceil(SZ.ASSIETTE.length / par);
    const suiv = SZ.el('button', { class: 'as-case as-suiv', html: SZ.ICO.fleche + `<small>${S.page + 1}/${n}</small>`, 'aria-label': 'Autres aliments' });
    suiv.onclick = () => { SZ.son.whoosh(); S.page = (S.page + 1) % n; remplirPlateau(); };
    P.appendChild(suiv);
  }
  function attraper(id, caseEl, e) {
    if (S.fini) return;
    e.preventDefault();
    const d = SZ.versScene(e.clientX, e.clientY);
    const fant = SZ.sprite(id, 100); fant.classList.add('as-fantome');
    SZ.pos(fant, d.x - 50, d.y - 50); S.root.appendChild(fant);
    SZ.son.pop();
    let bouge = false;
    const mv = (ev) => { const p = SZ.versScene(ev.clientX, ev.clientY); if (Math.hypot(p.x - d.x, p.y - d.y) > 8) bouge = true; SZ.pos(fant, p.x - 50, p.y - 50); S.zone.classList.toggle('survol', dansAssiette(p)); };
    const up = (ev) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      S.zone.classList.remove('survol');
      const p = SZ.versScene(ev.clientX, ev.clientY);
      fant.remove();
      if (!bouge || dansAssiette(p)) ajouter(id, bouge ? p : null, bouge ? null : SZ.centre(caseEl));
      else SZ.son.plop();
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  function dansAssiette(p) { return Math.pow((p.x - AX) / (ARX + 20), 2) + Math.pow((p.y - AY) / (ARY + 30), 2) <= 1; }

  function ajouter(id, point, depart) {
    if (S.fini) return;
    if (S.plat.length >= MAX) { SZ.son.faux(); SZ.secouer(S.zone); return dire('L\'assiette est <b>pleine</b> ! Retire un aliment (clique dessus).'); }
    /* place : là où on l'a lâché, sinon la première place libre */
    let x, y;
    if (point) { x = point.x; y = point.y; }
    else {
      const libre = PLACES.find(([px, py]) => !S.plat.some(A => Math.hypot(A.x - (AX + px), A.y - (AY + py)) < 40)) || PLACES[S.plat.length % PLACES.length];
      x = AX + libre[0] + SZ.rand(-8, 8); y = AY + libre[1] + SZ.rand(-6, 6);
    }
    const def = SZ.ITEMS[id];
    const el = SZ.sprite(id, 124); el.classList.add('as-aliment');
    const A = { id, el, x, y, cuisson: def.cuisson && def.cuisson !== true ? 0 : null };
    SZ.pos(el, x - 62, y - 92); el.style.zIndex = Math.round(y);
    S.couche.appendChild(el);
    S.plat.push(A);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (A.cuisson != null) ouvrirCuisson(A); else retirer(A); });
    /* chute sur l'assiette avec rebond */
    const dy = depart ? depart.y - y : -260, dx = depart ? depart.x - x : 0;
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.6) rotate(-20deg)` }, { transform: 'translate(0,0) scale(1.15,.8)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.4,1.2)' });
    plus(() => { if (!S) return; SZ.son.plop(); SZ.fx.eclaboussure(x, y - 20, ['#FFFFFF', '#FFE6D0'], 6); }, 380);
    majCuissonVisuel(A);
    majBilan();
    reagir(id);
    if (A.cuisson != null) plus(() => S && ouvrirCuisson(A), 600);
  }
  function retirer(A) {
    const i = S.plat.indexOf(A); if (i < 0) return;
    S.plat.splice(i, 1);
    SZ.son.whoosh();
    A.el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-120px) rotate(30deg) scale(.4)', opacity: 0 }], { duration: 380, easing: 'ease-in' }).onfinish = () => A.el.remove();
    if (S.cuisEl && S.cuisA === A) fermerCuisson();
    majBilan(); avis();
  }
  function retirerDernier() { if (S.plat.length) retirer(S.plat[S.plat.length - 1]); else SZ.son.faux(); }

  /* ---------------- émotions en direct ---------------- */
  function reagir(id) {
    const n = nut(id), t = S.t, M = S.masc;
    if (n.su >= 3) {
      if (t.su >= 7) { M.expression('spirale', 'rire'); M.vibre = 3; plus(() => { if (S) { M.vibre = 0; } }, 900); SZ.son.sucre(); }
      else { M.expression('ouvert', 'langue'); }
      SZ.fx.sucre(M.bouche().x, M.bouche().y - 40, 12);
    } else if (n.fl) { M.expression('coeur', 'rire'); M.sauter(.5); SZ.fx.coeurs(M.bouche().x, M.bouche().y - 80, 3); }
    else if (n.gr >= 2) { M.expression('plisse', 'vague'); }
    else { M.expression('joie', 'sourire'); }
    plus(() => S && M.repos(), 1100);
    plus(() => S && avis(), 500);
  }
  /* conseil de Chou'zy : le plus urgent d'abord */
  function avis(force) {
    if (!S) return;
    const t = S.t, nb = S.plat.length;
    let m;
    const crue = S.plat.find(A => A.cuisson != null && !cuissonOk(A));
    if (!nb) m = 'Compose ton <b>repas</b> : glisse les aliments sur l\'assiette !';
    else if (t.su >= 4) m = 'Ouh là, <b>beaucoup de sucre</b> ! Garde le dessert pour la fin… ou prends un fruit.';
    else if (crue) m = `Ton <b>${SZ.ITEMS[crue.id].nom.toLowerCase()}</b> n'est pas bien cuit ! Clique dessus pour régler la cuisson.`;
    else if (t.fl < 5) m = nb < 3 ? 'Hmm… il manque des <b>légumes</b> et des <b>fruits</b> ici !' : 'Hmm… il manque des <b>fruits</b> ou des <b>légumes</b> ici !';
    else if (t.fe < 2) m = 'Il faut des <b>féculents</b> (pâtes, riz, pain) pour avoir de l\'énergie !';
    else if (t.pr < 2) m = 'Ajoute une <b>protéine</b> : viande, poisson, œuf ou fromage.';
    else if (t.gr > 3) m = 'C\'est un peu <b>gras</b>… les frites et le fromage, c\'est de temps en temps.';
    else if (t.pr > 4.5) m = 'Une seule <b>protéine</b> suffit par repas !';
    else m = 'Miam, une assiette <b>équilibrée</b> ! Tu peux la valider.';
    if (force) S.dernierAvis = '';
    dire(m);
  }

  /* ---------------- cuisson des viandes / du poisson ---------------- */
  function typeCuisson(A) { return SZ.CUISSONS[SZ.ITEMS[A.id].cuisson]; }
  function cuissonOk(A) { const T = typeCuisson(A); return A.cuisson >= T.ok[0] && A.cuisson <= T.ok[1]; }
  function majCuissonVisuel(A) {
    if (A.cuisson == null) return;
    const f = [
      'saturate(1.6) hue-rotate(-18deg) brightness(1.15)',  // cru : rose vif
      'saturate(1.3) hue-rotate(-10deg) brightness(1.08)',
      'none',
      'brightness(.86) saturate(.9)',
      'brightness(.42) saturate(.4) contrast(1.2)'            // brûlé
    ][A.cuisson];
    A.el.style.filter = f;
    A.el.classList.toggle('fume', A.cuisson === 4);
  }
  function ouvrirCuisson(A) {
    fermerCuisson();
    const T = typeCuisson(A);
    S.cuisA = A;
    const p = SZ.el('div', { class: 'as-cuisson' });
    p.append(SZ.el('b', { text: 'Cuisson : ' + SZ.ITEMS[A.id].nom.toLowerCase() }));
    const r = SZ.el('div', { class: 'as-cuis-etapes' });
    T.etapes.forEach((e, i) => {
      const b = SZ.el('button', { class: 'as-cuis' + (i === A.cuisson ? ' choisi' : '') + (i >= T.ok[0] && i <= T.ok[1] ? ' bon' : ''), text: e });
      b.onclick = (ev) => { ev.stopPropagation(); cuire(A, i); r.querySelectorAll('.as-cuis').forEach((x, k) => x.classList.toggle('choisi', k === i)); };
      r.appendChild(b);
    });
    const ret = SZ.el('button', { class: 'as-cuis-retirer', text: 'Retirer' }); ret.onclick = (ev) => { ev.stopPropagation(); retirer(A); };
    const ok = SZ.el('button', { class: 'as-cuis-ok', html: SZ.ICO.ok }); ok.onclick = (ev) => { ev.stopPropagation(); fermerCuisson(); };
    p.append(r, SZ.el('div', { class: 'as-cuis-bas' }, [ret, ok]));
    SZ.pos(p, SZ.clamp(A.x - 250, 380, 700), A.y - 300);
    S.root.appendChild(p); S.cuisEl = p;
  }
  function fermerCuisson() { if (S.cuisEl) { S.cuisEl.remove(); S.cuisEl = null; S.cuisA = null; } }
  function cuire(A, i) {
    const T = typeCuisson(A);
    A.cuisson = i; majCuissonVisuel(A);
    SZ.son[i === 4 ? 'feu' : 'tic']();
    if (i === 4) SZ.fx.fumee(A.x, A.y - 40, 14);
    else if (i >= 2) SZ.fx.vapeur(A.x, A.y - 40, 6);
    A.el.animate([{ transform: 'scale(1.12, .9)' }, { transform: 'none' }], { duration: 260 });
    const M = S.masc;
    if (i < T.ok[0]) { M.expression('x', 'langue'); dire(i === 0 ? 'Beurk, c\'est <b>cru</b> ! ' + (A.id === 'poulet' ? 'Le poulet cru peut contenir des <b>microbes</b> qui rendent malade.' : 'Il faut le cuire un peu.') : (A.id === 'poulet' ? 'Le poulet <b>rosé</b> n\'est pas assez cuit : il doit être cuit à cœur.' : 'Encore un petit peu de cuisson ?')); }
    else if (i > T.ok[1]) { M.expression(i === 4 ? 'x' : 'plisse', i === 4 ? 'feu' : 'vague'); dire(i === 4 ? '<b>Brûlé</b> ! C\'est amer, et le noir des aliments brûlés n\'est pas bon pour la santé.' : (A.id === 'poisson' ? 'Trop cuit, le poisson devient <b>sec</b>.' : 'C\'est un peu trop cuit…')); }
    else { M.expression('joie', 'rire'); M.sauter(.4); dire('Cuisson <b>' + T.etapes[i].toLowerCase() + '</b> : parfait ! ' + T.conseil.split(':')[0].split('.')[0] + '.'); }
    plus(() => S && M.repos(), 1200);
    majBilan();
  }

  /* ---------------- validation ---------------- */
  async function valider() {
    if (S.fini) return;
    if (!S.plat.length) { SZ.son.faux(); SZ.secouer(S.zone); return dire('L\'assiette est <b>vide</b> ! Ajoute des aliments.'); }
    S.fini = true; fermerCuisson();
    S.btnValider.disabled = true;
    const t = S.t;
    const res = CATS.map(C => ({ C, v: t[C.k], st: statut(C, t[C.k]) }));
    const rates = S.plat.filter(A => A.cuisson != null && !cuissonOk(A));
    const ok = res.filter(r => r.st === 'ok').length;
    const et = rates.length ? Math.min(1, ok >= 4 ? 2 : 1) + (ok === 5 ? 0 : 0) : ok === 5 ? 3 : ok >= 4 ? 2 : 1;
    /* Chou'zy mange : les aliments filent vers sa bouche un par un */
    S.masc.dire('À table !', 1200);
    for (const A of S.plat.slice(0, 5)) {
      const c = { x: A.x, y: A.y - 50 }; A.el.style.visibility = 'hidden';
      await S.masc.manger(A.id, c);
      if (!S) return;
    }
    S.plat.forEach(A => { A.el.style.visibility = 'hidden'; });
    const cru = rates.find(A => A.cuisson < typeCuisson(A).ok[0]), brule = rates.find(A => A.cuisson > typeCuisson(A).ok[1]);
    const reaction = cru ? 'beurk' : brule ? 'brule' : t.su >= 4 ? 'sucre' : t.gr > 5 ? 'gras' : et === 3 ? 'parfait' : 'bon';
    await S.masc.reagir(reaction);
    if (!S) return;
    S.masc.repos();
    SZ.save.etoiles('assiette', 'repas', et);
    if (et === 3) { SZ.fx.confettis(800, 260, 90); SZ.son.bravo(); }
    bilanFinal(res, rates, et);
  }
  function bilanFinal(res, rates, et) {
    const box = SZ.el('div', { class: 'as-final' });
    box.innerHTML = SZ.etoilesHTML(et);
    const expl = {
      fl: { non: 'Il manque des fruits et légumes : ils apportent les vitamines et les fibres. Ils devraient remplir la moitié de l\'assiette.', ok: 'Plein de fruits et légumes : vitamines et fibres au rendez-vous !', att: 'Beaucoup de légumes : c\'est très bien !' },
      fe: { non: 'Pas assez de féculents (pâtes, riz, pain) : ce sont eux qui donnent l\'énergie qui dure.', ok: 'Les féculents donnent l\'énergie pour jouer et apprendre.', att: 'Un peu trop de féculents : un quart de l\'assiette suffit.' },
      pr: { non: 'Il manque une protéine (viande, poisson, œuf, fromage) : elles construisent les muscles.', ok: 'La protéine est là : elle aide à grandir et à construire les muscles.', att: 'Trop de protéines : une seule suffit par repas.' },
      su: { non: 'Beaucoup trop de sucre : il fait monter la glycémie très vite, et à force cela peut mener au diabète.', ok: 'Peu de sucre ajouté : parfait !', att: 'Un peu trop de sucre : un dessert, c\'est de temps en temps.' },
      gr: { non: 'Beaucoup trop gras : frites, fromage et gâteaux, c\'est à limiter.', ok: 'Juste ce qu\'il faut de graisses.', att: 'Un peu gras : attention aux frites et au fromage.' }
    };
    res.forEach(r => box.appendChild(SZ.el('div', { class: 'as-f-ligne ' + r.st }, [SZ.sprite(r.C.ico, 46), SZ.el('div', null, [SZ.el('b', { text: r.C.nom }), SZ.el('p', { text: expl[r.C.k][r.st] })]), SZ.el('span', { html: { ok: ICO_OK, att: ICO_ATT, non: ICO_X }[r.st] })])));
    rates.forEach(A => {
      const T = typeCuisson(A), cru = A.cuisson < T.ok[0];
      box.appendChild(SZ.el('div', { class: 'explication attention', html: `<span class="ico">${cru ? '🦠' : '🔥'}</span><div><b>${SZ.ITEMS[A.id].nom} ${cru ? 'pas assez cuit' : 'trop cuit'} (${T.etapes[A.cuisson].toLowerCase()})</b><p>${T.conseil}</p></div>` }));
    });
    box.appendChild(SZ.el('div', { class: 'explication bien', html: '<span class="ico">🍽️</span><div><b>À retenir</b><p>La moitié de l\'assiette en légumes et fruits, un quart de féculents, un quart de protéines, de l\'eau pour boire… et le dessert sucré de temps en temps.</p></div>' }));
    SZ.modale({ ruban: et === 3 ? 'Assiette parfaite !' : 'Le bilan de Chou\'zy', titre: null, contenu: box, largeur: 940, fermable: false,
      actions: [{ texte: 'Nouveau repas', classe: 'vert', ico: 'recommencer', fn: () => SZ.ouvrir('assiette') }, { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }] });
  }

  /* ---------------- boucle : humeur animée ---------------- */
  function boucle(dt, t) {
    if (!S) return;
    S.humeurAff += (S.humeur - S.humeurAff) * Math.min(1, dt * 3);
    const h = S.humeurAff;
    S.barreH.style.width = (8 + h * 92) + '%';
    S.barreH.style.background = h > .7 ? 'linear-gradient(#9BE07F,#6DBF5B)' : h > .4 ? 'linear-gradient(#FFE07A,#F2C13A)' : 'linear-gradient(#FF8A8A,#E5484D)';
    const v = h > .7 ? 'joie' : h > .4 ? 'bof' : 'triste';
    if (S.visage.dataset.v !== v) { S.visage.dataset.v = v; S.visage.innerHTML = `<svg viewBox="0 0 60 60">${VISAGES[v]}</svg>`; S.visage.animate([{ transform: 'scale(1.4) rotate(-15deg)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
    S.visage.style.transform = `rotate(${Math.sin(t * 3) * (h > .7 ? 8 : 3)}deg)`;
    /* les aliments posés respirent un peu */
    S.plat.forEach((A, i) => { if (A.el.getAnimations().length) return; A.el.style.transform = `translateY(${Math.sin(t * 2 + i) * 1.5}px)`; });
  }
})(window.SZ);
