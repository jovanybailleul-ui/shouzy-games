/* ==========================================================
   Shou'zy Games — atelier : panique en cuisine !
   1) Trouve les erreurs dans la cuisine (hygiène, dangers) et répare-les avec le bon outil.
   2) Le bon ustensile (quiz en images).  3) Les étapes dans l'ordre.
   ========================================================== */
(function (SZ) {
  'use strict';
  const IMG = (id) => !!SZ.SPRITES[id];
  /* les outils de réparation : la main range, le savon lave, le torchon essuie */
  const OUTILS = [
    { id: 'main', sprite: 'mains-propres', nom: 'Ranger / enlever' },
    { id: 'savon', sprite: 'savon', nom: 'Laver au savon' },
    { id: 'torchon', sprite: 'torchon', nom: 'Essuyer' }
  ];
  let S = null;

  SZ.enregistrer('panique', {
    ouvrir(root) {
      S = { root, timers: [], fautes: 0, etape: 0 };
      root.appendChild(SZ.fond('cuisine'));
      S.scene = SZ.el('div', { class: 'pq-scene' }); root.appendChild(S.scene);
      S.masc = new SZ.Mascotte(root, { x: 40, y: 110, taille: 250, z: 20 });
      root.appendChild(SZ.boutonRond('maison', 34, 30, () => SZ.retourHub()));
      const bAt = SZ.boutonRond('retour', 34, 790, () => SZ.ouvrir('atelier')); bAt.setAttribute('aria-label', 'Retour à l\'atelier'); root.appendChild(bAt);
      S.compteur = SZ.el('div', { class: 'compteur', style: { right: '40px', top: '30px' } }); root.appendChild(S.compteur);
      menu();
    },
    fermer() { if (!S) return; S.timers.forEach(clearTimeout); S.masc && S.masc.detruire(); S = null; }
  });
  const plus = (f, ms) => { const t = setTimeout(f, ms); S && S.timers.push(t); };

  function menu() {
    const g = SZ.el('div', { class: 'choix-modes' });
    let M;
    const parts = [
      ...SZ.PANIQUE.map((P, i) => ({ titre: P.titre, txt: P.sous, sprite: P.erreurs[0].sprite, f: () => scene(i), cle: 'scene' + i })),
      { titre: 'Le bon ustensile', txt: 'Quel outil pour quel geste ?', sprite: 'fouet', f: quiz, cle: 'quiz' },
      { titre: 'Dans le bon ordre', txt: 'Remets les étapes d\'une recette', sprite: 'i-fiche', f: ordre, cle: 'ordre' }
    ];
    parts.forEach(p => {
      const d = SZ.el('button', { class: 'mode', 'aria-label': p.titre }, [SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + SZ.save.etoiles('panique', p.cle) + '/3' }), SZ.sprite(p.sprite, 100), SZ.el('b', { text: p.titre }), SZ.el('span', { text: p.txt })]);
      d.onclick = () => { SZ.son.clic(); M.fermer(); p.f(); };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Panique en cuisine !', titre: 'On commence par quoi ?', contenu: g, largeur: 1060, actions: [{ texte: 'Retour à l\'atelier', classe: 'creme petit', fn: () => SZ.ouvrir('atelier') }] });
    S.masc.dire('Au secours ! Ma cuisine est <b>pleine d\'erreurs</b> !', 3000);
  }
  function vider() { S.scene.innerHTML = ''; S.root.querySelectorAll('.pq-outils, .pq-quiz, .pq-ordre').forEach(e => e.remove()); }
  function bilan(cle, etoiles, texte, rejouer) {
    SZ.save.etoiles('panique', cle, etoiles);
    if (etoiles === 3) { SZ.son.bravo(); SZ.fx.confettis(800, 300, 70, 900); S.masc.sauter(1.2); }
    const box = SZ.el('div'); box.innerHTML = SZ.etoilesHTML(etoiles);
    box.appendChild(SZ.el('p', { class: 'pq-bilan', html: texte }));
    SZ.modale({ ruban: 'Panique en cuisine !', titre: etoiles === 3 ? 'Cuisine en sécurité !' : 'Bien joué !', contenu: box, largeur: 760, fermable: false,
      actions: [{ texte: 'Rejouer', classe: 'creme', ico: 'recommencer', fn: rejouer }, { texte: 'Autre défi', classe: 'dore', ico: 'livre', fn: menu }, { texte: 'Atelier', ico: 'maison', fn: () => SZ.ouvrir('atelier') }] });
  }

  /* ---------- 1. cherche les erreurs ---------- */
  function scene(i) {
    vider();
    const P = SZ.PANIQUE[i];
    let outil = 'main', trouvees = 0, fautes = 0;
    S.compteur.innerHTML = `<span>0 / ${P.erreurs.length}</span><small>erreurs trouvées</small>`;
    const barre = SZ.el('div', { class: 'pq-outils', role: 'radiogroup', 'aria-label': 'Outil' });
    OUTILS.forEach(O => {
      const b = SZ.el('button', { class: 'tuile' + (O.id === outil ? ' choisie' : ''), role: 'radio', 'aria-checked': O.id === outil ? 'true' : 'false', 'aria-label': O.nom }, [SZ.sprite(O.sprite, 76), SZ.el('div', { class: 'nom', text: O.nom })]);
      b.onclick = () => { SZ.son.clic(); outil = O.id; barre.querySelectorAll('.tuile').forEach(t => { t.classList.toggle('choisie', t === b); t.setAttribute('aria-checked', t === b ? 'true' : 'false'); }); };
      barre.appendChild(b);
    });
    S.root.appendChild(barre);
    const objets = [...P.erreurs.map(e => Object.assign({ erreur: true }, e)), ...P.pieges.map(p => Object.assign({ erreur: false }, p))];
    objets.forEach(o => {
      const el = SZ.el('button', { class: 'pq-objet', 'aria-label': o.erreur ? 'Quelque chose cloche ici' : 'Objet de la cuisine' }, SZ.sprite(o.sprite, o.t));
      SZ.pos(el, o.x - o.t / 2, o.y - o.t / 2, o.t, o.t);
      el.style.animationDelay = SZ.rand(0, 2) + 's';
      el.onclick = () => {
        if (el.classList.contains('repare')) return;
        const c = SZ.centre(el);
        if (!o.erreur) { fautes++; SZ.son.faux(); SZ.secouer(el); S.masc.dire('Ça, c\'est <b>bien</b> ! Pas de problème ici.', 2200); return; }
        if (o.solution !== outil) {
          fautes++; SZ.son.faux(); SZ.secouer(el);
          const bon = OUTILS.find(O => O.id === o.solution);
          S.masc.dire(`Bien vu : <b>${o.nom.toLowerCase()}</b> ! Mais il faut l'outil « ${bon.nom.toLowerCase()} ».`, 3200);
          return;
        }
        trouvees++;
        el.classList.add('repare');
        SZ.son.bien(); SZ.fx.etoiles(c.x, c.y, 12, 380);
        if (o.solution === 'savon') SZ.fx.bulles(c.x, c.y, 10); else if (o.solution === 'torchon') SZ.fx.gouttes(c.x, c.y, 8);
        S.masc.dire(`<b>${o.nom}</b> : ${o.expl}`, 4600);
        S.compteur.innerHTML = `<span>${trouvees} / ${P.erreurs.length}</span><small>erreurs trouvées</small>`;
        if (trouvees === P.erreurs.length) plus(() => bilan('scene' + i, fautes === 0 ? 3 : fautes <= 2 ? 2 : 1, `Tu as trouvé toutes les erreurs${fautes ? ` (avec ${fautes} essai${fautes > 1 ? 's' : ''} de trop)` : ' du premier coup'} !`, () => scene(i)), 2600);
      };
      S.scene.appendChild(el);
    });
    S.masc.dire(`<b>${P.titre}</b> : ${P.sous}`, 3600);
  }

  /* ---------- 2. le bon ustensile ---------- */
  function quiz() {
    vider();
    const Q = SZ.melanger(SZ.USTENSILES_QUIZ).slice(0, 5);
    let n = 0, bons = 0;
    const box = SZ.el('div', { class: 'pq-quiz' }); S.root.appendChild(box);
    const poser = () => {
      const q = Q[n];
      S.compteur.innerHTML = `<span>${n + 1} / ${Q.length}</span><small>question</small>`;
      box.innerHTML = '';
      box.appendChild(SZ.el('h2', { text: q.q }));
      const ch = SZ.el('div', { class: 'pq-choix' });
      SZ.melanger([q.bon, ...q.faux]).forEach(id => {
        const b = SZ.el('button', { class: 'mode', 'aria-label': SZ.ITEMS[id] ? SZ.ITEMS[id].nom : id }, [SZ.sprite(id, 140), SZ.el('b', { text: SZ.ITEMS[id] ? SZ.ITEMS[id].nom : id })]);
        b.onclick = () => {
          if (box.dataset.fini) return; box.dataset.fini = '1';
          const ok = id === q.bon;
          if (ok) { bons++; SZ.son.bien(); const c = SZ.centre(b); SZ.fx.etoiles(c.x, c.y, 12); b.classList.add('bon'); }
          else { SZ.son.faux(); b.classList.add('faux'); ch.querySelectorAll('.mode').forEach(m => { if (m.textContent === SZ.ITEMS[q.bon].nom) m.classList.add('bon'); }); }
          S.masc.dire((ok ? '<b>Oui !</b> ' : '<b>Non…</b> ') + q.expl, 4200);
          plus(() => { box.dataset.fini = ''; n++; if (n < Q.length) poser(); else { box.remove(); bilan('quiz', bons === Q.length ? 3 : bons >= 3 ? 2 : 1, `${bons} bonne${bons > 1 ? 's' : ''} réponse${bons > 1 ? 's' : ''} sur ${Q.length}.`, quiz); } }, 3400);
        };
        ch.appendChild(b);
      });
      box.appendChild(ch);
    };
    poser();
  }

  /* ---------- 3. dans le bon ordre ---------- */
  function ordre() {
    vider();
    const O = SZ.pick(SZ.ORDRES);
    let k = 0, fautes = 0;
    const box = SZ.el('div', { class: 'pq-ordre' }); S.root.appendChild(box);
    box.appendChild(SZ.el('h2', { html: `${O.nom} : touche les étapes <b>dans l'ordre</b>` }));
    const liste = SZ.el('ol', { class: 'pq-fait' });
    const cartes = SZ.el('div', { class: 'pq-cartes' });
    box.append(cartes, liste);
    S.compteur.innerHTML = `<span>0 / ${O.etapes.length}</span><small>étapes</small>`;
    SZ.melanger(O.etapes).forEach(t => {
      const c = SZ.el('button', { class: 'pq-carte', text: t });
      c.onclick = () => {
        if (t === O.etapes[k]) {
          k++; SZ.son.bien(); c.classList.add('posee'); c.disabled = true;
          liste.appendChild(SZ.el('li', { text: t }));
          S.compteur.innerHTML = `<span>${k} / ${O.etapes.length}</span><small>étapes</small>`;
          if (k === O.etapes.length) plus(() => { box.remove(); bilan('ordre', fautes === 0 ? 3 : fautes <= 2 ? 2 : 1, `La recette « ${O.nom} » est dans l'ordre !`, ordre); }, 1200);
        } else {
          fautes++; SZ.son.faux(); SZ.secouer(c);
          S.masc.dire(k === 0 ? 'Avant tout, en cuisine, on commence par… <b>se laver les mains</b> !' : `Pas encore : d'abord « ${O.etapes[k].toLowerCase()} ».`, 3000);
        }
      };
      cartes.appendChild(c);
    });
  }
})(window.SZ);
