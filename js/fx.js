/* ==========================================================
   Shou'zy Games — effets de particules (canvas plein écran 1600×900)
   Physique simple : gravité, frottement, rotation, rebonds, durée de vie.
   ========================================================== */
(function (SZ) {
  'use strict';
  const COUL = {
    fete: ['#FFD84D', '#E5484D', '#F7A8C4', '#6DBF5B', '#4A6FD8', '#EAA951', '#FFFBF0'],
    sucre: ['#FFFFFF', '#FFE3F0', '#FFD84D', '#F7A8C4'],
    feu: ['#FFF3A0', '#FFD84D', '#FF9A3C', '#FF5A2A', '#E5332A'],
    fumee: ['#5a4a42', '#6e5d54', '#3d322d', '#857269'],
    vapeur: ['#FFFFFF', '#F5EFEA'],
    farine: ['#FFFFFF', '#F7F1E6', '#EFE5D3'],
    gras: ['#FFE27A', '#FFD24D', '#F5C33B'],
    beurk: ['#9BCB5B', '#7DB04A', '#B8D96A'],
    eau: ['#9CD3FF', '#6DB8F2', '#C9E8FF'],
    choco: ['#5B2C19', '#432617', '#7A3E22'],
    rose: ['#F7A8C4', '#F35496', '#FFC2D9']
  };
  SZ.COUL = COUL;

  let cv, cx, parts = [], dpr = 1;
  const transp = {};
  function transparent(c) {
    if (transp[c]) return transp[c];
    const h = c.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(x => x + x).join('') : h, 16);
    return (transp[c] = `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},0)`);
  }
  function init() {
    cv = document.getElementById('fx');
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = SZ.W * dpr; cv.height = SZ.H * dpr;
    cx = cv.getContext('2d');
    SZ.chaqueImage(maj);
  }

  /* types de particules */
  function dessiner(p) {
    cx.save();
    cx.globalAlpha = Math.max(0, Math.min(1, p.a));
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    const s = p.s;
    switch (p.t) {
      case 'confetti':
        cx.scale(1, Math.cos(p.vie * 9 + p.ph));
        cx.fillStyle = p.c; cx.fillRect(-s, -s * .55, s * 2, s * 1.1); break;
      case 'rond':
        cx.fillStyle = p.c; cx.beginPath(); cx.arc(0, 0, s, 0, 7); cx.fill(); break;
      case 'nuage': {
        /* dégradé vers la MÊME couleur transparente (vers du noir transparent, la vapeur virait au gris) */
        const g = cx.createRadialGradient(0, 0, 0, 0, 0, s);
        g.addColorStop(0, p.c); g.addColorStop(1, transparent(p.c));
        cx.fillStyle = g; cx.globalAlpha *= .8; cx.beginPath(); cx.arc(0, 0, s, 0, 7); cx.fill(); break;
      }
      case 'etoile':
        cx.fillStyle = p.c; cx.strokeStyle = '#432617'; cx.lineWidth = 2.5;
        cx.beginPath();
        for (let i = 0; i < 10; i++) { const rr = i % 2 ? s * .45 : s; const a = i * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        cx.closePath(); cx.fill(); cx.stroke(); break;
      case 'coeur':
        cx.fillStyle = p.c; cx.strokeStyle = '#432617'; cx.lineWidth = 2.5;
        cx.beginPath(); cx.moveTo(0, s * .35);
        cx.bezierCurveTo(-s * 1.1, -s * .4, -s * .45, -s * 1.15, 0, -s * .45);
        cx.bezierCurveTo(s * .45, -s * 1.15, s * 1.1, -s * .4, 0, s * .35);
        cx.closePath(); cx.fill(); cx.stroke(); break;
      case 'goutte':
        cx.fillStyle = p.c; cx.strokeStyle = 'rgba(67,38,23,.5)'; cx.lineWidth = 2;
        cx.beginPath(); cx.moveTo(0, -s * 1.4); cx.quadraticCurveTo(s, 0, 0, s); cx.quadraticCurveTo(-s, 0, 0, -s * 1.4); cx.fill(); cx.stroke(); break;
      case 'eclat': /* trait de vitesse */
        cx.strokeStyle = p.c; cx.lineWidth = s * .35; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-Math.hypot(p.vx, p.vy) * .06, 0); cx.stroke(); break;
      case 'texte':
        cx.font = `800 ${s}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.lineWidth = s * .16; cx.strokeStyle = '#432617'; cx.fillStyle = p.c;
        cx.strokeText(p.txt, 0, 0); cx.fillText(p.txt, 0, 0); break;
      case 'spirale':
        cx.strokeStyle = p.c; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath();
        for (let i = 0; i < 40; i++) { const a = i * .45, rr = i * s / 40; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        cx.stroke(); break;
      case 'bulle':
        cx.strokeStyle = p.c; cx.lineWidth = 2.5; cx.fillStyle = 'rgba(255,255,255,.25)';
        cx.beginPath(); cx.arc(0, 0, s, 0, 7); cx.fill(); cx.stroke();
        cx.fillStyle = 'rgba(255,255,255,.8)'; cx.beginPath(); cx.arc(-s * .35, -s * .35, s * .22, 0, 7); cx.fill(); break;
      case 'image':
        if (p.img && p.img.complete && p.img.naturalWidth) cx.drawImage(p.img, -s, -s, s * 2, s * 2); break;
    }
    cx.restore();
  }

  function maj(dt) {
    if (!cx) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, SZ.W, SZ.H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vie += dt;
      if (p.vie >= p.duree) { parts.splice(i, 1); continue; }
      const k = p.vie / p.duree;
      p.vx *= Math.pow(p.frott, dt * 60); p.vy *= Math.pow(p.frott, dt * 60);
      p.vy += p.g * dt;
      if (p.vent) p.vx += Math.sin(p.vie * 3 + p.ph) * p.vent * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.r += p.vr * dt;
      if (p.sol != null && p.y > p.sol) { p.y = p.sol; p.vy *= -.45; p.vx *= .7; p.vr *= .6; }
      if (p.croit) p.s = p.s0 * (1 + k * p.croit);
      if (p.retreci) p.s = p.s0 * (1 - k);
      p.a = p.fondu ? (1 - Math.pow(k, 2)) * p.a0 : (k > .8 ? (1 - k) / .2 : 1) * p.a0;
      dessiner(p);
    }
  }

  /* « réduire les animations » du système : 3 particules sur 4 en moins, pas de confettis volants */
  let compte = 0;
  function ajouter(o) {
    if (SZ.calme && o.t !== 'texte' && o.t !== 'image' && (compte++ % 4)) return o;
    const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, frott: .985, r: 0, vr: 0, s: 8, c: '#fff', t: 'rond', vie: 0, duree: 1.2, a0: 1, ph: Math.random() * 6 }, o);
    p.s0 = p.s; p.a = p.a0;
    if (parts.length > 900) parts.shift();
    parts.push(p);
    return p;
  }

  const R = SZ.rand, P = SZ.pick;
  SZ.fx = {
    init, ajouter,
    vider() { parts = []; },
    /* gerbe de confettis */
    confettis(x, y, n = 80, force = 900) {
      for (let i = 0; i < n; i++) {
        const a = R(-Math.PI * .95, -Math.PI * .05);
        const v = R(force * .35, force);
        ajouter({ t: 'confetti', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1300, frott: .965, vr: R(-12, 12), s: R(6, 11), c: P(COUL.fete), duree: R(1.8, 3), vent: 160 });
      }
    },
    /* pluie de confettis depuis le haut de l'écran */
    pluie(n = 120) {
      for (let i = 0; i < n; i++) ajouter({ t: P(['confetti', 'confetti', 'etoile']), x: R(0, SZ.W), y: R(-300, -10), vx: R(-60, 60), vy: R(100, 380), g: 200, frott: .995, vr: R(-8, 8), s: R(7, 13), c: P(COUL.fete), duree: R(3, 5), vent: 120 });
    },
    etoiles(x, y, n = 14, force = 520) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + R(-.2, .2), v = R(force * .5, force);
        ajouter({ t: 'etoile', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, frott: .94, vr: R(-6, 6), s: R(10, 20), c: P(['#FFD84D', '#FFE88A', '#EAA951']), duree: R(.9, 1.5) });
      }
    },
    coeurs(x, y, n = 10) {
      for (let i = 0; i < n; i++) ajouter({ t: 'coeur', x: x + R(-40, 40), y: y + R(-20, 20), vx: R(-120, 120), vy: R(-380, -160), g: -60, frott: .97, vr: R(-1.5, 1.5), s: R(12, 24), c: P(['#F35496', '#FF7FAF', '#E5484D']), duree: R(1.4, 2.2), vent: 200 });
    },
    fumee(x, y, n = 14, couleurs = COUL.fumee, force = 1) {
      for (let i = 0; i < n; i++) ajouter({ t: 'nuage', x: x + R(-30, 30), y: y + R(-10, 10), vx: R(-60, 60) * force, vy: R(-160, -60) * force, g: -30, frott: .97, s: R(26, 46), croit: 1.6, c: P(couleurs), duree: R(1.2, 2.2), a0: .85, fondu: true, vent: 60 });
    },
    vapeur(x, y, n = 6) { this.fumee(x, y, n, COUL.vapeur, .8); },
    farine(x, y, n = 30) {
      for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), v = R(60, 380); ajouter({ t: 'nuage', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 40, frott: .93, s: R(14, 34), croit: 1.4, c: P(COUL.farine), duree: R(1, 2), a0: .9, fondu: true }); }
    },
    feu(x, y, angle = 0, n = 40, portee = 1) {
      for (let i = 0; i < n; i++) {
        const a = angle + R(-.28, .28), v = R(500, 950) * portee;
        ajouter({ t: 'nuage', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: -300, frott: .93, s: R(14, 26), croit: 1.8, c: P(COUL.feu), duree: R(.35, .7), a0: 1, fondu: true });
      }
    },
    gouttes(x, y, n = 12, couleurs = COUL.eau, force = 380) {
      for (let i = 0; i < n; i++) { const a = R(-Math.PI, 0), v = R(force * .4, force); ajouter({ t: 'goutte', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1400, frott: .99, s: R(5, 10), c: P(couleurs), duree: R(.8, 1.4), r: 0 }); }
    },
    eclaboussure(x, y, couleurs, n = 18) {
      for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), v = R(150, 520); ajouter({ t: 'rond', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 1300, frott: .96, s: R(4, 11), c: P(couleurs), duree: R(.6, 1.1), sol: y + R(30, 80) }); }
    },
    sucre(x, y, n = 30) {
      for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), v = R(100, 500); ajouter({ t: P(['etoile', 'rond', 'rond']), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, frott: .95, vr: R(-10, 10), s: R(4, 10), c: P(COUL.sucre), duree: R(.6, 1.3) }); }
    },
    bulles(x, y, n = 8, c = '#9CD3FF') {
      for (let i = 0; i < n; i++) ajouter({ t: 'bulle', x: x + R(-60, 60), y: y + R(-10, 10), vx: R(-20, 20), vy: R(-180, -60), g: -40, frott: .98, s: R(6, 16), c, duree: R(.8, 1.6), vent: 80 });
    },
    eclats(x, y, n = 16, c = '#FFFBF0') {
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = R(500, 900); ajouter({ t: 'eclat', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: a, frott: .88, s: R(8, 14), c, duree: .35 }); }
    },
    texte(txt, x, y, c = '#FFD84D', taille = 64) {
      ajouter({ t: 'texte', txt, x, y, vy: -120, frott: .95, s: taille, c, duree: 1.3, vr: 0, r: R(-.12, .12) });
    },
    spirales(x, y, n = 3, c = '#9B6BD3') {
      for (let i = 0; i < n; i++) ajouter({ t: 'spirale', x: x + R(-50, 50), y: y + R(-20, 10), vy: R(-80, -30), vr: R(4, 8) * (Math.random() < .5 ? -1 : 1), s: R(16, 26), c, duree: 1.6, frott: .99 });
    },
    image(img, x, y, o = {}) { return ajouter(Object.assign({ t: 'image', img, x, y, s: 40, duree: 1.5 }, o)); }
  };
})(window.SZ);
