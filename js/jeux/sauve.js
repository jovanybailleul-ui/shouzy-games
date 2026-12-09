/* ==========================================================
   Shou'zy Games — atelier : sauve ton dessert !
   Chou'zy a inventé un dessert beaucoup trop sucré et trop gras.
   On change les doses (− / +) et on ajoute des fruits, de la compote, des épices…
   Objectif : moins de sucre ajouté, moins de gras, plus de fibres et de vitamines,
   et que ça reste GOURMAND (sinon Chou'zy fait la tête).
   ========================================================== */
(function (SZ) {
  'use strict';
  const IMG = (id) => !!SZ.SPRITES[id];
  let S = null;

  SZ.enregistrer('sauve', {
    ouvrir(root) {
      S = { root, timers: [] };
      root.appendChild(SZ.fond('atelier'));
      S.zone = SZ.el('div', { class: 'sv-zone' }); root.appendChild(S.zone);
      S.masc = new SZ.Mascotte(root, { x: 70, y: 196, taille: 340, z: 6 });
      root.appendChild(SZ.boutonRond('maison', 34, 30, () => SZ.retourHub()));
      const bAt = SZ.boutonRond('retour', 34, 790, () => SZ.ouvrir('atelier')); bAt.setAttribute('aria-label', 'Retour à l\'atelier'); root.appendChild(bAt);
      choisir();
    },
    fermer() { if (!S) return; S.timers.forEach(clearTimeout); S.masc && S.masc.detruire(); S = null; }
  });

  function apports(doses) {
    const t = { su: 0, gr: 0, fi: 0, vi: 0, go: 0 };
    for (const id in doses) { const A = SZ.APPORTS[id] || {}; for (const k in t) t[k] += (A[k] || 0) * doses[id]; }
    return t;
  }

  function choisir() {
    const g = SZ.el('div', { class: 'choix-modes' });
    let M;
    SZ.SAUVE.forEach(D => {
      const d = SZ.el('button', { class: 'mode', 'aria-label': D.nom }, [SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + SZ.save.etoiles('sauve', D.id) + '/3' }), SZ.sprite(D.sprite, 110), SZ.el('b', { text: D.nom })]);
      d.onclick = () => { SZ.son.clic(); M.fermer(); lancer(D); };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Sauve ton dessert !', titre: 'Quel dessert sauver ?', contenu: g, largeur: 1000, actions: [{ texte: 'Retour à l\'atelier', classe: 'creme petit', fn: () => SZ.ouvrir('atelier') }] });
    S.masc.dire('J\'ai inventé des desserts… un peu <b>trop</b> sucrés !', 3000);
  }

  function lancer(D) {
    const z = S.zone; z.innerHTML = '';
    const doses = Object.assign({}, D.depart);
    const depart = apports(D.depart);
    /* objectifs : relatifs au dessert de départ, atteignables en gardant le plaisir */
    const OBJ = { su: depart.su * .45, gr: depart.gr * .5, go: depart.go * .7, fv: 4 };
    z.appendChild(SZ.el('div', { class: 'carte-recette sv-titre' }, [SZ.el('div', { class: 'vignette' }, SZ.sprite(D.sprite, 84)), SZ.el('div', {}, [SZ.el('h2', { text: D.nom }), SZ.el('p', { text: 'Moins sucré, moins gras… mais toujours gourmand !' })])]));
    /* le dessert au centre, sur le présentoir */
    const pres = SZ.el('div', { class: 'sv-pres' }, [SZ.el('img', { class: 'pied', src: SZ.SPRITES.presentoir, alt: '' }), SZ.sprite(D.sprite, 230)]);
    z.appendChild(pres);
    /* jauges */
    const J = [
      { k: 'su', nom: 'Sucre ajouté', sens: -1, max: depart.su * 1.2, obj: OBJ.su, ico: 'sucre' },
      { k: 'gr', nom: 'Gras', sens: -1, max: depart.gr * 1.2, obj: OBJ.gr, ico: 'beurre' },
      { k: 'fv', nom: 'Fibres et vitamines', sens: 1, max: 10, obj: OBJ.fv, ico: 'framboise' },
      { k: 'go', nom: 'Gourmandise', sens: 1, max: depart.go * 1.2, obj: OBJ.go, ico: 'i-coeur' }
    ];
    const panneau = SZ.el('div', { class: 'sv-jauges' });
    J.forEach(j => {
      j.el = SZ.el('div', { class: 'sv-jauge', role: 'meter', 'aria-label': j.nom, 'aria-valuemin': 0, 'aria-valuemax': Math.round(j.max) }, [
        SZ.sprite(j.ico, 52), SZ.el('b', { text: j.nom }),
        SZ.el('div', { class: 'jauge' }, [SZ.el('i'), SZ.el('span', { class: 'cible', style: { left: Math.min(100, j.obj / j.max * 100) + '%' } })]),
        SZ.el('em', { text: j.sens < 0 ? 'moins que le trait' : 'plus que le trait' })
      ]);
      panneau.appendChild(j.el);
    });
    z.appendChild(panneau);
    /* ingrédients : − / + */
    const grille = SZ.el('div', { class: 'sv-ingr' });
    D.options.forEach(id => {
      const n = SZ.el('span', { class: 'n' });
      const moins = SZ.el('button', { class: 'sv-b', 'aria-label': 'Moins de ' + SZ.ITEMS[id].nom.toLowerCase(), html: '<span aria-hidden="true">−</span>' });
      const plusB = SZ.el('button', { class: 'sv-b', 'aria-label': 'Plus de ' + SZ.ITEMS[id].nom.toLowerCase(), html: '<span aria-hidden="true">+</span>' });
      const t = SZ.el('div', { class: 'sv-tuile', 'data-id': id }, [SZ.sprite(id, 64), SZ.el('b', { text: SZ.ITEMS[id].nom }), SZ.el('div', { class: 'sv-ctrl' }, [moins, n, plusB])]);
      const maj = () => { n.textContent = doses[id] || 0; t.classList.toggle('vide', !doses[id]); moins.disabled = !doses[id]; plusB.disabled = (doses[id] || 0) >= 5; };
      moins.onclick = () => { if (!doses[id]) return; doses[id]--; if (!doses[id]) delete doses[id]; SZ.son.whoosh(); maj(); calculer(id, -1); };
      plusB.onclick = () => { doses[id] = (doses[id] || 0) + 1; SZ.son.pop(); maj(); calculer(id, 1); };
      maj();
      grille.appendChild(t);
    });
    z.appendChild(grille);
    const btn = SZ.el('button', { class: 'btn-rouge sv-gouter', html: '<span>Faire goûter !</span>' });
    btn.onclick = gouter;
    z.appendChild(btn);
    S.masc.dire('Change les doses : <b>−</b> pour enlever, <b>+</b> pour ajouter.', 3400);

    function valeurs() { const a = apports(doses); return { su: a.su, gr: a.gr, fv: a.fi + a.vi, go: a.go }; }
    function calculer(id, sens) {
      const v = valeurs();
      J.forEach(j => {
        const x = v[j.k], ok = j.sens < 0 ? x <= j.obj : x >= j.obj;
        j.el.querySelector('i').style.width = Math.min(100, x / j.max * 100) + '%';
        j.el.classList.toggle('ok', ok);
        j.el.setAttribute('aria-valuenow', x.toFixed(1));
      });
      if (id) {
        const A = SZ.APPORTS[id] || {};
        const c = SZ.centre(pres);
        if (sens > 0 && (A.fi || A.vi)) SZ.fx.coeurs(c.x, c.y - 60, 3);
        if (sens < 0 && A.su) SZ.fx.texte('− sucre', c.x, c.y - 120, '#6DBF5B', 36);
        if (sens > 0 && A.su) SZ.fx.sucre(c.x, c.y - 80, 10);
        /* Chou'zy réagit au plaisir */
        if (v.go < OBJ.go * .85) { S.masc.expression('triste', 'triste'); }
        else S.masc.expression(J.every(j => j.el.classList.contains('ok')) ? 'etoiles' : 'joie', 'rire');
        if (!doses.farine && !doses['farine-complete'] && !doses.avoine) S.masc.dire('Sans <b>farine</b>, ce n\'est plus un dessert !', 2200);
      }
    }
    calculer();

    async function gouter() {
      btn.disabled = true;
      const v = valeurs();
      const okJ = J.filter(j => j.sens < 0 ? v[j.k] <= j.obj : v[j.k] >= j.obj).length;
      const base = doses.farine || doses['farine-complete'] || doses.avoine;
      const etoiles = !base ? 0 : okJ === 4 ? 3 : okJ === 3 ? 2 : okJ >= 1 ? 1 : 0;
      const c = SZ.centre(pres);
      pres.querySelector('.sprite').style.visibility = 'hidden';
      await S.masc.manger(D.sprite, c);
      if (!S) return;
      await S.masc.reagir(!base ? 'liquide' : v.go < OBJ.go ? 'fade' : v.su > OBJ.su * 1.6 ? 'sucre' : etoiles === 3 ? 'parfait' : 'bon');
      if (!S) return;
      S.masc.repos();
      SZ.save.etoiles('sauve', D.id, etoiles);
      const box = SZ.el('div'); box.innerHTML = SZ.etoilesHTML(etoiles);
      const pct = (a, b) => Math.round((1 - a / b) * 100);
      J.forEach(j => {
        const ok = j.sens < 0 ? v[j.k] <= j.obj : v[j.k] >= j.obj;
        const txt = j.k === 'su' ? `${pct(v.su, depart.su)} % de sucre ajouté en moins.` : j.k === 'gr' ? `${pct(v.gr, depart.gr)} % de gras en moins.` : j.k === 'fv' ? (ok ? 'Plein de fibres et de vitamines grâce aux fruits et aux céréales complètes.' : 'Ajoute des fruits, de la compote ou de la farine complète.') : (ok ? 'Toujours gourmand : Chou\'zy se régale !' : 'Pas assez gourmand : vanille, cannelle, fruits mûrs ou un peu de chocolat noir.');
        box.appendChild(SZ.el('div', { class: 'explication' + (ok ? ' bien' : ' attention'), html: `<span class="ico">${IMG(j.ico) ? `<img src="${SZ.SPRITES[j.ico]}" alt="">` : ''}</span><div><b>${j.nom}</b><p>${txt}</p></div>` }));
      });
      box.appendChild(SZ.el('div', { class: 'explication bien', html: `<span class="ico">${IMG('i-ampoule') ? `<img src="${SZ.SPRITES['i-ampoule']}" alt="">` : ''}</span><div><b>Le savais-tu ?</b><p>${SZ.pick(SZ.SAVOIRS_ADULTES.filter(t => /compote|banane|épices|fibres|chocolat noir/.test(t)))}</p></div>` }));
      if (etoiles === 3) { SZ.son.bravo(); SZ.fx.confettis(800, 300, 80, 900); }
      SZ.modale({ ruban: 'Sauve ton dessert !', titre: etoiles === 3 ? 'Dessert sauvé !' : etoiles ? 'Presque !' : 'Pas encore…', contenu: box, largeur: 880, fermable: false,
        actions: [{ texte: 'Recommencer', classe: 'creme', ico: 'recommencer', fn: () => lancer(D) }, { texte: 'Autre dessert', classe: 'dore', ico: 'livre', fn: choisir }, { texte: 'Atelier', ico: 'maison', fn: () => SZ.ouvrir('atelier') }] });
    }
  }
})(window.SZ);
