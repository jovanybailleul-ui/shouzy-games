/* ==========================================================
   Shou'zy Games — idée 1 : l'atelier de Chou'zy (façon atelier d'Adibou)
   Frigo + épicerie → saladier (un geste par famille : on verse, on secoue, on casse, on pose)
   → fouet → moule → four (porte, thermostat, lumière, minuteur) → on sort le gâteau au bon moment
   → démoulage et révélation → décoration → Chou'zy goûte et réagit.
   Tous les visuels (étapes du saladier, du moule, résultats) sont des images Tripo ;
   s'il en manque une, on retombe sur l'image la plus proche, jamais sur un dessin fait main.
   Modes : recette, création libre, contre la montre (recette à mémoriser + chrono).
   ========================================================== */
(function (SZ) {
  'use strict';
  const A = SZ.attendre;
  const IMG = (id) => !!SZ.SPRITES[id];
  const premier = (...ids) => ids.find(IMG) || null;

  /* couleur de chaque ingrédient (gouttes, grains, éclaboussures) */
  const COUL = {
    farine: '#F6EBD3', 'farine-complete': '#D9BE94', avoine: '#E2CC9E', sucre: '#FFFFFF', miel: '#F2B53A', caramel: '#C97A2B', sel: '#F4F4F4',
    oeufs: '#F7D46A', lait: '#FFFDF6', eau: '#BFE3FF', yaourt: '#FFFFFF', beurre: '#FBE38A', huile: '#E9D96B', levure: '#F1E8DA',
    fraise: '#E8434F', myrtille: '#4B4FA8', framboise: '#D8355F', banane: '#F6E17C', pomme: '#E9F0B0', citron: '#FFE45C', compote: '#E3D27D',
    vanille: '#6B4A2B', cannelle: '#A0612E', chocolat: '#5B2C19', noisettes: '#9A6A3C', creme: '#FFFFFF', confiture: '#C42B45', carotte: '#F08A2C',
    piment: '#D3261C', poivre: '#3A3A3A', cornichon: '#6E8E2E', ketchup: '#C8261E',
    cerise: '#B3172E', kiwi: '#8DBF3A', mangue: '#F6B43A', peche: '#F7A26B', 'fromage-blanc': '#FBF8F1', mascarpone: '#FBF3DC', 'lait-amande': '#F3E9D6',
    'citron-vert': '#A9D34A', cacao: '#4A2414', 'noix-coco': '#FAF6EE', amandes: '#C99A64', pepites: '#3B1D10', 'sucre-glace': '#FFFFFF', cassonade: '#C98A4A',
    'sirop-erable': '#B8641E', gingembre: '#E3C27A'
  };
  /* un geste par famille d'ingrédients */
  const GESTE = {
    sel: 'secouer', poivre: 'secouer', cannelle: 'secouer', piment: 'secouer', vanille: 'secouer',
    lait: 'verser', eau: 'verser', huile: 'verser', miel: 'verser', caramel: 'verser', compote: 'verser', yaourt: 'verser', creme: 'verser',
    confiture: 'verser', ketchup: 'verser', farine: 'verser', 'farine-complete': 'verser', sucre: 'verser', levure: 'verser', avoine: 'verser',
    'lait-amande': 'verser', 'fromage-blanc': 'verser', mascarpone: 'verser', cacao: 'verser', cassonade: 'verser', 'sirop-erable': 'verser',
    'sucre-glace': 'secouer', gingembre: 'secouer',
    oeufs: 'casser'
  };
  const POUDRE = ['farine', 'farine-complete', 'sucre', 'levure', 'avoine', 'cacao', 'cassonade', 'sucre-glace'];
  const LIBRE = { id: 'libre', nom: 'Ta création', sprite: 'part-gateau', desc: 'Invente ton propre gâteau !',
    cible: { farine: [2, 3], oeufs: [1, 3], liquide: [0, 2], gras: [1, 2], sucre: [0, 1], levure: [0, 1], sel: [0, 1] },
    requis: [], cuisson: { temp: 'moyen', duree: [46, 74] }, etapes: ['farine', 'oeufs', 'part-gateau'],
    savoir: 'Un gâteau, c\'est toujours la même base : de la farine (le squelette), des œufs (la colle), un liquide, un peu de gras, et de la levure pour gonfler.' };
  const TEMP_ID = { doux: 1, moyen: 2, fort: 3 };
  /* les recettes se débloquent avec les étoiles gagnées (dans l'ordre du carnet) */
  const SEUILS = [0, 0, 0, 2, 4, 6, 8, 10, 13, 16, 19];

  /* le moule de chaque recette, du cru au brûlé (planches Tripo des étapes) */
  const ROND = { cru: 'rond-cru', pale: 'rond-pale', cuit: 'rond-dore', brule: 'rond-brule', plat: 'rond-plat', deborde: 'rond-deborde' };
  const FOUR = {
    'gateau-fruits': Object.assign({}, ROND, { cru: 'rond-cru-fruits', fini: 'rond-fraisier' }),
    'gateau-yaourt': ROND, 'carrot-cake': ROND, libre: ROND,
    'gateau-chocolat': { cru: 'rond-cru-choco', cuit: 'rond-choco-cuit', brule: 'rond-brule', trop: 'rond-choco-fissure', fini: 'rond-choco-glace' },
    muffin: { cru: 'muffin-cru', cuit: 'muffin-cuit', brule: 'muffin-brule' },
    cookie: { cru: 'cookie-cru', cuit: 'cookie-cuit', brule: 'cookie-brule' },
    brownie: { cru: 'brownie-cru', cuit: 'brownie-cuit' },
    'banana-bread': { cru: 'banana-cru', cuit: 'banana-cuit' },
    'tarte-pommes': { cru: 'tarte-cru', cuit: 'tarte-cuit' },
    clafoutis: { cru: 'clafoutis-cru', cuit: 'clafoutis-cuit' },
    madeleines: { cru: 'madeleine-cru', cuit: 'madeleine-cuit' }
  };
  /* icônes Tripo des explications (à la place des emoji) */
  const ICO_DEF = { dur: 'rate-omelette', liquide: 'rate-cru', plat: 'rate-plat', deborde: 'rate-deborde', cru: 'rate-cru', trop_liquide: 'rate-cru', brule: 'rate-brule', sec: 'rate-sec',
    friable: 'rate-friable', omelette: 'rate-omelette', gras: 'rate-gras', sucre: 'sucre', sale: 'sel', fade: 'i-toque', piquant: 'piment', poivre: 'poivre', beurk: 'cornichon', rien: 'saladier' };
  const ICO_BRAVO = { sucreNaturel: 'banane', fruits: 'fraise', arome: 'vanille', complet: 'farine-complete', allege: 'compote', propre: 'savon', deco: 'creme', cacao: 'cacao', cuisineNette: 'eponge' };
  const TOPPINGS = ['fraise', 'myrtille', 'framboise', 'banane', 'creme', 'chocolat', 'noisettes', 'sucre'];

  /* positions dans la scène (1600 × 900) : comme la maquette, Chou'zy au centre derrière le comptoir */
  const L = {
    frigo: { x: 130, y: 330, w: 320 }, four: { x: 1092, y: 306, w: 476 }, placard: { x: 156, y: 126, h: 188 },
    bol: { x: 598, y: 524, w: 292 }, coin: { x: 904, y: 548, w: 190 }, presentoir: { x: 862, y: 452, w: 262 },
    mascotte: { x: 548, y: 216, t: 440 }, pensee: { x: 978, y: 228, w: 124 }
  };

  let S = null; // état de la partie

  function groupe(id) { const d = SZ.ITEMS[id]; return d ? d.g : null; }
  function compter(doses) {
    const g = { farine: 0, oeufs: 0, liquide: 0, gras: 0, sucre: 0, levure: 0, sel: 0, fruit: 0, arome: 0, garniture: 0, piege: 0, sucrant: 0 };
    for (const id in doses) { const k = groupe(id); if (k in g) g[k] += doses[id]; if (SZ.ITEMS[id] && SZ.ITEMS[id].sucrant) g.sucrant += doses[id]; }
    return g;
  }
  const total = (doses) => Object.values(doses).reduce((a, b) => a + b, 0);

  /* ---------- évaluation : pourquoi le gâteau est réussi ou raté ---------- */
  function evaluer(doses, R, cuisson, opts = {}) {
    if (!R) return { def: ['rien'], notes: [], etoiles: 0, bravos: [], g: compter({}) };
    const g = compter(doses), C = R.cible;
    const def = [], notes = [];
    const ajout = (k) => { if (!def.includes(k)) def.push(k); };
    if (!total(doses)) return { def: ['rien'], notes, etoiles: 0, bravos: [], g };
    if (doses.piment) ajout('piquant');
    if (doses.poivre) ajout('poivre');
    if (doses.cornichon || doses.ketchup) ajout('beurk');
    if (g.farine === 0) ajout('liquide');
    else {
      if (g.liquide > C.liquide[1] + 1 || g.liquide > g.farine + 1) ajout('trop_liquide');
      else if (g.farine > C.farine[1] + 1 || (C.liquide[0] > 0 && g.liquide === 0 && !g.oeufs)) ajout('sec');
    }
    if (g.oeufs === 0 && C.oeufs[0] > 0) ajout('friable');
    if (g.oeufs > C.oeufs[1] + 1) ajout('omelette');
    if (g.levure === 0 && C.levure[0] > 0) ajout('plat');
    if (g.levure > C.levure[1] + 1) ajout('deborde');
    if (g.gras > C.gras[1] + 1) ajout('gras');
    if (g.sucre > C.sucre[1] + 1) ajout('sucre');
    if (g.sel >= 2) ajout('sale');
    if (opts.trop) ajout('dur');
    if (!g.sucre && !g.sucrant && !g.fruit && !g.arome && !g.garniture && !def.length) ajout('fade');
    /* cuisson */
    if (cuisson) {
      const [a, b] = R.cuisson.duree, p = cuisson.p, ecart = cuisson.temp - TEMP_ID[R.cuisson.temp];
      if (cuisson.temp === 0 || p < a - 14) ajout('cru');
      else if (p > b + 16) ajout('brule');
      else if (ecart >= 2) ajout('brule');
      else if (ecart <= -2) ajout('cru');
      else {
        if (p < a) notes.push(['i-minuteur', 'Un peu pâle', 'Encore quelques secondes de four et il aurait été bien doré.']);
        if (p > b) notes.push(['i-minuteur', 'Un peu trop cuit', 'Les bords sont foncés : sors-le un peu plus tôt la prochaine fois.']);
        if (ecart === 1) notes.push(['i-thermometre', 'Four un peu trop chaud', `Cette recette se cuit à feu « ${R.cuisson.temp} » : trop chaud, le dessus dore avant que le cœur soit cuit.`]);
        if (ecart === -1) notes.push(['i-thermometre', 'Four un peu trop doux', `Cette recette se cuit à feu « ${R.cuisson.temp} » : trop doux, elle sèche avant de dorer.`]);
      }
    }
    /* objectif de la recette */
    (R.requis || []).forEach(liste => {
      if (!liste.some(id => doses[id])) notes.push(['i-fiche', 'Il manque l\'ingrédient star', `Pour « ${R.nom} », il fallait : ${liste.map(i => SZ.ITEMS[i].nom.toLowerCase()).join(' ou ')}.`]);
    });
    /* doses un peu à côté (sans être un raté) */
    ['farine', 'oeufs', 'gras', 'liquide'].forEach(k => {
      if (!def.length && (g[k] === C[k][1] + 1)) notes.push(['balance', 'Presque !', `Un peu trop de « ${k === 'gras' ? 'beurre / huile' : k} » : la recette en demande ${C[k][0] === C[k][1] ? C[k][0] : C[k][0] + ' à ' + C[k][1]}.`]);
    });
    let et = 3;
    def.forEach(k => { const G = SZ.DEFAUTS[k].grave; et = G >= 3 ? 0 : G === 2 ? Math.min(et, 1) : et - 1; });
    et -= notes.length;
    et = SZ.clamp(et, 0, 3);
    if (!def.length && et === 0) et = 1;
    /* bravos */
    const bravos = [];
    if (g.sucre === 0 && (g.sucrant || g.fruit) && !def.includes('fade')) bravos.push('sucreNaturel');
    if (g.fruit >= 2) bravos.push('fruits');
    if (g.arome) bravos.push('arome');
    if (doses['farine-complete'] || doses.avoine) bravos.push('complet');
    if ((doses.compote || doses.yaourt) && g.gras <= C.gras[1]) bravos.push('allege');
    if (doses.cacao && !doses.chocolat) bravos.push('cacao');
    def.sort((a, b) => SZ.DEFAUTS[b].grave - SZ.DEFAUTS[a].grave);
    return { def, notes, etoiles: et, bravos, g };
  }
  SZ.evaluerGateau = evaluer;

  /* la recette précise d'une fiche : la dose basse de chaque groupe + l'ingrédient star */
  function doseRecette(R) {
    const choix = { farine: 'farine', oeufs: 'oeufs', liquide: (R.requis || []).flat().includes('yaourt') ? 'yaourt' : 'lait', gras: 'beurre', sucre: 'sucre', levure: 'levure' };
    const liste = {};
    Object.keys(choix).forEach(k => { const n = R.cible[k][0]; if (n) liste[choix[k]] = (liste[choix[k]] || 0) + n; });
    (R.requis || []).forEach(l => { if (!l.some(i => liste[i])) liste[l[0]] = (liste[l[0]] || 0) + 1; });
    return liste;
  }

  /* ---------- l'écran ---------- */
  SZ.enregistrer('atelier', {
    ouvrir(root, params) {
      S = { root, mode: params.mode || null, R: null, doses: {}, ordre: [], melange: 0, etat: 'prepa', cuisson: null, timers: [], blobs: [], deco: [], lave: 0 };
      root.appendChild(SZ.fond('atelier'));
      const scene = SZ.el('div', { class: 'scene-atelier' });
      root.appendChild(scene);
      S.scene = scene;

      /* décor vivant : tous les objets des étagères réagissent au toucher */
      SZ.Deco.bocal(scene, { x: 1118, y: 74, w: 92, z: 2 });
      SZ.Deco.plante(scene, 'basilic', 1300, 64, 84, { z: 2 });
      SZ.Deco.objet(scene, 'bocal-pates', 1340, 164, 58, { z: 2, son: 'craque', titre: 'Les pâtes', fx: (x, y) => SZ.fx.eclaboussure(x, y, ['#F2C94C', '#E5484D', '#7BC86C'], 8) });
      SZ.Deco.horloge(scene, { x: 1452, y: 150, w: 96, z: 2 });
      SZ.Deco.lampe(scene, 1176, -30, 96, { id: 'lampe', z: 2 });

      /* ombres de contact sous les grands meubles */
      [[L.frigo.x + 10, L.frigo.y + L.frigo.w * 1.58 - 26, L.frigo.w - 10], [L.four.x + 10, L.four.y + L.four.w * .86 - 24, L.four.w - 30]].forEach(([x, y, w]) => scene.appendChild(SZ.pos(SZ.el('div', { class: 'ombre-meuble' }), x, y, w, 46)));

      /* frigo, four */
      /* le frigo s'ouvre puis la vue zoome dedans (tous les ingrédients, en grand) */
      S.frigo = SZ.Deco.frigo(scene, Object.assign({ items: [], parPage: 9, onPrendre: prendre, z: 6 }, L.frigo));
      S.frigo.onToucher = () => { if (S.vue || S.etat !== 'prepa') { if (S.etat !== 'prepa') parler('Le gâteau est déjà parti !', 1800); return; } S.frigo.ouvrir(); plus(() => ouvrirVue('frigo', S.frigo.el), 320); };
      S.epi = { ouvert: false };
      /* le frigo répond tout de suite, même avant que le modèle 3D soit chargé */
      const zf = SZ.el('button', { class: 'zone-frigo', 'aria-label': 'Ouvrir le frigo' });
      SZ.pos(zf, L.frigo.x, L.frigo.y, L.frigo.w, L.frigo.w * 1.58); zf.style.zIndex = 7;
      zf.onclick = () => S.frigo.onToucher();
      scene.appendChild(zf);
      S.four = SZ.Deco.four(scene, Object.assign({ z: 6 }, L.four));
      brancherFour();

      /* Chou'zy, plus grand, derrière le comptoir */
      S.masc = new SZ.Mascotte(scene, { x: L.mascotte.x, y: L.mascotte.y, taille: L.mascotte.t, z: 4 });
      S.masc.el.setAttribute('role', 'button'); S.masc.el.tabIndex = 0; S.masc.el.setAttribute('aria-label', 'Chou\'zy : demander un indice');
      S.masc.el.addEventListener('pointerdown', () => setTimeout(indice, 400));
      S.masc.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.masc.chatouille(); indice(); } });

      /* tapis du plan de travail (logo de la DA) + saladier fixe au centre */
      creerTapis(scene);
      creerBol(scene);
      creerPlacard(scene);

      /* interface */
      root.appendChild(SZ.boutonRond('maison', 34, 30, () => SZ.retourHub()));
      const bSon = SZ.boutonRond(SZ.muet ? 'muet' : 'son', 144, 30, () => { const m = SZ.basculerSon(); bSon.innerHTML = SZ.ICO[m ? 'muet' : 'son']; bSon.setAttribute('aria-label', m ? 'Remettre le son' : 'Couper le son'); });
      bSon.setAttribute('aria-label', SZ.muet ? 'Remettre le son' : 'Couper le son'); root.appendChild(bSon);
      const bAct = SZ.boutonRond('livre', 1490, 30, () => carnet()); bAct.setAttribute('aria-label', 'Changer d\'activité'); root.appendChild(bAct);
      const bRet = SZ.boutonRond('retour', 22, 800, retirerDernier); bRet.setAttribute('aria-label', 'Annuler le dernier ingrédient'); root.appendChild(bRet);
      S.cptEtoiles = SZ.el('div', { class: 'compteur compteur-recette', style: { position: 'absolute', right: '150px', top: '30px', zIndex: 30 } });
      root.appendChild(S.cptEtoiles);
      S.barre = SZ.el('div', { class: 'barre-ingr', role: 'list', 'aria-label': 'Dans le saladier' });
      root.appendChild(S.barre);
      S.btnCuire = SZ.el('button', { class: 'btn-rouge btn-cuisiner', html: '<img class="ico-toque" src="assets/logo-chouzy.svg" alt=""><span>Cuisiner !</span>', onclick: () => S && S.action && S.action() });
      root.appendChild(S.btnCuire);
      majBarre();
      /* le bouton principal suit chaque étape (il dit quoi faire ensuite) */
      S.timers.push(setInterval(() => S && majBouton(), 300));
      SZ.musique && SZ.musique.lancer();
      /* petites étincelles autour de Chou'zy, comme sur la maquette */
      S.timers.push(setInterval(() => {
        if (!S || SZ.calme || S.etat !== 'prepa' || S.epi.ouvert || S.masc.occupe) return;
        const c = S.masc.point(196 + SZ.rand(-150, 150), SZ.rand(10, 160));
        SZ.fx.etoiles(c.x, c.y, 2, 90);
      }, 2400));

      root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S && S.vue) fermerVue(); });
      if (params.recette) choisirRecette(SZ.RECETTES.find(r => r.id === params.recette) || LIBRE, params);
      else if (S.mode === 'montre') lancerMontre();
      else if (S.mode === 'libre') choisirRecette(LIBRE, params);
      else setTimeout(() => S && carnet(true), 500);
    },
    fermer() {
      if (!S) return;
      S.timers.forEach(clearTimeout); S.timers.forEach(clearInterval);
      S.stopCuisson && S.stopCuisson(); S.stopMontre && S.stopMontre(); S.stopLavage && S.stopLavage();
      if (S.vue) { S.vue.masc && S.vue.masc.detruire(); }
      SZ.pause3d = false;
      S.pate && S.pate.F && S.pate.F.detruire();
      SZ.musique && SZ.musique.arreter();
      S.masc && S.masc.detruire();
      S = null;
    }
  });
  /* accès de test (outils de vérification) */
  SZ._atelier = { get S() { return S; }, ajouter: (id) => ajouter(id, S.bolCentre()), cuisiner: () => cuisiner(true), enfourner: () => enfourner(), evaluer, reaction: (n, k) => jouerReaction(n, k) };
  const plus = (f, ms) => { const t = setTimeout(f, ms); S && S.timers.push(t); return t; };
  /* Chou'zy parle du côté libre : à gauche quand le four travaille (la bulle ne cache plus ses boutons) */
  function parler(html, duree = 3000) {
    if (!S) return;
    if (S.vue && S.vue.masc) {
      const b = S.vue.masc.dire(html, duree, 'droite'), P = S.vue.bulle;
      if (b && P) { b.style.left = P[0] + 'px'; b.style.top = P[1] + 'px'; b.style.maxWidth = (P[2] || 380) + 'px'; b.style.setProperty('--qx', P[2] ? '60%' : '14%'); }
      return;
    }
    const cote = ['moule', 'four', 'cuit', 'sorti', 'deco'].includes(S.etat) ? 'gauche' : 'droite';
    S.pensee && S.pensee.classList.add('cache');
    const b = S.masc.dire(html, duree, cote);
    /* sous la carte de recette, jamais sur les boutons du four */
    if (b) { if (cote === 'gauche') { b.style.left = '236px'; b.style.top = '236px'; b.style.setProperty('--qx', '78%'); } else { b.style.left = '950px'; b.style.top = '226px'; } }
    clearTimeout(S.tPensee); S.tPensee = setTimeout(() => S && S.pensee && S.etat === 'prepa' && S.pensee.classList.remove('cache'), duree + 300);
  }

  /* ---------- carnet : choix de l'activité ---------- */
  function carnet(premier) {
    const modes = [
      { id: 'recettes', titre: 'Les recettes', sprite: 'i-livre', txt: '11 gâteaux à réussir… ou à rater !' },
      { id: 'libre', titre: 'Création libre', sprite: 'i-toque', txt: 'Mélange ce que tu veux, Chou\'zy goûte' },
      { id: 'labo', titre: 'Le labo des mélanges', sprite: 'i-fiole', txt: 'Liquide, mousseux, crémeux, épais…' },
      { id: 'panique', titre: 'Panique en cuisine !', sprite: 'i-loupe', txt: 'Hygiène, ustensiles, sécurité' },
      { id: 'montre', titre: 'Contre la montre', sprite: 'i-chrono', txt: 'Mémorise, dose et cuis vite !' },
      { id: 'sauve', titre: 'Sauve ton dessert !', sprite: 'i-coeur', txt: 'Moins sucré, plus de fruits, toujours bon' }
    ];
    const g = SZ.el('div', { class: 'choix-modes' });
    let M;
    modes.forEach(m => {
      const et = m.id === 'recettes' ? SZ.save.totalEtoiles('atelier') : SZ.save.totalEtoiles(m.id);
      const d = SZ.el('button', { class: 'mode', 'aria-label': m.titre + ' : ' + m.txt }, [SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + et }), SZ.sprite(m.sprite, 110), SZ.el('b', { text: m.titre }), SZ.el('span', { text: m.txt })]);
      d.onclick = () => {
        SZ.son.clic(); M.fermer();
        if (m.id === 'recettes') listeRecettes();
        else if (m.id === 'libre') SZ.ouvrir('atelier', { mode: 'libre' });
        else if (m.id === 'montre') SZ.ouvrir('atelier', { mode: 'montre' });
        else if (SZ.JEUX[m.id]) SZ.ouvrir(m.id);
      };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'L\'atelier de Chou\'zy', titre: premier ? 'Qu\'est-ce qu\'on fait aujourd\'hui ?' : 'Changer d\'activité', contenu: g, largeur: 1000, fermable: !premier || !!(S && S.R) });
    if (premier && S) parler('Bienvenue dans mon atelier !', 2600);
  }
  /* carnet de recettes : les recettes se débloquent avec les étoiles ; la vitrine garde la photo de tes gâteaux réussis */
  function listeRecettes() {
    const g = SZ.el('div', { class: 'liste-recettes' });
    const tot = SZ.save.totalEtoiles('atelier'), vitrine = SZ.save.get('vitrine', {});
    let M;
    SZ.RECETTES.forEach((R, i) => {
      const et = SZ.save.get('et-atelier-' + R.id, 0), seuil = SEUILS[i] || 0, ferme = tot < seuil;
      const photo = vitrine[R.id] && IMG(vitrine[R.id]) ? vitrine[R.id] : R.sprite;
      const d = SZ.el('button', { class: 'mode' + (ferme ? ' ferme' : '') + (vitrine[R.id] ? ' reussi' : ''), 'aria-label': ferme ? `${R.nom} : il faut ${seuil} étoiles` : `${R.nom}, ${et} étoiles sur 3` }, [
        SZ.el('div', { class: 'etoiles-mini', html: ferme ? SZ.etoile() + seuil : SZ.etoile() + et + '/3' }),
        SZ.sprite(ferme ? 'i-cadenas' : photo, 92), SZ.el('b', { text: R.nom }), SZ.el('span', { text: ferme ? `Gagne ${seuil - tot} étoile${seuil - tot > 1 ? 's' : ''} de plus` : R.desc })
      ]);
      d.onclick = () => {
        if (ferme) { SZ.son.faux(); SZ.secouer(d); return; }
        SZ.son.clic(); M.fermer(); SZ.ouvrir('atelier', { recette: R.id });
      };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Carnet de recettes', titre: `Quelle recette ? <small class="total-et">${SZ.etoile()} ${tot}</small>`, contenu: g, largeur: 1320, actions: [{ texte: 'Retour', classe: 'creme petit', fn: () => carnet(true) }] });
  }

  /* fiche illustrée : combien mettre de chaque ingrédient */
  function fiche(R = S && S.R) {
    if (!R) return;
    const liste = doseRecette(R);
    const box = SZ.el('div', { class: 'memo-recette fiche' });
    Object.keys(liste).forEach((id, i) => box.appendChild(SZ.el('div', { class: 'memo-ligne' }, [SZ.el('b', { text: (i + 1) + '.' }), SZ.sprite(id, 64), SZ.el('span', { html: `<em>${liste[id]} ×</em> ${SZ.ITEMS[id].nom}` })])));
    if (!liste.sucre) box.appendChild(SZ.el('p', { class: 'fiche-note', html: 'Pas de sucre ajouté : les fruits sucrent déjà !' }));
    box.appendChild(SZ.el('div', { class: 'memo-ligne four-ligne' }, [SZ.sprite('i-thermometre', 64), SZ.el('span', { html: `Four : feu <em>${R.cuisson.temp}</em> (${SZ.Deco.TEMPS[TEMP_ID[R.cuisson.temp]].c}°)` })]));
    SZ.modale({ ruban: 'Fiche recette', titre: R.nom, contenu: box, largeur: 760, actions: [{ texte: 'Compris !', classe: 'vert', ico: 'ok' }] });
  }

  /* ---------- recette en cours ---------- */
  function choisirRecette(R, params = {}) {
    S.R = R;
    const c = SZ.el('div', { class: 'carte-recette' }, [
      SZ.el('div', { class: 'vignette' }, SZ.sprite(R.sprite, 74)),
      SZ.el('div', {}, [SZ.el('h2', { text: R.nom }), SZ.el('p', { text: R.desc })]),
      SZ.el('div', { class: 'etapes' }),
      SZ.el('button', { class: 'btn-fiche', 'aria-label': 'Voir la fiche recette : les quantités', onclick: () => { SZ.son.clic(); fiche(); } }, SZ.sprite('i-fiche', 44))
    ]);
    const et = c.querySelector('.etapes');
    R.etapes.forEach((id, i) => {
      if (i) et.appendChild(SZ.el('span', { class: 'fl', text: '→' }));
      et.appendChild(SZ.el('div', { class: 'etape', 'data-id': id }, [SZ.el('b', { text: i + 1 }), SZ.sprite(id, 46)]));
    });
    S.carte && S.carte.remove();
    S.carte = c; S.root.appendChild(c);
    /* bulle de pensée de Chou'zy : le gâteau qu'il imagine (comme sur la maquette) */
    S.pensee && S.pensee.remove();
    const P = L.pensee;
    S.pensee = SZ.el('button', { class: 'pensee', 'aria-label': 'Chou\'zy imagine : ' + R.nom + '. Voir la fiche.', onclick: () => { SZ.son.pop(); fiche(); } }, [SZ.el('i'), SZ.el('i'), SZ.sprite(R.sprite, P.w * .7)]);
    SZ.pos(S.pensee, P.x, P.y, P.w, P.w * .86);
    S.scene.appendChild(S.pensee);
    majEtoiles();
    /* on revient avec la même pâte (« recuire ») */
    if (params.doses) {
      S.doses = Object.assign({}, params.doses);
      S.ordre = Object.keys(S.doses).flatMap(id => Array(S.doses[id]).fill(id));
      S.melange = 100; S.annonceMelange = true;
      majBarre(); majEtapes(); majBol();
      plus(() => { S.masc.sauter(1); parler('Ta pâte est prête : on la <b>recuit</b> !', 3000); }, 600);
      return;
    }
    plus(() => {
      S.masc.sauter(1);
      parler(R.id === 'libre' ? 'Invente ton gâteau !' : `On fait <b>${R.nom.toLowerCase()}</b> !`, 2600);
      plus(() => S && !total(S.doses) && S.etat === 'prepa' && S.frigo.el.classList.add('appel'), 2800);
    }, 600);
  }
  function majEtoiles() {
    const n = S.R ? SZ.save.get('et-atelier-' + S.R.id, 0) : 0;
    S.cptEtoiles.innerHTML = SZ.etoile('icone') + `<span>${n} / 3</span><small>Cette recette</small>`;
    S.cptEtoiles.setAttribute('aria-label', `Cette recette : ${n} étoiles sur 3`);
  }
  /* une étape est faite si on a mis l'ingrédient… ou un ingrédient qui le remplace dans la recette */
  function etapeFaite(id) {
    if (S.doses[id]) return true;
    const R = S.R;
    if ((R.requis || []).some(l => l.includes(id) && l.some(i => S.doses[i]))) return true;
    const gr = groupe(id);
    return ['liquide', 'gras', 'farine'].includes(gr) && Object.keys(S.doses).some(i => groupe(i) === gr);
  }
  function majEtapes() {
    if (!S.carte) return;
    S.carte.querySelectorAll('.etape').forEach((e, i, all) => {
      const fait = i === all.length - 1 ? ['cuit', 'sorti', 'deco', 'mange'].includes(S.etat) : etapeFaite(e.dataset.id);
      if (fait && !e.classList.contains('faite')) { e.classList.add('faite'); e.animate([{ transform: 'scale(1.5) rotate(-10deg)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)' }); SZ.son.ding(); }
      if (!fait) e.classList.remove('faite');
    });
  }

  /* ---------- le bouton principal : il annonce toujours la prochaine action ---------- */
  function majBouton() {
    if (!S || !S.btnCuire) return;
    const F = S.four, C = S.cuisson;
    let t = 'Cuisiner !', f = () => cuisiner(), off = false;
    const vue = S.vue && S.vue.type;
    if (S.etat === 'prepa' && total(S.doses) && S.melange < 70) {
      if (vue === 'melange') { t = 'Mélange…'; f = () => { SZ.son.tic(); parler('Fais tourner le <b>fouet</b> dans la pâte !', 2200); }; }
      else { t = 'Mélanger !'; f = () => ouvrirVue('melange', S.bolEl); }
    }
    else if (S.etat === 'moule' && vue !== 'four') { t = 'Au four !'; f = () => ouvrirVue('four', S.four.el); }
    else if (S.etat === 'moule') { if (!F.ouvert) { t = 'Ouvre le four'; f = () => F.ouvrir(); } else { t = 'Enfourne !'; f = enfourner; } }
    else if (S.etat === 'four' && C && !C.lance) {
      if (F.ouvert) { t = 'Ferme la porte'; f = () => F.fermer(); }
      else if (!F.temp) { t = 'Choisis le feu'; f = indiquerFeu; }
      else { t = 'Lance la cuisson'; f = () => F.setMarche(true); }
    }
    else if (S.etat === 'four' && C && C.lance) {
      /* avant la bonne couleur, le bouton ne sort pas le gâteau (la porte, elle, le permet toujours) */
      if (C.pret || C.p > S.R.cuisson.duree[1]) { t = 'Sors-le !'; f = () => finirCuisson(); }
      else { t = 'Ça cuit…'; f = () => { SZ.son.tic(); parler('Pas encore : attends qu’il soit <b>doré</b> !', 2000); }; }
    }
    else if (S.etat === 'cuit' && !S.sorti) { t = 'Ouvre le four'; f = () => F.ouvrir(); }
    else if (S.etat === 'sorti') { t = 'Démoule !'; f = demouler; }
    else if (S.etat === 'deco') { t = 'Faire goûter !'; f = donnerAChouzy; }
    else if (S.etat === 'mange') { t = 'Miam…'; off = true; }
    S.action = f;
    S.btnCuire.disabled = off;
    S.bolEl && S.bolEl.classList.toggle('sans-fouet', S.etat !== 'prepa');
    if (S.btnCuire.dataset.t !== t) {
      S.btnCuire.dataset.t = t;
      S.btnCuire.querySelector('span').textContent = t;
      if (S.etat !== 'prepa') {
        S.btnCuire.classList.remove('appel-btn'); void S.btnCuire.offsetWidth; S.btnCuire.classList.add('appel-btn');
        const c = SZ.centre(S.btnCuire); SZ.fx.etoiles(c.x, c.y - 30, 6, 260);
      }
    }
    S.btnCuire.classList.toggle('pret-a-cuire', (S.etat === 'prepa' && S.melange >= 70 && total(S.doses) > 0) || t === 'Mélanger !' || t === 'Au four !');
  }
  function indiquerFeu() {
    SZ.son.faux();
    S.four.el.classList.remove('appel'); void S.four.el.offsetWidth; S.four.el.classList.add('appel-feu');
    plus(() => S && S.four.el.classList.remove('appel-feu'), 1800);
    parler(`Touche le bouton <b>thermomètre</b> : feu <b>${S.R.cuisson.temp}</b> pour cette recette.`, 3400);
  }

  /* ---------- le plan de travail ---------- */
  function creerTapis(scene) {
    const t = SZ.el('div', { class: 'tapis-atelier' + (IMG('tapis') ? ' img' : '') }, [IMG('tapis') ? SZ.el('img', { src: SZ.SPRITES.tapis, alt: '' }) : null, SZ.el('img', { class: 'logo', src: 'assets/logo-chouzy.svg', alt: '' })]);
    SZ.pos(t, L.bol.x - 30, L.bol.y + L.bol.w * .5, L.bol.w + 60, 72);
    scene.appendChild(t);
  }
  /* petit placard à épices sur le comptoir : il ouvre l'épicerie en grand */
  /* placard à épices mural, grand, vitré (on voit les bocaux) : la seule entrée de l'épicerie */
  function creerPlacard(scene) {
    const P = L.placard, wF = P.h * 699 / 650, wO = P.h * 877 / 650;
    const b = SZ.el('button', { class: 'placard-mural', 'aria-label': 'Ouvrir le placard à épices' }, [
      SZ.el('img', { class: 'ferme', src: SZ.SPRITES['placard-ferme'], alt: '' }),
      SZ.el('img', { class: 'ouvert', src: SZ.SPRITES['placard-ouvert'], alt: '', style: { width: wO + 'px', left: ((wF - wO) / 2) + 'px' } })]);
    SZ.pos(b, P.x, P.y, wF, P.h); b.style.zIndex = 6;
    b.onclick = () => { if (S.etat !== 'prepa') { parler('Le gâteau est déjà parti !', 1800); return; } b.classList.add('ouvert'); SZ.son.craque(); plus(() => ouvrirVue('epicerie', b), 300); };
    scene.appendChild(b);
    S.placardBtn = b;
    /* au début, il bouge un peu pour se faire remarquer */
    plus(() => S && b.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 600, iterations: 2 }), 1800);
  }
  /* l'épicerie : trois étagères qui descendent au-dessus du comptoir, ingrédients à taille de doigt */
  function creerEpicerie(scene) {
    const e = SZ.el('div', { class: 'epicerie', 'aria-hidden': 'true' });
    SZ.pos(e, 546, 176, 520, 330);
    const lignes = [SZ.PLACARD.slice(0, 6), SZ.PLACARD.slice(6, 11), SZ.PLACARD.slice(11)];
    lignes.forEach((ids, r) => {
      const planche = 92 + r * 104;
      const et = SZ.el('img', { class: 'planche-epi', src: SZ.SPRITES.etagere, alt: '' });
      SZ.pos(et, -10, planche - 12, 540, 92);
      e.appendChild(et);
      ids.forEach((id, k) => {
        const pas = 520 / ids.length, t = Math.min(84, pas - 6);
        const s = SZ.el('div', { class: 'meuble-item epi-item', 'data-id': id, role: 'button', tabindex: '-1', 'aria-label': SZ.ITEMS[id].nom }, SZ.Deco.img(id));
        SZ.pos(s, k * pas + (pas - t) / 2, planche - t + 4, t, t);
        s.style.animationDelay = (r * 90 + k * 40) + 'ms';
        s.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); if (S.epi.ouvert) prendre(id, s, ev); });
        s.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); prendre(id, s, null); } });
        e.appendChild(s);
      });
    });
    const x = SZ.el('button', { class: 'btn-rond petit-rond epi-fermer', html: '<span aria-hidden="true">×</span>', 'aria-label': 'Fermer l\'épicerie', onclick: () => fermerEpicerie() });
    e.appendChild(x);
    scene.appendChild(e);
    S.epi = { el: e, ouvert: false };
    e.inert = true;
  }
  function ouvrirEpicerie() { ouvrirVue('epicerie', S.placardBtn); }
  function fermerEpicerie() { if (S && S.vue && S.vue.type === 'epicerie') fermerVue(); }

  /* ==========================================================
     VUES AGRANDIES : on « entre » dans le frigo, l'épicerie, le saladier ou le four.
     Chaque vue prend tout l'écran (décor Tripo), avec une petite Chou'zy qui guide
     et un bouton « Cuisine » pour revenir.
     ========================================================== */
  const VUES = {
    /* rangé comme un vrai frigo : laitages en haut, œufs et beurre, sauces, fruits rouges, et le bac à fruits et légumes en bas */
    frigo: { fond: 'fond-zoom-frigo', titre: 'Le frigo', sansTitre: true, rangees: [['lait', 'lait-amande', 'yaourt', 'fromage-blanc', 'creme'], ['oeufs', 'beurre', 'mascarpone', 'compote', 'confiture'], ['cornichon', 'ketchup', 'citron', 'citron-vert'], ['fraise', 'myrtille', 'framboise', 'cerise', 'kiwi'], ['pomme', 'peche', 'banane', 'mangue', 'carotte']],
      rangs: [160, 316, 468, 632, 826], tailles: [116, 116, 116, 116, 98], x0: 300, x1: 1270, dock: true, masc: [16, 560, 236], bulle: [12, 404, 250] },
    epicerie: { fond: 'fond-zoom-epicerie', titre: 'L’épicerie', sansTitre: true, rangees: [['farine', 'farine-complete', 'avoine', 'levure', 'sel', 'poivre'], ['sucre', 'cassonade', 'sucre-glace', 'miel', 'sirop-erable', 'caramel'], ['chocolat', 'cacao', 'pepites', 'noisettes', 'amandes', 'noix-coco'], ['vanille', 'cannelle', 'gingembre', 'piment', 'huile', 'eau']],
      rangs: [222, 408, 598, 798], x0: 196, x1: 1216, dock: true, masc: [1360, 296, 222], bulle: [1262, 150, 318] },
    melange: { fond: 'fond-zoom-plan', titre: 'Le saladier', sansTitre: true, masc: [24, 580, 236], bulle: [30, 440, 300] },
    four: { fond: 'fond-zoom-plan', titre: 'Le four', sansTitre: true, masc: [40, 290, 240], bulle: [36, 150, 340] }
  };
  function ouvrirVue(type, origine) {
    if (!S || S.ouvreVue) return;
    if (S.vue) { if (S.vue.type === type) return; fermerVue(true); }
    const V = VUES[type];
    if ((type === 'frigo' || type === 'epicerie' || type === 'melange') && S.etat !== 'prepa') { parler('Le gâteau est déjà parti !', 1800); return; }
    const el = SZ.el('div', { class: 'vue-zoom vue-' + type, role: 'dialog', 'aria-label': V.titre });
    el.appendChild(SZ.el('div', { class: 'vue-fond', style: { backgroundImage: `url("${SZ.SPRITES[V.fond]}")` } }));
    const retour = SZ.el('button', { class: 'btn-rouge creme vue-retour', html: SZ.ICO.retour + '<span>Cuisine</span>', 'aria-label': 'Revenir à la cuisine' });
    retour.onclick = () => { SZ.son.clic(); fermerVue(); };
    el.appendChild(retour);
    if (!V.sansTitre) el.appendChild(SZ.el('div', { class: 'vue-titre', text: V.titre }));
    S.root.appendChild(el);
    const v = S.vue = { type, el, origine: origine ? SZ.centre(origine) : { x: 800, y: 450 }, nettoyer: [] };
    S.root.classList.add('en-vue'); SZ.pause3d = true;
    S.pensee && S.pensee.classList.add('cache');
    if (V.rangees) remplirEtageres(v, V);
    if (V.dock) creerDock(v);
    if (type === 'melange') vueMelange(v);
    if (type === 'four') vueFour(v);
    v.masc = new SZ.Mascotte(el, { x: V.masc[0], y: V.masc[1], taille: V.masc[2], z: 8 });
    v.bulle = V.bulle;
    v.masc.el.addEventListener('pointerdown', () => setTimeout(indice, 300));
    const o = v.origine;
    el.animate([{ transform: `translate(${o.x - 800}px, ${o.y - 450}px) scale(.14)`, opacity: .2, borderRadius: '80px' }, { transform: 'none', opacity: 1, borderRadius: '0px' }], { duration: 460, easing: 'cubic-bezier(.2,1,.3,1)' });
    SZ.son.whoosh();
    setTimeout(() => retour.focus({ preventScroll: true }), 480);
    majBouton();
    const msg = { frigo: 'Glisse les ingrédients dans le <b>saladier</b> !', epicerie: 'Verse, secoue : tout va dans le <b>saladier</b> !', melange: 'Fais tourner le <b>fouet</b> dans la pâte !', four: S.etat === 'moule' ? 'Ouvre la <b>porte</b>, puis mets le moule dedans !' : 'Surveille la <b>cuisson</b> !' }[type];
    setTimeout(() => S && S.vue === v && parler(msg, 2800), 500);
  }
  function fermerVue(vite) {
    return new Promise(res => {
      if (!S || !S.vue) return res();
      const v = S.vue; S.vue = null;
      S.root.classList.remove('en-vue'); SZ.pause3d = false;
      v.nettoyer.forEach(f => { try { f(); } catch (e) { console.error(e); } });
      v.masc && v.masc.detruire();
      if (v.type === 'frigo') S.frigo.fermer();
      if (v.type === 'epicerie') plus(() => { if (!S) return; S.placardBtn.classList.remove('ouvert'); SZ.son.plop(); S.placardBtn.animate([{ scale: '1.06 .94' }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, 380);
      majBouton(); majBol();
      if (vite) { v.el.remove(); return res(); }
      const o = v.origine;
      SZ.son.whoosh();
      v.el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${o.x - 800}px, ${o.y - 450}px) scale(.14)`, opacity: 0, borderRadius: '80px' }], { duration: 360, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => { v.el.remove(); res(); };
      plus(() => S && S.etat === 'prepa' && S.pensee && S.pensee.classList.remove('cache'), 400);
    });
  }
  /* frigo, épicerie : tous les ingrédients en grand, posés sur les étagères du décor */
  function remplirEtageres(v, V) {
    V.rangees.forEach((ligne, r) => ligne.forEach((id, k) => {
      const T = (V.tailles && V.tailles[r]) || 116;
      const pas = (V.x1 - V.x0) / ligne.length;
      const s = SZ.el('div', { class: 'meuble-item zoom-item', 'data-id': id, role: 'button', tabindex: '0', 'aria-label': (SZ.ITEMS[id] || {}).nom || id }, SZ.Deco.img(id));
      SZ.pos(s, V.x0 + k * pas + (pas - T) / 2, V.rangs[r] - T + 8, T, T);
      s.style.animationDelay = (r * 70 + k * 35) + 'ms';
      s.addEventListener('pointerdown', (e) => { e.stopPropagation(); prendre(id, s, e); });
      s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prendre(id, s, null); } });
      v.el.appendChild(s);
    }));
  }
  /* le saladier posé devant les étagères : c'est là qu'on glisse les ingrédients */
  function creerDock(v) {
    const d = SZ.el('div', { class: 'bol-dock', 'aria-label': 'Ton saladier' });
    SZ.pos(d, 1312, 516, 276, 199);
    const pile = SZ.el('div', { class: 'bol-pile' });
    const im = SZ.el('img', { alt: '', src: SZ.SPRITES[S.bolSprite || 'bol-vide'] || SZ.SPRITES.saladier });
    pile.appendChild(im); d.append(pile, SZ.el('span', { class: 'dock-nom', text: 'Ton saladier' }));
    v.el.appendChild(d);
    v.dock = d; v.dockImg = im;
  }

  /* ---------- le saladier en grand : la pâte est un vrai fluide ---------- */
  function vueMelange(v) {
    const B = { x: 390, y: 64, w: 820 }; B.h = B.w * 787 / 900;
    const zone = SZ.el('div', { class: 'vue-bol' }); SZ.pos(zone, B.x, B.y, B.w, B.h);
    const bol = SZ.el('img', { class: 'vue-bol-img', src: SZ.SPRITES['zoom-bol'] || SZ.SPRITES.saladier, alt: '' });
    /* l'ovale de la pâte dans le saladier (mesuré sur l'image) */
    const P = { x: B.w * .1, y: B.h * .2, w: B.w * .8, h: B.h * .44 };
    /* la pâte est gardée d'une visite à l'autre (son tourbillon, ses grumeaux) : seuls les nouveaux ingrédients s'ajoutent */
    const neuf = !S.pate;
    if (neuf) { const c = SZ.el('canvas', { class: 'vue-pate' }); S.pate = { cv: c, F: SZ.Fluide ? SZ.Fluide(c, { taille: 640 }) : null, vus: {} }; }
    const cv = S.pate.cv; SZ.pos(cv, P.x, P.y, P.w, P.h);
    zone.append(bol, cv);
    const F = S.pate.F;
    let repli = null;
    if (!F) { cv.remove(); repli = SZ.el('img', { class: 'vue-bol-img', alt: '', src: SZ.SPRITES[S.bolSprite || 'bol-vide'] }); zone.appendChild(repli); }
    const fouet = SZ.el('img', { class: 'vue-fouet', src: SZ.SPRITES.fouet, alt: '' });
    const FW = 400, FH = FW * 320 / 298;
    zone.appendChild(fouet);
    const hit = SZ.el('div', { class: 'vue-fouet-zone', role: 'button', tabindex: '0', 'aria-label': 'Mélanger : tourne le fouet (Entrée)' });
    SZ.pos(hit, B.x - 70, B.y - 30, B.w + 140, B.h + 40);
    const jauge = SZ.el('div', { class: 'vue-jauge', role: 'progressbar', 'aria-label': 'Mélange', 'aria-valuemin': 0, 'aria-valuemax': 100 }, [SZ.el('i'), SZ.el('span')]);
    SZ.pos(jauge, 520, 800, 560);
    v.el.append(zone, hit, jauge);
    v.fluide = F;
    /* la pâte de départ : ce qui est déjà mélangé + les nouveaux ingrédients en taches */
    const g = compter(S.doses), tot = total(S.doses), m0 = S.melange / 100;
    const pate = couleurPate(S.doses);
    if (F) {
      F.opac = tot ? 1 : 0;
      F.niveau = SZ.clamp(.52 + tot * .035, .58, .96);
      F.retenue = g.farine === 0 ? .72 : (g.liquide + g.oeufs * .5) / (g.farine + 1) > 1.2 ? .55 : (g.liquide + g.oeufs) === 0 ? .1 : .28;
      if (neuf) {
        if (m0 > .2) F.remplir(pate, 0);
        else F.remplir(couleurPate(Object.fromEntries(Object.entries(S.doses).filter(([id]) => !POUDRE.includes(id)))) || pate, 0);
      }
      Object.keys(S.doses).forEach(id => {
        const deja = S.pate.vus[id] || 0;
        for (let n = deja; n < S.doses[id]; n++) {
          const a = SZ.rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * .28 * F.niveau, x = .5 + Math.cos(a) * r, y = .5 + Math.sin(a) * r;
          const poudre = POUDRE.includes(id), fruit = groupe(id) === 'fruit';
          if ((1 - m0) < .05) continue;
          if (id === 'oeufs') { F.tache(x, y, '#FFF3D0', .004 * (1 - m0), 0); F.tache(x, y, '#F6B81C', .0012 * (1 - m0) + .0002, .5 * (1 - m0)); }
          else F.tache(x, y, COUL[id] || '#EEE', (poudre ? .02 : fruit ? .003 : .008) * (1 - m0 * .8) + .0006, (poudre ? 1 : fruit ? .9 : .15) * (1 - m0), poudre ? 34 : fruit ? 60 : 0);
        }
      });
      S.pate.vus = Object.assign({}, S.doses);
    }
    /* raccourcis : chercher un ingrédient sans repasser par la cuisine */
    [['frigo', 'frigo-grand', 'Frigo', 128], ['epicerie', 'placard-ferme', 'Épices', 318]].forEach(([t, spr, nom, y]) => {
      const b = SZ.el('button', { class: 'vue-raccourci', 'aria-label': 'Aller ' + (t === 'frigo' ? 'au frigo' : 'aux épices') }, [SZ.sprite(spr, 124), SZ.el('span', { text: nom })]);
      SZ.pos(b, 32, y, 168, 172);
      b.onclick = () => { SZ.son.clic(); ouvrirVue(t, b); };
      v.el.appendChild(b);
    });
    /* touiller : on peut prendre le fouet n'importe où sur le saladier */
    let tient = false, der = null, angle = 0, sonT = 0, t0 = 0;
    const centre = () => SZ.centre(cv.isConnected ? cv : zone);
    const placer = (p) => {
      const o = SZ.versScene(zone.getBoundingClientRect().left, zone.getBoundingClientRect().top);
      fouet.style.left = (p.x - o.x - FW * .73) + 'px'; fouet.style.top = (p.y - o.y - FH * .26) + 'px';
      fouet.style.transform = `rotate(${148 + Math.sin(angle) * 14}deg)`;
    };
    const touiller = (p, dt) => {
      const c = centre();
      const a0 = Math.atan2(der.y - c.y, der.x - c.x), a1 = Math.atan2(p.y - c.y, p.x - c.x);
      let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      angle += da;
      const avant = S.melange;
      if (S.melange >= 100) {
        /* au-delà de « lisse », on travaille trop la pâte : elle devient dure */
        S.trop = (S.trop || 0) + Math.abs(da) * 1.2;
        if (S.trop > 30 && !S.alerteTrop) { S.alerteTrop = true; v.masc.expression('surpris', 'o'); parler('<b>Stop !</b> Si tu mélanges trop, le gâteau devient <b>dur</b> !', 3000); }
        if (S.trop > 80 && !S.tropMelange) { S.tropMelange = true; SZ.son.faux(); v.masc.expression('triste', 'triste'); parler('Oh non, la pâte est <b>trop travaillée</b>…', 2600); }
      }
      S.melange = Math.min(100, S.melange + Math.abs(da) * 2.3);
      if (avant < 20 && S.melange >= 20) parler('Il reste plein de <b>grumeaux</b> !', 1800);
      else if (avant < 50 && S.melange >= 50) parler('Ça commence à être <b>lisse</b>…', 1800);
      else if (avant < 85 && S.melange >= 85) parler('Encore <b>quelques tours</b> !', 1600);
      if (F) {
        const r = cv.getBoundingClientRect(), k = SZ.echelle();
        const o = SZ.versScene(r.left, r.top), w = r.width / k, h = r.height / k;
        const ux = (p.x - o.x) / w, uy = 1 - (p.y - o.y) / h, dx = (p.x - der.x) / w, dy = -(p.y - der.y) / h;
        F.pousser(ux, uy, dx * 128 / Math.max(dt, .008) * .9, dy * 128 / Math.max(dt, .008) * .9, .0022);
      }
      sonT -= dt; if (sonT < 0 && Math.abs(da) > .02) { SZ.son.fouet(); sonT = .2; }
      if (Math.random() < Math.abs(da) * .6) SZ.fx.eclaboussure(p.x, p.y + 20, [pate, '#FFFFFF'], 2);
      if ((avant < 35 && S.melange >= 35) || (avant < 85 && S.melange >= 85)) majBol();
      if (S.melange >= 100 && !S.annonceMelange) {
        S.annonceMelange = true; SZ.son.bien(); majBol();
        const cc = centre(); SZ.fx.etoiles(cc.x, cc.y, 14, 460);
        v.masc.expression('etoiles', 'rire'); v.masc.sauter(1);
        parler('Pâte <b>bien lisse</b> ! On peut cuire !', 2600);
      }
      der = p;
    };
    hit.addEventListener('pointerdown', (e) => {
      if (S.etat !== 'prepa') return;
      if (!total(S.doses)) { parler('Le saladier est vide : va au <b>frigo</b> !', 2200); return; }
      tient = true; try { hit.setPointerCapture(e.pointerId); } catch (_) { }
      der = SZ.versScene(e.clientX, e.clientY); t0 = e.timeStamp;
      fouet.classList.add('touille'); placer(der);
    });
    hit.addEventListener('pointermove', (e) => {
      if (!tient) return;
      const p = SZ.versScene(e.clientX, e.clientY), dt = (e.timeStamp - t0) / 1000; t0 = e.timeStamp;
      placer(p); touiller(p, dt);
    });
    const lacher = () => { tient = false; fouet.classList.remove('touille'); fouet.style.left = fouet.style.top = fouet.style.transform = ''; };
    hit.addEventListener('pointerup', lacher); hit.addEventListener('pointercancel', lacher);
    hit.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && S.etat === 'prepa' && total(S.doses)) {
        e.preventDefault(); const c = centre(); der = { x: c.x + 120, y: c.y };
        for (let i = 1; i <= 6; i++) touiller({ x: c.x + Math.cos(i * .5) * 120, y: c.y + Math.sin(i * .5) * 50 }, .03);
      }
    });
    /* chaque image : la simulation avance ; plus c'est mélangé, plus la pâte devient lisse et brillante */
    const stop = SZ.chaqueImage((dt) => {
      if (!S || !zone.isConnected) return;
      const m = S.melange / 100;
      jauge.firstChild.style.width = S.melange + '%';
      jauge.lastChild.textContent = S.tropMelange ? 'Trop mélangé !' : (S.trop || 0) > 30 ? 'Stop, ça suffit !' : m < .35 ? 'Grumeleux' : m < .85 ? 'Presque…' : m < 1 ? 'Encore un peu' : 'Lisse !';
      jauge.classList.toggle('fini', m >= 1 && !(S.trop > 30));
      jauge.classList.toggle('trop', (S.trop || 0) > 30);
      jauge.setAttribute('aria-valuenow', Math.round(S.melange));
      if (F) {
        F.brillance = .2 + .7 * m;
        if (m > .55) F.teinter(pate, dt * (m - .55) * .9 * (tient ? 1.4 : .3));
        F.pas(dt);
      }
    });
    v.nettoyer.push(() => { stop(); });
  }

  /* ---------- le four en grand : on suit la cuisson de près ---------- */
  function vueFour(v) {
    const F = S.four, el = F.el;
    v.el.appendChild(SZ.el('div', { class: 'vue-four-voile' }));
    /* on emprunte le vrai four 3D de la cuisine et on l'agrandit (net) au centre */
    const parent = el.parentElement, suivant = el.nextSibling, z = el.style.zIndex;
    el.classList.remove('appel');
    v.el.appendChild(el); el.style.zIndex = 5;
    const r = el.getBoundingClientRect(), c = SZ.versScene(r.left + r.width / 2, r.top + r.height / 2);
    const boite = { x: L.four.x + L.four.w / 2, y: L.four.y + L.four.w * .86 / 2 };
    const K = 1.55;
    const tx = 830 - c.x - (boite.x - c.x) * K, ty = 486 - c.y - (boite.y - c.y) * K;
    el.style.transformOrigin = '50% 50%';
    el.style.transition = 'translate .5s cubic-bezier(.2,1,.3,1), scale .5s cubic-bezier(.2,1,.3,1)';
    requestAnimationFrame(() => { el.style.translate = `${tx}px ${ty}px`; el.style.scale = K; });
    F.agrandir && F.agrandir(K);
    /* le moule attend sur le plan de travail, à gauche */
    if (S.etat === 'moule' && S.moule) {
      v.mouleParent = S.moule.parentElement;
      v.el.appendChild(S.moule);
      SZ.pos(S.moule, 150, 586, 300, 216);
      S.moule.style.zIndex = 9;
    }
    v.nettoyer.push(() => {
      el.style.translate = ''; el.style.scale = ''; el.style.transition = '';
      parent.insertBefore(el, suivant); el.style.zIndex = z;
      F.agrandir && F.agrandir(1);
      if (S.moule && S.moule.isConnected && v.mouleParent) { v.mouleParent.appendChild(S.moule); const M = L.coin; SZ.pos(S.moule, M.x, M.y, M.w, M.w * .72); }
    });
  }

  /* ---------- prendre un ingrédient : un geste par famille ---------- */
  function bolCible() { return (S.vue && S.vue.dock) || S.bolEl; }
  function centreCible() { const el = bolCible(), c = SZ.centre(el), r = el.getBoundingClientRect(); return { x: c.x, y: c.y - (r.height / SZ.echelle()) * .1 }; }
  function auDessusBol(p) {
    const r = bolCible().getBoundingClientRect();
    const a = SZ.versScene(r.left, r.top), b = SZ.versScene(r.right, r.bottom);
    return p.x > a.x - 10 && p.x < b.x + 10 && p.y > a.y - 230 && p.y < b.y - 20;
  }
  /* point d'arrivée dans la pâte, à la verticale de x */
  function dansBol(x) { const c = centreCible(), r = bolCible().getBoundingClientRect(), w = r.width / SZ.echelle(); return { x: SZ.clamp(x, c.x - w * .3, c.x + w * .3), y: c.y }; }
  function plein() { return total(S.doses) >= 14; }

  function prendre(id, el, e) {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (S !== S0) return;
    if (S.etat !== 'prepa') { parler('Le gâteau est déjà parti !', 2000); return; }
    if (plein()) { parler('Le saladier est <b>plein</b> !', 2000); SZ.son.faux(); return; }
    S.frigo.el.classList.remove('appel');
    SZ.son.pop();
    const geste = GESTE[id] || 'poser';
    const dep = SZ.centre(el);
    const tenu = SZ.sprite(id, 124); tenu.classList.add('ingr-tenu');
    tenu.appendChild(SZ.el('span', { class: 'tenu-nom', text: (SZ.ITEMS[id] || {}).nom || id }));
    const p0 = e ? SZ.versScene(e.clientX, e.clientY) : dep;
    SZ.pos(tenu, p0.x, p0.y); S.root.appendChild(tenu);
    el.classList.add('tire');
    const anneau = SZ.el('div', { class: 'anneau-dose cache' }); S.root.appendChild(anneau);
    const H = { p: p0, cible: p0, dernier: p0, bouge: false, vy: 0, vx: 0, rot: new SZ.Ressort(0, 240, 17), prog: 0, n: 0, secousses: 0, dir: 0, ext: p0.y, casse: false, fini: false };
    const finir = () => { H.fini = true; stop(); tenu.remove(); anneau.remove(); el.classList.remove('tire'); };
    const rendre = (depuis) => {
      tenu.animate([{ left: depuis.x + 'px', top: depuis.y + 'px' }, { left: dep.x + 'px', top: dep.y + 'px', opacity: .2, transform: 'translate(-50%,-50%) scale(.6)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).onfinish = finir;
      anneau.classList.add('cache');
    };
    const doser = (pt) => { if (S !== S0 || plein()) return false; H.n++; ajouter(id, pt || dansBol(H.p.x)); SZ.fx.texte('+1', H.p.x + 60, H.p.y - 70, '#6DBF5B', 40); return true; };
    /* chaque image : inclinaison, versement, grains qui tombent */
    const stop = SZ.chaqueImage((dt) => {
      if (S !== S0 || H.fini) return;
      if (!H.auto) {
        /* suivi amorti du doigt (plus de saccades) ; près du saladier, l'objet est aimanté au-dessus */
        let t = H.cible;
        if (auDessusBol(t)) { const c = centreCible(); t = { x: SZ.lerp(t.x, c.x, .35), y: Math.min(t.y, c.y - 40) }; }
        const k = 1 - Math.exp(-dt * 24);
        H.p = { x: SZ.lerp(H.p.x, t.x, k), y: SZ.lerp(H.p.y, t.y, k) };
        SZ.pos(tenu, H.p.x, H.p.y);
      }
      const over = auDessusBol(H.p) && !H.auto;
      H.vxl = SZ.lerp(H.vxl || 0, H.vx, 1 - Math.exp(-dt * 8));
      let cible = SZ.clamp(H.vxl * .025, -18, 18);
      if (geste === 'verser' && ((over && H.n < 3) || H.versAuto)) cible = -108;
      if (geste === 'secouer' && (over || H.secAuto)) cible = 180;
      if (geste === 'casser' && over) cible = -20;
      H.rot.cible = cible;
      const r = H.rot.pas(dt);
      tenu.style.transform = `translate(-50%,-50%) rotate(${r}deg) scale(1.08)`;
      SZ.pos(anneau, H.p.x + 58, H.p.y - 96);
      if (geste === 'verser') {
        const verse = (over || H.versAuto) && r < -70;
        if (verse) {
          /* le bec est en haut de l'objet, penché vers la gauche */
          const a = (r - 90) * Math.PI / 180, bx = H.p.x + Math.cos(a) * 58, by = H.p.y + Math.sin(a) * 58;
          const cBol = centreCible();
          if (Math.random() < dt * 60) SZ.fx.ajouter(POUDRE.includes(id)
            ? { t: 'nuage', x: bx + SZ.rand(-6, 6), y: by, vx: SZ.rand(-20, 20), vy: SZ.rand(180, 260), g: 900, frott: .99, s: SZ.rand(6, 11), croit: .6, c: COUL[id] || '#fff', duree: .55, a0: .9, fondu: true, sol: cBol.y }
            : { t: 'goutte', x: bx + SZ.rand(-3, 3), y: by, vx: SZ.rand(-10, 10), vy: SZ.rand(220, 300), g: 1500, frott: .995, s: SZ.rand(5, 8), c: COUL[id] || '#fff', duree: .5, sol: cBol.y });
          H.sonT = (H.sonT || 0) - dt;
          if (H.sonT < 0) { H.sonT = .34; POUDRE.includes(id) ? SZ.son.poudre() : SZ.son.goutte(); }
          if (!H.versAuto && H.n < 3) {
            /* on tient au-dessus : l'anneau se remplit, une dose par tour (3 au plus, puis on relève) */
            H.prog += dt / 1.1;
            anneau.classList.remove('cache');
            if (H.prog >= 1) { H.prog = 0; if (!doser()) { parler('Le saladier est <b>plein</b> !', 1800); H.n = 3; } else if (H.n === 1 && !POUDRE.includes(id)) SZ.son.glouglou(); }
          }
        } else if (!H.versAuto) H.prog = Math.max(0, H.prog - dt * 2);
        anneau.style.setProperty('--p', Math.round(H.prog * 100));
        anneau.dataset.n = H.n ? '+' + H.n : '';
      }
      if (geste === 'secouer') {
        if (over && Math.abs(r) > 150) anneau.classList.remove('cache');
        anneau.style.setProperty('--p', Math.round((H.secousses % 3) / 3 * 100));
        anneau.dataset.n = H.n ? '+' + H.n : '';
      }
    });
    const grains = () => {
      const c = centreCible();
      for (let i = 0; i < 7; i++) SZ.fx.ajouter({ t: 'rond', x: H.p.x + SZ.rand(-14, 14), y: H.p.y + 50, vx: SZ.rand(-40, 40), vy: SZ.rand(160, 320), g: 1400, frott: .99, s: SZ.rand(2, 3.6), c: COUL[id] || '#fff', duree: .7, sol: c.y });
      SZ.son.tic();
    };
    const casser = async () => {
      if (H.casse) return; H.casse = true;
      SZ.son.craque();
      const c = dansBol(H.p.x);
      const coque = premier('oeuf-ouvert', 'oeuf-casse');
      tenu.style.visibility = 'hidden';
      if (coque) { const im = SZ.image(coque); im && SZ.fx.image(im, H.p.x, H.p.y + 20, { s: 64, duree: .9, vy: 120, g: 300, vr: 0 }); }
      SZ.fx.eclats(H.p.x, H.p.y + 30, 8, '#FFF4DC');
      SZ.fx.ajouter({ t: 'goutte', x: H.p.x, y: H.p.y + 40, vy: 260, g: 1600, s: 16, c: '#F7C531', duree: .6, sol: c.y });
      await A(420);
      doser(c);
    };
    /* gestes faits tout seuls (toucher sans glisser, ou clavier) */
    const auto = async () => {
      H.auto = true;
      const arr = centreCible(); const haut = { x: arr.x + 20, y: arr.y - 170 }, st = H.p;
      await SZ.tween(520, (k) => { H.p = { x: SZ.lerp(st.x, haut.x, k), y: SZ.lerp(st.y, haut.y, k) - Math.sin(k * Math.PI) * 90 }; SZ.pos(tenu, H.p.x, H.p.y); }, SZ.ease.inOut);
      if (S !== S0 || H.fini) return;
      if (geste === 'verser') { H.versAuto = true; await A(820); doser(); POUDRE.includes(id) ? SZ.son.poudre() : SZ.son.glouglou(); H.versAuto = false; await A(250); }
      else if (geste === 'secouer') {
        H.secAuto = true; await A(260);
        for (let i = 0; i < 3; i++) { await SZ.tween(110, k => { H.p.y = haut.y + Math.sin(k * Math.PI) * 26; SZ.pos(tenu, H.p.x, H.p.y); }); grains(); }
        doser(); H.secAuto = false; await A(200);
      }
      else if (geste === 'casser') { for (let i = 0; i < 2; i++) { await SZ.tween(140, k => { H.p.y = haut.y + Math.sin(k * Math.PI) * 40; SZ.pos(tenu, H.p.x, H.p.y); }); SZ.son.tic(); } await casser(); }
      else { await SZ.tween(260, k => { H.p.y = haut.y + k * 150; SZ.pos(tenu, H.p.x, H.p.y); tenu.style.opacity = 1 - k * .6; }, t => t * t); doser(dansBol(H.p.x)); }
      if (S !== S0) return;
      if (geste === 'casser' || geste === 'poser') finir(); else rendre(H.p);
    };
    if (!e) { auto(); return; }
    const deplacer = (ev) => {
      const p = SZ.versScene(ev.clientX, ev.clientY);
      if (Math.hypot(p.x - p0.x, p.y - p0.y) > 10) H.bouge = true;
      const dt = Math.max(.008, (ev.timeStamp - (H.t || ev.timeStamp - 16)) / 1000); H.t = ev.timeStamp;
      H.vx = (p.x - H.dernier.x) / dt; H.vy = (p.y - H.dernier.y) / dt;
      H.dernier = p; H.cible = p;
      const over = auDessusBol(p);
      bolCible().classList.toggle('survol', over);
      /* secouer : chaque aller-retour fait tomber des grains ; 3 secousses = 1 dose */
      if (geste === 'secouer' && over && Math.abs(H.rot.x) > 150) {
        const d = Math.sign(p.y - H.ext);
        if (d && d !== H.dir && Math.abs(p.y - H.ext) > 16) { if (H.dir) { H.secousses++; grains(); if (H.secousses % 3 === 0) doser(); } H.dir = d; H.ext = p.y; }
        else if ((d > 0 && p.y > H.ext) || (d < 0 && p.y < H.ext)) H.ext = p.y;
      }
      /* casser : on tape l'œuf d'un coup sec vers le bas, sur le bord du saladier */
      if (geste === 'casser' && over && H.vy > 1100 && !H.casse) casser().then(() => { finir(); });
    };
    const lacher = (ev) => {
      window.removeEventListener('pointermove', deplacer); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher);
      S && bolCible().classList.remove('survol');
      if (S !== S0 || H.fini || H.casse) return;
      const p = SZ.versScene(ev.clientX, ev.clientY);
      if (!H.bouge) { auto(); return; }
      if (!auDessusBol(p)) { if (!H.n) SZ.son.whoosh(); rendre(p); return; }
      /* lâché au-dessus du saladier sans avoir fini le geste : on le fait pour lui */
      if (geste === 'poser') { tenu.animate([{ transform: 'translate(-50%,-50%) scale(1.1)' }, { transform: 'translate(-50%,-10%) scale(.45)', opacity: .3 }], { duration: 260, easing: 'ease-in' }); setTimeout(() => { doser(dansBol(p.x)); finir(); }, 230); return; }
      if (geste === 'casser') { casser().then(finir); return; }
      if (H.n) { rendre(p); return; }
      H.bouge = false; auto();
    };
    window.addEventListener('pointermove', deplacer); window.addEventListener('pointerup', lacher); window.addEventListener('pointercancel', lacher);
  }
  function ajouter(id, point) {
    if (!S || S.etat !== 'prepa') return;
    SZ.son.plop();
    for (let i = 0; i < 9; i++) SZ.fx.ajouter({ t: 'rond', x: point.x + SZ.rand(-20, 20), y: point.y - 6, vx: SZ.rand(-70, 70), vy: SZ.rand(-260, -120), g: 1500, frott: .99, s: SZ.rand(3, 7), c: SZ.pick([COUL[id] || '#fff', '#FFF8E8']), duree: .42 });
    const cib = bolCible();
    (cib.querySelector('.bol-pile') || cib).animate([{ transform: 'scale(1.05, .95)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
    S.doses[id] = (S.doses[id] || 0) + 1; S.ordre.push(id);
    const c = centreCible();
    S.blobs.push({ a: Math.atan2(point.y - c.y, point.x - c.x), r: SZ.rand(.2, .8), c: COUL[id] || '#EEE' });
    S.melange = Math.max(0, S.melange - 22); S.annonceMelange = false; S.trop = 0; S.alerteTrop = false;
    if ((groupe(id) === 'liquide' && Math.random() < .35) || (id === 'oeufs' && Math.random() < .45)) ajouterTache(id === 'oeufs' ? 'oeuf-casse' : 'flaque');
    majBarre(id); majEtapes(); majBol();
    commenter(id);
  }
  /* une petite tache sur le plan de travail : on la touche pour la nettoyer */
  const PLACES_TACHES = [[488, 688, 62], [934, 690, 56], [1026, 692, 54]];
  function ajouterTache(spr) {
    S.taches = S.taches || []; S.tachesVues = S.tachesVues || 0;
    const libre = PLACES_TACHES.find(p => !S.taches.some(t => t.p === p));
    if (!libre || !IMG(spr)) return;
    const [x, y, w] = libre;
    const t = SZ.el('button', { class: 'tache-plan', 'aria-label': 'Une tache sur le plan de travail : la nettoyer' }, SZ.sprite(spr, w));
    SZ.pos(t, x, y, w, w); S.scene.appendChild(t);
    const o = { p: libre, el: t }; S.taches.push(o); S.tachesVues++;
    t.onclick = () => {
      const c = SZ.centre(t); SZ.fx.bulles(c.x, c.y, 8); SZ.son.eau();
      t.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.4' }], { duration: 380, fill: 'forwards' }).onfinish = () => t.remove();
      S.taches = S.taches.filter(z => z !== o);
      if (!S.taches.length) { SZ.fx.etoiles(c.x, c.y - 20, 8, 260); parler('Plan de travail <b>tout propre</b> !', 1800); }
    };
  }
  /* Chou'zy assistant : il prévient avant que ce soit trop sucré ou trop salé */
  function commenter(id) {
    if (!S.R) return;
    const d = SZ.ITEMS[id], g = compter(S.doses), C = S.R.cible, n = S.doses[id];
    const m = (S.vue && S.vue.masc) || S.masc;   /* c'est la Chou'zy visible qui réagit */
    if (d.g === 'piege') { m.expression('plisse', 'vague'); m.secouer(1); parler(`Du <b>${d.nom.toLowerCase()}</b> dans un gâteau ?!`, 3000); plus(() => m.repos(), 1600); return; }
    if (d.g === 'sel' && g.sel >= 2) { m.expression('surpris', 'o'); m.sueur(true); parler('<b>Stop !</b> Trop de sel !', 2600); plus(() => m.repos(), 1800); return; }
    if (d.g === 'sucre' && g.sucre > C.sucre[1]) { m.expression('surpris', 'o'); parler(g.sucre > C.sucre[1] + 1 ? '<b>Beaucoup</b> trop sucré !' : 'C\'est <b>assez sucré</b>…', 2600); plus(() => m.repos(), 1400); return; }
    if (d.g === 'levure' && g.levure > C.levure[1]) { m.expression('surpris', 'o'); parler('Encore de la levure ? Ça va <b>déborder</b> !', 2600); plus(() => m.repos(), 1200); return; }
    if (n === 1) {
      if (d.g === 'fruit') { m.expression('etoiles', 'rire'); m.sauter(.6); } else m.expression('joie', 'sourire');
      parler(`<b>${d.nom}</b> !`, 1600);
      plus(() => m.repos(), 1200);
    }
  }
  /* barre : ce qu'il y a dans le saladier ; « − » retire une dose, toucher la tuile explique l'ingrédient */
  function majBarre(nouveau) {
    S.barre.innerHTML = '';
    const ids = Object.keys(S.doses), n = ids.length + (S.etat === 'prepa' ? 1 : 0);
    const T = SZ.clamp(Math.floor((S.barre.clientWidth - 28 - (n - 1) * 18) / Math.max(1, n)), 58, 100);
    S.barre.style.setProperty('--t', T + 'px');
    if (S.etat === 'prepa') S.barre.appendChild(SZ.el('button', { class: 'tuile vide', 'aria-label': 'Chercher des ingrédients', html: '<span aria-hidden="true">+</span>', onclick: () => S.frigo.onToucher() }));
    ids.forEach(id => {
      const nom = SZ.ITEMS[id].nom;
      const moins = SZ.el('button', { class: 'tuile-moins', 'aria-label': 'Retirer une dose : ' + nom, html: '<span aria-hidden="true">−</span>' });
      const t = SZ.el('div', { class: 'tuile' + (id === nouveau ? ' entree' : ''), role: 'listitem', 'aria-label': `${nom} : ${S.doses[id]} dose${S.doses[id] > 1 ? 's' : ''}` }, [SZ.sprite(id, Math.round(T * .72)), SZ.el('div', { class: 'pastille', text: S.doses[id] }), moins]);
      moins.onclick = (ev) => { ev.stopPropagation(); if (S.etat !== 'prepa') return; retirer(id, t); };
      t.onclick = () => { SZ.son.pop(); parler(`<b>${nom}</b> : ${SZ.ITEMS[id].role}`, 4200); };
      S.barre.appendChild(t);
    });
  }
  function retirer(id, t) {
    if (!S.doses[id]) return;
    S.doses[id]--; if (!S.doses[id]) delete S.doses[id];
    const k = S.ordre.lastIndexOf(id); if (k >= 0) S.ordre.splice(k, 1);
    const b = S.blobs.findIndex(x => x.c === (COUL[id] || '#EEE')); if (b >= 0) S.blobs.splice(b, 1);
    SZ.son.whoosh();
    const c = t ? SZ.centre(t) : S.bolCentre();
    SZ.fx.texte('-1', c.x, c.y - 40, '#E5484D', 34);
    majBarre(); majEtapes(); majBol();
  }
  function retirerDernier() {
    if (S.etat !== 'prepa') { if (['cuit', 'four', 'moule', 'sorti', 'deco'].includes(S.etat)) recommencer(); return; }
    const id = S.ordre[S.ordre.length - 1];
    if (!id) { parler('Le saladier est vide.', 1600); return; }
    retirer(id);
  }
  function recommencer() { SZ.ouvrir('atelier', S.R && S.R.id !== 'libre' ? { recette: S.R.id, mode: S.mode } : { mode: S.mode || 'libre' }); }

  /* ---------- le saladier : chaque étape est une image Tripo (farine, œufs, grumeaux, pâte lisse…) ---------- */
  function creerBol(scene) {
    const B = L.bol;
    const bol = SZ.el('div', { class: 'bol-atelier', role: 'button', tabindex: '0', 'aria-label': 'Saladier : ouvrir pour mélanger au fouet' });
    SZ.pos(bol, B.x, B.y, B.w, B.w * .72); bol.style.zIndex = 8;
    const pile = SZ.el('div', { class: 'bol-pile' });
    const a = SZ.el('img', { src: SZ.SPRITES['bol-vide'] || SZ.SPRITES.saladier || SZ.SPRITES.bol, class: 'bol-img', alt: '' });
    const b = SZ.el('img', { class: 'bol-img suivante', alt: '' });
    const cv = SZ.el('canvas', { class: 'bol-pate', width: 220, height: 90 });
    pile.append(a, b, cv);
    const fouet = SZ.el('img', { src: SZ.SPRITES.fouet, class: 'fouet-atelier', alt: '' });
    const jauge = SZ.el('div', { class: 'jauge bol-jauge cache' }, SZ.el('i'));
    bol.append(pile, fouet, jauge);
    scene.appendChild(bol);
    S.bolEl = bol; S.bolImgs = [a, b]; S.bolSprite = IMG('bol-vide') ? 'bol-vide' : null;
    S.bolCentre = () => { const r = SZ.centre(bol); return { x: r.x, y: r.y - B.w * .08 }; };
    const ctx = cv.getContext('2d');
    let angle = 0, tourne = false, dernier = null, vitesse = 0, sonT = 0;
    const pret = () => S.etat === 'prepa' && total(S.doses) > 0;
    bol.addEventListener('pointerdown', (e) => {
      if (S.verse) return lavage(e);
      if (S.etat !== 'prepa') return;
      if (!total(S.doses)) { parler('Mets d\'abord des <b>ingrédients</b> !', 2000); S.frigo.el.classList.add('appel'); return; }
      ouvrirVue('melange', bol);
    });
    bol.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && pret()) { e.preventDefault(); ouvrirVue('melange', bol); }
    });
    bol.addEventListener('pointermove', (e) => {
      if (!tourne) return;
      const p = SZ.versScene(e.clientX, e.clientY), c = SZ.centre(bol);
      const a0 = Math.atan2(dernier.y - c.y, dernier.x - c.x), a1 = Math.atan2(p.y - c.y, p.x - c.x);
      let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      vitesse += Math.abs(da);
      angle += da;
      /* on tient le fouet par le manche : les fils sont dans la pâte, sous le doigt, le manche vers le haut */
      const rr = bol.getBoundingClientRect(), o = SZ.versScene(rr.left, rr.top), k = (rr.width / SZ.echelle()) / B.w;
      fouet.classList.add('touille');
      const FW = 230, FH = FW * 320 / 298;
      fouet.style.left = ((p.x - o.x) / k - FW * .73) + 'px'; fouet.style.top = ((p.y - o.y) / k - FH * .26) + 'px';
      fouet.style.transform = `rotate(${148 + Math.sin(angle) * 12}deg)`;
      dernier = p;
    });
    const fin = () => { tourne = false; bol.classList.remove('fouette'); fouet.classList.remove('touille'); fouet.style.left = ''; fouet.style.top = ''; fouet.style.transform = ''; };
    bol.addEventListener('pointerup', fin); bol.addEventListener('pointercancel', fin);
    SZ.Deco.vivre(bol, (dt) => {
      if (!S) return;
      if (tourne && vitesse > 0 && S.etat === 'prepa') {
        const avant = S.melange;
        S.melange = Math.min(100, S.melange + vitesse * 1.7);
        sonT -= dt; if (sonT < 0 && vitesse > .05) { SZ.son.fouet(); sonT = .22; }
        if (Math.random() < vitesse * 2) { const c = S.bolCentre(); SZ.fx.eclaboussure(c.x + SZ.rand(-50, 50), c.y, [S.coulPate || '#F4E6C8', '#FFFFFF'], 2); }
        if ((avant < 35 && S.melange >= 35) || (avant < 85 && S.melange >= 85)) majBol();
        if (S.melange >= 100 && !S.annonceMelange) {
          S.annonceMelange = true; SZ.son.bien(); majBol();
          const c = S.bolCentre(); SZ.fx.etoiles(c.x, c.y - 30, 10, 380);
          S.masc.expression('joie', 'rire'); parler('Pâte <b>bien lisse</b> !', 2200); plus(() => S && S.masc.repos(), 1500);
        }
      }
      vitesse *= .5;
      jauge.firstChild.style.width = S.melange + '%';
      dessinerPate(ctx, angle, tourne);
    });
  }
  /* quelle image de saladier pour l'état actuel */
  function etatBol() {
    if (S.verse) return S.lave >= 100 ? 'bol-propre' : S.lave >= 40 ? 'bol-mousse' : 'bol-traces';
    const ids = Object.keys(S.doses), g = compter(S.doses), C = S.R ? S.R.cible : LIBRE.cible;
    if (!ids.length) return 'bol-vide';
    const sansFarine = g.farine === 0;
    if (S.melange < 35) {
      if (ids.every(i => groupe(i) === 'farine')) return 'bol-farine';
      if (ids.every(i => ['farine', 'oeufs'].includes(groupe(i)))) return g.farine ? 'bol-farine-oeufs' : 'bol-grumeaux';
      return sansFarine && g.liquide ? 'bol-liquide' : 'bol-grumeaux';
    }
    if (S.melange < 85) return sansFarine ? 'bol-liquide' : 'bol-grumeaux';
    if (sansFarine || g.liquide > C.liquide[1] + 1 || g.liquide > g.farine + 1) return 'bol-liquide';
    if (g.farine > C.farine[1] + 1 || (C.liquide[0] > 0 && g.liquide === 0 && !g.oeufs)) return 'bol-sec';
    if (S.doses.piment || S.doses.poivre) return 'bol-piquant';
    if (S.doses.chocolat) return 'bol-choco';
    if (S.doses.fraise || S.doses.framboise) return 'bol-rose';
    if (S.doses.myrtille) return 'bol-myrtille';
    if (S.doses.carotte) return 'bol-carotte';
    if (S.doses.banane) return 'bol-banane';
    return 'bol-lisse';
  }
  /* fondu enchaîné entre deux images du saladier */
  function majBol() {
    if (!S || !S.bolImgs) return;
    const id = IMG('bol-vide') ? (premier(etatBol()) || (S.melange >= 85 ? 'bol-lisse' : 'bol-grumeaux')) : null;
    S.bolEl.classList.toggle('images', !!id);
    if (!id || id === S.bolSprite) return;
    S.bolSprite = id;
    const [a, b] = S.bolImgs;
    if (S.vue && S.vue.dockImg) S.vue.dockImg.src = SZ.SPRITES[id];
    b.src = SZ.SPRITES[id];
    b.classList.add('visible');
    setTimeout(() => { if (!S) return; a.src = SZ.SPRITES[id]; b.classList.remove('visible'); }, 260);
  }
  function couleurPate(doses) {
    let r = 0, g = 0, b = 0, n = 0;
    for (const id in doses) {
      const c = COUL[id] || '#EEE'; const k = doses[id] * (id === 'chocolat' || id === 'cannelle' ? 2 : 1);
      r += parseInt(c.slice(1, 3), 16) * k; g += parseInt(c.slice(3, 5), 16) * k; b += parseInt(c.slice(5, 7), 16) * k; n += k;
    }
    if (!n) return '#F4E6C8';
    const h = (v) => Math.round(v / n).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }
  /* sans les images du saladier : pâte peinte (repli) ; avec : seulement le remous du fouet */
  function dessinerPate(ctx, angle, tourne) {
    const W = 220, H = 90;
    ctx.clearRect(0, 0, W, H);
    const tot = total(S.doses);
    S.coulPate = couleurPate(S.doses);
    if (!tot || S.verse) return;
    const images = S.bolEl.classList.contains('images');
    if (images && !tourne) return;
    const cx = W / 2, cy = H * .62, rx = W * .4, ry = H * .3;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
    if (!images) {
      ctx.fillStyle = S.coulPate; ctx.fillRect(0, 0, W, H);
      const m = S.melange / 100;
      S.blobs.forEach(b => { const a = b.a + angle * (.6 + b.r * .4), r = b.r * rx * .8; ctx.globalAlpha = (1 - m) * .95; ctx.fillStyle = b.c; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .4, 26 - m * 10, 12 - m * 5, a, 0, Math.PI * 2); ctx.fill(); });
    }
    ctx.globalAlpha = images ? .35 : .3; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let s = 0; s < 40; s++) { const u = s / 40, a = angle * 1.5 + k * 2.1 + u * 5, r = u * rx * .9; ctx[s ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r * .38); }
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- pendant la cuisson : on lave le saladier (frotter avec l'éponge) ---------- */
  function lavage(e) {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S.verse || S.lave >= 100) return;
    const id = premier('eponge', 'torchon');
    const ep = SZ.sprite(id, 96); ep.classList.add('ingr-tenu', 'eponge');
    let p = SZ.versScene(e.clientX, e.clientY), d0 = p;
    SZ.pos(ep, p.x, p.y); S.root.appendChild(ep);
    const bouge = (ev) => {
      const q = SZ.versScene(ev.clientX, ev.clientY);
      SZ.pos(ep, q.x, q.y);
      const d = Math.hypot(q.x - p.x, q.y - p.y); p = q;
      const r = S.bolEl.getBoundingClientRect(), a = SZ.versScene(r.left, r.top), z = SZ.versScene(r.right, r.bottom);
      if (q.x < a.x - 20 || q.x > z.x + 20 || q.y < a.y - 40 || q.y > z.y + 20) return;
      const avant = S.lave;
      S.lave = Math.min(100, S.lave + d * .09);
      if (Math.random() < d * .02) SZ.fx.bulles(q.x, q.y + 20, 2, '#9CD3FF');
      if (Math.random() < d * .01) SZ.son.eau();
      if ((avant < 40 && S.lave >= 40) || (avant < 100 && S.lave >= 100)) majBol();
      if (S.lave >= 100 && avant < 100) {
        const c = S.bolCentre(); SZ.fx.etoiles(c.x, c.y - 40, 12, 420); SZ.son.bien();
        S.propre = true; parler('Saladier <b>tout propre</b> ! Bravo !', 2400);
        S.bolEl.setAttribute('aria-label', 'Saladier propre');
      }
    };
    const lache = () => { window.removeEventListener('pointermove', bouge); window.removeEventListener('pointerup', lache); window.removeEventListener('pointercancel', lache); ep.remove(); };
    window.addEventListener('pointermove', bouge); window.addEventListener('pointerup', lache); window.addEventListener('pointercancel', lache);
    void d0;
  }

  /* ---------- cuisiner : saladier → moule → four ---------- */
  async function cuisiner(force) {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || !S.R || S.etat !== 'prepa') return;
    if (S.vue && S.melange >= 70) { await fermerVue(); if (S !== S0) return; }
    const tot = total(S.doses);
    if (!tot) { S.masc.expression('triste', 'triste'); parler('Le saladier est <b>vide</b> !', 2200); plus(() => S && S.masc.repos(), 1500); SZ.son.faux(); S.frigo.ouvrir(); return; }
    if (S.melange < 70 && !force) { parler('D\'abord, <b>mélange</b> au fouet !', 2600); SZ.son.faux(); ouvrirVue('melange', S.bolEl); return; }
    /* Chou'zy prévient avant le four s'il manque quelque chose d'important (on peut quand même cuire) */
    if (!force && S.R.id !== 'libre') {
      const g = compter(S.doses), C = S.R.cible;
      const star = (S.R.requis || []).find(l => !l.some(i => S.doses[i]));
      const manque = g.farine === 0 ? 'la <b>farine</b>' : (C.oeufs[0] && !g.oeufs) ? 'les <b>œufs</b>' : (C.levure[0] && !g.levure) ? 'la <b>levure</b>'
        : star ? `l'ingrédient star (<b>${SZ.ITEMS[star[0]].nom.toLowerCase()}</b>)` : null;
      const sig = JSON.stringify(S.doses);
      if (manque && S.averti !== sig) {
        S.averti = sig; S.masc.expression('surpris', 'o'); SZ.son.faux();
        parler(`Il manque ${manque} ! Touche encore « Cuisiner » pour cuire quand même.`, 4200);
        plus(() => S && S.masc.repos(), 1600); return;
      }
    }
    S.etat = 'moule';
    S.frigo.fermer(); fermerEpicerie();
    S.pensee && S.pensee.classList.add('cache');

    majBarre(); majBouton();
    /* le moule de la recette arrive sur le plan de travail */
    const M = L.coin, F = FOUR[S.R.id] || ROND;
    const moule = SZ.el('div', { class: 'moule-atelier', role: 'button', tabindex: '0', 'aria-label': 'Le moule : l\'enfourner' });
    SZ.pos(moule, M.x, M.y, M.w, M.w * .72); moule.style.zIndex = 9;
    const vide = SZ.el('img', { src: SZ.SPRITES['moule-vide'] || SZ.SPRITES.moule, alt: '', class: 'vide' });
    const cru = IMG(F.cru) ? SZ.el('img', { src: SZ.SPRITES[F.cru], alt: '', class: 'cru' }) : null;
    const pate = cru ? null : SZ.el('div', { class: 'moule-pate', style: { background: S.coulPate } });
    moule.append(vide, cru || pate);
    S.scene.appendChild(moule);
    moule.animate([{ transform: 'translateY(-500px) rotate(-30deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    SZ.son.whoosh();
    await A(600); if (S !== S0) return; SZ.son.plop(); SZ.secouer(moule);
    /* on verse la pâte : le saladier se penche, la pâte coule dans le moule */
    await A(300);
    S.bolEl.animate([{ transform: 'none' }, { transform: 'translate(250px,-90px) rotate(-55deg)', offset: .4 }, { transform: 'translate(250px,-90px) rotate(-70deg)', offset: .75 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    await A(600); if (S !== S0) return; SZ.son.glouglou();
    const c = SZ.centre(moule);
    for (let i = 0; i < 26; i++) SZ.fx.ajouter({ t: 'goutte', x: c.x - 70 + SZ.rand(-6, 6), y: c.y - 120, vx: SZ.rand(10, 40), vy: SZ.rand(200, 300), g: 1600, s: SZ.rand(6, 10), c: S.coulPate, duree: .5, sol: c.y - 6, ph: i });
    if (cru) { cru.classList.add('visible'); } else { pate.style.transition = 'transform 0.8s ease-out'; pate.style.transform = 'scaleY(1)'; }
    await A(500); if (S !== S0) return;
    S.verse = true; majBol();
    SZ.fx.eclaboussure(c.x, c.y - 20, [S.coulPate, '#FFFFFF'], 10);
    await A(500); if (S !== S0) return;
    S.doses_ = Object.assign({}, S.doses);
    S.moule = moule;
    moule.classList.add('cliquable-moule');
    moule.onclick = () => { if (!S.four.ouvert) S.four.ouvrir(); else enfourner(); };
    moule.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moule.onclick(); } };
    parler('Ouvre le <b>four</b> !', 2600);
    S.four.el.classList.add('appel');
  }
  async function enfourner() {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || S.etat !== 'moule') return;
    if (!S.four.ouvert) { parler('La porte est <b>fermée</b> !', 2200); SZ.secouer(S.four.el); SZ.son.faux(); return; }
    S.etat = 'four';
    S.four.el.classList.remove('appel');
    const dep = SZ.centre(S.moule), arr = SZ.centre(S.four.cav);
    const F = FOUR[S.R.id] || ROND;
    const id = IMG(F.cru) ? F.cru : 'moule-vide';
    const im = SZ.image(id);
    S.moule.style.visibility = 'hidden';
    const part = im ? SZ.fx.image(im, dep.x, dep.y, { s: 100, duree: 3, vr: 0 }) : null;
    await SZ.tween(700, (e) => { if (!part) return; part.x = SZ.lerp(dep.x, arr.x, e); part.y = SZ.lerp(dep.y, arr.y + 30, e) - Math.sin(e * Math.PI) * 160; part.s = SZ.lerp(100, 74, e); part.vie = 0; }, SZ.ease.inOut);
    if (part) part.duree = 0;
    if (S !== S0) return;
    S.moule.remove();
    /* dans le four : les images du moule, du cru au doré (puis brûlé), en fondu */
    const g = SZ.el('div', { class: 'gateau-four' });
    const couches = {};
    if (IMG(F.cru)) {
      ['cru', 'pale', 'cuit', 'brule', 'plat', 'deborde', 'trop'].forEach(k => { if (F[k] && IMG(F[k])) { couches[k] = SZ.el('img', { src: SZ.SPRITES[F[k]], alt: '', class: 'couche ' + k }); g.appendChild(couches[k]); } });
      /* pas d'image « brûlé » pour ce moule : la version cuite noircit */
      if (!couches.brule && couches.cuit) { couches.brule = SZ.el('img', { src: couches.cuit.src, alt: '', class: 'couche brule carbonise' }); g.appendChild(couches.brule); }
      couches.cru.style.opacity = 1;
    } else {
      const dome = SZ.el('div', { class: 'dome' }); dome.style.background = S.coulPate;
      g.append(SZ.el('img', { src: SZ.SPRITES['moule-vide'] || SZ.SPRITES.moule, alt: '' }), dome);
      S.dome = dome;
    }
    S.four.contenu.innerHTML = ''; S.four.contenu.appendChild(g);
    S.couches = couches;
    SZ.son.plop();
    parler('Ferme la porte, choisis le <b>feu</b>, puis <b>lance</b> !', 3400);
    S.cuisson = { p: 0, temp: 0, lance: false };
    majBouton(); majEtapes();
  }
  function brancherFour() {
    const F = S.four;
    F.onTemp = (n) => {
      F.ecran(n ? `<span><b>${SZ.Deco.TEMPS[n].c}°</b><small>${SZ.Deco.TEMPS[n].n}</small></span>` : '<b>--</b>', null);
      if (S && S.cuisson && S.cuisson.lance) S.cuisson.temp = Math.max(S.cuisson.temp, n);
      S && majBouton();
    };
    F.onMarche = (on) => {
      if (!S) return;
      if (on && S.etat !== 'four') {
        if (S.etat === 'prepa' || S.etat === 'moule') parler(S.etat === 'moule' ? 'Mets d\'abord le <b>moule</b> dedans !' : 'Il n\'y a <b>rien</b> dans le four !', 2200);
        plus(() => S && F.setMarche(false), 300);
        return;
      }
      if (on && S.etat === 'four' && S.cuisson && !S.cuisson.lance) {
        if (F.ouvert) { parler('On <b>ferme la porte</b> avant de cuire !', 2600); SZ.son.faux(); plus(() => F.setMarche(false), 300); return; }
        if (!F.temp) { indiquerFeu(); plus(() => F.setMarche(false), 300); return; }
        lancerCuisson();
      } else if (!on && S.cuisson && S.cuisson.lance && !S.cuisson.fini) finirCuisson();
      majBouton();
    };
    F.onPorte = (ouvert) => {
      if (!S) return;
      if (ouvert && S.cuisson && S.cuisson.lance && !S.cuisson.fini) F.setMarche(false);
      if (ouvert && S.etat === 'cuit' && !S.sorti) sortirGateau();
      majBouton();
    };
    /* toucher l'intérieur du four ouvert : enfourner, sortir le gâteau, sinon refermer */
    F.onToucher = () => {
      if (!S || S.vue || !['moule', 'four', 'cuit'].includes(S.etat)) return false;
      ouvrirVue('four', F.el); return true;
    };
    F.onCavite = () => {
      if (!S) return;
      if (S.etat === 'moule') enfourner();
      else if (S.etat === 'cuit' && !S.sorti) sortirGateau();
      else F.fermer();
    };
    /* la lumière du four est allumée : l'intérieur est chaud et visible, comme sur la maquette */
    const allumer = () => { F.lumiere = true; F.rb[1].cible = 60; F.majA11y && F.majA11y(); };
    if (F.pret3d) allumer(); else F.onPret = allumer;
  }
  function lancerCuisson() {
    const C = S.cuisson, R = S.R, F = S.four;
    C.lance = true; C.temp = F.temp;
    S.etat = 'four';
    const jauge = SZ.el('div', { class: 'jauge-cuisson', role: 'progressbar', 'aria-label': 'Cuisson', 'aria-valuemin': 0, 'aria-valuemax': 100 }, [SZ.el('div', { class: 'zone' }), SZ.el('i'), SZ.el('span', { class: 'lbl', text: 'Cuisson' }), SZ.el('span', { class: 'etat-pret', text: 'Prêt !' })]);
    const [a, b] = R.cuisson.duree;
    jauge.querySelector('.zone').style.cssText = `left:${a}%;width:${b - a}%`;
    /* collée sous la vitre du four */
    const cs = F.cav.style, cx0 = parseFloat(cs.left), cy1 = parseFloat(cs.top) + parseFloat(cs.height), cw = parseFloat(cs.width);
    SZ.pos(jauge, cx0 - 6, cy1 + 10, cw + 12);
    F.couche.appendChild(jauge); S.jaugeCuisson = jauge;
    parler('Surveille la vitre : <b>sors-le</b> quand il est doré !', 3400);
    S.masc.humeur('ouvert', 'sourire');
    /* Chou'zy a faim : ventre qui gargouille, il se lèche les babines, il regarde le four */
    S.timers.push(setInterval(() => {
      if (!S || S.etat !== 'four' || !S.cuisson || !S.cuisson.lance) return;
      const m = (S.vue && S.vue.masc) || S.masc;
      if (m.occupe || Math.random() < .3) return;
      const b = m.bouche(), k = SZ.randi(0, 2);
      if (k === 0) { SZ.son.gargouille(); m.secouer(.3); SZ.fx.texte('grrr…', b.x + 80, b.y + 60, '#FFFBF0', 30); }
      else if (k === 1) { m.expression('joie', 'langue'); setTimeout(() => S && m.repos(), 700); }
      else { m.regardFixe = SZ.centre(S.four.cav); m.expression('etoiles', 'o'); setTimeout(() => { if (S) { m.regardFixe = null; m.repos(); } }, 1200); }
    }, 4200));
    /* pendant que ça cuit : le saladier sale attend d'être lavé */
    if (S.verse && S.lave < 100) plus(() => { if (S && S.etat === 'four' && S.lave < 100) { parler('En attendant, <b>lave le saladier</b> : frotte-le !', 3400); S.bolEl.classList.add('appel'); plus(() => S && S.bolEl.classList.remove('appel'), 3000); } }, 3800);
    const g = compter(S.doses);
    const gonfle = g.levure === 0 && R.cible.levure[0] ? 'plat' : g.levure > R.cible.levure[1] + 1 ? 'deborde' : null;
    const K = S.couches;
    /* version cuite de ce gâteau : à plat sans levure, qui déborde avec trop de levure */
    const cuit = (gonfle && K[gonfle]) || K.cuit;
    let alarme = 0;
    S.stopCuisson = SZ.chaqueImage((dt) => {
      if (!S || C.fini) return;
      const vit = [0, .55, 1, 1.6][F.temp] * (F.chaleur > .3 ? 1 : .25);
      C.p += dt * vit * 100 / 17;
      C.temp = Math.max(C.temp, F.temp);
      const p = C.p;
      jauge.querySelector('i').style.width = Math.min(100, p) + '%';
      jauge.setAttribute('aria-valuenow', Math.min(100, Math.round(p)));
      F.ecran(null, `<b>${Math.min(99, Math.floor(p))}%</b>`);
      if (K.cru) {
        /* fondu : cru → pâle → cuit → brûlé ; le gâteau monte un peu en cuisant */
        const op = { cru: 1 - SZ.clamp(p / (a * .75), 0, 1), cuit: SZ.clamp((p - a * .5) / (a * .5), 0, 1), brule: SZ.clamp((p - b - 6) / 12, 0, 1) };
        if (K.pale && cuit === K.cuit) K.pale.style.opacity = SZ.clamp(p / (a * .5), 0, 1) * (1 - op.cuit);
        Object.values(K).forEach(im => { if (im !== K.cru && im !== K.pale && im !== cuit && im !== K.brule) im.style.opacity = 0; });
        K.cru.style.opacity = op.cru;
        cuit.style.opacity = op.cuit * (1 - op.brule * .9);
        if (K.trop && !gonfle) K.trop.style.opacity = SZ.clamp((p - b) / 10, 0, 1) * (1 - op.brule);
        if (K.brule) K.brule.style.opacity = op.brule;
        const mont = gonfle === 'plat' ? .97 : SZ.lerp(.94, 1.02, SZ.clamp(p / a, 0, 1));
        cuit.parentElement.style.transform = `scale(${mont})`;
      } else if (S.dome) {
        const h = Math.min(1, p / (a * .9));
        const f = gonfle === 'plat' ? .25 : gonfle === 'deborde' ? 1.7 : 1;
        S.dome.style.transform = `scaleY(${.25 + Math.max(.2, f * h) * .9})`;
      }
      /* signal « prêt » : la jauge dit « Prêt ! », le four brille, ding */
      const pret = p >= a && p <= b;
      if (pret && !C.pret) { C.pret = true; jauge.classList.add('pret'); F.el.classList.add('pret'); SZ.son.ding(); S.masc.expression('etoiles', 'rire'); parler('Il est <b>doré</b> : sors-le !', 2400); majBouton(); }
      if (!pret && C.pret && p > b) { C.pret = false; jauge.classList.remove('pret'); jauge.classList.add('trop'); F.el.classList.remove('pret'); majBouton(); }
      const cav = SZ.centre(F.cav);
      if (p > b + 6 && Math.random() < dt * (p - b) / 6) SZ.fx.fumee(cav.x + SZ.rand(-60, 60), L.four.y + 40, 1, undefined, .6);
      if (p > b + 10) { alarme -= dt; if (alarme < 0) { SZ.son.sonnette(); alarme = .8; S.masc.expression('surpris', 'o'); S.masc.sueur(true); F.el.classList.add('alerte'); } }
      if (p >= 130) finirCuisson();
    });
    majBouton();
  }
  function finirCuisson() {
    const C = S.cuisson; if (!C || C.fini) return;
    C.fini = true;
    S.stopCuisson && S.stopCuisson();
    S.four.setMarche(false); S.four.el.classList.remove('alerte', 'pret');
    S.masc.sueur(false); S.masc.humeur('joie', 'rire');
    SZ.son.ding();
    S.etat = 'cuit';
    majEtapes();
    if (S.four.ouvert) sortirGateau();
    else parler('Ding ! <b>Ouvre</b> le four.', 2400);
    majBouton();
  }
  /* sortir du four : le moule (le même qu'on voyait cuire) vient sur le plan de travail */
  async function sortirGateau() {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || !S.R || S.sorti || !S.cuisson) return;
    S.sorti = true;
    if (S.vue) { await A(650); if (S !== S0) return; await fermerVue(); if (S !== S0) return; }
    S.jaugeCuisson && S.jaugeCuisson.remove();
    const res = evaluer(S.doses_ || S.doses, S.R, S.cuisson, { trop: S.tropMelange });
    S.res = res;
    const principal = res.def[0];
    const dep = SZ.centre(S.four.cav);
    /* l'image du moule qui correspond au verdict (un gâteau « un peu trop cuit » n'est pas noir) */
    const K = S.couches || {}, p = S.cuisson.p, [za] = S.R.cuisson.duree;
    const visible = res.def.includes('brule') ? K.brule : res.def.includes('cru') && p < za * .6 ? K.cru
      : res.def.includes('plat') && K.plat ? K.plat : res.def.includes('deborde') && K.deborde ? K.deborde
      : p < za && K.pale ? K.pale : (K.cuit || null);
    S.mouleSorti = visible ? { src: visible.src, carbonise: visible.classList.contains('carbonise') } : null;
    S.four.contenu.innerHTML = '';
    if (principal === 'brule') { SZ.fx.fumee(dep.x, dep.y - 20, 30, undefined, 1); SZ.son.toux(); }
    else SZ.fx.vapeur(dep.x, dep.y - 20, 18);
    const C = L.coin;
    const m = SZ.el('div', { class: 'moule-atelier sorti', role: 'button', tabindex: '0', 'aria-label': 'Le gâteau dans son moule : démouler' });
    SZ.pos(m, C.x, C.y, C.w, C.w * .72); m.style.zIndex = 9;
    if (S.mouleSorti) m.appendChild(SZ.el('img', { src: S.mouleSorti.src, alt: '', class: S.mouleSorti.carbonise ? 'carbonise' : '' }));
    else m.appendChild(SZ.el('img', { src: SZ.SPRITES.moule || SZ.SPRITES['moule-vide'], alt: '' }));
    S.scene.appendChild(m);
    m.animate([{ transform: 'translate(220px,-160px) scale(.6)', opacity: .2 }, { transform: 'translate(90px,-120px) scale(.85)', offset: .5 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    S.mouleEl = m;
    m.onclick = demouler; m.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); demouler(); } };
    await A(700); if (S !== S0) return;
    SZ.son.plop(); SZ.fx.vapeur(SZ.centre(m).x, SZ.centre(m).y - 40, 8);
    S.etat = 'sorti';
    S.four.fermer();
    parler(principal ? 'Hmm… <b>démoule-le</b> pour voir ?' : 'Ça sent bon ! <b>Démoule-le</b> !', 2600);
    majBouton();
  }
  /* l'image du résultat : propre à chaque recette ET à chaque raté (planches Tripo), sinon la plus proche */
  function spriteResultat(res) {
    const R = S.R, F = FOUR[R.id] || ROND, k0 = res.def[0] || 'ok';
    /* équivalences : « trop liquide » = cœur cru, saladier vide = soupe ; la création libre est un gâteau au yaourt */
    const k = { trop_liquide: 'cru', rien: 'liquide', dur: 'omelette' }[k0] || k0;
    const propre = 'res-' + (R.id === 'libre' ? 'gateau-yaourt' : R.id) + '-' + k;
    if (IMG(propre)) return propre;
    if (!res.def.length) return premier(F.fini, R.sprite) || R.sprite;
    const moule = { brule: F.brule, plat: F.plat, deborde: F.deborde }[k];
    return premier(moule, (SZ.DEFAUTS[k0] || {}).sprite) || R.sprite;
  }
  /* démoulage : pouf ! le gâteau apparaît sur le présentoir (révélation en lumière s'il est réussi) */
  async function demouler() {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || S.etat !== 'sorti') return;
    S.etat = 'deco';
    const res = S.res, principal = res.def[0];
    const sprite = spriteResultat(res);
    S.spriteFinal = sprite; SZ.image(sprite);   /* préchargé pour le repas */
    const c = SZ.centre(S.mouleEl);
    S.mouleEl.animate([{ transform: 'none' }, { transform: 'translateY(-40px) rotate(180deg) scale(.8)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
    SZ.son.whoosh(); SZ.fx.farine(c.x, c.y, 18);
    await A(380); if (S !== S0) return;
    S.mouleEl.remove();
    const P = L.presentoir;
    const pres = SZ.el('div', { class: 'presentoir-atelier' });
    SZ.pos(pres, P.x, P.y, P.w, P.w * .86); pres.style.zIndex = 9;
    const gat = SZ.el('div', { class: 'gateau-pose', role: 'img', 'aria-label': principal ? SZ.DEFAUTS[principal].titre : S.R.nom }, SZ.sprite(sprite, P.w * .74));
    pres.append(SZ.el('img', { class: 'pied', src: SZ.SPRITES.presentoir, alt: '' }), gat);
    S.scene.appendChild(pres);
    S.pres = pres; S.gat = gat;
    /* les fruits mis dans la pâte se voient sur le gâteau (une mangue, des cerises…) */
    if (!principal || SZ.DEFAUTS[principal].grave < 3) {
      const fruits = Object.keys(S.doses_ || S.doses).filter(i => groupe(i) === 'fruit' && i !== 'carotte').slice(0, 3);
      fruits.forEach((f, k) => [0, 1].forEach(j => {
        const d = SZ.sprite(f, 40); d.classList.add('deco-posee', 'fruit-pate');
        const w = P.w * .74;
        SZ.pos(d, w * (.22 + k * .2 + j * .1), w * (.16 + j * .08 + (k % 2) * .04));
        gat.appendChild(d);
      }));
    }
    gat.animate([{ transform: 'scale(.2) translateY(60px)', opacity: 0 }, { transform: 'scale(1.18,.86)', offset: .6 }, { transform: 'scale(.94,1.08)', offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'ease-out' });
    SZ.son.plop();
    if (!principal) await reveler(pres, S.R.nom, res.etoiles);
    else {
      /* raté : petit nuage comique, il fait une drôle de tête */
      SZ.fx.fumee(c.x + 40, c.y - 30, principal === 'brule' ? 16 : 6, principal === 'brule' ? undefined : ['#FFFFFF', '#F5EFEA'], .7);
      gat.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], { duration: 700 });
      SZ.son.boing();
    }
    if (S !== S0) return;
    /* décoration : seulement si le gâteau est mangeable */
    if (!res.def.length || SZ.DEFAUTS[principal].grave < 3) ouvrirDeco();
    else parler('Hmm… je <b>goûte</b> quand même ?', 2600);
    majBouton();
  }
  /* révélation « ta-da » : rayons qui tournent, halo, étincelles et nom du gâteau */
  async function reveler(pres, nom, etoiles) {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    const r = SZ.el('div', { class: 'revelation', 'aria-hidden': 'true' }, [SZ.el('div', { class: 'rayons' }), SZ.el('div', { class: 'halo' }), SZ.el('div', { class: 'ruban-nom', text: nom })]);
    pres.prepend(r);
    const c = SZ.centre(pres);
    SZ.son.bravo(); SZ.fx.etoiles(c.x, c.y - 40, 20, 600);
    S.masc.expression('etoiles', 'rire'); S.masc.sauter(1.2);
    for (let i = 0; i < 4 && S; i++) { await A(260); SZ.fx.etoiles(c.x + SZ.rand(-110, 110), c.y + SZ.rand(-120, 40), 4, 200); }
    if (etoiles === 3) SZ.fx.confettis(c.x, c.y - 60, 50, 900);
    await A(900); if (S !== S0) return;
    r.classList.add('reste');
  }
  /* décorer : on pose des garnitures sur le gâteau (elles restent collées) */
  function ouvrirDeco() {
    S.barre.innerHTML = '';
    S.barre.classList.add('deco');
    S.barre.setAttribute('aria-label', 'Décorations');
    TOPPINGS.forEach(id => {
      const t = SZ.el('button', { class: 'tuile', 'aria-label': 'Poser ' + SZ.ITEMS[id].nom.toLowerCase() + ' sur le gâteau' }, SZ.sprite(id, 76));
      t.addEventListener('pointerdown', (e) => poserDeco(id, t, e));
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poserDeco(id, t, null); } });
      S.barre.appendChild(t);
    });
    parler('<b>Décore</b> ton gâteau, puis fais-moi goûter !', 3000);
  }
  function poserDeco(id, el, e) {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || S.etat !== 'deco') return;
    if (S.deco.length >= 10) { parler('C\'est déjà <b>bien décoré</b> !', 1800); return; }
    SZ.son.pop();
    const sp = SZ.sprite(id, 64); sp.classList.add('ingr-tenu');
    const dep = SZ.centre(el), p0 = e ? SZ.versScene(e.clientX, e.clientY) : dep;
    SZ.pos(sp, p0.x, p0.y); S.root.appendChild(sp);
    const zone = () => { const r = S.gat.getBoundingClientRect(), a = SZ.versScene(r.left, r.top), b = SZ.versScene(r.right, r.bottom); return { x0: a.x + (b.x - a.x) * .18, x1: b.x - (b.x - a.x) * .18, y0: a.y + (b.y - a.y) * .12, y1: a.y + (b.y - a.y) * .55 }; };
    const coller = (p) => {
      const Z = zone();
      const q = { x: SZ.clamp(p.x, Z.x0, Z.x1), y: SZ.clamp(p.y, Z.y0, Z.y1) };
      const r = S.gat.getBoundingClientRect(), o = SZ.versScene(r.left, r.top);
      sp.remove();
      if (id === 'sucre') { SZ.fx.sucre(q.x, q.y - 30, 26); SZ.son.sucre(); S.deco.push(id); return; }
      const d = SZ.sprite(id, 54); d.classList.add('deco-posee');
      SZ.pos(d, q.x - o.x - 27, q.y - o.y - 27);
      S.gat.appendChild(d);
      d.animate([{ transform: 'translateY(-40px) scale(1.3)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      SZ.son.plop(); S.deco.push(id);
      if (S.deco.length === 3) { S.masc.expression('etoiles', 'rire'); parler('Trop <b>joli</b> !', 1600); }
    };
    if (!e) { const Z = zone(); coller({ x: SZ.rand(Z.x0, Z.x1), y: SZ.rand(Z.y0, Z.y1) }); return; }
    let bouge = false;
    const deplacer = (ev) => { const p = SZ.versScene(ev.clientX, ev.clientY); if (Math.hypot(p.x - p0.x, p.y - p0.y) > 8) bouge = true; SZ.pos(sp, p.x, p.y); };
    const lacher = (ev) => {
      window.removeEventListener('pointermove', deplacer); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher);
      const p = SZ.versScene(ev.clientX, ev.clientY), Z = zone();
      const surGateau = p.x > Z.x0 - 40 && p.x < Z.x1 + 40 && p.y > Z.y0 - 80 && p.y < Z.y1 + 60;
      if (!bouge) coller({ x: SZ.rand(Z.x0, Z.x1), y: SZ.rand(Z.y0, Z.y1) });
      else if (surGateau) coller(p);
      else { sp.remove(); SZ.son.whoosh(); }
    };
    window.addEventListener('pointermove', deplacer); window.addEventListener('pointerup', lacher); window.addEventListener('pointercancel', lacher);
  }

  /* ---------- Chou'zy goûte et réagit ---------- */
  async function donnerAChouzy() {
    const S0 = S; /* la partie de ce geste (on a pu changer d'activité entre-temps) */
    if (!S || S.etat !== 'deco') return;
    S.etat = 'mange';
    majBouton();
    /* pendant la dégustation : plus de bandeau, de bulle ni de pensée devant Chou'zy */
    S.root.classList.add('degustation');
    const dep = SZ.centre(S.gat);
    const res = S.res, principal = res.def[0];
    /* il pique d'abord un fruit posé sur le dessus, et le montre */
    const fruit = S.deco.find(i => groupe(i) === 'fruit');
    if (fruit) {
      const f = [...S.gat.querySelectorAll('.deco-posee')].find(d => d.dataset.id === fruit);
      const pf = f ? SZ.centre(f) : { x: dep.x, y: dep.y - 50 };
      f && (f.style.visibility = 'hidden');
      await S.masc.manger(fruit, pf, { type: 'moelleux', taille: 46, bouchees: 1, rapide: true });
      if (S !== S0) return;
      S.masc.expression('coeur', 'rire'); SZ.fx.coeurs(S.masc.bouche().x, S.masc.bouche().y - 60, 3); await A(500);
    }
    S.gat.style.visibility = 'hidden';
    S.pres.querySelector('.revelation') && S.pres.querySelector('.revelation').remove();
    /* chaque gâteau se mange à sa façon */
    const type = ['liquide', 'trop_liquide', 'cru'].includes(principal) ? 'liquide' : ['omelette', 'dur'].includes(principal) ? 'caoutchouc'
      : (['cookie', 'madeleines'].includes(S.R.id) || ['sec', 'friable', 'brule'].includes(principal)) ? 'croquant' : 'moelleux';
    await S.masc.manger(S.spriteFinal, dep, { type });
    if (S !== S0) return;
    const reaction = principal ? SZ.DEFAUTS[principal].reaction : res.etoiles === 3 ? 'parfait' : res.etoiles === 2 ? 'bon' : 'mouais';
    await jouerReaction(reaction);
    if (S !== S0) return;
    S.masc.repos();
    S.root.classList.remove('degustation');
    resultat(res);
  }
  /* ---------- réactions extrêmes (façon Adibou, Tomodachi Life) : Chou'zy traverse l'écran ----------
     chaque réaction a plusieurs variantes tirées au hasard, dont la réaction « sur place » d'origine */
  async function jouerReaction(nom, force) {
    const XL = REACTIONS_XL[nom] || [];
    const choix = force != null ? [null, ...XL][force] : SZ.pick([null, ...XL]);
    if (!choix || SZ.calme) { if (nom === 'mouais') await XL[0](); else await S.masc.reagir(nom); return; }
    S.masc.occupe = true;
    try { await choix(); } catch (e) { console.error(e); }
    await revenir();
    S.masc.occupe = false;
  }
  let pos = { x: 0, y: 0, r: 0 };
  async function bouger(x, y, ms, r = 0, easing = 'cubic-bezier(.3,1.2,.5,1)') {
    if (!S) return;
    const a = S.masc.el.animate([{ translate: `${pos.x}px ${pos.y}px`, rotate: pos.r + 'deg' }, { translate: `${x}px ${y}px`, rotate: r + 'deg' }], { duration: ms, easing, fill: 'forwards' });
    pos = { x, y, r };
    await a.finished.catch(() => { });
  }
  async function revenir() {
    if (!S) return;
    await bouger(0, 0, 500, 0);
    S.masc.el.getAnimations().forEach(a => a.cancel()); pos = { x: 0, y: 0, r: 0 };
  }
  const M = () => S.masc, B = () => S.masc.bouche();
  const boireAuFrigo = async () => {
    await bouger(-420, 40, 650, -8, 'ease-in-out');
    S.frigo.ouvrir();
    for (let i = 0; i < 4; i++) { SZ.son.glouglou(); M().expression('plisse', 'o'); SZ.fx.gouttes(B().x, B().y, 6, SZ.COUL.eau, 260); M().sy.impulsion(.6); await A(320); }
    S.frigo.fermer(); M().expression('joie', 'vague'); SZ.fx.texte('Ouf…', B().x, B().y - 120, '#FFFBF0', 40);
  };
  const REACTIONS_XL = {
    mouais: [async () => { M().expression('plisse', 'vague'); M().secouer(.4); SZ.fx.texte('Mouais…', B().x, B().y - 140, '#FFFBF0', 42); SZ.son.zzz(); await A(1400); }],
    piquant: [
      async () => { /* dragon : il crache du feu des deux côtés, fume de la toque, court boire au frigo */
        M().teindre('#FF8A7A'); M().expression('x', 'feu'); SZ.fx.texte('AAAAH !', B().x, B().y - 190, '#FF5A2A', 72);
        for (let i = 0; i < 8; i++) { SZ.fx.feu(B().x, B().y, i % 2 ? 0 : Math.PI, 16, 1.3); SZ.fx.fumee(B().x + SZ.rand(-40, 40), B().y - 200, 2, ['#FFFFFF', '#F5EFEA'], .7); SZ.son.feu(); M().secouer(.6); await A(170); }
        await boireAuFrigo();
      },
      async () => { /* fusée : il décolle, disparaît en haut et retombe */
        M().teindre('#FF8A7A'); M().expression('x', 'feu'); SZ.fx.texte('ÇA BRÛÛLE !', B().x, B().y - 190, '#FF5A2A', 64);
        const t = setInterval(() => S && SZ.fx.feu(B().x, B().y + 160, Math.PI / 2, 10, 1), 60);
        SZ.son.feu(); await bouger(0, -820, 900, 0, 'cubic-bezier(.6,0,.9,.6)'); clearInterval(t); await A(500);
        M().expression('spirale', 'vague'); await bouger(0, 0, 800, 0, 'cubic-bezier(.3,1.6,.5,1)'); SZ.son.boing(); SZ.fx.etoiles(B().x, B().y - 120, 10);
      }],
    sale: [async () => { M().expression('x', 'langue'); SZ.fx.texte('DE L’EAU !', B().x, B().y - 190, '#9CD3FF', 60); await boireAuFrigo(); }],
    brule: [
      async () => { /* grosse toux noire, toque roussie qui fume, il s'évente */
        M().teindre('#7C6F68'); M().expression('x', 'o');
        for (let i = 0; i < 5; i++) { SZ.fx.fumee(B().x, B().y, 10, undefined, 1.2); SZ.son.toux(); M().secouer(.8); M().sy.impulsion(1); await A(330); }
        const fumeTop = setInterval(() => S && SZ.fx.fumee(B().x + SZ.rand(-50, 50), B().y - 220, 1, undefined, .5), 120);
        const ev = SZ.image('eventail');
        for (let i = 0; i < 6; i++) { if (ev) SZ.fx.image(ev, B().x + 150, B().y - 40, { s: 60, duree: .3, r: i % 2 ? -.5 : .4, vr: 0 }); SZ.son.whoosh(); await A(260); }
        clearInterval(fumeTop);
      },
      async () => { /* il tombe à la renverse, des étoiles autour de la tête */
        M().teindre('#7C6F68'); M().expression('x', 'langue'); SZ.son.tombe(); SZ.fx.fumee(B().x, B().y, 16);
        await bouger(40, 70, 520, -84, 'cubic-bezier(.5,0,.8,.5)'); SZ.son.boing();
        for (let i = 0; i < 4; i++) { SZ.fx.etoiles(B().x - 60, B().y - 40, 4, 140); await A(320); }
        const ex = SZ.image('extincteur'); if (ex) SZ.fx.image(ex, B().x + 180, B().y - 60, { s: 70, duree: 1.2, vr: 0 });
        SZ.son.pschitt(); SZ.fx.fumee(B().x + 120, B().y - 40, 14, ['#FFFFFF', '#EAF6FF'], 1);
        await A(500); M().expression('spirale', 'vague');
      }],
    beurk: [
      async () => { /* il part en courant hors de l'écran (vers l'évier) et revient en frissonnant */
        M().teindre('#B9DD8E'); M().expression('plisse', 'langue'); SZ.son.beurk(); SZ.fx.texte('BEUUURK !', B().x, B().y - 190, '#9BCB5B', 70);
        await bouger(1100, 20, 700, 10, 'ease-in'); SZ.son.splash(); await A(900);
        await bouger(0, 0, 700, 0, 'ease-out');
        for (let i = 0; i < 8; i++) { M().rot.impulsion((i % 2 ? 1 : -1) * 120); await A(70); }
        M().expression('plisse', 'vague');
      },
      async () => { /* il recrache tout en jet */
        M().teindre('#B9DD8E'); M().expression('x', 'grand'); SZ.son.beurk();
        for (let k = 0; k < 3; k++) { for (let i = 0; i < 14; i++) SZ.fx.ajouter({ t: 'rond', x: B().x, y: B().y, vx: SZ.rand(380, 720) * (k % 2 ? -1 : 1), vy: SZ.rand(-260, 40), g: 1100, s: SZ.rand(4, 9), c: SZ.pick(SZ.COUL.beurk), duree: .9 }); M().dx.impulsion(k % 2 ? 500 : -500); await A(380); }
        for (let i = 0; i < 6; i++) { M().rot.impulsion((i % 2 ? 1 : -1) * 90); await A(80); }
      }],
    sucre: [async () => { /* crise de sucre : il rebondit partout, yeux en spirale, puis s'écroule et s'endort */
      M().expression('spirale', 'rire'); SZ.fx.texte('SUUUCRE !', B().x, B().y - 190, '#F35496', 70); M().vibre = 4;
      for (const [x, y] of [[-320, -140], [300, -220], [-220, 40], [340, -20], [-80, -260], [180, 30]]) { await bouger(x, y, 230, SZ.rand(-40, 40), 'ease-out'); SZ.son.boing(); SZ.fx.sucre(B().x, B().y, 12); }
      M().vibre = 0; await bouger(0, 70, 600, 82, 'cubic-bezier(.5,0,.8,.5)'); SZ.son.tombe();
      M().expression('endormi', 'vague');
      for (let i = 0; i < 3; i++) { SZ.fx.texte('Z', B().x + 40 + i * 30, B().y - 140 - i * 40, '#FFFBF0', 40 + i * 12); SZ.son.zzz(); await A(450); }
    }],
    liquide: [
      async () => { /* il sort une paille et aspire */
        M().expression('plisse', 'o'); const pa = SZ.image('paille');
        if (pa) SZ.fx.image(pa, B().x + 50, B().y + 30, { s: 70, duree: 2, r: .5, vr: 0 });
        for (let i = 0; i < 5; i++) { SZ.son.glouglou(); M().expression('plisse', i % 2 ? 'gonfle' : 'o'); M().sy.impulsion(.5); await A(330); }
        SZ.fx.texte('SLUUURP', B().x, B().y - 160, '#9CD3FF', 56);
      },
      async () => { /* la pâte lui coule sur la tête */
        M().expression('plisse', 'vague'); const c = S.coulPate || '#F4E6C8';
        for (let i = 0; i < 26; i++) { SZ.fx.ajouter({ t: 'goutte', x: B().x + SZ.rand(-110, 110), y: B().y - 300, vy: SZ.rand(80, 200), g: 1300, s: SZ.rand(7, 12), c, duree: .8 }); if (i % 5 === 0) SZ.son.splash(); await A(50); }
        M().teindre(c); SZ.fx.texte('Une soupe ?!', B().x, B().y - 190, '#9CD3FF', 58); await A(800);
      }],
    parfait: [
      async () => { /* danse de la joie, larmes de joie, cœurs */
        M().expression('coeur', 'rire'); SZ.son.bravo(); SZ.fx.texte('DÉLICIEUX !', B().x, B().y - 200, '#FFD84D', 70);
        for (let i = 0; i < 6; i++) { await bouger(i % 2 ? 90 : -90, -50, 200, i % 2 ? 14 : -14, 'ease-out'); SZ.fx.coeurs(B().x, B().y - 80, 2); SZ.fx.gouttes(B().x + (i % 2 ? 40 : -40), B().y - 90, 2, SZ.COUL.eau, 160); await bouger(0, 0, 160, 0); }
        SZ.fx.confettis(B().x, B().y - 100, 80, 1000);
      },
      async () => { /* toupie et feu d'artifice */
        M().expression('etoiles', 'rire'); SZ.son.bravo();
        await bouger(0, -120, 900, 720, 'cubic-bezier(.3,.8,.4,1)');
        for (let i = 0; i < 5; i++) { SZ.fx.etoiles(SZ.rand(300, 1300), SZ.rand(150, 450), 16, 520); SZ.son.ding(); await A(240); }
        SZ.fx.confettis(800, 300, 80, 1100);
      }]
  };
  const ico = (id) => `<span class="ico">${IMG(id) ? `<img src="${SZ.SPRITES[id]}" alt="">` : ''}</span>`;
  function resultat(res) {
    const R = S.R;
    const id = 'et-atelier-' + R.id;
    const avant = SZ.save.get(id, 0);
    if (res.etoiles > avant) SZ.save.set(id, res.etoiles);
    if (R.id !== 'libre') SZ.save.etoiles('atelier', R.id, res.etoiles);
    /* la vitrine garde la photo du plus beau gâteau de chaque recette */
    if (!res.def.length && res.etoiles >= avant && R.id !== 'libre') { const v = SZ.save.get('vitrine', {}); v[R.id] = S.spriteFinal; SZ.save.set('vitrine', v); }
    majEtoiles();
    const box = SZ.el('div', { class: 'resultat-atelier' });
    box.innerHTML = SZ.etoilesHTML(res.etoiles);
    if (res.def.length) res.def.forEach(k => {
      const D = SZ.DEFAUTS[k];
      box.appendChild(SZ.el('div', { class: 'explication attention', html: `${ico(ICO_DEF[k])}<div><b>${D.titre}</b><p>${D.pourquoi}</p><p><em>Astuce :</em> ${D.astuce}</p></div>` }));
    });
    res.notes.forEach(([i, t, p]) => box.appendChild(SZ.el('div', { class: 'explication', html: `${ico(i)}<div><b>${t}</b><p>${p}</p></div>` })));
    /* pas de « bravo » sur un gâteau immangeable : on garde le message clair */
    const immangeable = res.def.some(k => SZ.DEFAUTS[k].grave >= 3);
    const bravos = immangeable ? [] : (res.bravos || []).slice();
    if (S.propre) bravos.push('propre');
    if (S.tachesVues && !(S.taches || []).length) bravos.push('cuisineNette');
    if (S.deco.filter(i => groupe(i) === 'fruit').length >= 2) bravos.push('deco');
    const BR = Object.assign({}, SZ.BRAVOS, {
      propre: { titre: 'Cuisine rangée', texte: 'Tu as lavé le saladier pendant la cuisson : c\'est ce que font les vrais chefs !' },
      deco: { titre: 'Déco fruitée', texte: 'Des fruits sur le dessus : c\'est beau, et moins sucré que des bonbons.' },
      cacao: { titre: 'Cacao malin', texte: 'Le cacao donne le goût du chocolat avec bien moins de sucre et de gras qu’une tablette.' },
      cuisineNette: { titre: 'Plan de travail nickel', texte: 'Tu as nettoyé les taches au fur et à mesure : pas de microbes qui traînent !' }
    });
    if ((S.taches || []).length) box.appendChild(SZ.el('div', { class: 'explication', html: `${ico('eponge')}<div><b>Le plan de travail est resté sale</b><p>Touche les taches pour les nettoyer : une cuisine propre, c’est moins de microbes.</p></div>` }));
    bravos.forEach(k => { const B = BR[k]; box.appendChild(SZ.el('div', { class: 'explication bien', html: `${ico(ICO_BRAVO[k])}<div><b>${B.titre}</b><p>${B.texte}</p></div>` })); });
    if (S.deco.filter(i => ['chocolat', 'sucre', 'creme'].includes(i)).length >= 4) box.appendChild(SZ.el('div', { class: 'explication', html: `${ico('sucre')}<div><b>Déco très sucrée</b><p>Chocolat, sucre et crème sur le dessus, ça s'ajoute au sucre de la pâte : un peu, c'est bon !</p></div>` }));
    box.appendChild(SZ.el('div', { class: 'explication bien', html: `${ico('i-ampoule')}<div><b>Le savais-tu ?</b><p>${R.savoir}</p></div>` }));
    if (S.mode === 'montre' && S.montre) box.insertBefore(SZ.el('div', { class: 'explication', html: `${ico('i-chrono')}<div><b>Temps : ${S.montre.duree.toFixed(0)} s</b><p>${S.montre.ordreOk ? 'Tu as respecté l\'ordre de la recette.' : 'Attention à l\'ordre : dans la recette, on commence par ' + S.montre.ordre.map(i => SZ.ITEMS[i].nom.toLowerCase()).slice(0, 3).join(', ') + '.'}</p></div>` }), box.children[1]);
    const titre = !res.def.length ? (res.etoiles === 3 ? SZ.pick(['Parfait !', 'Un vrai chef !', 'Magnifique !']) : 'Pas mal du tout !') : SZ.DEFAUTS[res.def[0]].titre;
    if (!res.def.length && res.etoiles === 3) { SZ.fx.confettis(800, 300, 90, 1.4); SZ.son.bravo(); }
    /* raté seulement à cause du four : on peut recuire la même pâte, sans tout refaire */
    const juste4 = res.def.length && res.def.every(k => k === 'cru' || k === 'brule');
    const actions = [];
    if (juste4) actions.push({ texte: 'Recuire ma pâte', classe: 'vert', ico: 'recommencer', fn: () => SZ.ouvrir('atelier', { recette: R.id === 'libre' ? undefined : R.id, mode: S.mode || (R.id === 'libre' ? 'libre' : undefined), doses: S.doses_ }) });
    actions.push({ texte: 'Recommencer', classe: 'creme', ico: 'recommencer', fn: recommencer });
    actions.push({ texte: 'Autre activité', classe: 'dore', ico: 'livre', fn: () => carnet(true) });
    actions.push({ texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() });
    SZ.modale({ ruban: res.def.length ? 'Raté… mais on apprend !' : R.nom, titre, contenu: box, largeur: 900, fermable: false, actions });
  }

  /* ---------- indice quand on touche Chou'zy ---------- */
  function indice() {
    if (!S || !S.R || S.masc.occupe) return;
    const g = compter(S.doses), C = S.R.cible;
    let txt;
    if (S.etat === 'prepa') {
      const manque = ['farine', 'oeufs', 'liquide', 'gras', 'levure'].find(k => g[k] < C[k][0]);
      const trop = ['sucre', 'sel', 'levure', 'gras', 'oeufs', 'farine'].find(k => g[k] > C[k][1]);
      const NOMS = { farine: 'de la <b>farine</b>', oeufs: 'des <b>œufs</b>', liquide: 'un <b>liquide</b> (lait, yaourt…)', gras: 'du <b>beurre</b> ou de l\'huile', levure: 'de la <b>levure</b>' };
      if (trop) txt = `Un peu trop de <b>${trop === 'gras' ? 'beurre' : trop}</b>…`;
      else if (manque) txt = `Il manque ${NOMS[manque]}.`;
      else if (S.melange < 70) txt = 'Maintenant, <b>mélange</b> au fouet !';
      else txt = 'C\'est prêt ! Touche <b>« Cuisiner ! »</b>';
    } else if (S.etat === 'four') txt = `Cette recette cuit à feu <b>${S.R.cuisson.temp}</b>.`;
    else txt = SZ.pick(['Hihi, ça chatouille !', 'J\'ai faim…', 'Tu cuisines bien !']);
    parler(txt, 2800);
  }

  /* ---------- mode contre la montre : mémoriser, doser vite, cuire ---------- */
  function lancerMontre() {
    const tot = SZ.save.totalEtoiles('atelier');
    const R = SZ.pick(SZ.RECETTES.filter((r, i) => r.id !== 'clafoutis' && tot >= (SEUILS[i] || 0)));
    const liste = doseRecette(R);
    const ordre = Object.keys(liste);
    S.montre = { R, liste, ordre, duree: 0, ordreOk: true };
    choisirRecette(R);
    const box = SZ.el('div', { class: 'memo-recette' });
    ordre.forEach((id, i) => box.appendChild(SZ.el('div', { class: 'memo-ligne' }, [SZ.el('b', { text: (i + 1) + '.' }), SZ.sprite(id, 64), SZ.el('span', { text: `${liste[id]} × ${SZ.ITEMS[id].nom}` })])));
    box.appendChild(SZ.el('p', { html: `Cuisson : feu <b>${R.cuisson.temp}</b>. Mémorise bien : la fiche va disparaître !` }));
    const jauge = SZ.el('div', { class: 'jauge' }, SZ.el('i', { style: { width: '100%', transition: 'width 8s linear', background: 'var(--rouge)' } }));
    box.appendChild(jauge);
    const M = SZ.modale({ ruban: 'Contre la montre', titre: R.nom, contenu: box, largeur: 720, fermable: false, actions: [{ texte: 'J\'ai mémorisé !', classe: 'vert', fn: go }] });
    requestAnimationFrame(() => requestAnimationFrame(() => { jauge.firstChild.style.width = '0%'; }));
    const t = plus(() => { M.fermer(); go(); }, 8200);
    let parti = false;
    function go() {
      if (parti || !S) return; parti = true; clearTimeout(t);
      const chrono = SZ.el('div', { class: 'voyant chrono', role: 'timer', style: { left: '1300px', top: '116px' } });
      S.root.appendChild(chrono);
      const t0 = performance.now();
      S.stopMontre = SZ.chaqueImage(() => {
        if (!S) return;
        S.montre.duree = (performance.now() - t0) / 1000;
        if (S.etat === 'mange') return;
        chrono.innerHTML = SZ.ICO.sablier + ' ' + S.montre.duree.toFixed(1) + ' s';
      });
      parler('C\'est parti, <b>dans l\'ordre</b> !', 2200);
    }
    const verifier = setInterval(() => {
      if (!S) return clearInterval(verifier);
      const vus = S.ordre.filter((id, i, a) => a.indexOf(id) === i && liste[id]);
      vus.forEach((id, i) => { if (ordre[i] !== id) S.montre.ordreOk = false; });
    }, 300);
    S.timers.push(verifier);
  }
})(window.SZ);
