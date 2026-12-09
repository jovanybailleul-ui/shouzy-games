/* ==========================================================
   Shou'zy Games — atelier : le labo des mélanges
   On fouette, on mélange, on chauffe… et on regarde la matière changer d'état.
   Chaque état est une image Tripo (planches labo-bols et labo-casserole).
   Pièges : la chantilly qui tourne en beurre, le caramel qui brûle : il faut s'arrêter au bon moment.
   ========================================================== */
(function (SZ) {
  'use strict';
  const IMG = (id) => !!SZ.SPRITES[id];
  /* expérience → préfixe des images d'états, ingrédient de repli, récipient */
  const VIS = {
    blancs: { p: 'blancs', repli: 'oeufs' }, chantilly: { p: 'creme', repli: 'creme', trop: 'creme-beurre' }, pate: { p: 'crepe', repli: 'farine' },
    chocolat: { p: 'choco', repli: 'chocolat', trop: null }, cuisson: { p: 'gonfle', repli: 'levure' }, caramel: { p: 'caramel', repli: 'sucre' }
  };
  const GESTES = { fouetter: 'Fais tourner le fouet dans le bol !', melanger: 'Mélange en tournant, doucement !', chauffer: 'Garde le doigt sur le feu pour chauffer…', cuire: 'Garde le doigt sur le four pour cuire…' };
  let S = null;

  SZ.enregistrer('labo', {
    ouvrir(root) {
      S = { root, timers: [] };
      root.appendChild(SZ.fond('labo'));
      S.masc = new SZ.Mascotte(root, { x: 90, y: 360, taille: 380, z: 6 });
      root.appendChild(SZ.boutonRond('maison', 34, 30, () => SZ.retourHub()));
      const bAt = SZ.boutonRond('retour', 34, 790, () => SZ.ouvrir('atelier')); bAt.setAttribute('aria-label', 'Retour à l\'atelier'); root.appendChild(bAt);
      choisir();
    },
    fermer() { if (!S) return; S.stop && S.stop(); S.timers.forEach(clearTimeout); S.masc && S.masc.detruire(); S = null; }
  });

  function choisir() {
    const g = SZ.el('div', { class: 'choix-modes labo-choix' });
    let M;
    SZ.LABO.forEach(X => {
      const V = VIS[X.id], et = SZ.save.etoiles('labo', X.id);
      const d = SZ.el('button', { class: 'mode', 'aria-label': X.titre }, [SZ.el('div', { class: 'etoiles-mini', html: SZ.etoile() + et + '/3' }), SZ.sprite(IMG(V.p + '-1') ? V.p + '-1' : V.repli, 110), SZ.el('b', { text: X.titre }), SZ.el('span', { text: X.etats.map(e => e[0]).join(' → ') })]);
      d.onclick = () => { SZ.son.clic(); M.fermer(); lancer(X); };
      g.appendChild(d);
    });
    M = SZ.modale({ ruban: 'Le labo des mélanges', titre: 'Quelle expérience ?', contenu: g, largeur: 1100, actions: [{ texte: 'Retour à l\'atelier', classe: 'creme petit', fn: () => SZ.ouvrir('atelier') }] });
    S.masc.dire('Dans mon labo, on regarde la <b>matière changer</b> !', 3000);
  }

  function lancer(X) {
    S.stop && S.stop(); S.zone && S.zone.remove();
    const V = VIS[X.id];
    const z = SZ.el('div', { class: 'labo-zone' });
    S.root.appendChild(z); S.zone = z;
    const titre = SZ.el('div', { class: 'carte-recette labo-titre' }, [SZ.el('div', { class: 'vignette' }, SZ.sprite(V.repli, 80)), SZ.el('div', {}, [SZ.el('h2', { text: X.titre }), SZ.el('p', { text: GESTES[X.geste] })])]);
    z.appendChild(titre);
    /* le récipient : une image par état, en fondu */
    const vase = SZ.el('div', { class: 'labo-vase', role: 'button', tabindex: '0', 'aria-label': X.titre + ' : ' + GESTES[X.geste] });
    const a = SZ.el('img', { alt: '' }), b = SZ.el('img', { alt: '', class: 'suivante' });
    const repli = SZ.sprite(V.repli, 260); repli.classList.add('repli');
    const fouet = SZ.el('img', { class: 'labo-fouet', src: SZ.SPRITES[X.geste === 'melanger' ? 'cuillere-bois' : 'fouet'] || SZ.SPRITES.fouet, alt: '' });
    vase.append(a, b, fouet);
    if (!IMG(V.p + '-1')) vase.appendChild(repli);
    z.appendChild(vase);
    /* frise des 4 états : on voit où on en est */
    const frise = SZ.el('ol', { class: 'labo-frise' });
    X.etats.forEach(([nom], i) => frise.appendChild(SZ.el('li', {}, [IMG(V.p + '-' + (i + 1)) ? SZ.sprite(V.p + '-' + (i + 1), 70) : SZ.el('b', { text: i + 1 }), SZ.el('span', { text: nom })])));
    z.appendChild(frise);
    const jauge = SZ.el('div', { class: 'jauge labo-jauge', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100 }, SZ.el('i'));
    z.appendChild(jauge);
    const expl = SZ.el('div', { class: 'labo-expl', 'aria-live': 'polite' });
    z.appendChild(expl);
    /* chauffer / cuire : un gros bouton « feu » à garder appuyé ; on peut arrêter quand on veut */
    let feu = null, stopBtn = null;
    if (X.geste === 'chauffer' || X.geste === 'cuire') {
      feu = SZ.el('button', { class: 'btn-rouge labo-feu', html: '<span>Chauffer</span>', 'aria-label': 'Garder appuyé pour chauffer' });
      z.appendChild(feu);
    }
    if (X.piege || V.trop) { stopBtn = SZ.el('button', { class: 'btn-rouge vert labo-stop', html: SZ.ICO.ok + '<span>Stop, c\'est bon !</span>' }); z.appendChild(stopBtn); }

    const E = { p: 0, etat: -1, fini: false, chauffe: false, vitesse: 0, dernier: null, angle: 0, tourne: false, trop: 0 };
    const MAX = X.piege ? 100 : V.trop ? 100 : 100;
    const montrer = (id) => { if (!IMG(id)) return; b.src = SZ.SPRITES[id]; b.classList.add('visible'); setTimeout(() => { a.src = SZ.SPRITES[id]; b.classList.remove('visible'); }, 280); };
    if (IMG(V.p + '-1')) a.src = SZ.SPRITES[V.p + '-1'];
    const changerEtat = (i) => {
      E.etat = i;
      montrer(V.p + '-' + (i + 1));
      frise.querySelectorAll('li').forEach((li, k) => { li.classList.toggle('fait', k <= i); li.classList.toggle('actuel', k === i); });
      expl.innerHTML = `<b>${X.etats[i][0]}</b> ${X.etats[i][2]}`;
      const c = SZ.centre(vase); SZ.fx.etoiles(c.x, c.y - 60, 8, 300); SZ.son.ding();
      S.masc.expression(i === 3 && X.piege ? 'surpris' : 'etoiles', i === 3 && X.piege ? 'o' : 'rire'); S.masc.sauter(.6);
      setTimeout(() => S && S.masc.repos(), 900);
      if (i === 3 && !X.piege && !V.trop) finir(3);
      if (i === 2 && X.piege) S.masc.dire('Il est <b>blond</b> : c\'est le moment d\'arrêter !', 2600);
      if (i === 3 && V.trop) S.masc.dire('Ferme ! On s\'arrête… ou on continue ?', 2600);
    };
    /* gestes */
    const avancer = (d) => {
      if (E.fini) return;
      E.p = Math.min(MAX + (V.trop ? 45 : 0), E.p + d);
      jauge.firstChild.style.width = Math.min(100, E.p) + '%'; jauge.setAttribute('aria-valuenow', Math.round(Math.min(100, E.p)));
      const i = Math.min(3, Math.floor(E.p / 25.001));
      if (E.p > 0 && i !== E.etat) changerEtat(i);
      /* chantilly trop fouettée : elle tourne en beurre */
      if (V.trop && E.p >= 140) { montrer(V.trop); expl.innerHTML = '<b>Oups, du beurre !</b> Trop fouettée, la crème s\'est séparée : le gras s\'est collé en grains de beurre.'; finir(2, true); }
    };
    if (X.geste === 'fouetter' || X.geste === 'melanger') {
      vase.addEventListener('pointerdown', (e) => { E.tourne = true; try { vase.setPointerCapture(e.pointerId); } catch (_) { } E.dernier = SZ.versScene(e.clientX, e.clientY); vase.classList.add('fouette'); });
      vase.addEventListener('pointermove', (e) => {
        if (!E.tourne) return;
        const p = SZ.versScene(e.clientX, e.clientY), c = SZ.centre(vase);
        let da = Math.atan2(p.y - c.y, p.x - c.x) - Math.atan2(E.dernier.y - c.y, E.dernier.x - c.x);
        if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        E.vitesse += Math.abs(da); E.angle += da; E.dernier = p;
        /* fils (ou cuillère) dans le bol sous le doigt, manche vers le haut */
        const r = vase.getBoundingClientRect(), o = SZ.versScene(r.left, r.top), k = (r.width / SZ.echelle()) / vase.offsetWidth;
        fouet.classList.add('touille');
        const FW = 290, FH = FW * 320 / 298;
        fouet.style.left = ((p.x - o.x) / k - FW * .73) + 'px'; fouet.style.top = ((p.y - o.y) / k - FH * .26) + 'px';
        fouet.style.transform = `rotate(${148 + Math.sin(E.angle) * 12}deg)`;
      });
      const fin = () => { E.tourne = false; vase.classList.remove('fouette'); fouet.classList.remove('touille'); fouet.style.left = fouet.style.top = fouet.style.transform = ''; };
      vase.addEventListener('pointerup', fin); vase.addEventListener('pointercancel', fin);
      vase.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); avancer(6); SZ.son.fouet(); } });
    } else {
      const go = (on) => { E.chauffe = on; feu.classList.toggle('actif', on); if (on) SZ.son.feu(); };
      feu.addEventListener('pointerdown', (e) => { e.preventDefault(); go(true); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => feu.addEventListener(t, () => go(false)));
      feu.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); avancer(5); } });
    }
    if (stopBtn) stopBtn.onclick = () => {
      if (E.fini) return;
      if (X.piege && E.etat < 2) { expl.innerHTML = '<b>Trop tôt !</b> Le sucre n’a pas encore caramélisé : il faut attendre qu’il soit blond.'; finir(1, true, 'tot'); }
      else if (X.piege) finir(E.etat === 2 ? 3 : 1, E.etat === 3);
      else finir(E.etat === 3 ? 3 : 1);
    };
    let sonT = 0;
    S.stop = SZ.chaqueImage((dt) => {
      if (!S || E.fini) return;
      if (E.tourne && E.vitesse > 0) {
        avancer(E.vitesse * 100 / X.duree / 6.5);
        sonT -= dt; if (sonT < 0 && E.vitesse > .05) { SZ.son.fouet(); sonT = .22; }
        if (Math.random() < E.vitesse) { const c = SZ.centre(vase); SZ.fx.eclaboussure(c.x + SZ.rand(-60, 60), c.y - 40, ['#FFFFFF', '#FFF4D6'], 2); }
      }
      E.vitesse *= .5;
      if (E.chauffe) {
        avancer(dt * 100 / X.duree);
        const c = SZ.centre(vase);
        if (Math.random() < dt * 8) SZ.fx.vapeur(c.x + SZ.rand(-60, 60), c.y - 80, 1);
        if (X.piege && E.etat === 3 && Math.random() < dt * 10) SZ.fx.fumee(c.x, c.y - 60, 1);
        /* caramel : dépassé, il brûle tout seul */
        if (X.piege && E.p >= 100) { expl.innerHTML = `<b>Brûlé !</b> ${X.etats[3][2]}`; finir(1, true); }
      }
    });
    S.masc.dire(GESTES[X.geste], 3000);

    function finir(etoiles, rate, raison) {
      if (E.fini) return; E.fini = true;
      feu && feu.classList.remove('actif');
      SZ.save.etoiles('labo', X.id, etoiles);
      if (rate) { SZ.son.rate(); S.masc.expression('surpris', 'o'); S.masc.secouer(1); }
      else { SZ.son.bravo(); const c = SZ.centre(vase); SZ.fx.confettis(c.x, c.y - 80, 50, 800); S.masc.expression('etoiles', 'rire'); S.masc.sauter(1.2); }
      setTimeout(() => {
        if (!S) return;
        const box = SZ.el('div');
        box.innerHTML = SZ.etoilesHTML(etoiles);
        box.appendChild(SZ.el('div', { class: 'explication bien', html: `<span class="ico">${IMG('i-ampoule') ? `<img src="${SZ.SPRITES['i-ampoule']}" alt="">` : ''}</span><div><b>Ce qui s'est passé</b><p>${X.fin}</p></div>` }));
        if (rate && X.piege) box.appendChild(SZ.el('div', { class: 'explication attention', html: `<span class="ico"></span><div><b>Astuce</b><p>${raison === 'tot' ? 'Continue à chauffer jusqu’à ce qu’il soit blond (doré), puis arrête-toi.' : 'Arrête-toi quand il est blond (doré) : juste après, il devient noir et amer.'}</p></div>` }));
        if (rate && V.trop) box.appendChild(SZ.el('div', { class: 'explication attention', html: '<span class="ico"></span><div><b>Astuce</b><p>Arrête de fouetter dès que la chantilly tient au bout du fouet.</p></div>' }));
        SZ.modale({ ruban: 'Le labo des mélanges', titre: raison === 'tot' ? 'Trop tôt !' : rate ? 'Raté… mais on a appris !' : 'Expérience réussie !', contenu: box, largeur: 860, fermable: false,
          actions: [{ texte: 'Recommencer', classe: 'creme', ico: 'recommencer', fn: () => lancer(X) }, { texte: 'Autre expérience', classe: 'dore', ico: 'livre', fn: choisir }, { texte: 'Atelier', ico: 'maison', fn: () => SZ.ouvrir('atelier') }] });
      }, 1300);
    }
  }
})(window.SZ);
