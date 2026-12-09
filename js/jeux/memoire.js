/* ==========================================================
   Shou'zy Games — idée 2 : Mémoire gourmande
   Retrouver les paires ingrédient ↔ pâtisserie. Chaque paire trouvée explique
   le rôle de l'ingrédient ; à la fin, un bilan montre la place du fruit dans chaque gâteau.
   ========================================================== */
(function (SZ) {
  'use strict';
  const NIVEAUX = [{ n: 6, cols: 4, nom: 'Facile' }, { n: 10, cols: 5, nom: 'Moyen' }, { n: 15, cols: 6, nom: 'Chef' }];
  let S = null;
  /* dos des cartes : la toque dessinée au trait, comme sur la maquette */
  const TOQUE = '<svg viewBox="0 0 100 100"><path d="M30 64c-10-2-17-10-16-20 1-11 12-18 22-15 3-9 11-15 20-15s17 6 20 15c10-3 21 4 22 15 1 10-6 18-16 20v14H30z M30 72h40" fill="none" stroke="#D8A99A" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  SZ.enregistrer('memoire', {
    ouvrir(root, params) {
      S = { root, coups: 0, trouves: 0, retournees: [], bloque: false, timers: [] };
      root.appendChild(SZ.fond('memoire'));
      root.appendChild(SZ.titreJeu('Mémoire<br>Gourmande'));
      root.appendChild(SZ.el('div', { class: 'panneau creme memo-consigne', html: 'Retrouve chaque <b>ingrédient</b><br>et <b>son gâteau</b> !' }));
      S.cpt = SZ.el('div', { class: 'compteur memo-coups', html: SZ.etoile('icone') + '<div><small>Coups :</small><span>0</span></div>' });
      root.appendChild(S.cpt);
      S.masc = new SZ.Mascotte(root, { x: 30, y: 470, taille: 360, z: 10 });
      root.appendChild(SZ.boutonRond('maison', 1490, 30, () => SZ.retourHub()));
      root.appendChild(SZ.boutonRond('pause', 40, 790, () => choisirNiveau(), 'rouge'));
      S.plateau = SZ.el('div', { class: 'panneau memo-plateau' });
      root.appendChild(S.plateau);
      if (params.niveau != null) lancer(params.niveau); else choisirNiveau();
    },
    fermer() { if (!S) return; S.timers.forEach(clearTimeout); S.masc.detruire(); S = null; }
  });

  function choisirNiveau() {
    const g = SZ.el('div', { class: 'choix-modes' });
    let M;
    NIVEAUX.forEach((N, i) => {
      const et = SZ.save.get('et-memoire-' + i, 0);
      const d = SZ.el('div', { class: 'mode' }, [SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + et + '/3' }), SZ.el('div', { class: 'memo-mini', html: '<i></i>'.repeat(Math.min(12, N.n * 2)) }), SZ.el('b', { text: N.nom }), SZ.el('span', { text: N.n + ' paires à retrouver' })]);
      d.onclick = () => { SZ.son.clic(); M.fermer(); lancer(i); };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Mémoire gourmande', titre: 'Choisis ta difficulté', contenu: g, largeur: 900, fermable: !!S.niveau });
  }

  function lancer(niv) {
    const N = NIVEAUX[niv];
    Object.assign(S, { niveau: niv + 1, coups: 0, trouves: 0, retournees: [], bloque: false });
    /* on évite deux cartes identiques : d'abord des paires sans doublon, puis on complète */
    const vus = new Set();
    const sans = SZ.melanger(SZ.PAIRES).filter(p => !vus.has(p.a) && !vus.has(p.b) && vus.add(p.a) && vus.add(p.b));
    S.paires = sans.concat(SZ.PAIRES.filter(p => !sans.includes(p))).slice(0, N.n);
    majCoups();
    const cartes = SZ.melanger(S.paires.flatMap((p, i) => [{ id: p.a, paire: i }, { id: p.b, paire: i }]));
    S.plateau.innerHTML = '';
    const rangs = Math.ceil(cartes.length / N.cols);
    const taille = Math.min(150, Math.floor(Math.min(1060 / N.cols, 760 / rangs)) - 16);
    S.plateau.style.gridTemplateColumns = `repeat(${N.cols}, ${taille}px)`;
    cartes.forEach((c, k) => {
      const carte = SZ.el('div', { class: 'memo-carte', style: { width: taille + 'px', height: taille + 'px', animationDelay: (k * 35) + 'ms' } }, [
        SZ.el('div', { class: 'memo-dos', html: TOQUE }),
        SZ.el('div', { class: 'memo-face' }, SZ.sprite(c.id, taille * .72))
      ]);
      carte.onclick = () => retourner(carte, c);
      S.plateau.appendChild(carte);
    });
    S.masc.humeur('joie', 'rire');
    S.masc.dire('Chaque <b>ingrédient</b> va avec <b>son gâteau</b>. Trouve les paires !', 3500);
  }
  function majCoups() {
    S.cpt.querySelector('span').textContent = S.coups;
    S.cpt.classList.add('tic'); setTimeout(() => S && S.cpt.classList.remove('tic'), 180);
  }

  function retourner(carte, c) {
    if (S.bloque || carte.classList.contains('retournee') || carte.classList.contains('trouvee')) return;
    SZ.son.whoosh();
    carte.classList.add('retournee');
    S.retournees.push({ carte, c });
    if (S.retournees.length < 2) return;
    S.coups++; majCoups();
    const [a, b] = S.retournees; S.retournees = [];
    if (a.c.paire === b.c.paire) {
      S.bloque = true;
      const P = S.paires[a.c.paire];
      setTimeout(() => {
        if (!S) return;
        [a, b].forEach(x => { x.carte.classList.add('trouvee'); const p = SZ.centre(x.carte); SZ.fx.etoiles(p.x, p.y, 10); });
        SZ.son.ding(); S.trouves++;
        S.masc.expression('coeur', 'rire'); S.masc.sauter(.7);
        S.masc.dire(`<b>${SZ.ITEMS[P.a].nom} + ${SZ.ITEMS[P.b].nom}</b> : ${P.texte}`, 4200);
        setTimeout(() => S && S.masc.repos(), 1400);
        S.bloque = false;
        if (S.trouves === S.paires.length) setTimeout(fin, 1600);
      }, 450);
    } else {
      S.bloque = true;
      setTimeout(() => {
        if (!S) return;
        SZ.son.faux();
        [a, b].forEach(x => { x.carte.classList.add('rate'); });
        S.masc.expression('plisse', 'vague');
        setTimeout(() => {
          if (!S) return;
          [a, b].forEach(x => x.carte.classList.remove('retournee', 'rate'));
          S.masc.repos(); S.bloque = false;
        }, 650);
      }, 700);
    }
  }

  function fin() {
    const n = S.paires.length;
    const et = S.coups <= n * 1.5 ? 3 : S.coups <= n * 2.2 ? 2 : 1;
    const cle = 'et-memoire-' + (S.niveau - 1);
    if (et > SZ.save.get(cle, 0)) SZ.save.set(cle, et);
    SZ.save.etoiles('memoire', 'niv' + S.niveau, et);
    SZ.fx.confettis(800, 300, 80); SZ.son.bravo();
    S.masc.reagir('parfait');
    /* bilan : la place de l'ingrédient dans chaque gâteau */
    const box = SZ.el('div');
    box.innerHTML = SZ.etoilesHTML(et) + `<p style="text-align:center">Toutes les paires en <b>${S.coups} coups</b> !</p><h3>Quelle place prend l'ingrédient dans le gâteau ?</h3>`;
    S.paires.forEach(P => {
      box.appendChild(SZ.el('div', { class: 'memo-bilan' }, [
        SZ.sprite(P.a, 56), SZ.el('span', { class: 'fl', text: '→' }), SZ.sprite(P.b, 56),
        SZ.el('div', { class: 'memo-barre' }, [SZ.el('div', { class: 'jauge' }, SZ.el('i', { style: { width: '0%', background: 'var(--rouge)' }, 'data-v': P.part })), SZ.el('small', { text: P.texte })]),
        SZ.el('b', { text: P.part + ' %' })
      ]));
    });
    box.appendChild(SZ.el('div', { class: 'explication bien', html: '<span class="ico">🍓</span><div><b>À retenir</b><p>Dans les pâtisseries aux fruits, le fruit apporte l\'eau, les vitamines, les fibres et un goût sucré naturel : plus il y a de fruit, moins on a besoin de sucre ajouté.</p></div>' }));
    SZ.modale({ ruban: 'Bravo !', titre: 'Toutes les paires !', contenu: box, largeur: 920, fermable: false,
      actions: [{ texte: 'Rejouer', classe: 'creme', ico: 'recommencer', fn: () => lancer(S.niveau - 1) }, { texte: 'Niveau suivant', classe: 'vert', ico: 'jouer', fn: () => lancer(Math.min(2, S.niveau)) }, { texte: 'Hub', ico: 'maison', fn: () => SZ.retourHub() }] });
    setTimeout(() => document.querySelectorAll('.memo-barre i').forEach((i, k) => setTimeout(() => { i.style.width = i.dataset.v + '%'; }, k * 120)), 400);
  }
})(window.SZ);
