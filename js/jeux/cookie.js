/* ==========================================================
   Shou'zy Games — idée 4 : Mon cookie créatif
   L'enfant prépare sa pâte (goût + texture plus ou moins liquide), puis dessine
   la forme de son cookie avec la pâte. À la cuisson, la texture compte :
   trop liquide, ça coule et la forme disparaît ; trop ferme, ça craque.
   À la fin : la fiche recette + le gabarit à imprimer pour le refaire pour de vrai.
   ========================================================== */
(function (SZ) {
  'use strict';

  const GOUTS = [
    { id: 'fraise', pep: '#C93A4E', nom: 'Fraise', cru: '#F591A3', bord: '#D8657C', clair: '#FFC9D2', cuit: '#E7A27F', ajout: '2 cuillères à soupe de fraises séchées en petits morceaux' },
    { id: 'chocolat', pep: '#3A1E10', nom: 'Chocolat', cru: '#8E5B3C', bord: '#5B341F', clair: '#B98564', cuit: '#6E4027', ajout: '100 g de pépites de chocolat' },
    { id: 'vanille', nom: 'Vanille', cru: '#F6E0A6', bord: '#D2A85E', clair: '#FFF4D2', cuit: '#E5B56E', ajout: '1 cuillère à café d\'extrait de vanille' },
    { id: 'myrtille', pep: '#4B3F9A', nom: 'Myrtille', cru: '#A796DD', bord: '#6E5BB0', clair: '#D6CCF5', cuit: '#B88E86', ajout: '60 g de myrtilles séchées' },
    { id: 'citron', nom: 'Citron', cru: '#F8E47E', bord: '#D2B33A', clair: '#FFF6BE', cuit: '#E8BC62', ajout: 'le zeste râpé d\'un citron' },
    { id: 'caramel', pep: '#8A4E1C', nom: 'Caramel', cru: '#DDA460', bord: '#A96B2C', clair: '#F6CF99', cuit: '#C4833F', ajout: '60 g de petits morceaux de caramel' }
  ];
  /* formes d'exemple, dans une boîte 100 × 100 */
  const FORMES = [
    { id: 'etoile', nom: 'Étoile', d: 'M50 5 L62 35 L95 37 L69 58 L78 92 L50 73 L22 92 L31 58 L5 37 L38 35 Z' },
    { id: 'sapin', nom: 'Sapin', d: 'M50 4 L71 30 L61 30 L82 55 L68 55 L90 81 L57 81 L57 96 L43 96 L43 81 L10 81 L32 55 L18 55 L39 30 L29 30 Z' },
    { id: 'bonhomme', nom: 'Petit soldat', d: 'M36 19 A14 14 0 1 0 64 19 A14 14 0 1 0 36 19 Z M36 33 H64 L87 43 A7 7 0 0 1 83 56 L66 51 L66 65 L78 88 A7 7 0 0 1 66 95 L50 73 L34 95 A7 7 0 0 1 22 88 L34 65 L34 51 L17 56 A7 7 0 0 1 13 43 Z' },
    { id: 'coeur', nom: 'Cœur', d: 'M50 90 C20 70 6 53 6 34 C6 18 18 8 32 8 C40 8 46 12 50 20 C54 12 60 8 68 8 C82 8 94 18 94 34 C94 53 80 70 50 90 Z' },
    { id: 'chat', nom: 'Chat', d: 'M14 40 L16 7 L38 25 C46 22 54 22 62 25 L84 7 L86 40 C92 50 92 64 86 74 C78 88 64 94 50 94 C36 94 22 88 14 74 C8 64 8 50 14 40 Z' }
  ];
  const IDEAL = [.38, .66];          // texture : 0 = très liquide, 1 = très ferme
  const CW = 768, CH = 488;          // toile de dessin
  let S = null;

  const ICO_TACHE = '<svg viewBox="0 0 48 48"><path d="M24 5c6 0 7 7 12 7s9-1 9 4-6 6-5 10 7 8 2 12-8-1-11 2-4 9-9 8-3-7-8-8-10 5-12-1 5-8 3-12-8-5-4-10 8 0 11-3S18 5 24 5z" fill="#F07C8C" stroke="#B84A5C" stroke-width="3" stroke-linejoin="round"/></svg>';
  const ICO_GOUTTE = '<svg viewBox="0 0 48 48"><path d="M24 4C18 14 10 22 10 31a14 14 0 0 0 28 0C38 22 30 14 24 4z" fill="#FFC23D" stroke="#C47E12" stroke-width="3"/></svg>';

  SZ.enregistrer('cookie', {
    ouvrir(root) {
      S = { root, gout: GOUTS[0], forme: FORMES[0], tex: .5, outil: 'pate', traits: [], trait: null, timers: [], phase: 'dessin', vus: {}, dirty: true, cuisson: 0 };
      root.appendChild(SZ.fond('cookie'));
      /* décor vivant visible au-dessus des panneaux */
      SZ.Deco.plante(root, 'plante', 1196, 70, 96, { z: 3 });
      SZ.Deco.objet(root, 'bocal', 1322, 96, 72, { z: 3, son: 'craque', titre: 'Le bocal à pépites', fx: (x, y) => SZ.fx.eclaboussure(x, y, ['#5B2C19', '#8E5B3C', '#F4D9A8'], 10) });

      root.appendChild(SZ.titreJeu('Mon Cookie Créatif'));
      root.appendChild(SZ.boutonRond('maison', 1490, 30, () => SZ.retourHub()));
      /* Chou'zy passe la tête au-dessus du panneau, comme sur la maquette */
      S.masc = new SZ.Mascotte(root, { x: 440, y: -6, taille: 270, z: 6 });
      S.masc.el.addEventListener('pointerdown', () => setTimeout(conseil, 350));
      S.bulle = SZ.el('div', { class: 'ck-bulle' }, [SZ.el('b'), SZ.el('span')]);
      root.appendChild(S.bulle);
      parler('Crée ta pâte…', 'et dessine la forme de ton cookie !');

      construireGauche(root);
      construireDroite(root);
      S.stop = SZ.chaqueImage(boucle);
      choisirGout(GOUTS[0], true); choisirForme(FORMES[0], true); majTexture(true);
    },
    fermer() {
      if (!S) return;
      S.timers.forEach(clearTimeout); S.stop && S.stop();
      window.removeEventListener('pointerup', S.finTraitGlobal);
      S.masc && S.masc.detruire();
      S = null;
    }
  });
  SZ._cookie = { get S() { return S; }, valider: () => valider() };
  const plus = (f, ms) => { const t = setTimeout(f, ms); S && S.timers.push(t); return t; };

  function parler(titre, sous) {
    const b = S.bulle;
    b.firstChild.innerHTML = titre; b.lastChild.innerHTML = sous || '';
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }

  /* ---------------- panneau de gauche : goût, forme, pâte ---------------- */
  function construireGauche(root) {
    const P = SZ.el('div', { class: 'panneau creme ck-gauche' });
    P.append(SZ.el('h3', { class: 'ck-titre', html: ICO_GOUTTE + 'Choisis ton goût' }));
    const gG = SZ.el('div', { class: 'ck-gouts' });
    S.tGouts = GOUTS.map(G => {
      const t = SZ.el('button', { class: 'ck-tuile', 'aria-label': G.nom }, [SZ.sprite(G.id, 62), SZ.el('span', { text: G.nom }), SZ.el('i', { class: 'ck-coche', html: SZ.ICO.ok })]);
      t.onclick = () => choisirGout(G);
      gG.appendChild(t); return t;
    });
    P.append(gG);
    P.append(SZ.el('h3', { class: 'ck-titre', html: '<span class="ck-mini-cookie"></span>Choisis ta forme <small>(exemple)</small>' }));
    const gF = SZ.el('div', { class: 'ck-formes' });
    S.tFormes = FORMES.map(F => {
      const t = SZ.el('button', { class: 'ck-forme', 'aria-label': F.nom, title: F.nom, html: `<svg viewBox="-6 -6 112 112"><path d="${F.d}" fill="#F8D9A6" stroke="#E0A86A" stroke-width="5" stroke-linejoin="round"/></svg>` }, SZ.el('i', { class: 'ck-coche', html: SZ.ICO.ok }));
      t.onclick = () => choisirForme(F);
      gF.appendChild(t); return t;
    });
    P.append(gF);
    /* la pâte : une boule vivante + la texture à régler */
    const pate = SZ.el('div', { class: 'ck-pate' });
    S.blob = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    S.blob.setAttribute('viewBox', '-70 -60 140 120'); S.blob.classList.add('ck-blob');
    S.blob.innerHTML = '<path class="b-bord"/><path class="b-pate"/><path class="b-reflet" fill="none" stroke-linecap="round" stroke-width="7"/><g class="b-gouttes"></g><g class="b-fissures" fill="none" stroke-width="3" stroke-linecap="round"></g>';
    S.blob.addEventListener('pointerdown', () => { S.blobR.impulsion(-6); SZ.son.boing(); SZ.fx.eclaboussure(SZ.centre(S.blob).x, SZ.centre(S.blob).y, [S.gout.cru, S.gout.clair], 8); });
    S.blobR = new SZ.Ressort(0, 160, 7);
    const info = SZ.el('div', { class: 'ck-pate-info' }, [SZ.el('small', { text: 'Ta pâte :' }), S.nomPate = SZ.el('b'), S.etatPate = SZ.el('em')]);
    const lait = SZ.el('button', { class: 'ck-dose', title: 'Ajouter du lait (plus liquide)', 'aria-label': 'Ajouter du lait' }, [SZ.sprite('lait', 40), SZ.el('span', { text: '+ lait' })]);
    const farine = SZ.el('button', { class: 'ck-dose', title: 'Ajouter de la farine (plus ferme)', 'aria-label': 'Ajouter de la farine' }, [SZ.sprite('farine', 40), SZ.el('span', { text: '+ farine' })]);
    lait.onclick = () => doser(-1, lait); farine.onclick = () => doser(1, farine);
    S.jauge = SZ.el('div', { class: 'ck-jauge' }, [SZ.el('div', { class: 'zone', style: { left: IDEAL[0] * 100 + '%', width: (IDEAL[1] - IDEAL[0]) * 100 + '%' } }), SZ.el('i'), SZ.el('span', { class: 'g', text: 'liquide' }), SZ.el('span', { class: 'd', text: 'ferme' })]);
    pate.append(S.blob, info, SZ.el('div', { class: 'ck-texture' }, [lait, S.jauge, farine]));
    P.append(pate);
    root.appendChild(P);
  }

  function choisirGout(G, silencieux) {
    S.gout = G; S.dirty = true;
    S.tGouts.forEach((t, i) => t.classList.toggle('choisi', GOUTS[i] === G));
    S.nomPate.textContent = G.nom; S.nomPate.style.color = G.bord;
    if (silencieux) return;
    SZ.son.pop();
    const t = S.tGouts[GOUTS.indexOf(G)], c = SZ.centre(t);
    SZ.fx.eclaboussure(c.x, c.y, [G.cru, G.clair, '#FFFFFF'], 12);
    S.blobR.impulsion(-8);
    S.masc.expression('coeur', 'rire'); plus(() => S && S.masc.repos(), 900);
    const astuce = { fraise: 'La fraise colore la pâte en rose tout naturellement.', chocolat: 'Le cacao rend la pâte plus sèche : il faut parfois un peu plus de liquide.', vanille: 'La vanille parfume sans changer la texture de la pâte.', myrtille: 'Les myrtilles séchées gardent leur goût sans mouiller la pâte.', citron: 'On râpe seulement le jaune du citron : le blanc est amer.', caramel: 'Le caramel fond dans le four et fait des petites taches dorées.' }[G.id];
    parler('Goût ' + G.nom.toLowerCase() + ' !', astuce);
  }
  function choisirForme(F, silencieux) {
    S.forme = F; S.dirty = true; S.guide = new Path2D(); S.guideT = 0;
    const m = new DOMMatrix().translate(CW / 2 - 210, CH / 2 - 210).scale(4.2);
    S.guide.addPath(new Path2D(F.d), m);
    S.tFormes.forEach((t, i) => t.classList.toggle('choisi', FORMES[i] === F));
    calculerGuide();
    if (silencieux) return;
    SZ.son.clic();
    const t = S.tFormes[FORMES.indexOf(F)];
    t.animate([{ transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.6,.4,1)' });
    parler('Forme : ' + F.nom.toLowerCase(), 'Suis les pointillés avec ta pâte… ou invente ta forme !');
  }

  /* texture de la pâte */
  function doser(sens, btn) {
    if (S.phase !== 'dessin') return;
    S.tex = SZ.clamp(S.tex + sens * .1, 0, 1);
    const c = SZ.centre(btn);
    if (sens < 0) { SZ.son.glouglou(); SZ.fx.gouttes(c.x, c.y - 20, 10, ['#FFFFFF', '#EAF6FF']); }
    else { SZ.son.pschitt(); SZ.fx.farine(c.x, c.y - 20, 22); }
    btn.animate([{ transform: 'translateY(4px) scale(.92)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    S.blobR.impulsion(sens < 0 ? -14 : 8);
    majTexture();
  }
  function etatTexture() { return S.tex < IDEAL[0] ? 'liquide' : S.tex > IDEAL[1] ? 'ferme' : 'parfaite'; }
  function majTexture(silencieux) {
    const e = etatTexture();
    S.jauge.querySelector('i').style.left = (S.tex * 100) + '%';
    S.etatPate.textContent = { liquide: S.tex < .2 ? 'Beaucoup trop liquide' : 'Trop liquide', ferme: S.tex > .85 ? 'Beaucoup trop ferme' : 'Trop ferme', parfaite: 'Texture parfaite' }[e];
    S.etatPate.className = e;
    S.dirty = true;
    if (silencieux) return;
    if (e === 'liquide') { S.masc.expression('surpris', 'o'); parler('Oups, elle coule !', 'Trop de <b>liquide</b> : ton cookie va s\'étaler et perdre sa forme. Ajoute un peu de farine.'); }
    else if (e === 'ferme') { S.masc.expression('plisse', 'vague'); parler('Elle craque !', 'Trop de <b>farine</b> : la pâte est sèche et le cookie sera friable. Un peu de lait ?'); }
    else { S.masc.expression('joie', 'rire'); S.masc.sauter(.5); parler('Pâte parfaite !', 'Elle ne colle plus aux doigts : c\'est comme ça qu\'on sait qu\'elle est prête.'); }
    plus(() => S && S.masc.repos(), 1300);
  }

  /* ---------------- panneau de droite : la planche à dessin ---------------- */
  function construireDroite(root) {
    const P = SZ.el('div', { class: 'panneau ck-droite' });
    const planche = SZ.el('div', { class: 'ck-planche' });
    S.toile = SZ.el('canvas', { width: CW, height: CH, class: 'ck-toile' });
    S.ctx = S.toile.getContext('2d');
    S.masque = document.createElement('canvas'); S.masque.width = CW; S.masque.height = CH;
    S.deco = document.createElement('canvas'); S.deco.width = CW; S.deco.height = CH;
    S.tmp = document.createElement('canvas'); S.tmp.width = CW; S.tmp.height = CH;
    S.tmp2 = document.createElement('canvas'); S.tmp2.width = CW; S.tmp2.height = CH;
    planche.append(S.toile);
    /* miettes de farine sur la planche (décor) */
    for (let i = 0; i < 9; i++) planche.appendChild(SZ.el('i', { class: 'ck-miette', style: { left: SZ.rand(4, 94) + '%', top: SZ.rand(6, 90) + '%', transform: `rotate(${SZ.rand(0, 180)}deg)` } }));
    S.toile.addEventListener('pointerdown', debutTrait);
    S.toile.addEventListener('pointermove', suiteTrait);
    window.addEventListener('pointerup', finTrait);
    S.finTraitGlobal = finTrait;
    P.append(planche);
    /* outils */
    const outils = SZ.el('div', { class: 'ck-outils' });
    const defs = [['pate', ICO_TACHE, 'La pâte'], ['deco', SZ.ICO.pinceau, 'Le glaçage (décor)'], ['gomme', SZ.ICO.gomme, 'La gomme'], ['annuler', SZ.ICO.retour, 'Annuler']];
    S.tOutils = {};
    defs.forEach(([id, ico, titre]) => {
      const b = SZ.el('button', { class: 'ck-outil', html: ico, title: titre, 'aria-label': titre });
      b.onclick = () => {
        SZ.son.clic();
        b.animate([{ transform: 'scale(.86) rotate(-10deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
        if (id === 'annuler') return annuler();
        S.outil = id; Object.entries(S.tOutils).forEach(([k, e]) => e.classList.toggle('actif', k === id));
        if (id === 'deco') parler('Le glaçage', 'Décore ton cookie : le glaçage ne tient que sur la pâte !');
      };
      outils.appendChild(b); S.tOutils[id] = b;
    });
    S.tOutils.pate.classList.add('actif');
    P.append(outils);
    const reinit = SZ.el('button', { class: 'btn-rouge creme petit ck-reinit', html: SZ.ICO.recommencer + '<span>Réinitialiser</span>' });
    reinit.onclick = () => { if (S.phase !== 'dessin') return; SZ.son.whoosh(); S.traits = []; S.dirty = true; const c = SZ.centre(S.toile); SZ.fx.farine(c.x, c.y, 40); };
    S.btnValider = SZ.el('button', { class: 'btn-rouge ck-valider', html: SZ.ICO.ok + '<span>Valider ma création !</span>' });
    S.btnValider.onclick = valider;
    P.append(reinit, S.btnValider);
    root.appendChild(P);
  }

  function pointToile(e) {
    const r = S.toile.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * CW, y: (e.clientY - r.top) / r.height * CH, t: performance.now() / 1000 };
  }
  function debutTrait(e) {
    if (S.phase !== 'dessin') return;
    e.preventDefault();
    try { S.toile.setPointerCapture(e.pointerId); } catch (_) { }
    const p = pointToile(e);
    S.trait = { type: S.outil, pts: [p], t0: p.t, graine: Math.random() * 1000, tex: S.tex };
    S.traits.push(S.trait); S.dirty = true;
    if (S.outil === 'pate') { SZ.son.plop(); if (S.tex < IDEAL[0]) SZ.son.splash(); }
    if (S.outil === 'gomme') SZ.son.whoosh();
  }
  function suiteTrait(e) {
    if (!S || !S.trait) return;
    const p = pointToile(e), q = S.trait.pts[S.trait.pts.length - 1];
    if (Math.hypot(p.x - q.x, p.y - q.y) < 4) return;
    S.trait.pts.push(p); S.dirty = true;
    const sc = SZ.versScene(e.clientX, e.clientY);
    if (S.trait.type === 'pate' && Math.random() < .12) {
      if (S.tex > IDEAL[1]) { SZ.fx.eclats(sc.x, sc.y, 2, S.gout.bord); if (Math.random() < .3) SZ.son.craque(); }
      else SZ.fx.eclaboussure(sc.x, sc.y, [S.gout.cru, S.gout.clair], 2);
    }
    if (S.trait.type === 'deco' && Math.random() < .1) SZ.fx.etoiles(sc.x, sc.y, 1, 120);
  }
  function finTrait() {
    if (!S || !S.trait) return;
    const T = S.trait; S.trait = null;
    if (T.type === 'pate' && T.pts.length) {
      const st = etatTexture();
      if (st !== 'parfaite' && !S.vus[st]) { S.vus[st] = 1; majTexture(); }
      if (st === 'liquide') plus(() => { if (!S) return; const r = S.toile.getBoundingClientRect(), p = T.pts[T.pts.length - 1], sc = SZ.versScene(r.left + p.x / CW * r.width, r.top + p.y / CH * r.height); SZ.fx.gouttes(sc.x, sc.y + 20, 5, [S.gout.cru, S.gout.clair], 140); }, 300);
    }
  }
  function annuler() {
    if (S.phase !== 'dessin') return;
    if (!S.traits.length) { SZ.son.faux(); return; }
    S.traits.pop(); S.dirty = true; SZ.son.whoosh();
  }

  /* largeur d'un trait de pâte : une pâte liquide continue de s'étaler */
  function largeur(T, now) {
    if (T.type === 'gomme') return 54;
    if (T.type === 'deco') return 9;
    const base = 40 + (1 - T.tex) * 10;
    const etale = T.tex < IDEAL[0] ? (IDEAL[0] - T.tex) * 3.2 : 0;
    const k = Math.min(1, (now - T.t0) / 1.4);
    const four = S.phase === 'four' ? S.cuisson * (T.tex < IDEAL[0] ? .9 : .12) : 0;
    return base * (1 + etale * SZ.ease.outCubic(k) + four);
  }
  function traitVers(ctx, T, w) {
    const P = T.pts;
    ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y);
    if (P.length === 1) ctx.lineTo(P[0].x + .1, P[0].y);
    for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2);
    if (P.length > 1) ctx.lineTo(P[P.length - 1].x, P[P.length - 1].y);
    ctx.stroke();
  }
  /* copie teintée du masque */
  function teinte(dst, src, coul, dx = 0, dy = 0) {
    const c = dst.getContext('2d');
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, CW, CH);
    c.drawImage(src, dx, dy);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = coul; c.fillRect(0, 0, CW, CH);
    c.globalCompositeOperation = 'source-over';
    return dst;
  }
  function melange(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(SZ.lerp(pa >> 16, pb >> 16, t)), g = Math.round(SZ.lerp((pa >> 8) & 255, (pb >> 8) & 255, t)), bl = Math.round(SZ.lerp(pa & 255, pb & 255, t));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }

  function rendre(now, t) {
    const ctx = S.ctx, M = S.masque.getContext('2d'), D = S.deco.getContext('2d');
    M.clearRect(0, 0, CW, CH); D.clearRect(0, 0, CW, CH);
    M.strokeStyle = '#fff'; D.strokeStyle = '#FFFDF7';
    for (const T of S.traits) {
      const w = largeur(T, now);
      if (T.type === 'pate') { M.globalCompositeOperation = 'source-over'; traitVers(M, T, w); }
      else if (T.type === 'gomme') { M.globalCompositeOperation = 'destination-out'; traitVers(M, T, w); D.globalCompositeOperation = 'destination-out'; traitVers(D, T, w); D.globalCompositeOperation = 'source-over'; }
      else { D.globalCompositeOperation = 'source-over'; traitVers(D, T, w); }
    }
    M.globalCompositeOperation = 'source-over';
    D.globalCompositeOperation = 'destination-in'; D.drawImage(S.masque, 0, 0); D.globalCompositeOperation = 'source-over';

    ctx.clearRect(0, 0, CW, CH);
    /* le guide en pointillés qui « marche » */
    if (S.phase === 'dessin') {
      ctx.save();
      ctx.fillStyle = 'rgba(245, 170, 160, .13)'; ctx.fill(S.guide);
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 30;
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(214, 128, 118, .55)'; ctx.lineJoin = 'round'; ctx.stroke(S.guide);
      ctx.restore();
    }
    const G = S.gout, k = S.phase === 'dessin' ? 0 : S.cuisson;
    const coul = melange(G.cru, G.cuit, k), bord = melange(G.bord, '#8A4E25', k * .7), clair = melange(G.clair, '#F7D7A0', k);
    /* ombre portée, contour, pâte, reflet brillant (pâte crue) */
    ctx.globalAlpha = .22; ctx.drawImage(teinte(S.tmp, S.masque, '#6B3A22'), 0, 7); ctx.globalAlpha = 1;
    teinte(S.tmp, S.masque, bord);
    for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, 3], [-3, 3], [3, -3]]) ctx.drawImage(S.tmp, dx, dy);
    ctx.drawImage(teinte(S.tmp, S.masque, coul), 0, 0);
    /* bande sombre en bas à droite (volume) */
    teinte(S.tmp, S.masque, bord);
    let c2 = S.tmp.getContext('2d'); c2.globalCompositeOperation = 'destination-out'; c2.drawImage(S.masque, -5, -7); c2.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = .45; ctx.drawImage(S.tmp, 0, 0);
    /* reflet en haut à gauche : la pâte crue brille, la pâte cuite est mate */
    teinte(S.tmp, S.masque, clair);
    c2 = S.tmp.getContext('2d'); c2.globalCompositeOperation = 'destination-out'; c2.drawImage(S.masque, 7, 9); c2.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = .85 * (1 - k * .7); ctx.drawImage(S.tmp, 0, 0); ctx.globalAlpha = 1;
    /* pâte trop ferme : fissures */
    const tmp2 = S.tmp2.getContext('2d'); tmp2.clearRect(0, 0, CW, CH);
    tmp2.strokeStyle = bord; tmp2.lineWidth = 2.5; tmp2.lineCap = 'round';
    let fiss = false;
    for (const T of S.traits) {
      if (T.type !== 'pate' || T.tex <= IDEAL[1]) continue;
      fiss = true;
      const n = Math.ceil((T.tex - IDEAL[1]) * 14 * (1 + k)), w = largeur(T, now);
      let g = T.graine;
      const r = () => { g = (g * 9301 + 49297) % 233280; return g / 233280; };
      for (let j = 0; j < T.pts.length; j += Math.max(1, Math.floor(6 / n))) {
        if (r() > .55) continue;
        const p = T.pts[j]; let x = p.x + (r() - .5) * w * .6, y = p.y + (r() - .5) * w * .6;
        tmp2.beginPath(); tmp2.moveTo(x, y);
        for (let s = 0; s < 3; s++) { x += (r() - .5) * 16; y += (r() - .5) * 16; tmp2.lineTo(x, y); }
        tmp2.stroke();
      }
    }
    if (fiss) { tmp2.globalCompositeOperation = 'destination-in'; tmp2.drawImage(S.masque, 0, 0); tmp2.globalCompositeOperation = 'source-over'; ctx.drawImage(S.tmp2, 0, 0); }
    /* pépites / morceaux dans la pâte */
    if (G.pep) {
      if (!S.pepites) S.pepites = Array.from({ length: 260 }, () => [Math.random() * CW, Math.random() * CH, 4 + Math.random() * 4, Math.random() * 3]);
      tmp2.clearRect(0, 0, CW, CH); tmp2.fillStyle = G.pep;
      for (const [x, y, r, a] of S.pepites) { tmp2.beginPath(); tmp2.ellipse(x, y, r, r * .75, a, 0, Math.PI * 2); tmp2.fill(); }
      tmp2.globalCompositeOperation = 'destination-in'; tmp2.drawImage(S.masque, 0, 0); tmp2.globalCompositeOperation = 'source-over';
      ctx.drawImage(S.tmp2, 0, 0);
    }
    /* glaçage par-dessus */
    ctx.globalAlpha = .3; ctx.drawImage(teinte(S.tmp, S.deco, '#7A4A2E'), 1, 3); ctx.globalAlpha = 1;
    ctx.drawImage(S.deco, 0, 0);
  }

  function boucle(dt, t) {
    if (!S) return;
    const now = performance.now() / 1000;
    /* la pâte liquide continue de couler un moment après le trait */
    const coule = S.traits.some(T => T.type === 'pate' && T.tex < IDEAL[0] && now - T.t0 < 1.6);
    if (S.dirty || coule || S.phase !== 'resultat') { rendre(now, t); S.dirty = false; }
    animerBlob(dt, t);
  }

  /* la boule de pâte : molle, elle s'affaisse et goutte ; ferme, elle est bosselée et fendue */
  function animerBlob(dt, t) {
    const r = S.blobR.pas(dt), liq = SZ.clamp((IDEAL[0] + .12 - S.tex) / .5, 0, 1), fer = SZ.clamp((S.tex - IDEAL[1] + .1) / .4, 0, 1);
    const pts = [];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      let R = 42 + Math.sin(a * 3 + t * (1.5 + liq * 2)) * (2 + liq * 3) + Math.sin(a * 5 - t * 1.3) * (fer * 5) + r * (Math.sin(a) > 0 ? .4 : -.2);
      let x = Math.cos(a) * R * (1 + liq * .35), y = Math.sin(a) * R * (1 - liq * .35);
      if (Math.sin(a) > 0) y += liq * 8;                       // s'affaisse
      if (fer > 0 && i % 3 === 0) R *= 1 - fer * .08;
      pts.push([x, y - r * .6]);
    }
    const d = 'M' + pts.map((p, i) => { const q = pts[(i + 1) % N]; return `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }).reduce((acc, m, i) => acc + (i ? ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m}` : m), '') + ` Q${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ${((pts[0][0] + pts[1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[1][1]) / 2).toFixed(1)}Z`;
    const B = S.blob;
    B.querySelector('.b-bord').setAttribute('d', d); B.querySelector('.b-bord').setAttribute('fill', S.gout.bord); B.querySelector('.b-bord').setAttribute('transform', 'translate(0 5)');
    B.querySelector('.b-pate').setAttribute('d', d); B.querySelector('.b-pate').setAttribute('fill', S.gout.cru);
    const rf = B.querySelector('.b-reflet'); rf.setAttribute('d', `M${-26 * (1 + liq * .3)} ${-14 + liq * 6} Q-14 ${-28 + liq * 8} 4 ${-27 + liq * 8}`); rf.setAttribute('stroke', S.gout.clair); rf.setAttribute('opacity', 1 - fer * .6);
    /* gouttes qui tombent si liquide */
    const gG = B.querySelector('.b-gouttes');
    if (liq > .05) {
      const ph = (t * .8) % 1;
      gG.innerHTML = `<ellipse cx="-30" cy="${46 + ph * 12}" rx="${6 * liq + 2}" ry="${7 * liq + 2}" fill="${S.gout.cru}" opacity="${1 - ph}"/><ellipse cx="34" cy="${44 + ((ph + .5) % 1) * 12}" rx="${5 * liq + 2}" ry="${6 * liq + 2}" fill="${S.gout.cru}" opacity="${1 - (ph + .5) % 1}"/>`;
    } else gG.innerHTML = '';
    const gF = B.querySelector('.b-fissures');
    gF.setAttribute('stroke', S.gout.bord);
    gF.innerHTML = fer > .3 ? '<path d="M-20 -6 l7 6 -4 6 6 5"/><path d="M14 4 l-5 7 6 4"/><path d="M2 -22 l4 7 -5 4"/>' : '';
    gF.setAttribute('opacity', SZ.clamp((fer - .3) * 2, 0, 1));
  }

  /* ---------------- évaluation ---------------- */
  function calculerGuide() {
    const n = 96, m = 61, c = document.createElement('canvas'); c.width = n; c.height = m;
    const x = c.getContext('2d'); x.scale(n / CW, m / CH); x.fillStyle = '#000'; x.fill(S.guide);
    const d = x.getImageData(0, 0, n, m).data; S.gGrille = new Uint8Array(n * m);
    for (let i = 0; i < n * m; i++) S.gGrille[i] = d[i * 4 + 3] > 120 ? 1 : 0;
  }
  function mesurer() {
    const n = 96, m = 61, c = document.createElement('canvas'); c.width = n; c.height = m;
    const x = c.getContext('2d'); x.drawImage(S.masque, 0, 0, n, m);
    const d = x.getImageData(0, 0, n, m).data;
    let G = 0, Mt = 0, I = 0;
    for (let i = 0; i < n * m; i++) { const a = d[i * 4 + 3] > 120 ? 1 : 0, g = S.gGrille[i]; G += g; Mt += a; I += a & g; }
    return { couvre: G ? I / G : 0, deborde: Mt ? (Mt - I) / Mt : 1, aire: Mt / (n * m) };
  }

  function conseil() {
    if (!S || S.phase !== 'dessin') return;
    const e = etatTexture();
    if (e !== 'parfaite') return majTexture();
    if (!S.traits.length) return parler('À toi de jouer !', 'Choisis la <b>pâte</b> et dessine sur la planche en suivant les pointillés.');
    const m = mesurer();
    if (m.couvre < .6) parler('Encore un peu !', 'Remplis bien toute la forme avec ta pâte.');
    else if (m.deborde > .35) parler('Ça déborde !', 'Utilise la <b>gomme</b> pour nettoyer autour de la forme.');
    else parler('Super forme !', 'Ajoute du <b>glaçage</b> avec le pinceau, puis valide ta création.');
  }

  async function valider() {
    if (!S || S.phase !== 'dessin') return;
    const m = mesurer();
    if (m.aire < .02) { SZ.son.faux(); SZ.secouer(S.toile); S.masc.expression('triste', 'triste'); plus(() => S && S.masc.repos(), 1200); return parler('La planche est vide !', 'Dessine d\'abord ton cookie avec la <b>pâte</b>.'); }
    S.phase = 'four'; S.btnValider.disabled = true;
    const tex = etatTexture();
    S.res = { m, tex };
    /* la planche part au four : lueur orange, le cookie dore, la pâte liquide s'étale */
    const planche = S.toile.parentElement;
    planche.classList.add('au-four');
    parler('Au four !', '180 °C, 10 minutes… regarde ce qui se passe.');
    SZ.son.four();
    S.masc.expression('ouvert', 'o');
    const c = SZ.centre(S.toile);
    await SZ.tween(2600, (e) => { if (!S) return; S.cuisson = e; if (Math.random() < .25) SZ.fx.vapeur(c.x + SZ.rand(-200, 200), c.y + SZ.rand(-80, 80), 1); });
    if (!S) return;
    if (tex === 'liquide') { SZ.son.splash(); parler('Il s\'est étalé…', 'La pâte trop liquide a coulé dans le four : la forme a disparu.'); }
    else if (tex === 'ferme') { SZ.son.craque(); SZ.fx.eclats(c.x, c.y, 18, S.gout.cuit); parler('Il a craqué…', 'La pâte trop sèche s\'est fendue en cuisant.'); }
    else { SZ.son.ding(); SZ.fx.etoiles(c.x, c.y, 16); parler('Doré à point !', 'Il a gardé sa forme : bravo pâtissier !'); }
    planche.classList.remove('au-four');
    S.phase = 'resultat';
    await SZ.attendre(1400);
    if (!S) return;
    /* Chou'zy goûte */
    await S.masc.manger('cookie', c);
    const formeOk = m.couvre >= .65 && m.deborde <= .32;
    const reaction = tex === 'liquide' ? 'liquide' : tex === 'ferme' ? 'friable' : formeOk ? 'parfait' : 'bon';
    await S.masc.reagir(reaction);
    if (!S) return;
    S.masc.repos();
    resultat(formeOk, tex, m);
  }

  function recette(tex) {
    const G = S.gout;
    const farine = Math.round((180 + S.tex * 100) / 10) * 10;
    const l = ['125 g de beurre mou', '100 g de sucre', '1 œuf', `${farine} g de farine`, '1 pincée de sel', G.ajout];
    if (S.tex < IDEAL[0]) l.push('(ta pâte était trop liquide : mets plutôt 220 g de farine)');
    if (S.tex > IDEAL[1]) l.push('(ta pâte était trop ferme : ajoute 1 à 2 cuillères de lait)');
    return l;
  }

  function resultat(formeOk, tex, m) {
    const n = (tex === 'parfaite' ? 2 : 1) + (formeOk ? 1 : 0);
    SZ.save.etoiles('cookie', S.forme.id, n);
    if (n === 3) { SZ.fx.confettis(800, 300, 90); SZ.son.bravo(); }
    const box = SZ.el('div', { class: 'ck-fin' });
    const apercu = SZ.el('img', { class: 'ck-apercu', src: S.toile.toDataURL('image/png'), alt: 'Ton cookie' });
    const expl = {
      parfaite: ['bien', '🍪', 'Texture parfaite', 'Une pâte ni trop liquide ni trop sèche garde sa forme dans le four : c\'est le bon équilibre entre la farine (qui tient) et le liquide (qui lie).'],
      liquide: ['attention', '💧', 'Trop liquide', 'Avec trop de lait ou de beurre fondu, la pâte coule en chauffant et le cookie s\'étale en galette. Il faut plus de farine pour qu\'elle tienne.'],
      ferme: ['attention', '🧱', 'Trop ferme', 'Avec trop de farine, il n\'y a plus assez de liquide pour lier la pâte : elle se fend et le cookie est sec et friable.']
    }[tex];
    const ex = (k, ico, titre, txt) => SZ.el('div', { class: 'explication ' + k, html: `<span class="ico">${ico}</span><div><b>${titre}</b><p>${txt}</p></div>` });
    const gauche = SZ.el('div', { class: 'ck-fin-g' }, [apercu,
      ex(...expl),
      ex(formeOk ? 'bien' : 'attention', '✏️', formeOk ? 'Belle forme !' : 'Forme à retravailler', formeOk ? `Ta pâte remplit bien la forme ${S.forme.nom.toLowerCase()} (${Math.round(m.couvre * 100)} %).` : `Ta pâte couvre ${Math.round(m.couvre * 100)} % de la forme et ${Math.round(m.deborde * 100)} % dépasse : suis bien les pointillés.`)]);
    const fiche = SZ.el('div', { class: 'ck-fiche' }, [
      SZ.el('h3', { text: 'Refais-le pour de vrai !' }),
      SZ.el('p', { class: 'ck-pour', html: `Cookie <b>${S.gout.nom.toLowerCase()}</b> en forme de <b>${S.forme.nom.toLowerCase()}</b> · pour 12 cookies` }),
      SZ.el('ul', null, recette(tex).map(t => SZ.el('li', { text: t }))),
      SZ.el('ol', null, ['Mélange le beurre mou et le sucre.', 'Ajoute l\'œuf, puis la farine petit à petit : la pâte est prête quand elle ne colle plus aux doigts.', 'Ajoute ton goût, étale la pâte sur 1 cm.', 'Imprime ton dessin, découpe-le et pose-le sur la pâte comme gabarit : un adulte découpe autour au couteau.', 'Cuis 10 à 12 min à 180 °C, avec un adulte.'].map(t => SZ.el('li', { text: t })))
    ]);
    box.append(SZ.el('div', { html: SZ.etoilesHTML(n) }), SZ.el('div', { class: 'ck-fin-grille' }, [gauche, fiche]));
    SZ.modale({ ruban: n === 3 ? 'Cookie parfait !' : 'Ton cookie', titre: null, contenu: box, largeur: 1180, fermable: false,
      actions: [
        { texte: 'Imprimer mon gabarit', classe: 'dore', ico: 'livre', garder: true, fn: () => imprimer(apercu.src) },
        { texte: 'Rejouer', classe: 'creme', ico: 'recommencer', fn: () => SZ.ouvrir('cookie') },
        { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }
      ] });
  }

  /* gabarit : le dessin en grand + la recette, à imprimer */
  function imprimer(src) {
    const G = S.gout, F = S.forme;
    const w = window.open('', '_blank');
    if (!w) { SZ.son.faux(); return; }
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Mon cookie ${G.nom} – gabarit</title><style>body{font-family:system-ui,sans-serif;color:#432617;margin:24px}h1{margin:0 0 8px}img{width:100%;max-width:900px;border:3px dashed #D68076;border-radius:16px}li{margin:4px 0}</style></head><body>
      <h1>Mon cookie ${G.nom.toLowerCase()} – forme ${F.nom.toLowerCase()}</h1><p>Découpe le dessin en suivant le bord, pose-le sur la pâte étalée et demande à un adulte de découper autour.</p>
      <img src="${src}" alt="Mon dessin de cookie"><h2>Ingrédients (12 cookies)</h2><ul>${recette(etatTexture()).map(t => `<li>${t}</li>`).join('')}</ul>
      <p>Cuisson : 10 à 12 minutes à 180 °C, avec un adulte.</p><script>onload=()=>print()<\/script></body></html>`);
    w.document.close();
  }
})(window.SZ);
