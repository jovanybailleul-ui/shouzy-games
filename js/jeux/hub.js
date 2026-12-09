/* ==========================================================
   Shou'zy Games — le hub : les 6 jeux de Chou'zy
   ========================================================== */
(function (SZ) {
  'use strict';
  const JEUX = [
    { id: 'atelier', titre: 'L\'atelier de Chou\'zy', desc: 'Frigo, four, recettes… et ratés !', age: 'dès 6 ans', c: '#FCE3DA',
      scene: [['four-caisse', 150, 30, 140], ['cupcake', 30, 70, 110], ['fraise', 105, 120, 60]] },
    { id: 'memoire', titre: 'Mémoire gourmande', desc: 'Retrouve l\'ingrédient de chaque gâteau', age: 'dès 5 ans', c: '#FFE6B8',
      scene: [['fraise', 40, 50, 100], ['fraisier', 150, 40, 120], ['i-loupe', 110, 110, 70]] },
    { id: 'crush', titre: 'Chou\'zy Crush', desc: 'Aligne, enchaîne… et apprends à moins sucrer', age: 'adultes', adulte: true, c: '#E9DDF7',
      scene: [['c-macaron', 30, 60, 90], ['c-fraise', 110, 40, 90], ['c-cupcake', 190, 70, 90], ['c-bombe', 120, 110, 70]] },
    { id: 'cookie', titre: 'Mon cookie créatif', desc: 'Pétris, découpe, décore et cuis', age: 'dès 4 ans', c: '#F6DCC0',
      scene: [['cookie', 80, 30, 140], ['rouleau', 10, 110, 100], ['chocolat', 200, 100, 70]] },
    { id: 'tour', titre: 'Tour gourmande', desc: 'Empile sans faire tomber, débloque des recettes', age: 'dès 6 ans', c: '#DDEFFF',
      scene: [['macaron', 110, 112, 80], ['donut-rose', 102, 64, 96], ['cupcake', 114, 0, 72], ['i-trophee', 210, 90, 60]] },
    { id: 'assiette', titre: 'Mon assiette équilibrée', desc: 'Compose un repas, Chou\'zy te dit ce qu\'il en pense', age: 'dès 6 ans', c: '#E3F4D7',
      scene: [['assiette-vide', 50, 50, 170], ['brocoli', 70, 50, 70], ['poulet', 130, 70, 70], ['riz', 95, 105, 66]] }
  ];
  SZ.LISTE_JEUX = JEUX;

  let masc = null;
  SZ.enregistrer('hub', {
    ouvrir(root) {
      root.appendChild(SZ.fond('hub'));
      /* titre animé lettre par lettre */
      const t = SZ.el('div', { class: 'hub-titre' });
      const mot = (txt, cls) => { const m = SZ.el('span', { class: 'mot ' + cls }); [...txt].forEach((c, i) => m.appendChild(SZ.el('span', { text: c, style: { animationDelay: (i * .12) + 's' } }))); return m; };
      t.append(mot('Shou\'zy', ''), mot('Games', 'games'), SZ.el('div', { class: 'accroche', text: '6 jeux gourmands avec Chou\'zy' }));
      root.appendChild(t);

      /* cartes des jeux, qui s'inclinent vers la souris */
      const g = SZ.el('div', { class: 'hub-grille' });
      JEUX.forEach((J, i) => {
        const etoiles = SZ.save.totalEtoiles(J.id);
        const scene = SZ.el('div', { class: 'scene', style: { '--c': J.c } });
        J.scene.forEach(([id, x, y, w], k) => {
          const s = SZ.sprite(id, w);
          SZ.pos(s, x, y);
          s.animate([{ transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-10px) rotate(3deg)' }], { duration: 1600 + k * 300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -k * 400 });
          scene.appendChild(s);
        });
        const carte = SZ.el('div', { class: 'carte-jeu', style: { animationDelay: (.08 * i) + 's' } }, [
          SZ.el('div', { class: 'num', text: i + 1 }),
          scene,
          SZ.el('h3', { text: J.titre }),
          SZ.el('p', { text: J.desc }),
          SZ.el('div', { class: 'bas' }, [
            SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + '<span>' + etoiles + '</span>' }),
            SZ.el('div', { class: 'age' + (J.adulte ? ' adulte' : ''), text: J.age })
          ])
        ]);
        const rx = new SZ.Ressort(0, 140, 12), ry = new SZ.Ressort(0, 140, 12), sc = new SZ.Ressort(1, 200, 12);
        carte.addEventListener('pointermove', (e) => {
          const r = carte.getBoundingClientRect();
          ry.cible = ((e.clientX - r.left) / r.width - .5) * 22; rx.cible = -((e.clientY - r.top) / r.height - .5) * 22; sc.cible = 1.05;
        });
        carte.addEventListener('pointerenter', () => { SZ.son.pop(); masc && masc.dire(`<b>${J.titre}</b><br>${J.desc}`, 2400); });
        carte.addEventListener('pointerleave', () => { rx.cible = 0; ry.cible = 0; sc.cible = 1; });
        carte.addEventListener('click', () => {
          if (!SZ.JEUX[J.id]) { SZ.son.faux(); SZ.secouer(carte); return; }
          SZ.son.whoosh(); carte.classList.add('part');
          const c = SZ.centre(carte); SZ.fx.confettis(c.x, c.y, 40);
          masc && masc.sauter(1.2);
          setTimeout(() => SZ.ouvrir(J.id), 420);
        });
        const flot = Math.random() * 6;
        SZ.Deco.vivre(carte, (dt, tt) => {
          if (carte.classList.contains('part')) return;
          carte.style.transform = `translateY(${Math.sin(tt * 1.4 + flot) * 5}px) rotateX(${rx.pas(dt)}deg) rotateY(${ry.pas(dt)}deg) scale(${sc.pas(dt)})`;
        });
        g.appendChild(carte);
      });
      root.appendChild(g);

      /* Chou'zy accueille */
      masc = new SZ.Mascotte(root, { x: 70, y: 440, taille: 420, z: 8 });
      const total = JEUX.reduce((n, J) => n + SZ.save.totalEtoiles(J.id), 0);
      setTimeout(() => {
        if (!masc) return;
        masc.sauter(1);
        masc.dire(total ? `Re-bonjour ! Tu as déjà <b>${total} étoiles</b>. On cuisine quoi ?` : 'Coucou, moi c\'est <b>Chou\'zy</b> ! Choisis un jeu, on va bien s\'amuser en cuisine !', 4200);
      }, 700);

      /* compteur d'étoiles + son */
      root.appendChild(SZ.el('div', { class: 'hub-stats' }, [
        SZ.el('div', { class: 'compteur', html: SZ.etoile('icone') + `<span>${total}</span>` })
      ]));
      const bSon = SZ.boutonRond(SZ.muet ? 'muet' : 'son', 1490, 790, () => { const m = SZ.basculerSon(); bSon.innerHTML = SZ.ICO[m ? 'muet' : 'son']; });
      bSon.style.zIndex = 9; root.appendChild(bSon);
    },
    fermer() { if (masc) { masc.detruire(); masc = null; } }
  });
})(window.SZ);
