/* ==========================================================
   Shou'zy Games — décor interactif
   Chaque élément du décor est un objet séparé qui réagit :
   four (porte, boutons, lumière, chaleur), frigo et placard (portes),
   évier (robinet, eau), plaques (feux), tiroir, horloge, lampe, plantes, bocal…
   Les animations s'arrêtent seules quand l'élément quitte l'écran.
   ========================================================== */
(function (SZ) {
  'use strict';

  /* boucle liée à un élément : s'arrête quand il est retiré de la page */
  function vivre(el, f) {
    const stop = SZ.chaqueImage((dt, t) => { if (!el.isConnected) { stop(); return; } f(dt, t); });
    return stop;
  }
  function img(id, cls) {
    const src = SZ.SPRITES[id];
    if (src) return SZ.el('img', { class: cls || '', src, alt: '', draggable: 'false' });
    const def = SZ.ITEMS && SZ.ITEMS[id];
    return SZ.el('div', { class: (cls || '') + ' emoji-repli', text: (def && def.emoji) || '❓' });
  }
  const D = SZ.Deco = { vivre, img };

  /* ---------- objet générique vivant ----------
     opts : idle ('balance' | 'pendule' | 'flotte' | 'respire' | null), son, fx (fonction(x,y)), clic (fonction),
            pivot ('bas' | 'haut' | 'centre'), z, titre (info-bulle) */
  D.objet = function (parent, id, x, y, w, opts = {}) {
    const el = SZ.el('div', { class: 'deco' + (opts.clic || opts.son ? ' cliquable' : '') + (opts.cls ? ' ' + opts.cls : ''), title: opts.titre || null });
    SZ.pos(el, x, y, w);
    if (opts.h) el.style.height = opts.h + 'px';
    if (opts.z != null) el.style.zIndex = opts.z;
    const corps = SZ.el('div', { class: 'deco-corps' }, img(id));
    el.appendChild(corps);
    corps.style.transformOrigin = opts.pivot === 'haut' ? '50% 0%' : opts.pivot === 'centre' ? '50% 50%' : '50% 100%';
    parent.appendChild(el);
    const sx = new SZ.Ressort(1, 300, 13), sy = new SZ.Ressort(1, 300, 13), rot = new SZ.Ressort(0, opts.pivot === 'haut' ? 25 : 160, opts.pivot === 'haut' ? 1.2 : 9);
    const ph = Math.random() * 6;
    const o = { el, corps, sx, sy, rot, idle: opts.idle, amp: opts.amp || 1,
      tape(force = 1) {
        sy.impulsion(-3.2 * force); sx.impulsion(2.4 * force);
        rot.impulsion((Math.random() < .5 ? -1 : 1) * (opts.pivot === 'haut' ? 70 : 34) * force);
      } };
    vivre(el, (dt, t) => {
      let r = rot.pas(dt), a = sx.pas(dt), b = sy.pas(dt), ty = 0;
      if (o.idle === 'balance') r += Math.sin(t * 1.3 + ph) * 2.2 * o.amp;
      if (o.idle === 'pendule') r += Math.sin(t * .9 + ph) * 1.6 * o.amp;
      if (o.idle === 'flotte') ty = Math.sin(t * 1.8 + ph) * 6 * o.amp;
      if (o.idle === 'respire') { const s = Math.sin(t * 2 + ph) * .02 * o.amp; a *= 1 + s; b *= 1 - s; }
      corps.style.transform = `translateY(${ty}px) rotate(${r}deg) scale(${a}, ${b})`;
    });
    if (opts.clic || opts.son || opts.fx) {
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        o.tape(opts.force || 1);
        if (opts.son && SZ.son[opts.son]) SZ.son[opts.son]();
        const c = SZ.centre(el);
        if (opts.fx) opts.fx(c.x, c.y, o);
        if (opts.clic) opts.clic(o, e);
      });
    }
    return o;
  };

  /* plantes qui se balancent, lâchent des feuilles quand on les touche */
  D.plante = (parent, id, x, y, w, opts = {}) => D.objet(parent, id, x, y, w, Object.assign({
    idle: 'balance', son: 'whoosh', titre: 'Une plante',
    fx: (cx, cy) => SZ.fx.eclaboussure(cx, cy - w * .3, ['#7BC86C', '#5FAE52', '#A6DB8F'], 10)
  }, opts));

  /* lampe suspendue : se balance et s'allume / s'éteint */
  D.lampe = function (parent, x, y, w, opts = {}) {
    const halo = SZ.el('div', { class: 'deco-halo' });
    const o = D.objet(parent, opts.id || 'lampe', x, y, w, { pivot: 'haut', idle: 'pendule', son: 'tic', titre: 'Allumer / éteindre la lampe',
      clic: () => { o.allumee = !o.allumee; halo.classList.toggle('eteint', !o.allumee); } });
    o.allumee = true;
    o.corps.appendChild(halo);
    return o;
  };

  /* ---------- boîte 3D : façade (image de face) + flancs dessinés, tournée comme sur la maquette ----------
     la caméra est au centre de la scène : chaque meuble est vu sous son vrai angle */
  D.boite = function (el, { x, y, w, h, prof, angle = 0, flanc = '', haut = 0, bas = 0 } = {}) {
    el.style.perspective = '1700px';
    el.style.perspectiveOrigin = `${SZ.W / 2 - x}px ${SZ.H * .42 - y}px`;
    const boite = SZ.el('div', { class: 'boite3d' });
    boite.style.transformOrigin = `50% 50% ${-prof / 2}px`;
    boite.style.transform = `rotateY(${angle}deg)`;
    const H = h - haut - bas;
    const fg = SZ.el('div', { class: 'flanc ' + flanc }); SZ.pos(fg, -prof + w * .035, haut, prof, H);
    fg.style.transformOrigin = '100% 50%'; fg.style.transform = 'rotateY(-90deg)';
    const fd = SZ.el('div', { class: 'flanc droit ' + flanc }); SZ.pos(fd, w * .965, haut, prof, H);
    fd.style.transformOrigin = '0% 50%'; fd.style.transform = 'rotateY(90deg)';
    const dessus = SZ.el('div', { class: 'flanc dessus ' + flanc }); SZ.pos(dessus, w * .02, haut - prof, w * .96, prof);
    dessus.style.transformOrigin = '50% 100%'; dessus.style.transform = 'rotateX(90deg)';
    const face = SZ.el('div', { class: 'face-avant' });
    boite.append(fg, fd, dessus, face);
    el.appendChild(boite);
    return { boite, face, angle: new SZ.Ressort(angle, 120, 9), base: angle };
  };

  /* ---------- le four ----------
     pièces : four-caisse (cavité ouverte), four-porte (vitre transparente), four-bouton ×3
     boutons : 0 = température (arrêt, doux 150°, moyen 180°, fort 220°), 1 = lumière, 2 = départ/arrêt */
  const TEMPS = [{ n: 'Arrêt', c: 0, a: -120 }, { n: 'Doux', c: 150, a: -45 }, { n: 'Moyen', c: 180, a: 20 }, { n: 'Fort', c: 220, a: 90 }];
  D.TEMPS = TEMPS;
  D.four = function (parent, { x, y, w, z = 5, angle = -20 } = {}) {
    const h = w * 845 / 900;
    const el = SZ.el('div', { class: 'four' });
    SZ.pos(el, x, y, w, h); el.style.zIndex = z;
    const caisse = img('four-caisse', 'four-caisse');
    /* cavité (zone sombre mesurée sur l'image) */
    const cav = SZ.el('div', { class: 'four-cavite' });
    SZ.pos(cav, w * .115, h * .335, w * .625, h * .49);
    const lueur = SZ.el('div', { class: 'four-lueur' });
    const resist = SZ.el('div', { class: 'four-resist' });
    const contenu = SZ.el('div', { class: 'four-contenu' });
    const lampe = SZ.el('div', { class: 'four-lampe' });
    cav.append(lueur, resist, contenu, lampe);
    /* porte : charnière en bas, s'ouvre vers nous */
    const charn = SZ.el('div', { class: 'four-charniere' });
    SZ.pos(charn, w * .03, h * .262, w * .757, h * .69);
    const porte = SZ.el('div', { class: 'four-porte' }, img('four-porte'));
    const reflet = SZ.el('div', { class: 'four-reflet' });
    porte.appendChild(reflet);
    charn.appendChild(porte);
    /* écrans latéraux */
    const ecr1 = SZ.el('div', { class: 'four-ecran' }), ecr2 = SZ.el('div', { class: 'four-ecran petit' });
    SZ.pos(ecr1, w * .79, h * .39, w * .135, h * .19); SZ.pos(ecr2, w * .79, h * .64, w * .135, h * .14);
    const B = D.boite(el, { x, y, w, h, prof: w * .62, angle, flanc: 'flanc-four', haut: h * .03, bas: h * .07 });
    B.face.append(caisse, cav, charn, ecr1, ecr2);
    /* boutons */
    const POS = [[.317, .189], [.496, .189], [.676, .189]];
    const TITRES = ['Température', 'Lumière du four', 'Minuteur : lancer / arrêter'];
    const boutons = POS.map((p, i) => {
      const b = SZ.el('div', { class: 'four-bouton', title: TITRES[i] }, img('four-bouton'));
      const t = w * .118;
      SZ.pos(b, w * p[0] - t / 2, h * p[1] - t / 2, t, t);
      B.face.appendChild(b);
      return b;
    });
    parent.appendChild(el);

    const o = { el, B, cav, contenu, porte, boutons, ouvert: false, temp: 0, lumiere: false, marche: false, chaleur: 0,
      angle: new SZ.Ressort(0, 120, 11), rb: [new SZ.Ressort(TEMPS[0].a, 220, 16), new SZ.Ressort(-60, 220, 16), new SZ.Ressort(-60, 220, 16)],
      onTemp: null, onPorte: null, onMarche: null, verrou: false };

    o.ouvrir = function () {
      if (o.ouvert) return; o.ouvert = true; o.angle.cible = -98; o.angle.impulsion(-90);
      SZ.son.four && SZ.son.whoosh();
      const c = SZ.centre(cav);
      if (o.chaleur > .15) { SZ.fx.vapeur(c.x, c.y - 20, 14); SZ.son.pschitt(); }
      o.onPorte && o.onPorte(true);
    };
    o.fermer = function () {
      if (!o.ouvert) return; o.ouvert = false; o.angle.cible = 0; o.angle.impulsion(60);
      setTimeout(() => { SZ.son.plop(); o.el.classList.add('choc'); setTimeout(() => o.el.classList.remove('choc'), 200); }, 220);
      o.onPorte && o.onPorte(false);
    };
    o.basculer = () => o.ouvert ? o.fermer() : o.ouvrir();
    o.setTemp = function (n, silencieux) {
      n = SZ.clamp(n, 0, 3);
      if (n !== o.temp && !silencieux) SZ.son.tic();
      o.temp = n; o.rb[0].cible = TEMPS[n].a;
      o.onTemp && o.onTemp(n);
    };
    o.setLumiere = function (on) { o.lumiere = on; o.rb[1].cible = on ? 60 : -60; lampe.classList.toggle('on', on); SZ.son.tic(); };
    o.setMarche = function (on) {
      if (o.verrou) return;
      o.marche = on; o.rb[2].cible = on ? 60 : -60; SZ.son[on ? 'four' : 'tic']();
      o.onMarche && o.onMarche(on);
    };
    o.ecran = function (a, b) { if (a != null) ecr1.innerHTML = a; if (b != null) ecr2.innerHTML = b; };

    /* porte : clic sur la poignée / la porte */
    charn.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (o.verrouPorte) { SZ.secouer(el); SZ.son.faux(); return; } o.basculer(); });
    /* boutons : clic = cran suivant, glisser = tourner */
    boutons.forEach((b, i) => {
      let tire = null;
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) { }
        tire = { x: e.clientX, y: e.clientY, bouge: false };
      });
      b.addEventListener('pointermove', (e) => {
        if (!tire || i !== 0) return;
        if (Math.hypot(e.clientX - tire.x, e.clientY - tire.y) < 6 && !tire.bouge) return;
        tire.bouge = true;
        const r = b.getBoundingClientRect();
        const ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
        let best = 0, d = 1e9;
        TEMPS.forEach((T, k) => { const dd = Math.abs(((ang - T.a + 540) % 360) - 180); if (dd < d) { d = dd; best = k; } });
        o.rb[0].cible = SZ.clamp(ang, -130, 100);
        if (best !== o.temp) o.setTemp(best);
      });
      b.addEventListener('pointerup', () => {
        if (!tire) return;
        if (!tire.bouge) {
          b.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.2,1.6,.4,1)' });
          if (i === 0) o.setTemp((o.temp + 1) % 4);
          if (i === 1) o.setLumiere(!o.lumiere);
          if (i === 2) o.setMarche(!o.marche);
        } else o.rb[0].cible = TEMPS[o.temp].a;
        tire = null;
      });
    });

    vivre(el, (dt, t) => {
      const a = o.angle.pas(dt);
      porte.style.transform = `rotateX(${a}deg)`;
      reflet.style.opacity = .35 + Math.sin(t * .7) * .08;
      o.rb.forEach((r, i) => { boutons[i].firstChild.style.transform = `rotate(${r.pas(dt)}deg)`; });
      /* la chaleur monte et descend doucement selon le thermostat */
      const cible = o.marche ? TEMPS[o.temp].c / 220 : 0;
      o.chaleur += (cible - o.chaleur) * Math.min(1, dt * (cible > o.chaleur ? .9 : .35));
      const c = o.chaleur;
      lueur.style.opacity = Math.min(1, c * 1.15) * (.88 + Math.sin(t * 9) * .06 + Math.sin(t * 23) * .04);
      resist.style.opacity = c;
      resist.style.filter = `brightness(${1 + c})`;
      el.style.setProperty('--chaleur', c.toFixed(3));
      if (o.marche && c > .4 && o.ouvert && Math.random() < dt * 6) { const p = SZ.centre(cav); SZ.fx.vapeur(p.x + SZ.rand(-60, 60), p.y - 30, 1); }
    });
    o.ecran('<b>--</b>', '');
    return o;
  };

  /* ---------- frigo : porte qui pivote, étagères garnies, lumière froide ---------- */
  D.frigo = function (parent, { x, y, w, z = 5, items = [], parPage = 9, onPrendre, sprite = 'frigo', angle = 30 } = {}) {
    const h = w * 900 / 678;
    const el = SZ.el('div', { class: 'meuble frigo' });
    SZ.pos(el, x, y, w, h); el.style.zIndex = z;
    const caisse = img(sprite + '-caisse', 'meuble-caisse');
    const lum = SZ.el('div', { class: 'frigo-lumiere' });
    const zone = SZ.el('div', { class: 'meuble-zone' });
    SZ.pos(zone, w * .1, h * .1, w * .8, h * .8);
    const charn = SZ.el('div', { class: 'meuble-porte droite' });
    SZ.pos(charn, w * .012, 0, w * .975, h);
    const face = SZ.el('div', { class: 'face miroir' }, img(sprite + '-porte'));
    const dos = SZ.el('div', { class: 'dos frigo-dos' }, [SZ.el('i'), SZ.el('i'), SZ.el('i')]);
    charn.append(face, dos);
    const suiv = SZ.el('button', { class: 'btn-rond petit-rond frigo-suiv cache', html: SZ.ICO.fleche, 'aria-label': 'Autres ingrédients' });
    const B = D.boite(el, { x, y, w, h, prof: w * .72, angle, flanc: 'flanc-frigo', haut: h * .012, bas: h * .012 });
    B.face.append(caisse, lum, zone, charn);
    el.appendChild(suiv);
    parent.appendChild(el);
    const o = { el, zone, ouvert: false, page: 0, angle: new SZ.Ressort(0, 90, 10), items, onPrendre, onPorte: null };
    const RANGS = [.06, .36, .64]; // hauts des 3 niveaux (fraction de la zone)
    o.remplir = function () {
      zone.innerHTML = '';
      const liste = o.items.slice(o.page * parPage, o.page * parPage + parPage);
      const parRang = Math.ceil(parPage / 3);
      liste.forEach((id, k) => {
        const r = Math.floor(k / parRang), c = k % parRang;
        const t = w * .8 / parRang;
        const s = SZ.el('div', { class: 'meuble-item', 'data-id': id, title: (SZ.ITEMS[id] || {}).nom || id }, img(id));
        SZ.pos(s, c * t + t * .06, RANGS[r] * h * .8, t * .88, t * .88);
        s.style.animationDelay = (k * 45) + 'ms';
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!o.ouvert) return; o.onPrendre && o.onPrendre(id, s, e); });
        zone.appendChild(s);
      });
      suiv.classList.toggle('cache', o.items.length <= parPage);
    };
    o.ouvrir = function () {
      if (o.ouvert) return; o.ouvert = true; o.angle.cible = -86; o.angle.impulsion(-160);
      el.classList.add('ouvert'); SZ.son.whoosh(); setTimeout(() => SZ.son.glouglou && SZ.son.pop(), 160);
      const c = SZ.centre(zone); SZ.fx.vapeur(c.x, c.y, 10, ['#E8F4FF', '#CFE6FF', '#FFFFFF']);
      o.onPorte && o.onPorte(true);
    };
    o.fermer = function () {
      if (!o.ouvert) return; o.ouvert = false; o.angle.cible = 0; o.angle.impulsion(120);
      el.classList.remove('ouvert');
      setTimeout(() => { SZ.son.plop(); SZ.secouer(el); }, 260);
      o.onPorte && o.onPorte(false);
    };
    o.basculer = () => o.ouvert ? o.fermer() : o.ouvrir();
    charn.addEventListener('pointerdown', (e) => { e.stopPropagation(); o.basculer(); });
    caisse.addEventListener('pointerdown', () => { if (!o.ouvert) o.ouvrir(); });
    suiv.addEventListener('pointerdown', (e) => { e.stopPropagation(); SZ.son.clic(); o.page = (o.page + 1) % Math.ceil(o.items.length / parPage); o.remplir(); });
    vivre(el, (dt, t) => {
      const a = o.angle.pas(dt);
      charn.style.transform = `translateZ(1px) rotateY(${a}deg)`;
      lum.style.opacity = SZ.clamp(-a / 60, 0, 1) * (.85 + Math.sin(t * 40) * (a > -40 ? .1 : 0));
    });
    o.remplir();
    return o;
  };

  /* placard : même principe, porte en bois qui s'ouvre vers la gauche */
  D.placard = function (parent, { x, y, w, z = 5, items = [], parPage = 6, onPrendre } = {}) {
    const el = SZ.el('div', { class: 'meuble placard' });
    const ratio = (SZ.SPRITES['placard-caisse'] ? 1 : 1);
    const h = w * ratio;
    SZ.pos(el, x, y, w, h); el.style.zIndex = z;
    const caisse = img('placard-caisse', 'meuble-caisse');
    const zone = SZ.el('div', { class: 'meuble-zone' });
    SZ.pos(zone, w * .12, h * .14, w * .76, h * .72);
    const charn = SZ.el('div', { class: 'meuble-porte gauche' });
    SZ.pos(charn, w * .04, h * .04, w * .92, h * .92);
    const face = SZ.el('div', { class: 'face' }, img('placard-porte'));
    const dos = SZ.el('div', { class: 'dos placard-dos' });
    charn.append(face, dos);
    const suiv = SZ.el('button', { class: 'btn-rond petit-rond frigo-suiv cache', html: SZ.ICO.fleche, 'aria-label': 'Autres ingrédients' });
    el.append(caisse, zone, charn, suiv);
    parent.appendChild(el);
    const o = { el, zone, ouvert: false, page: 0, angle: new SZ.Ressort(0, 90, 10), items, onPrendre };
    o.remplir = function () {
      zone.innerHTML = '';
      const liste = o.items.slice(o.page * parPage, o.page * parPage + parPage);
      const parRang = Math.ceil(parPage / 2);
      liste.forEach((id, k) => {
        const r = Math.floor(k / parRang), c = k % parRang, t = w * .76 / parRang;
        const s = SZ.el('div', { class: 'meuble-item', 'data-id': id, title: (SZ.ITEMS[id] || {}).nom || id }, img(id));
        SZ.pos(s, c * t + t * .05, r * h * .36 + h * .02, t * .9, t * .9);
        s.style.animationDelay = (k * 45) + 'ms';
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!o.ouvert) return; o.onPrendre && o.onPrendre(id, s, e); });
        zone.appendChild(s);
      });
      suiv.classList.toggle('cache', o.items.length <= parPage);
    };
    o.ouvrir = function () { if (o.ouvert) return; o.ouvert = true; o.angle.cible = -118; o.angle.impulsion(-160); el.classList.add('ouvert'); SZ.son.craque ? SZ.son.craque() : SZ.son.whoosh(); };
    o.fermer = function () { if (!o.ouvert) return; o.ouvert = false; o.angle.cible = 0; o.angle.impulsion(120); el.classList.remove('ouvert'); setTimeout(() => SZ.son.plop(), 260); };
    o.basculer = () => o.ouvert ? o.fermer() : o.ouvrir();
    charn.addEventListener('pointerdown', (e) => { e.stopPropagation(); o.basculer(); });
    suiv.addEventListener('pointerdown', (e) => { e.stopPropagation(); SZ.son.clic(); o.page = (o.page + 1) % Math.ceil(o.items.length / parPage); o.remplir(); });
    vivre(el, () => {
      const a = o.angle.pas(1 / 60);
      charn.style.transform = `perspective(${w * 4}px) rotateY(${a}deg)`;
      charn.classList.toggle('retourne', a < -90);
    });
    o.remplir();
    return o;
  };

  /* ---------- évier : robinet qui tourne, filet d'eau, éclaboussures ---------- */
  D.evier = function (parent, { x, y, w, z = 4, onEau } = {}) {
    const el = SZ.el('div', { class: 'evier-bloc' });
    const h = w * .62;
    SZ.pos(el, x, y, w, h); el.style.zIndex = z;
    const bac = img(SZ.SPRITES['evier-bac'] ? 'evier-bac' : 'evier', 'evier-bac');
    el.appendChild(bac);
    const rob = SZ.SPRITES['robinet'] ? SZ.el('div', { class: 'robinet', title: 'Ouvrir le robinet' }, img('robinet')) : null;
    const filet = SZ.el('div', { class: 'filet-eau' });
    if (rob) { SZ.pos(rob, w * .38, -h * .34, w * .34, w * .34); el.appendChild(rob); }
    SZ.pos(filet, w * .43, h * .02, w * .045, h * .42);
    el.appendChild(filet);
    parent.appendChild(el);
    const o = { el, coule: false, rob };
    o.basculer = function () {
      o.coule = !o.coule; el.classList.toggle('coule', o.coule);
      if (rob) rob.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${o.coule ? -14 : 10}deg)` }, { transform: 'rotate(0)' }], { duration: 380, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      SZ.son[o.coule ? 'eau' : 'tic']();
      onEau && onEau(o.coule);
    };
    (rob || el).addEventListener('pointerdown', (e) => { e.stopPropagation(); o.basculer(); });
    vivre(el, (dt) => {
      if (o.coule && Math.random() < dt * 14) { const c = SZ.centre(filet); SZ.fx.gouttes(c.x, c.y + h * .2, 2, ['#BFE3FF', '#E6F5FF', '#8FCBF5'], .6); }
    });
    return o;
  };

  /* ---------- plaques de cuisson : 4 feux, un bouton chacun ---------- */
  D.plaques = function (parent, { x, y, w, z = 4, onFeu } = {}) {
    const h = w * .5;
    const el = SZ.el('div', { class: 'plaques' });
    SZ.pos(el, x, y, w, h); el.style.zIndex = z;
    el.appendChild(img('plaques', 'plaques-img'));
    const FEUX = [[.27, .38], [.73, .38], [.27, .72], [.73, .72]];
    const o = { el, feux: [false, false, false, false] };
    const flammes = FEUX.map((p, i) => {
      const f = SZ.el('div', { class: 'flamme-bleue' });
      SZ.pos(f, w * p[0] - w * .09, h * p[1] - h * .12, w * .18, h * .2);
      f.addEventListener('pointerdown', (e) => { e.stopPropagation(); o.basculer(i); });
      el.appendChild(f);
      return f;
    });
    o.basculer = function (i) {
      o.feux[i] = !o.feux[i]; flammes[i].classList.toggle('on', o.feux[i]);
      SZ.son[o.feux[i] ? 'feu' : 'tic'](); onFeu && onFeu(i, o.feux[i]);
    };
    parent.appendChild(el);
    return o;
  };

  /* ---------- tiroir qui glisse ---------- */
  D.tiroir = function (parent, { x, y, w, z = 4, contenu = [], onPrendre } = {}) {
    const el = SZ.el('div', { class: 'tiroir' });
    SZ.pos(el, x, y, w, w * .32); el.style.zIndex = z;
    const fond = SZ.el('div', { class: 'tiroir-fond' });
    contenu.forEach((id, k) => {
      const s = SZ.el('div', { class: 'meuble-item', title: (SZ.ITEMS[id] || {}).nom || id }, img(id));
      SZ.pos(s, 10 + k * (w - 20) / contenu.length, 4, (w - 20) / contenu.length * .9, (w - 20) / contenu.length * .9);
      s.addEventListener('pointerdown', (e) => { e.stopPropagation(); onPrendre && onPrendre(id, s, e); });
      fond.appendChild(s);
    });
    const devant = SZ.el('div', { class: 'tiroir-devant' }, img('tiroir'));
    el.append(fond, devant);
    parent.appendChild(el);
    const o = { el, ouvert: false };
    devant.addEventListener('pointerdown', (e) => { e.stopPropagation(); o.ouvert = !o.ouvert; el.classList.toggle('ouvert', o.ouvert); SZ.son.whoosh(); });
    return o;
  };

  /* ---------- horloge : aiguilles dessinées, vitesse réglable ---------- */
  D.horloge = function (parent, { x, y, w, z = 3, vitesse = 1 } = {}) {
    const el = SZ.el('div', { class: 'deco horloge cliquable', title: 'L\'horloge' });
    SZ.pos(el, x, y, w, w); el.style.zIndex = z;
    const face = img('horloge-face');
    const svg = SZ.el('div', { class: 'aiguilles', html: '<svg viewBox="0 0 100 100">' + Array.from({ length: 12 }, (_, i) => `<circle class="pt" cx="${50 + Math.sin(i * Math.PI / 6) * 40}" cy="${50 - Math.cos(i * Math.PI / 6) * 40}" r="${i % 3 ? 2.6 : 4}"/>`).join('') + '<line class="h" x1="50" y1="50" x2="50" y2="28"/><line class="m" x1="50" y1="50" x2="50" y2="16"/><line class="s" x1="50" y1="56" x2="50" y2="13"/><circle cx="50" cy="50" r="4"/></svg>' });
    el.append(face, svg);
    parent.appendChild(el);
    const o = { el, vitesse, temps: Date.now() / 1000 % 43200, rot: new SZ.Ressort(0, 160, 8) };
    const [lh, lm, ls] = svg.querySelectorAll('line');
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); o.rot.impulsion(200); SZ.son.sonnette ? SZ.son.sonnette() : SZ.son.ding(); o.temps += 900; });
    vivre(el, (dt) => {
      o.temps += dt * o.vitesse;
      const T = o.temps;
      ls.setAttribute('transform', `rotate(${(Math.floor(T) % 60) * 6} 50 50)`);
      lm.setAttribute('transform', `rotate(${(T / 60 % 60) * 6} 50 50)`);
      lh.setAttribute('transform', `rotate(${(T / 3600 % 12) * 30} 50 50)`);
      el.style.transform = `rotate(${o.rot.pas(dt)}deg)`;
    });
    return o;
  };

  /* ---------- bocal à couvercle (le couvercle saute) ---------- */
  D.bocal = function (parent, { x, y, w, z = 4, fx } = {}) {
    const el = SZ.el('div', { class: 'deco bocal cliquable', title: 'Le bocal à cookies' });
    SZ.pos(el, x, y, w, w); el.style.zIndex = z;
    const corps = img('bocal', 'bocal-corps');
    const cv = SZ.el('div', { class: 'bocal-couvercle' }, img('couvercle'));
    el.append(corps, cv);
    parent.appendChild(el);
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); SZ.son.pop();
      cv.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-90%) rotate(-25deg)', offset: .35 }, { transform: 'translateY(-60%) rotate(15deg)', offset: .6 }, { transform: 'translateY(0) rotate(0)' }], { duration: 900, easing: 'cubic-bezier(.3,1.4,.5,1)' });
      const c = SZ.centre(el);
      if (fx) fx(c.x, c.y); else SZ.fx.eclaboussure(c.x, c.y - w * .3, ['#C88A4A', '#E8B677', '#5B2C19'], 8);
    });
    return { el };
  };
})(window.SZ);
