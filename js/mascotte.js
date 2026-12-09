/* ==========================================================
   Chou'zy — la toque vivante, articulée en SVG
   Corps et toque repris du logo final (DA « Composition final DA »),
   tentacules recalculées à chaque image (ondulation, enroulement),
   visage à expressions et réactions animées.
   ========================================================== */
(function (SZ) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const CHOCO = '#432617', DORE = '#EAA951', DORE_CLAIR = '#F4C27A', CREME = '#FFFBF0';
  const TOQUE = 'M196.375 11C216.521 11 233.765 23.4124 240.884 41.0059C262.741 41.2788 280.375 59.0788 280.375 81C280.375 93.1646 274.943 104.059 266.375 111.396V217C219.708 229 173.041 229 126.375 217V111.396C117.806 104.059 112.375 93.1646 112.375 81C112.375 59.0791 130.008 41.2794 151.864 41.0059C158.983 23.4122 176.228 11 196.375 11Z';

  /* petites icônes de toque pour les titres */
  SZ.mascotteMini = (cls = '') => SZ.el('img', { class: cls, src: 'assets/logo-chouzy.svg', alt: '' });

  /* ---------- expressions : yeux ---------- */
  const YEUX = {
    joie: `<path d="M154 125l18 10-18 10M238 125l-18 10 18 10" fill="none" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    ouvert: `<g class="pupilles"><ellipse cx="163" cy="134" rx="10" ry="13" fill="${CHOCO}"/><ellipse cx="229" cy="134" rx="10" ry="13" fill="${CHOCO}"/><circle cx="166" cy="129" r="4" fill="#fff"/><circle cx="232" cy="129" r="4" fill="#fff"/></g>`,
    surpris: `<circle cx="163" cy="132" r="17" fill="#fff" stroke="${CHOCO}" stroke-width="5"/><circle cx="229" cy="132" r="17" fill="#fff" stroke="${CHOCO}" stroke-width="5"/><g class="pupilles"><circle cx="163" cy="133" r="6" fill="${CHOCO}"/><circle cx="229" cy="133" r="6" fill="${CHOCO}"/></g>`,
    coeur: `<g fill="#F35496" stroke="${CHOCO}" stroke-width="4" stroke-linejoin="round"><path d="M163 150c-14-9-22-17-22-25 0-7 5-11 11-11 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 4 11 11 0 8-8 16-22 25z"/><path d="M229 150c-14-9-22-17-22-25 0-7 5-11 11-11 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 4 11 11 0 8-8 16-22 25z"/></g>`,
    etoiles: `<g fill="#FFD84D" stroke="${CHOCO}" stroke-width="4" stroke-linejoin="round"><path d="M163 114l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/><path d="M229 114l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/></g>`,
    spirale: `<g fill="none" stroke="${CHOCO}" stroke-width="4.5" stroke-linecap="round" class="spirales"><path d="M163 134a3 3 0 1 1 3 3 7 7 0 1 1-8-8 11 11 0 1 1 14 12 15 15 0 1 1-20-17"/><path d="M229 134a3 3 0 1 1 3 3 7 7 0 1 1-8-8 11 11 0 1 1 14 12 15 15 0 1 1-20-17"/></g>`,
    x: `<path d="M152 123l22 22M174 123l-22 22M218 123l22 22M240 123l-22 22" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/>`,
    triste: `<path d="M150 138q13-12 26 0M216 138q13-12 26 0" fill="none" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/><path d="M152 118l20 6M240 118l-20 6" stroke="${CHOCO}" stroke-width="5" stroke-linecap="round"/>`,
    pleure: `<path d="M150 134q13 10 26 0M216 134q13 10 26 0" fill="none" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/><g class="larmes" fill="#9CD3FF" stroke="#4A90C8" stroke-width="2.5"><path d="M156 142q-6 14 0 20 6-6 0-20z"/><path d="M236 142q-6 14 0 20 6-6 0-20z"/></g>`,
    fache: `<g class="pupilles"><ellipse cx="163" cy="138" rx="9" ry="10" fill="${CHOCO}"/><ellipse cx="229" cy="138" rx="9" ry="10" fill="${CHOCO}"/></g><path d="M147 118l30 12M245 118l-30 12" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/>`,
    plisse: `<path d="M150 130q6 8 13 0t13 0M216 130q6 8 13 0t13 0" fill="none" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round"/>`,
    endormi: `<path d="M150 136h26M216 136h26" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/><path d="M150 128q13 -6 26 0M216 128q13 -6 26 0" fill="none" stroke="${CHOCO}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
    cligne: `<path d="M152 135h22M218 135h22" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round"/>`,
    malin: `<path d="M154 125l18 10-18 10" fill="none" stroke="${CHOCO}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g class="pupilles"><ellipse cx="229" cy="134" rx="10" ry="13" fill="${CHOCO}"/><circle cx="232" cy="129" r="4" fill="#fff"/></g>`
  };
  /* ---------- expressions : bouches ---------- */
  const BOUCHES = {
    rire: `<path d="M176 157c0 28 40 28 40 0z" fill="${CHOCO}" stroke="${CHOCO}" stroke-width="4" stroke-linejoin="round"/><path d="M185 172c4-4 18-4 22 0-4 6-18 6-22 0z" fill="#F35496"/>`,
    sourire: `<path d="M180 160q16 14 32 0" fill="none" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round"/>`,
    o: `<ellipse cx="196" cy="168" rx="11" ry="14" fill="${CHOCO}"/><ellipse cx="196" cy="174" rx="6" ry="5" fill="#F35496"/>`,
    grand: `<path d="M168 152c0 46 56 46 56 0z" fill="${CHOCO}" stroke="${CHOCO}" stroke-width="5" stroke-linejoin="round"/><path d="M180 180c6-6 26-6 32 0-6 9-26 9-32 0z" fill="#F35496"/>`,
    vague: `<path d="M174 168q5-8 11 0t11 0 11 0 11 0" fill="none" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    langue: `<path d="M178 162q18 -6 36 0" fill="none" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round"/><path d="M188 163q8 24 16 0z" fill="#F35496" stroke="${CHOCO}" stroke-width="4" stroke-linejoin="round"/>`,
    triste: `<path d="M180 172q16 -14 32 0" fill="none" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round"/>`,
    gonfle: `<path d="M184 166h24" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round"/>`,
    mache1: `<path d="M180 162q16 10 32 0" fill="${CHOCO}" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    mache2: `<path d="M182 160c0 16 28 16 28 0z" fill="${CHOCO}" stroke="${CHOCO}" stroke-width="5" stroke-linejoin="round"/>`,
    dents: `<rect x="174" y="156" width="44" height="22" rx="9" fill="#fff" stroke="${CHOCO}" stroke-width="5"/><path d="M174 167h44M185 156v22M196 156v22M207 156v22" stroke="${CHOCO}" stroke-width="3"/>`,
    feu: `<path d="M166 150c0 50 60 50 60 0z" fill="${CHOCO}" stroke="${CHOCO}" stroke-width="5" stroke-linejoin="round"/><path d="M178 182c6-6 30-6 36 0-6 9-30 9-36 0z" fill="#F35496"/>`
  };

  /* tentacules : base, angle de départ (0 = droite, π/2 = bas), sens d'enroulement */
  const TENT = [
    { x: 138, y: 206, a: 2.75, k: 1, L: 96 },
    { x: 160, y: 218, a: 2.05, k: 1, L: 92 },
    { x: 184, y: 224, a: 1.72, k: 1, L: 100 },
    { x: 208, y: 224, a: 1.42, k: -1, L: 100 },
    { x: 232, y: 218, a: 1.09, k: -1, L: 92 },
    { x: 254, y: 206, a: 0.39, k: -1, L: 96 }
  ];
  const N = 20;

  class Mascotte {
    constructor(parent, { x = 0, y = 0, taille = 360, z = 10 } = {}) {
      this.parent = parent;
      this.taille = taille;
      this.el = SZ.el('div', { class: 'mascotte' });
      Object.assign(this.el.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: taille + 'px', height: taille * 0.85 + 'px', zIndex: z, pointerEvents: 'auto', transformOrigin: '50% 90%' });
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '40 -10 320 320');
      svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
      svg.style.overflow = 'visible';
      svg.innerHTML = `
        <defs><filter id="mz-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="0" flood-color="#432617" flood-opacity=".12"/></filter></defs>
        <ellipse class="ombre-sol" cx="196" cy="300" rx="96" ry="14" fill="#432617" opacity=".16"/>
        <g class="tout">
          <g class="tentacules-ombre"></g>
          <g class="tentacules"></g>
          <g class="corps">
            <path d="${TOQUE}" transform="translate(9 8)" fill="${DORE}"/>
            <path class="toque" d="${TOQUE}" fill="${CREME}" stroke="${CHOCO}" stroke-width="6" stroke-linejoin="round"/>
            <path class="plis" d="M161 46c-4 18-4 40 2 62M196 22c-3 26-3 58 0 86M231 46c4 18 4 40-2 62" fill="none" stroke="#E8D9C2" stroke-width="5" stroke-linecap="round"/>
            <path class="suie" d="" fill="#3a2a22" opacity="0"/>
            <path d="M127.375 191C173.375 203 219.375 203 265.375 191" stroke="${CHOCO}" stroke-width="6" stroke-linecap="round" fill="none"/>
            <g class="visage">
              <g class="joues"><ellipse cx="140" cy="161" rx="13" ry="7.5" fill="#FC8CBE" opacity=".75"/><ellipse cx="252" cy="161" rx="13" ry="7.5" fill="#FC8CBE" opacity=".75"/></g>
              <g class="yeux"></g>
              <g class="bouche"></g>
              <g class="sueur" opacity="0"><path d="M268 70q-9 16 0 22 9-6 0-22z" fill="#9CD3FF" stroke="#4A90C8" stroke-width="3"/><path d="M122 92q-7 12 0 17 7-5 0-17z" fill="#9CD3FF" stroke="#4A90C8" stroke-width="3"/></g>
            </g>
          </g>
        </g>`;
      this.el.appendChild(svg);
      parent.appendChild(this.el);
      this.svg = svg;
      this.g = {
        tout: svg.querySelector('.tout'), corps: svg.querySelector('.corps'), toque: svg.querySelector('.toque'),
        tent: svg.querySelector('.tentacules'), tentO: svg.querySelector('.tentacules-ombre'),
        yeux: svg.querySelector('.yeux'), bouche: svg.querySelector('.bouche'), joues: svg.querySelector('.joues'),
        sueur: svg.querySelector('.sueur'), ombre: svg.querySelector('.ombre-sol'), suie: svg.querySelector('.suie')
      };
      /* comme sur le logo de la DA : aplat doré épais décalé (9, 8) + boucle chocolat fine par-dessus */
      this.g.tentO.setAttribute('transform', 'translate(9 8)');
      this.chemins = TENT.map(() => {
        const o = document.createElementNS(NS, 'path'); o.setAttribute('fill', 'none'); o.setAttribute('stroke', DORE); o.setAttribute('stroke-width', '22'); o.setAttribute('stroke-linecap', 'round'); o.setAttribute('stroke-linejoin', 'round');
        const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', CHOCO); p.setAttribute('stroke-width', '6'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        this.g.tentO.appendChild(o); this.g.tent.appendChild(p);
        return { o, p };
      });
      /* état animé */
      this.t = Math.random() * 10;
      this.pose = { ampl: .12, vit: 1.6, ouverture: 0, enroule: 1, rentre: 0 };
      this.cible = Object.assign({}, this.pose);
      this.sx = new SZ.Ressort(1, 260, 14); this.sy = new SZ.Ressort(1, 260, 14);
      this.rot = new SZ.Ressort(0, 120, 10); this.dy = new SZ.Ressort(0, 160, 12); this.dx = new SZ.Ressort(0, 120, 12);
      this.regard = { x: 0, y: 0 }; this.regardCible = { x: 0, y: 0 };
      this.teinte = CREME; this.yeuxBase = 'joie'; this.boucheBase = 'rire';
      this.vibre = 0; this.respire = true; this.occupe = false;
      this.expression('joie', 'rire');
      this.prochainClin = 2 + Math.random() * 3;
      this._suivre = (e) => { const r = this.el.getBoundingClientRect(); const cx = r.left + r.width * .49, cy = r.top + r.height * .42; this.regardCible.x = SZ.clamp((e.clientX - cx) / r.width, -1, 1); this.regardCible.y = SZ.clamp((e.clientY - cy) / r.height, -1, 1); };
      window.addEventListener('pointermove', this._suivre);
      this.stop = SZ.chaqueImage((dt) => this.maj(dt));
      this.el.addEventListener('pointerdown', () => this.chatouille());
    }

    detruire() { this.stop(); window.removeEventListener('pointermove', this._suivre); this.el.remove(); }

    /* position de la bouche en coordonnées scène */
    bouche() {
      const r = this.svg.getBoundingClientRect();
      const vb = { x: 40, y: -10, w: 320, h: 320 };
      const s = r.width / vb.w;
      return SZ.versScene(r.left + (196 - vb.x) * s, r.top + (168 - vb.y) * s + this.dy.x * s);
    }
    point(px, py) {
      const r = this.svg.getBoundingClientRect(); const s = r.width / 320;
      return SZ.versScene(r.left + (px - 40) * s, r.top + (py + 10) * s);
    }

    expression(yeux, bouche) {
      if (yeux && yeux !== this._y) { this.g.yeux.innerHTML = YEUX[yeux] || YEUX.joie; this._y = yeux; }
      if (bouche && bouche !== this._b) { this.g.bouche.innerHTML = BOUCHES[bouche] || BOUCHES.rire; this._b = bouche; }
    }
    /* expression durable (revenir à celle-ci après une réaction) */
    humeur(yeux, bouche) { this.yeuxBase = yeux; this.boucheBase = bouche; this.expression(yeux, bouche); }
    repos() { this.expression(this.yeuxBase, this.boucheBase); this.teindre(CREME); this.cible = { ampl: .12, vit: 1.6, ouverture: 0, enroule: 1, rentre: 0 }; this.vibre = 0; this.g.sueur.setAttribute('opacity', 0); this.g.joues.querySelectorAll('ellipse').forEach(e => e.setAttribute('fill', '#FC8CBE')); }
    teindre(c) { this.teinte = c; this.g.toque.setAttribute('fill', c); }
    joues(c) { this.g.joues.querySelectorAll('ellipse').forEach(e => e.setAttribute('fill', c)); }
    sueur(on) { this.g.sueur.setAttribute('opacity', on ? 1 : 0); }

    /* parle dans une bulle placée au-dessus */
    dire(html, duree = 3200, cote = 'droite') {
      if (this._bulle) SZ.fermerBulle(this._bulle);
      const r = this.el.getBoundingClientRect();
      const p = SZ.versScene(r.left, r.top);
      const w = this.taille;
      const x = cote === 'droite' ? p.x + w * .62 : p.x - 300;
      const y = Math.max(20, p.y - 40);
      this._bulle = SZ.bulle(this.el.parentElement, html, x, y, { duree, queue: cote === 'droite' ? '12%' : '75%' });
      return this._bulle;
    }

    /* petit bond quand on le touche */
    chatouille() {
      if (this.occupe) return;
      SZ.son.boing();
      this.sy.impulsion(-3); this.sx.impulsion(2.2); this.dy.impulsion(-500);
      const ex = this._y, eb = this._b;
      this.expression('joie', 'rire');
      SZ.fx.coeurs(this.bouche().x, this.bouche().y - 80, 3);
      setTimeout(() => { if (!this.occupe) this.expression(ex, eb); }, 700);
    }

    sauter(force = 1) { this.sy.impulsion(-2.5 * force); this.sx.impulsion(1.6 * force); this.dy.impulsion(-700 * force); }
    secouer(force = 1) { this.rot.impulsion(SZ.rand(-1, 1) * 120 * force); }

    maj(dt) {
      this.t += dt;
      const p = this.pose, c = this.cible;
      for (const k in c) p[k] += (c[k] - p[k]) * Math.min(1, dt * 6);
      const sx = this.sx.pas(dt), sy = this.sy.pas(dt), rot = this.rot.pas(dt), dy = this.dy.pas(dt), dx = this.dx.pas(dt);
      // respiration
      const resp = this.respire ? Math.sin(this.t * 2.2) * .018 : 0;
      const vib = this.vibre ? SZ.rand(-1, 1) * this.vibre : 0;
      const ty = Math.min(0, dy);
      this.g.tout.setAttribute('transform', `translate(${196 + dx + vib} ${300 + ty}) rotate(${rot + vib * .5}) scale(${sx * (1 - resp)} ${sy * (1 + resp)}) translate(-196 -300)`);
      const hauteur = Math.max(0, -ty);
      this.g.ombre.setAttribute('rx', 96 * (1 - Math.min(.5, hauteur / 500)) * sx);
      this.g.ombre.setAttribute('opacity', .16 * (1 - Math.min(.6, hauteur / 400)));
      if (dy > 0) { this.dy.x = 0; this.dy.v = Math.min(0, this.dy.v); }
      // regard (il peut fixer un point de la scène : le plat qu'on lui apporte)
      if (this.regardFixe) {
        const r = this.el.getBoundingClientRect(), o = SZ.versScene(r.left + r.width * .49, r.top + r.height * .42), w = r.width / SZ.echelle();
        this.regardCible.x = SZ.clamp((this.regardFixe.x - o.x) / w * 2, -1, 1); this.regardCible.y = SZ.clamp((this.regardFixe.y - o.y) / w * 2, -1, 1);
      }
      this.regard.x += (this.regardCible.x - this.regard.x) * Math.min(1, dt * 8);
      this.regard.y += (this.regardCible.y - this.regard.y) * Math.min(1, dt * 8);
      const pu = this.g.yeux.querySelector('.pupilles');
      if (pu) pu.setAttribute('transform', `translate(${this.regard.x * 9} ${this.regard.y * 7})`);
      const sp = this.g.yeux.querySelectorAll('.spirales path');
      sp.forEach((s, i) => s.setAttribute('transform', `rotate(${this.t * 400 * (i ? -1 : 1)} ${i ? 229 : 163} 134)`));
      // clignement
      this.prochainClin -= dt;
      if (this.prochainClin < 0 && (this._y === 'ouvert') && !this.occupe) {
        this.expression('cligne'); setTimeout(() => { if (this._y === 'cligne') this.expression('ouvert'); }, 130);
        this.prochainClin = 2.5 + Math.random() * 3.5;
      }
      // tentacules
      TENT.forEach((T, i) => {
        const pts = [];
        let x = T.x, y = T.y;
        let a = T.a + Math.sin(this.t * p.vit + i * 1.1) * p.ampl + (T.k > 0 ? 1 : -1) * p.ouverture * (i === 0 || i === 5 ? 1 : .55);
        a += (T.k > 0 ? -1 : 1) * p.rentre * (i < 3 ? (3 - i) * .35 : (i - 2) * .35);
        const L = T.L * (1 + Math.sin(this.t * p.vit * .6 + i) * .04);
        const ds = L / N;
        pts.push([x, y]);
        for (let s = 1; s <= N; s++) {
          const u = s / N;
          const courbe = T.k * p.enroule * (0.02 + Math.pow(u, 2.2) * 0.34) * (1 + Math.sin(this.t * p.vit * .8 + i * 2) * .12);
          a += courbe;
          x += Math.cos(a) * ds; y += Math.sin(a) * ds;
          pts.push([x, y]);
        }
        const d = lisse(pts);
        const ch = this.chemins[i];
        ch.o.setAttribute('d', d); ch.p.setAttribute('d', d);
      });
    }

    /* ---------- l'animation « manger » ---------- */
    /* manger : il suit le plat des yeux, ouvre grand, croque en 3 bouchées (le plat vise sa VRAIE bouche
       à chaque image), mâche joues gonflées puis avale (« gloup »). type : moelleux, croquant, liquide, caoutchouc */
    async manger(spriteId, depart, o = {}) {
      this.occupe = true;
      const type = o.type || 'moelleux', A = SZ.attendre, taille = o.taille || 124, bouchees = o.bouchees || 3;
      const img = SZ.image(spriteId);
      if (img && !img.complete) await new Promise(r => { img.addEventListener('load', r, { once: true }); setTimeout(r, 600); });
      /* anticipation */
      this.regardFixe = depart;
      this.expression('etoiles', 'langue');
      this.dx.impulsion((depart.x - this.bouche().x) > 0 ? 260 : -260);
      if (!o.rapide) { await A(380); this.expression('ouvert', 'grand'); SZ.fx.texte('Aaah', this.bouche().x, this.bouche().y - 110, '#FFFBF0', 34); await A(260); }
      else this.expression('ouvert', 'grand');
      let part = null;
      if (img && depart) {
        part = SZ.fx.image(img, depart.x, depart.y, { s: taille, duree: 60, vr: 0 });
        const x0 = depart.x, y0 = depart.y;
        await SZ.tween(o.rapide ? 380 : 620, (e) => { const b = this.bouche(); this.regardFixe = { x: part.x, y: part.y }; part.x = SZ.lerp(x0, b.x, e); part.y = SZ.lerp(y0, b.y - 6, e) - Math.sin(e * Math.PI) * 170; part.s = SZ.lerp(taille, taille * .82, e); part.vie = 0; }, SZ.ease.inOut);
      }
      /* bouchées : la bouche s'ouvre, croque, le plat rapetisse, des miettes tombent */
      const miettes = type === 'liquide' ? ['#F2E2B8', '#FFF4D6'] : type === 'croquant' ? ['#C98A4A', '#8A5A2B', '#E8C38A'] : ['#F4D9A8', '#E8C38A', '#FFFFFF'];
      for (let k = 0; k < bouchees; k++) {
        const b = this.bouche();
        if (part) { part.x = b.x; part.y = b.y - 6; part.vie = 0; }
        this.expression('ouvert', 'grand'); await A(110);
        this.expression('plisse', type === 'liquide' ? 'o' : 'mache1');
        this.sy.impulsion(.9); this.sx.impulsion(-.5);
        if (type === 'croquant') SZ.son.craque(); else if (type === 'liquide') SZ.son.glouglou(); else if (type === 'caoutchouc') SZ.son.boing(); else SZ.son.miam();
        SZ.fx.eclaboussure(b.x + SZ.rand(-24, 24), b.y + 8, miettes, type === 'croquant' ? 10 : 6);
        if (part) part.s *= k === bouchees - 1 ? 0 : (type === 'liquide' ? .7 : .6);
        await A(type === 'caoutchouc' ? 320 : 240);
      }
      if (part) part.duree = 0;
      this.regardFixe = null;
      /* mâcher, joues gonflées (le caoutchouc se mâche longtemps, la soupe ne se mâche pas) */
      const n = type === 'caoutchouc' ? 7 : type === 'liquide' ? 0 : type === 'croquant' ? 5 : 3;
      for (let i = 0; i < n; i++) {
        this.expression('plisse', i % 2 ? 'gonfle' : 'mache2');
        this.sy.impulsion(i % 2 ? .6 : -.6); this.sx.impulsion(i % 2 ? -.4 : .4);
        if (type === 'caoutchouc') { this.dy.impulsion(-260); }
        if (type === 'croquant' && i % 2) SZ.son.craque();
        await A(150);
      }
      /* avaler : gloup, la bosse descend (écrasement), petit rot de temps en temps */
      const b = this.bouche();
      this.expression('surpris', 'gonfle'); await A(160);
      SZ.fx.texte('gloup', b.x + 70, b.y + 20, '#FFFBF0', 30);
      osc_gloup();
      this.sy.cible = 1.12; this.sx.cible = .92; await A(140); this.sy.cible = .9; this.sx.cible = 1.1; await A(140); this.sy.cible = 1; this.sx.cible = 1;
      if (Math.random() < .35) { await A(200); this.expression('joie', 'o'); SZ.fx.texte('burp !', b.x - 60, b.y - 40, '#FFFBF0', 30); SZ.son.boing(); await A(300); }
      this.occupe = false;
    }

    /* ---------- grandes réactions (façon monstre d'Adibou) ---------- */
    async reagir(nom) {
      this.occupe = true;
      const b = () => this.bouche();
      const R = REACTIONS[nom] || REACTIONS.bon;
      try { await R.call(this, b); } catch (e) { console.error(e); }
      this.occupe = false;
    }
  }

  function osc_gloup() { SZ.son.plop(); setTimeout(() => SZ.son.plop(), 120); }
  function lisse(pts) {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const l = pts[pts.length - 1]; d += `L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
    return d;
  }

  const A = SZ.attendre;
  const REACTIONS = {
    /* gâteau parfait : cœurs dans les yeux, saut de joie, tentacules en folie, confettis */
    async parfait(b) {
      this.expression('coeur', 'rire'); SZ.son.coeur();
      this.cible = { ampl: .7, vit: 9, ouverture: .5, enroule: 1.4, rentre: 0 };
      for (let i = 0; i < 3; i++) {
        this.sauter(1.2); this.rot.impulsion((i % 2 ? 1 : -1) * 160);
        SZ.fx.coeurs(b().x, b().y - 60, 6);
        await A(420);
      }
      SZ.son.bravo();
      SZ.fx.confettis(b().x, b().y - 40, 120, 1100);
      SZ.fx.etoiles(b().x, b().y - 60, 16, 600);
      SZ.fx.texte('MIAAAM !', b().x, b().y - 170, '#FFD84D', 84);
      this.expression('etoiles', 'rire');
      // petite toupie
      await SZ.tween(700, (e) => { this.sx.x = Math.cos(e * Math.PI * 4); }, SZ.ease.inOut);
      this.sx.x = 1;
      await A(700);
      this.cible = { ampl: .25, vit: 4, ouverture: .2, enroule: 1.1, rentre: 0 };
      this.humeur('joie', 'rire');
    },
    async bon(b) {
      this.expression('joie', 'sourire'); SZ.son.bien();
      this.sauter(.7); SZ.fx.etoiles(b().x, b().y - 50, 8, 380);
      this.cible = { ampl: .35, vit: 5, ouverture: .2, enroule: 1.1, rentre: 0 };
      await A(900); this.repos();
    },
    /* trop de sucre : hyperactif, yeux en spirale, vibre, puis s'effondre */
    async sucre(b) {
      this.expression('spirale', 'rire'); SZ.son.sucre();
      this.teindre('#FFE3F0'); this.joues('#F35496');
      this.cible = { ampl: 1.1, vit: 18, ouverture: .6, enroule: 1.6, rentre: 0 };
      this.vibre = 7;
      for (let i = 0; i < 6; i++) {
        this.sauter(.9); this.dx.impulsion((i % 2 ? 1 : -1) * 900);
        SZ.fx.sucre(b().x, b().y - 40, 14);
        await A(260);
      }
      SZ.fx.texte('SUCRE !!!', b().x, b().y - 180, '#F7A8C4', 76);
      await A(500);
      // le crash
      this.vibre = 0; SZ.son.degonfle();
      this.expression('endormi', 'vague');
      this.cible = { ampl: .05, vit: .8, ouverture: -.4, enroule: .6, rentre: 0 };
      this.sy.cible = .72; this.sx.cible = 1.18;
      SZ.fx.spirales(b().x, b().y - 140, 3, '#9B6BD3');
      await A(1300);
      this.sy.cible = 1; this.sx.cible = 1; this.repos();
    },
    /* trop salé : rouge, langue tirée, vapeur, boit de l'eau */
    async sale(b) {
      this.expression('plisse', 'langue'); SZ.son.beurk();
      this.secouer(1.5);
      await SZ.tween(500, (e) => this.teindre(melange(CREME, '#FFB3A3', e)));
      this.vibre = 3;
      for (let i = 0; i < 3; i++) { SZ.fx.vapeur(b().x - 90, b().y - 150, 3); SZ.fx.vapeur(b().x + 90, b().y - 150, 3); await A(300); }
      SZ.fx.texte('TROP SALÉ !', b().x, b().y - 190, '#FFFFFF', 64);
      this.vibre = 0;
      // boit
      const verre = SZ.image('eau');
      this.expression('cligne', 'o');
      if (verre) { const p = SZ.fx.image(verre, b().x + 110, b().y + 10, { s: 50, duree: 1.4, vr: 0, r: -.6 }); }
      SZ.son.glouglou(); SZ.fx.gouttes(b().x + 40, b().y, 10);
      await A(1200);
      this.repos();
    },
    /* piment : crache du feu */
    async piquant(b) {
      this.expression('surpris', 'o'); await A(350);
      await SZ.tween(450, (e) => this.teindre(melange(CREME, '#FF8A70', e)));
      this.joues('#E5332A');
      this.expression('x', 'feu'); SZ.son.feu(); SZ.secouer();
      this.cible = { ampl: .9, vit: 14, ouverture: .4, enroule: 1.5, rentre: 0 };
      this.vibre = 5;
      for (let i = 0; i < 12; i++) { SZ.fx.feu(b().x, b().y + 6, Math.PI / 2 + Math.sin(i * .7) * .5, 10, 1); this.dx.impulsion(-60); await A(70); }
      SZ.fx.vapeur(b().x, b().y - 230, 8);
      SZ.fx.texte('ÇA PIQUE !', b().x, b().y - 200, '#FFD84D', 76);
      for (let i = 0; i < 4; i++) { this.sauter(.8); await A(260); }
      this.vibre = 0; this.repos();
    },
    /* brûlé : toux, nuage noir, visage couvert de suie */
    async brule(b) {
      this.expression('surpris', 'o'); await A(300);
      SZ.fx.fumee(b().x, b().y - 20, 26); SZ.son.toux();
      this.g.suie.setAttribute('d', 'M135 120q20-10 30 5t35-5 30 8 30-6v40q-40 15-125 0z');
      this.g.suie.setAttribute('opacity', .55);
      await SZ.tween(400, (e) => this.teindre(melange(CREME, '#B8ADA6', e)));
      this.expression('x', 'langue');
      for (let i = 0; i < 3; i++) { this.secouer(1.2); this.sy.impulsion(.8); SZ.fx.fumee(b().x + SZ.rand(-40, 40), b().y - 40, 6); await A(330); }
      SZ.fx.texte('KOF KOF !', b().x, b().y - 200, '#cccccc', 70);
      await A(800);
      this.g.suie.setAttribute('opacity', 0);
      this.repos();
    },
    /* pas cuit : mal au ventre, vert, tentacules sur le ventre */
    async cru(b) {
      this.expression('triste', 'vague'); SZ.son.glouglou();
      await SZ.tween(700, (e) => this.teindre(melange(CREME, '#CFE8B0', e)));
      this.cible = { ampl: .08, vit: 2, ouverture: -.2, enroule: 1.3, rentre: .9 };
      this.sueur(true);
      for (let i = 0; i < 5; i++) { this.rot.impulsion((i % 2 ? 1 : -1) * 70); SZ.fx.bulles(b().x, b().y + 40, 2, '#9BCB5B'); await A(300); }
      SZ.fx.texte('Aïe le ventre…', b().x, b().y - 200, '#CFE8B0', 58);
      await A(900);
      this.repos();
    },
    /* gâteau tout plat : la mascotte s'aplatit comme une crêpe */
    async plat(b) {
      this.expression('surpris', 'o'); SZ.son.plop();
      this.sy.cible = .35; this.sx.cible = 1.6;
      this.cible = { ampl: .05, vit: 1, ouverture: -.8, enroule: .4, rentre: 0 };
      await A(900);
      SZ.fx.texte('Tout plat !', b().x, b().y - 120, '#FFFBF0', 64);
      await A(500);
      this.sy.cible = 1; this.sx.cible = 1; SZ.son.boing(); this.sauter(1);
      await A(500); this.repos();
    },
    /* trop de levure : gonfle comme un ballon puis se dégonfle en zigzag */
    async deborde(b) {
      this.expression('surpris', 'gonfle'); SZ.son.gonfle();
      this.joues('#F35496');
      await SZ.tween(900, (e) => { this.sx.cible = 1 + e * .55; this.sy.cible = 1 + e * .45; });
      this.vibre = 4; await A(300); this.vibre = 0;
      SZ.son.degonfle(); this.expression('spirale', 'o');
      this.sx.cible = 1; this.sy.cible = 1;
      for (let i = 0; i < 8; i++) { this.dx.impulsion((i % 2 ? 1 : -1) * 1600); this.dy.impulsion(-300); this.rot.impulsion((i % 2 ? 1 : -1) * 220); SZ.fx.fumee(b().x, b().y + 60, 2, ['#FFFFFF', '#F5EFEA'], .5); await A(110); }
      SZ.fx.texte('PSCHHHT !', b().x, b().y - 180, '#FFFBF0', 70);
      await A(700); this.repos();
    },
    /* trop de farine / trop sec : tousse un nuage de farine */
    async sec(b) {
      this.expression('plisse', 'gonfle'); await A(400);
      SZ.son.toux();
      for (let i = 0; i < 3; i++) { this.sy.impulsion(1); SZ.fx.farine(b().x, b().y + 10, 18); this.expression('x', 'o'); await A(300); this.expression('plisse', 'gonfle'); await A(120); }
      SZ.fx.texte('C\'est sec !', b().x, b().y - 180, '#FFFBF0', 64);
      const verre = SZ.image('eau'); if (verre) SZ.fx.image(verre, b().x + 110, b().y + 10, { s: 50, duree: 1.2, r: -.6 });
      SZ.son.glouglou(); this.expression('cligne', 'o'); await A(1000);
      this.repos();
    },
    /* trop gras : brille et glisse */
    async gras(b) {
      this.expression('surpris', 'langue');
      await SZ.tween(400, (e) => this.teindre(melange(CREME, '#FFF0A0', e)));
      SZ.fx.gouttes(b().x, b().y - 100, 16, SZ.COUL.gras, 300);
      SZ.son.splash();
      for (let i = 0; i < 2; i++) {
        await SZ.tween(380, (e) => { this.dx.x = Math.sin(e * Math.PI) * 140 * (i ? -1 : 1); this.rot.x = Math.sin(e * Math.PI) * 18 * (i ? 1 : -1); });
      }
      this.dx.x = 0; this.rot.x = 0;
      SZ.fx.texte('Ça glisse…', b().x, b().y - 180, '#FFE27A', 64);
      await A(700); this.repos();
    },
    /* trop d'œufs : rebondit comme du caoutchouc */
    async omelette(b) {
      this.expression('ouvert', 'vague'); SZ.son.boing();
      for (let i = 0; i < 5; i++) { this.sy.cible = .6; this.sx.cible = 1.3; await A(110); this.sy.cible = 1; this.sx.cible = 1; this.sauter(1.1 - i * .15); SZ.son.boing(); await A(260); }
      SZ.fx.texte('Goût d\'omelette !', b().x, b().y - 190, '#FFE27A', 58);
      await A(600); this.repos();
    },
    /* fade : bâille et s'endort */
    async fade(b) {
      this.expression('endormi', 'o'); SZ.son.zzz();
      this.cible = { ampl: .04, vit: .6, ouverture: -.3, enroule: .8, rentre: 0 };
      await SZ.tween(600, (e) => this.teindre(melange(CREME, '#E5E0DA', e)));
      for (let i = 0; i < 3; i++) { SZ.fx.texte('Z', b().x + 60 + i * 30, b().y - 160 - i * 40, '#FFFBF0', 40 + i * 12); await A(450); }
      this.rot.cible = 8; await A(600); this.rot.cible = 0;
      this.repos();
    },
    /* mélange bizarre : vert, nausée, frissons */
    async beurk(b) {
      this.expression('plisse', 'gonfle'); SZ.son.beurk();
      await SZ.tween(500, (e) => this.teindre(melange(CREME, '#B9DD8E', e)));
      this.joues('#7DB04A');
      this.vibre = 6;
      this.cible = { ampl: .6, vit: 20, ouverture: -.2, enroule: 1, rentre: .4 };
      await A(700); this.vibre = 0;
      this.expression('x', 'langue'); SZ.fx.eclaboussure(b().x, b().y + 10, SZ.COUL.beurk, 20);
      SZ.fx.texte('BEURK !', b().x, b().y - 190, '#B9DD8E', 80);
      this.secouer(2);
      await A(1100); this.repos();
    },
    /* poivre : énorme éternuement qui le propulse */
    async poivre(b) {
      this.expression('plisse', 'o');
      for (let i = 0; i < 3; i++) { this.sy.cible = 1 + i * .08; this.rot.cible = -6 - i * 4; await A(260); }
      SZ.son.atchoum(); this.expression('x', 'grand');
      this.sy.cible = 1; this.rot.cible = 0; this.rot.impulsion(500); this.dx.impulsion(-2200);
      SZ.fx.farine(b().x - 30, b().y, 26); SZ.fx.gouttes(b().x - 20, b().y, 10);
      SZ.fx.texte('ATCHOUM !', b().x, b().y - 190, '#FFFBF0', 80);
      SZ.secouer();
      await A(1100); this.repos();
    },
    /* soupe : perplexe */
    async liquide(b) {
      this.expression('surpris', 'o');
      SZ.son.eau(); SZ.fx.gouttes(b().x, b().y, 14, SZ.COUL.eau, 300);
      this.rot.cible = 12; await A(600); this.rot.cible = -12; await A(600); this.rot.cible = 0;
      SZ.fx.texte('Une soupe ?!', b().x, b().y - 180, '#9CD3FF', 64);
      await A(700); this.repos();
    },
    /* pâte qui s'effrite : morceaux qui tombent */
    async friable(b) {
      this.expression('triste', 'o'); SZ.son.craque();
      SZ.fx.eclaboussure(b().x, b().y + 10, ['#E8C38A', '#D9A866', '#F4D9A8'], 26);
      this.sy.impulsion(1); await A(500); SZ.son.craque(); SZ.fx.eclaboussure(b().x, b().y + 10, ['#E8C38A', '#D9A866'], 16);
      SZ.fx.texte('Ça s\'effrite !', b().x, b().y - 180, '#F4D9A8', 60);
      await A(900); this.repos();
    },
    /* déçu (raté générique) */
    async decu(b) {
      this.expression('pleure', 'triste'); SZ.son.rate();
      this.cible = { ampl: .05, vit: .8, ouverture: -.5, enroule: .7, rentre: 0 };
      this.sy.cible = .9;
      await A(1500); this.sy.cible = 1; this.repos();
    },
    /* surpris / gourmand (anticipation) */
    async faim(b) {
      this.expression('etoiles', 'grand'); SZ.son.pop();
      this.cible = { ampl: .5, vit: 8, ouverture: .3, enroule: 1.2, rentre: 0 };
      this.sauter(.6); await A(700); this.repos();
    },
    async non(b) {
      this.expression('fache', 'triste'); SZ.son.faux();
      for (let i = 0; i < 4; i++) { this.rot.cible = i % 2 ? 9 : -9; await A(110); }
      this.rot.cible = 0; await A(400); this.repos();
    }
  };

  function melange(c1, c2, t) {
    const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    const r = Math.round(SZ.lerp(a >> 16, b >> 16, t)), g = Math.round(SZ.lerp((a >> 8) & 255, (b >> 8) & 255, t)), bl = Math.round(SZ.lerp(a & 255, b & 255, t));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  SZ.melangeCouleur = melange;
  SZ.Mascotte = Mascotte;
  SZ.REACTIONS = Object.keys(REACTIONS);
})(window.SZ);
