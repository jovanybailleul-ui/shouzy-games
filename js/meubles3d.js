/* ==========================================================
   Shou'zy Games — four et frigo en vraie 3D (modèles Tripo, three.js)
   Les modèles sont d'un seul bloc : on les découpe ici en pièces
   (porte, vitre, boutons) d'après la position des triangles et la couleur
   de la texture, puis on ajoute l'intérieur (cavité du four, étagères du frigo).
   Ce module remplace SZ.Deco.four et SZ.Deco.frigo en gardant la même interface :
   le code des jeux ne change pas.
   ========================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const SZ = window.SZ, D = SZ.Deco;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- chargement et découpe ---------- */
const promesses = {};
function modele(nom) {
  if (!promesses[nom]) promesses[nom] = new GLTFLoader().loadAsync(`assets/3d/${nom}.glb`).then(g => {
    let m; g.scene.traverse(o => { if (o.isMesh && !m) m = o; });
    return nom === 'four' ? preparerFour(m) : preparerFrigo(m);
  });
  return promesses[nom];
}

/* lit la texture pour connaître la couleur sous chaque triangle */
function lecteurTexture(map) {
  const im = map.image, cv = document.createElement('canvas');
  cv.width = im.width; cv.height = im.height;
  const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
  const px = cx.getImageData(0, 0, cv.width, cv.height);
  return {
    cv, cx, px,
    coul(u, v) {
      const x = Math.min(cv.width - 1, Math.max(0, Math.floor(u * cv.width)));
      const y = Math.min(cv.height - 1, Math.max(0, Math.floor((map.flipY ? 1 - v : v) * cv.height)));
      const i = (y * cv.width + x) * 4; return [px.data[i], px.data[i + 1], px.data[i + 2]];
    }
  };
}
function triangles(geo, tex) {
  const P = geo.attributes.position, U = geo.attributes.uv, I = geo.index.array, out = [];
  const a = V(), b = V(), c = V();
  for (let i = 0; i < I.length; i += 3) {
    a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); c.fromBufferAttribute(P, I[i + 2]);
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const t = { i, c: [(a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3], n: [n.x, n.y, n.z] };
    if (tex) t.col = tex.coul((U.getX(I[i]) + U.getX(I[i + 1]) + U.getX(I[i + 2])) / 3, (U.getY(I[i]) + U.getY(I[i + 1]) + U.getY(I[i + 2])) / 3);
    out.push(t);
  }
  return out;
}
function sousGeo(geo, ix, pos) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos || geo.attributes.position);
  g.setAttribute('normal', geo.attributes.normal);
  g.setAttribute('uv', geo.attributes.uv);
  g.setIndex(ix);
  return g;
}

/* four : porte (cadre + poignée), vitre, 3 boutons, corps */
const RF = { x0: -0.362, x1: 0.225, y0: 0.18, y1: 0.665, zp: 0.285 };   // porte
const WF = { x0: -0.31, x1: 0.165, y0: 0.2, y1: 0.53 };                  // vitre
const BOUTONS_F = [[-0.195, 0.736], [-0.028, 0.736], [0.133, 0.736]];
const ECRAN_F = { x0: 0.244, x1: 0.391, y0: 0.409, y1: 0.581 };
const PLAY_F = { x0: 0.25, x1: 0.395, y0: 0.233, y1: 0.38 };
function preparerFour(mesh) {
  const geo = mesh.geometry, I = geo.index.array, tex = lecteurTexture(mesh.material.map);
  const T = triangles(geo, tex);
  const porte = [], vitre = [], corps = [], boutons = [[], [], []];
  for (const t of T) {
    const ix = [I[t.i], I[t.i + 1], I[t.i + 2]], [x, y, z] = t.c;
    /* boutons : triangles rouges en relief autour de chaque centre */
    const k = BOUTONS_F.findIndex(([bx, by]) => Math.hypot(x - bx, y - by) < 0.068);
    if (k >= 0 && z > 0.2 && t.col[0] > 120 && t.col[1] < 120) { boutons[k].push(...ix); continue; }
    if (x > RF.x0 && x < RF.x1 && y > RF.y0 && y < RF.y1 && z > 0.1) {
      if (t.n[2] < 0.35) continue;                                   // parois du renfoncement : jetées
      const verre = x > WF.x0 && x < WF.x1 && y > WF.y0 && y < WF.y1 && z < 0.25 && t.col[0] > 150;
      (verre ? vitre : porte).push(...ix);
    } else if (x > RF.x0 + .01 && x < RF.x1 - .01 && y > RF.y0 + .01 && y < RF.y1 - .01 && z > -0.3) continue; // fond peint du renfoncement : remplacé par la vraie cavité
    else corps.push(...ix);
  }
  /* la porte est aplatie sur son plan (la vitre était en creux) */
  const P2 = geo.attributes.position.clone();
  for (let j = 0; j < P2.count; j++) if (P2.getZ(j) < RF.zp) P2.setZ(j, RF.zp);
  /* centre et axe de chaque bouton */
  const centres = boutons.map(ix => {
    const p = geo.attributes.position, c = V(); let n = 0, zmax = 0;
    for (const j of ix) { c.x += p.getX(j); c.y += p.getY(j); zmax = Math.max(zmax, p.getZ(j)); n++; }
    return n ? V(c.x / n, c.y / n, zmax - 0.03) : V(0, .7, .3);
  });
  return {
    map: mesh.material.map,
    corps: sousGeo(geo, corps), porte: sousGeo(geo, porte, P2), vitre: sousGeo(geo, vitre, P2),
    boutons: boutons.map(ix => sousGeo(geo, ix)), centres,
    bornes: new THREE.Box3().setFromBufferAttribute(geo.attributes.position)
  };
}

/* frigo : toute la façade est la porte ; texture éclaircie vers le lavande de la maquette */
const ZPF = 0.2;
function preparerFrigo(mesh) {
  const geo = mesh.geometry, I = geo.index.array, tex = lecteurTexture(mesh.material.map);
  const d = tex.px.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (b > r + 25 && b > 120) {                                     // les bleus seulement (pas le logo ni la poignée)
      d[i] = Math.min(255, r * .62 + 96); d[i + 1] = Math.min(255, g * .6 + 98); d[i + 2] = Math.min(255, b * .55 + 118);
    }
  }
  tex.cx.putImageData(tex.px, 0, 0);
  const map = new THREE.CanvasTexture(tex.cv);
  map.flipY = mesh.material.map.flipY; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const T = triangles(geo);
  const porte = [], corps = [];
  let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
  for (const t of T) {
    const ix = [I[t.i], I[t.i + 1], I[t.i + 2]];
    if (t.c[2] > ZPF && t.n[2] > -0.2 && t.c[1] > 0.035) {
      porte.push(...ix);
      x0 = Math.min(x0, t.c[0]); x1 = Math.max(x1, t.c[0]); y0 = Math.min(y0, t.c[1]); y1 = Math.max(y1, t.c[1]);
    } else corps.push(t);
  }
  /* bouts du logo et de la poignée restés sous le plan de la porte : on les jette (ils traînaient dans l'intérieur) */
  const corpsIx = [];
  for (const t of corps) {
    const [x, y, z] = t.c;
    if (x > x0 + .01 && x < x1 - .01 && y > y0 + .01 && y < y1 - .01 && z > ZPF - .06) continue;
    corpsIx.push(I[t.i], I[t.i + 1], I[t.i + 2]);
  }
  return { map, corps: sousGeo(geo, corpsIx), porte: sousGeo(geo, porte), P: { x0, x1, y0, y1 },
    bornes: new THREE.Box3().setFromBufferAttribute(geo.attributes.position) };
}

/* ---------- matériaux ---------- */
function plat(map, o = {}) { return new THREE.MeshBasicMaterial(Object.assign({ map }, o)); }
function uni(c, o = {}) { return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o)); }
/* contour dessiné (coque inversée), comme les traits de la DA */
function contour(coul, ep) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(coul) } },
    vertexShader: `void main(){ vec3 p = position + normal * ${ep.toFixed(4)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`
  });
}
function degrade(haut, bas) {
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 128;
  const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g; c.fillRect(0, 0, 8, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bloc(parent, x0, x1, y0, y1, z, ep, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, ep), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); parent.add(m); return m;
}
/* plaque arrondie percée d'un rectangle (bord autour de l'ouverture du frigo) */
function plaqueTrouee(X0, X1, Y0, Y1, r, h, mat) {
  const s = new THREE.Shape();
  s.moveTo(X0 + r, Y0); s.lineTo(X1 - r, Y0); s.quadraticCurveTo(X1, Y0, X1, Y0 + r); s.lineTo(X1, Y1 - r);
  s.quadraticCurveTo(X1, Y1, X1 - r, Y1); s.lineTo(X0 + r, Y1); s.quadraticCurveTo(X0, Y1, X0, Y1 - r); s.lineTo(X0, Y0 + r); s.quadraticCurveTo(X0, Y0, X0 + r, Y0);
  if (h) { const t = new THREE.Path(); t.moveTo(h.x0, h.y0); t.lineTo(h.x0, h.y1); t.lineTo(h.x1, h.y1); t.lineTo(h.x1, h.y0); t.lineTo(h.x0, h.y0); s.holes.push(t); }
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 6), mat);
}

/* ---------- scène commune : toile, caméra cadrée sur la boîte de la maquette ---------- */
function scene3d(parent, { x, y, w, h, z, marge, rotY, camY = .55, fov = 18 }) {
  const [mh, md, mb, mg] = marge;                                     // haut, droite, bas, gauche
  const CW = w + mg + md, CH = h + mh + mb;
  const el = SZ.el('div', { class: 'meuble3d' });
  SZ.pos(el, x - mg, y - mh, CW, CH); el.style.zIndex = z;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const ratio = () => Math.min(3, (window.devicePixelRatio || 1) * Math.max(.6, SZ.echelle()));
  renderer.setPixelRatio(ratio());
  renderer.setSize(CW, CH, false);
  renderer.domElement.className = 'toile3d';
  const couche = SZ.el('div', { class: 'couche3d' });
  el.append(renderer.domElement, couche);
  parent.appendChild(el);
  const scene = new THREE.Scene();
  const groupe = new THREE.Group(); groupe.rotation.y = rotY * Math.PI / 180; scene.add(groupe);
  const camera = new THREE.PerspectiveCamera(fov, CW / CH, .1, 50);
  const S = { el, couche, renderer, scene, groupe, camera, CW, CH, mh, mg, w, h, sale: true };
  /* cadrage : la silhouette fermée remplit la boîte (x, y, w, h), posée sur son bas */
  S.cadrer = function (sommets) {
    camera.position.set(0, camY, 6.5); camera.lookAt(0, camY * .8, 0);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); groupe.updateMatrixWorld(true);
    let nx0 = 9, nx1 = -9, ny0 = 9, ny1 = -9; const v = V();
    for (const s of sommets) { v.copy(s).applyMatrix4(groupe.matrixWorld).project(camera); nx0 = Math.min(nx0, v.x); nx1 = Math.max(nx1, v.x); ny0 = Math.min(ny0, v.y); ny1 = Math.max(ny1, v.y); }
    const tx0 = -1 + 2 * mg / CW, tx1 = -1 + 2 * (mg + w) / CW, ty1 = 1 - 2 * mh / CH, ty0 = 1 - 2 * (mh + h) / CH;
    const s = Math.min((tx1 - tx0) / (nx1 - nx0), (ty1 - ty0) / (ny1 - ny0));
    const ox = (tx0 + tx1) / 2 - s * (nx0 + nx1) / 2, oy = ty0 - s * ny0;
    camera.projectionMatrix.premultiply(new THREE.Matrix4().set(s, 0, 0, ox, 0, s, 0, oy, 0, 0, 1, 0, 0, 0, 0, 1));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };
  /* point du modèle → pixels dans la boîte du meuble (repère de el) */
  S.proj = function (p) {
    const v = p.clone().applyMatrix4(groupe.matrixWorld).project(camera);
    return { x: (v.x + 1) / 2 * CW, y: (1 - v.y) / 2 * CH };
  };
  S.rect = function (pts) {
    const ps = pts.map(S.proj);
    const x0 = Math.min(...ps.map(p => p.x)), x1 = Math.max(...ps.map(p => p.x)), y0 = Math.min(...ps.map(p => p.y)), y1 = Math.max(...ps.map(p => p.y));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, pts: ps };
  };
  const ray = new THREE.Raycaster();
  S.viser = function (e, objets) {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    return ray.intersectObjects(objets, true)[0] || null;
  };
  /* là où il n'y a pas de 3D, le clic traverse vers ce qui est dessous */
  S.traverser = function (e) {
    el.style.pointerEvents = 'none';
    const dessous = document.elementFromPoint(e.clientX, e.clientY);
    el.style.pointerEvents = '';
    if (dessous && dessous !== el && !el.contains(dessous)) dessous.dispatchEvent(new PointerEvent(e.type, e));
  };
  S.rendre = () => renderer.render(scene, camera);
  /* vue agrandie (zoom) : plus de pixels pour rester net */
  S.agrandir = (k) => { renderer.setPixelRatio(Math.min(4, ratio() * k)); renderer.setSize(CW, CH, false); S.rendre(); };
  return S;
}
function sommetsDe(geos, pas = 7) {
  const out = [];
  for (const g of geos) { const p = g.attributes.position; const ix = g.index.array; for (let i = 0; i < ix.length; i += 3 * pas) out.push(V().fromBufferAttribute(p, ix[i])); }
  return out;
}
function avecContour(parent, geo, mat, coul, ep) {
  const m = new THREE.Mesh(geo, mat); parent.add(m);
  if (coul != null) { const c = new THREE.Mesh(geo, contour(coul, ep)); c.raycast = () => { }; parent.add(c); }
  return m;
}

/* ==========================================================
   FOUR
   ========================================================== */
const TEMPS = D.TEMPS;
D.four = function (parent, { x, y, w, z = 5, angle = 22 } = {}) {
  const h = w * .86;
  const S = scene3d(parent, { x, y, w, h, z, marge: [40, 30, 150, 60], rotY: -(typeof angle === 'number' ? Math.abs(angle) + 2 : 22), camY: .62 });  /* façade tournée vers le centre, flanc droit visible (maquette) */
  const el = S.el; el.classList.add('four');
  /* calques DOM pour le jeu : cavité (contenu du four), écran */
  const cav = SZ.el('div', { class: 'four-cavite3d' });
  const contenu = SZ.el('div', { class: 'four-contenu' });
  const vitreDom = SZ.el('div', { class: 'four-vitre3d' });
  cav.append(contenu, vitreDom);
  const ecran = SZ.el('div', { class: 'four-ecran3d' });
  const ecr1 = SZ.el('div', { class: 'l1' }), ecr2 = SZ.el('div', { class: 'l2' });
  ecran.append(ecr1, ecr2);
  S.couche.append(cav, ecran);

  const o = { el, cav, contenu, porte: null, boutons: [], ouvert: false, temp: 0, lumiere: false, marche: false, chaleur: 0,
    angle: new SZ.Ressort(0, 110, 10), rb: [new SZ.Ressort(TEMPS[0].a, 220, 16), new SZ.Ressort(-60, 220, 16), new SZ.Ressort(-60, 220, 16)],
    onTemp: null, onPorte: null, onMarche: null, verrou: false, play: 0, agrandir: (k) => S.agrandir(k), couche: S.couche };

  o.ouvrir = function () {
    if (o.ouvert) return; o.ouvert = true; o.angle.cible = 74; o.angle.impulsion(110);
    SZ.son.whoosh();
    const c = SZ.centre(cav);
    if (o.chaleur > .15) { SZ.fx.vapeur(c.x, c.y - 20, 14); SZ.son.pschitt(); }
    o.onPorte && o.onPorte(true);
    o.majA11y && o.majA11y();
  };
  o.fermer = function () {
    if (!o.ouvert) return; o.ouvert = false; o.angle.cible = 0; o.angle.impulsion(-80);
    setTimeout(() => o.majA11y && o.majA11y(), 0);
    setTimeout(() => { SZ.son.plop(); el.classList.add('choc'); setTimeout(() => el.classList.remove('choc'), 200); }, 260);
    o.onPorte && o.onPorte(false);
  };
  o.basculer = () => o.ouvert ? o.fermer() : o.ouvrir();
  o.setTemp = function (n, silencieux) {
    n = SZ.clamp(n, 0, 3);
    if (n !== o.temp && !silencieux) SZ.son.tic();
    o.temp = n; o.rb[0].cible = TEMPS[n].a;
    o.onTemp && o.onTemp(n);
    o.majA11y && o.majA11y();
  };
  o.setLumiere = function (on, silencieux) { o.lumiere = on; o.rb[1].cible = on ? 60 : -60; if (!silencieux) SZ.son.tic(); o.majA11y && o.majA11y(); };
  o.setMarche = function (on) {
    if (o.verrou) return;
    o.marche = on; o.rb[2].cible = on ? 60 : -60; SZ.son[on ? 'four' : 'tic']();
    o.play = 1;
    o.onMarche && o.onMarche(on);
    o.majA11y && o.majA11y();
  };
  o.ecran = function (a, b) { if (a != null) ecr1.innerHTML = a; if (b != null) ecr2.innerHTML = b; ecran.classList.toggle('vide', !(ecr1.textContent + ecr2.textContent).trim() || ecr1.textContent === '--'); };
  o.ecran('<b>--</b>', '');

  modele('four').then(M => {
    if (!el.isConnected) return;
    const G = S.groupe, map = M.map;
    const mat = plat(map);
    avecContour(G, M.corps, mat, 0x4A2418, .006);
    /* cavité : boîte vue de l'intérieur, grille, résistances, lueur */
    const cw = RF.x1 - RF.x0 - .02, ch = RF.y1 - RF.y0 - .02, cd = .5, cz = RF.zp - .005 - cd / 2;
    const matCav = plat(degrade('#6b3a22', '#2a130b'), { side: THREE.BackSide });
    const boite = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), matCav);
    boite.position.set((RF.x0 + RF.x1) / 2, (RF.y0 + RF.y1) / 2, cz); G.add(boite);
    const matGrille = uni(0xC9C2B8);
    for (let i = 0; i < 11; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, cd * .9, 6), matGrille); r.rotation.x = Math.PI / 2; r.position.set(RF.x0 + .03 + i * (cw - .04) / 10, RF.y0 + .1, cz); G.add(r); }
    const matRes = uni(0x5a2316);
    const resist = [RF.y1 - .035, RF.y0 + .03].map(yy => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, cw * .86, 8), matRes); r.rotation.z = Math.PI / 2; r.position.set((RF.x0 + RF.x1) / 2, yy, cz - .05); G.add(r); return r; });
    const lueur = new THREE.Mesh(new THREE.PlaneGeometry(cw * .96, ch * .96), new THREE.MeshBasicMaterial({ color: 0xFF9A3C, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    lueur.position.set((RF.x0 + RF.x1) / 2, (RF.y0 + RF.y1) / 2, RF.zp - .03); G.add(lueur);
    /* porte : pivot sur son bord du bas */
    const piv = new THREE.Group(); piv.position.set(0, RF.y0, RF.zp); G.add(piv);
    const inner = new THREE.Group(); inner.position.set(0, -RF.y0, -RF.zp); piv.add(inner);
    const mPorte = avecContour(inner, M.porte, mat, 0x4A2418, .004);
    const matVitre = plat(map, { transparent: true, opacity: .38, depthWrite: false, side: THREE.DoubleSide });
    const mVitre = new THREE.Mesh(M.vitre, matVitre); inner.add(mVitre);
    const matDos = uni(0xF1E2C6), e = .03, zz = RF.zp - .016;
    [[RF.x0 - .005, RF.x1 + .005, WF.y1, RF.y1 + .005], [RF.x0 - .005, RF.x1 + .005, RF.y0 - .005, WF.y0 + .02], [RF.x0 - .005, WF.x0 + .02, WF.y0, WF.y1], [WF.x1 - .02, RF.x1 + .005, WF.y0, WF.y1]]
      .forEach(([a, b, c, d]) => bloc(inner, a, b, c, d, zz, e, matDos));
    /* boutons tournants */
    const axes = [], btn = M.boutons.map((g, i) => {
      const c = M.centres[i];
      const p = new THREE.Group(); p.position.copy(c); G.add(p);
      const m = avecContour(p, g, mat, 0x4A2418, .003); m.position.set(-c.x, -c.y, -c.z);
      axes.push(V(0, .12, 1).normalize());
      return p;
    });
    o.porte = piv; o.boutons = btn;
    S.cadrer(sommetsDe([M.corps, M.porte]));
    G.updateMatrixWorld(true);
    /* calques DOM calés sur la 3D */
    const rc = S.rect([V(RF.x0 + .01, RF.y0 + .01, RF.zp - .12), V(RF.x1 - .01, RF.y0 + .01, RF.zp - .12), V(RF.x0 + .01, RF.y1 - .01, RF.zp - .12), V(RF.x1 - .01, RF.y1 - .01, RF.zp - .12),
      V(RF.x0, RF.y0, RF.zp), V(RF.x1, RF.y0, RF.zp), V(RF.x0, RF.y1, RF.zp), V(RF.x1, RF.y1, RF.zp)]);
    SZ.pos(cav, rc.x, rc.y, rc.w, rc.h);
    const rv = S.rect([V(WF.x0, WF.y0, RF.zp), V(WF.x1, WF.y0, RF.zp), V(WF.x0, WF.y1, RF.zp), V(WF.x1, WF.y1, RF.zp)]);
    const clipVitre = `polygon(${[[WF.x0, WF.y1], [WF.x1, WF.y1], [WF.x1, WF.y0], [WF.x0, WF.y0]].map(([a, b]) => { const p = S.proj(V(a, b, RF.zp)); return `${(p.x - rc.x).toFixed(1)}px ${(p.y - rc.y).toFixed(1)}px`; }).join(',')})`;
    vitreDom.style.clipPath = clipVitre;
    const re = S.rect([V(ECRAN_F.x0, ECRAN_F.y0, .3), V(ECRAN_F.x1, ECRAN_F.y0, .3), V(ECRAN_F.x0, ECRAN_F.y1, .3), V(ECRAN_F.x1, ECRAN_F.y1, .3)]);
    SZ.pos(ecran, re.x, re.y, re.w, re.h);
    o.rv = rv;
    /* accessibilité : vrais boutons (clavier, lecteur d'écran) calés sur la porte, les 3 boutons et « départ » ;
       au doigt, c'est la 3D qui répond (ils laissent passer le pointeur) */
    const BTN = [['porte', 'Ouvrir la porte du four'], ['temp', 'Température'], ['lumiere', 'Lumière du four'], ['minuteur', 'Minuteur'], ['play', 'Lancer la cuisson']];
    const PICTOS = ['i-thermometre', 'i-ampoule', 'i-minuteur'];
    const rp = S.rect([V(RF.x0, RF.y0, RF.zp), V(RF.x1, RF.y0, RF.zp), V(RF.x0, RF.y1, RF.zp), V(RF.x1, RF.y1, RF.zp)]);
    const rpl = S.rect([V(PLAY_F.x0, PLAY_F.y0, .3), V(PLAY_F.x1, PLAY_F.y0, .3), V(PLAY_F.x0, PLAY_F.y1, .3), V(PLAY_F.x1, PLAY_F.y1, .3)]);
    o.a11y = BTN.map(([k, nom], i) => {
      const b = SZ.el('button', { class: 'four-a11y', 'aria-label': nom, 'data-k': k });
      if (k === 'porte') SZ.pos(b, rp.x, rp.y, rp.w, rp.h);
      else if (k === 'play') SZ.pos(b, rpl.x, rpl.y, rpl.w, rpl.h);
      else { const c = S.proj(M.centres[i - 1]); SZ.pos(b, c.x - 34, c.y - 34, 68, 68); }
      b.addEventListener('click', () => {
        if (k === 'porte') { if (o.ouvert && o.onCavite) o.onCavite(); else o.basculer(); }
        if (k === 'temp') o.setTemp((o.temp + 1) % 4);
        if (k === 'lumiere') o.setLumiere(!o.lumiere);
        if (k === 'minuteur' || k === 'play') o.setMarche(!o.marche);
      });
      S.couche.appendChild(b);
      return b;
    });
    /* petit picto au-dessus de chaque bouton : on sait à quoi il sert sans lire */
    PICTOS.forEach((id, i) => {
      const c = S.proj(M.centres[i]);
      const p = SZ.el('div', { class: 'four-picto p' + i }, D.img(id));
      SZ.pos(p, c.x - 21, c.y - 86, 42, 42);
      S.couche.appendChild(p);
    });
    o.majA11y = () => {
      const [bp, bt, bl, bm, bpl] = o.a11y;
      bp.setAttribute('aria-label', o.ouvert ? 'Fermer la porte du four' : 'Ouvrir la porte du four');
      bt.setAttribute('aria-label', 'Température : ' + TEMPS[o.temp].n + (TEMPS[o.temp].c ? ' ' + TEMPS[o.temp].c + ' degrés' : ''));
      bl.setAttribute('aria-label', 'Lumière du four : ' + (o.lumiere ? 'allumée' : 'éteinte'));
      bm.setAttribute('aria-label', o.marche ? 'Arrêter la cuisson' : 'Lancer la cuisson');
      bpl.setAttribute('aria-label', o.marche ? 'Arrêter la cuisson' : 'Lancer la cuisson');
    };
    o.majA11y();
    o.pret3d = true; o.onPret && o.onPret();

    /* clics : porte, boutons, bouton « play » */
    /* zone de clic invisible sur toute la porte (la vitre peinte du modèle est en retrait) */
    const mZone = new THREE.Mesh(new THREE.PlaneGeometry(RF.x1 - RF.x0, RF.y1 - RF.y0), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
    mZone.position.set((RF.x0 + RF.x1) / 2, (RF.y0 + RF.y1) / 2, RF.zp + .004); inner.add(mZone);
    const cibles = [mPorte, mVitre, mZone, boite, ...btn];
    let tire = null;
    el.addEventListener('pointerdown', (e) => {
      const hit = S.viser(e, [...cibles, G.children[0]]);
      if (!hit) return S.traverser(e);
      e.stopPropagation();
      /* le jeu peut d'abord ouvrir la vue agrandie du four */
      if (o.onToucher && o.onToucher(e)) return;
      const obj = hit.object;
      const k = btn.findIndex(b => b === obj.parent);
      if (k >= 0) { try { el.setPointerCapture(e.pointerId); } catch (_) { } tire = { k, x: e.clientX, y: e.clientY, bouge: false }; return; }
      if (obj === mPorte || obj === mVitre || obj === mZone) { if (o.verrouPorte) { SZ.secouer(el); SZ.son.faux(); return; } o.basculer(); return; }
      /* l'intérieur du four ouvert : le jeu décide (enfourner, sortir le gâteau…), sinon on referme */
      if (obj === boite) { if (!o.ouvert) { o.basculer(); return; } if (o.onCavite) o.onCavite(); else o.fermer(); return; }
      /* corps : le bouton play et l'écran */
      const p = G.worldToLocal(hit.point.clone());
      if (p.x > PLAY_F.x0 && p.x < PLAY_F.x1 && p.y > PLAY_F.y0 && p.y < PLAY_F.y1) { o.setMarche(!o.marche); return; }
      if (p.x > RF.x0 && p.x < RF.x1 && p.y > RF.y0 && p.y < RF.y1 && o.ouvert) return;
      SZ.son.tic(); SZ.secouer(el);
    });
    el.addEventListener('pointermove', (e) => {
      if (tire) {
        if (tire.k !== 0) return;
        if (Math.hypot(e.clientX - tire.x, e.clientY - tire.y) < 6 && !tire.bouge) return;
        tire.bouge = true;
        const c = S.proj(M.centres[0]), r = el.getBoundingClientRect(), k = r.width / S.CW;
        const ang = Math.atan2(e.clientY - (r.top + c.y * k), e.clientX - (r.left + c.x * k)) * 180 / Math.PI + 90;
        let best = 0, d = 1e9;
        TEMPS.forEach((T, j) => { const dd = Math.abs(((ang - T.a + 540) % 360) - 180); if (dd < d) { d = dd; best = j; } });
        o.rb[0].cible = SZ.clamp(ang, -130, 100);
        if (best !== o.temp) o.setTemp(best);
        return;
      }
      const hit = S.viser(e, [...cibles, G.children[0]]);
      let main = false;
      if (hit) { const obj = hit.object; main = cibles.includes(obj) || btn.includes(obj.parent); if (!main) { const p = G.worldToLocal(hit.point.clone()); main = p.x > PLAY_F.x0 && p.x < PLAY_F.x1 && p.y > PLAY_F.y0 && p.y < PLAY_F.y1; } }
      el.style.cursor = main ? 'pointer' : '';
    });
    el.addEventListener('pointerup', () => {
      if (!tire) return;
      const i = tire.k;
      if (!tire.bouge) {
        o.pousse = { i, t: 0 };
        if (i === 0) o.setTemp((o.temp + 1) % 4);
        if (i === 1) o.setLumiere(!o.lumiere);
        if (i === 2) o.setMarche(!o.marche);
      } else o.rb[0].cible = TEMPS[o.temp].a;
      tire = null;
    });

    D.vivre(el, (dt, t) => {
      const a = o.angle.pas(dt);
      piv.rotation.x = a * Math.PI / 180;
      btn.forEach((b, i) => {
        b.quaternion.setFromAxisAngle(axes[i], -o.rb[i].pas(dt) * Math.PI / 180);
        let enfonce = 0; if (o.pousse && o.pousse.i === i) { o.pousse.t += dt; enfonce = Math.sin(Math.min(1, o.pousse.t / .25) * Math.PI) * .012; }
        b.position.z = M.centres[i].z - enfonce;
      });
      /* chaleur */
      const cible = o.marche ? TEMPS[o.temp].c / 220 : 0;
      o.chaleur += (cible - o.chaleur) * Math.min(1, dt * (cible > o.chaleur ? .9 : .35));
      const c = o.chaleur, fl = .9 + Math.sin(t * 9) * .06 + Math.sin(t * 23) * .04;
      lueur.material.opacity = Math.min(.85, c * .95) * fl + (o.lumiere ? .18 : 0);
      matCav.color.setRGB(1 + c * .5 + (o.lumiere ? .25 : 0), 1 + c * .25 + (o.lumiere ? .2 : 0), 1 + (o.lumiere ? .1 : 0));
      resist.forEach(r => r.material.color.setRGB(.35 + c * .65, .14 + c * .42 * fl, .09 + c * .05));
      matVitre.color.setRGB(1 + c * .6, 1 + c * .3, 1);
      matVitre.opacity = .3 + c * .12;
      el.style.setProperty('--chaleur', c.toFixed(3));
      /* le contenu se voit à travers la vitre quand la porte est fermée, en entier quand elle est ouverte */
      cav.classList.toggle('ferme', a < 40);
      contenu.style.clipPath = a < 40 ? clipVitre : 'none';
      vitreDom.style.opacity = a < 40 ? .28 + c * .25 : 0;
      if (o.marche && c > .4 && o.ouvert && Math.random() < dt * 6) { const p = SZ.centre(cav); SZ.fx.vapeur(p.x + SZ.rand(-60, 60), p.y - 30, 1); }
      /* caché derrière une vue agrandie : on ne dessine pas (économise la carte graphique) */
      if (!(SZ.pause3d && !el.closest('.vue-zoom'))) S.rendre();
    });
    S.rendre();
  });
  return o;
};

/* ==========================================================
   FRIGO
   ========================================================== */
D.frigo = function (parent, { x, y, w, z = 5, items = [], parPage = 9, onPrendre, angle = 30 } = {}) {
  /* la boîte (x, y, w) est le frigo FERMÉ ; la porte s'ouvre vers la gauche */
  const h = w * 1.58;
  const S = scene3d(parent, { x, y, w, h, z, marge: [30, 40, 30, Math.min(220, x + 20)], rotY: Math.abs(angle) - 8, camY: .62, fov: 16 });  /* façade tournée vers le centre (maquette) */
  const el = S.el; el.classList.add('meuble', 'frigo');
  const zone = SZ.el('div', { class: 'meuble-zone' });
  const suiv = SZ.el('button', { class: 'btn-rond petit-rond frigo-suiv cache', html: SZ.ICO.fleche, 'aria-label': 'Autres ingrédients' });
  const frigoBtn = SZ.el('button', { class: 'four-a11y frigo-a11y', 'aria-label': 'Ouvrir le frigo' });
  S.couche.append(frigoBtn, zone, suiv);
  const o = { el, zone, ouvert: false, page: 0, angle: new SZ.Ressort(0, 80, 9), items, onPrendre, onPorte: null, rangs: null };

  o.remplir = function () {
    zone.innerHTML = '';
    if (!o.rangs) return;
    const liste = o.items.slice(o.page * parPage, o.page * parPage + parPage);
    const parRang = Math.ceil(parPage / 3);
    const zw = parseFloat(zone.style.width);
    liste.forEach((id, k) => {
      const r = Math.floor(k / parRang), c = k % parRang;
      const t = Math.min(zw / parRang, o.rangs[r].h * 1.05);
      const s = SZ.el('div', { class: 'meuble-item', 'data-id': id, role: 'button', tabindex: o.ouvert ? '0' : '-1', 'aria-label': (SZ.ITEMS[id] || {}).nom || id }, D.img(id));
      s.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && o.ouvert) { e.preventDefault(); o.onPrendre && o.onPrendre(id, s, null); } });
      SZ.pos(s, c * zw / parRang + (zw / parRang - t) / 2, o.rangs[r].bas - t, t, t);
      s.style.animationDelay = (k * 45) + 'ms';
      s.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!o.ouvert) return; o.onPrendre && o.onPrendre(id, s, e); });
      zone.appendChild(s);
    });
    suiv.classList.toggle('cache', o.items.length <= parPage);
  };
  o.ouvrir = function () {
    if (o.ouvert) return; o.ouvert = true; o.angle.cible = -148; o.angle.impulsion(-170);
    el.classList.add('ouvert'); SZ.son.whoosh(); setTimeout(() => SZ.son.pop(), 160);
    zone.querySelectorAll('.meuble-item').forEach(i => i.tabIndex = 0); frigoBtn.setAttribute('aria-label', 'Fermer le frigo');
    const r = zone.getBoundingClientRect(), hg = SZ.versScene(r.left + r.width / 2, r.top);
    SZ.fx.fumee(hg.x, hg.y - 10, 4, ['#FFFFFF', '#EAF6FF'], .5);
    o.onPorte && o.onPorte(true);
  };
  o.fermer = function () {
    if (!o.ouvert) return; o.ouvert = false; o.angle.cible = 0; o.angle.impulsion(110);
    el.classList.remove('ouvert');
    zone.querySelectorAll('.meuble-item').forEach(i => i.tabIndex = -1); frigoBtn.setAttribute('aria-label', 'Ouvrir le frigo');
    setTimeout(() => { SZ.son.plop(); SZ.secouer(el); }, 300);
    o.onPorte && o.onPorte(false);
  };
  o.basculer = () => o.ouvert ? o.fermer() : o.ouvrir();
  suiv.addEventListener('pointerdown', (e) => { e.stopPropagation(); SZ.son.clic(); o.page = (o.page + 1) % Math.ceil(o.items.length / parPage); o.remplir(); });

  modele('frigo').then(M => {
    if (!el.isConnected) return;
    const G = S.groupe, mat = plat(M.map), P = M.P, B = M.bornes;
    const CONT = 0x3B3F86;
    const mCorps = avecContour(G, M.corps, mat, CONT, .005);
    const e = .035, d = .42, X0 = B.min.x + .004, X1 = B.max.x - .004;
    const ix0 = P.x0 + e, ix1 = P.x1 - e, iy0 = P.y0 + e, iy1 = P.y1 - e;
    /* intérieur */
    const inte = new THREE.Mesh(new THREE.BoxGeometry(ix1 - ix0, iy1 - iy0, d), plat(degrade('#FFFFFF', '#C9D4F6'), { side: THREE.BackSide }));
    inte.position.set((ix0 + ix1) / 2, (iy0 + iy1) / 2, ZPF - d / 2); G.add(inte);
    const rebord = plaqueTrouee(X0 + .006, X1 - .006, .035, B.max.y - .03, .09, { x0: ix0, x1: ix1, y0: iy0, y1: iy1 }, uni(0xB4BEF2));
    rebord.position.z = ZPF - .001; G.add(rebord);
    const joint = plaqueTrouee(ix0 - .012, ix1 + .012, iy0 - .012, iy1 + .012, .01, { x0: ix0, x1: ix1, y0: iy0, y1: iy1 }, uni(0x8E9BE0));
    joint.position.z = ZPF; G.add(joint);
    const matEt = uni(0xFFFFFF, { transparent: true, opacity: .8 }), matBord = uni(0x9FB0E8);
    const ETAGERES = [.34, .57, .79];                                  /* le bas du frigo (bac à légumes) est caché par le plan de travail : les ingrédients vont au-dessus */
    ETAGERES.forEach(f => {
      const yy = iy0 + (iy1 - iy0) * f;
      bloc(G, ix0, ix1, yy - .006, yy + .006, ZPF - .02, .03, matBord);
      const sh = new THREE.Mesh(new THREE.BoxGeometry(ix1 - ix0, .008, d * .92), matEt); sh.position.set((ix0 + ix1) / 2, yy, ZPF - d / 2); G.add(sh);
    });
    const hBac = (iy1 - iy0) * ETAGERES[0] - .02;
    const bac = new THREE.Mesh(new THREE.BoxGeometry(ix1 - ix0 - .02, hBac, .02), uni(0xCFE0FA, { transparent: true, opacity: .85 }));
    bac.position.set((ix0 + ix1) / 2, iy0 + .01 + hBac / 2, ZPF - .03); G.add(bac);
    bloc(G, (ix0 + ix1) / 2 - .06, (ix0 + ix1) / 2 + .06, iy0 + hBac - .05, iy0 + hBac - .025, ZPF - .018, .015, uni(0x9FB0E8));
    const lampe = new THREE.Mesh(new THREE.BoxGeometry(.2, .014, .05), uni(0xE6FBFF)); lampe.position.set((ix0 + ix1) / 2, iy1 - .012, ZPF - .06); G.add(lampe);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(ix1 - ix0, iy1 - iy0), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set((ix0 + ix1) / 2, (iy0 + iy1) / 2, ZPF - .01); G.add(halo);
    /* porte : charnière sur le bord gauche */
    const piv = new THREE.Group(); piv.position.set(X0 + .004, 0, ZPF); G.add(piv);
    const inner = new THREE.Group(); inner.position.set(-(X0 + .004), 0, -ZPF); piv.add(inner);
    const mPorte = avecContour(inner, M.porte, mat, CONT, .004);
    /* doublure arrondie comme la porte (un rectangle dépassait des coins) */
    const doublure = plaqueTrouee(P.x0 + .012, P.x1 - .012, P.y0 + .012, P.y1 - .012, .07, null, uni(0xDCE3FB, { side: THREE.DoubleSide }));
    doublure.position.z = ZPF + .003; inner.add(doublure);
    const matBac = uni(0xC4CEF4);
    [.22, .5, .78].forEach(f => bloc(inner, P.x0 + .05, P.x1 - .05, P.y0 + (P.y1 - P.y0) * f - .02, P.y0 + (P.y1 - P.y0) * f + .02, ZPF - .022, .045, matBac));
    S.cadrer(sommetsDe([M.corps, M.porte]));
    G.updateMatrixWorld(true);
    /* zone des ingrédients : face avant de l'intérieur, un peu en retrait */
    const zp = ZPF - .1;
    const rz = S.rect([V(ix0, iy0, zp), V(ix1, iy0, zp), V(ix0, iy1, zp), V(ix1, iy1, zp)]);
    SZ.pos(zone, rz.x, rz.y, rz.w, rz.h);
    SZ.pos(frigoBtn, rz.x, rz.y, rz.w, rz.h);
    frigoBtn.addEventListener('click', () => o.onToucher ? o.onToucher() : o.basculer());
    const yEcran = (yy) => S.proj(V((ix0 + ix1) / 2, yy, zp)).y - rz.y;
    const hauts = [iy1, ...ETAGERES.map(f => iy0 + (iy1 - iy0) * f).reverse()];
    o.rangs = [0, 1, 2].map(r => ({ bas: yEcran(hauts[r + 1]) - 2, h: yEcran(hauts[r + 1]) - yEcran(hauts[r]) - 6 }));
    const rs = S.proj(V(ix1, iy0 + (iy1 - iy0) * ETAGERES[0] + .05, ZPF));
    SZ.pos(suiv, rs.x - 10, rs.y - 70, 64, 64);
    o.remplir();

    el.addEventListener('pointerdown', (e) => {
      const hit = S.viser(e, [mPorte, mCorps, inte]);
      if (!hit) return S.traverser(e);
      e.stopPropagation();
      if (o.onToucher) { o.onToucher(); return; }
      if (hit.object === mPorte || !o.ouvert) o.basculer();
    });
    el.addEventListener('pointermove', (e) => { el.style.cursor = S.viser(e, [mPorte, mCorps]) ? 'pointer' : ''; });
    D.vivre(el, (dt, t) => {
      const a = o.angle.pas(dt);
      piv.rotation.y = a * Math.PI / 180;
      halo.material.opacity = SZ.clamp(-a / 90, 0, 1) * (.35 + Math.sin(t * 40) * (a > -40 ? .05 : 0));
      /* caché derrière une vue agrandie : on ne dessine pas (économise la carte graphique) */
      if (!(SZ.pause3d && !el.closest('.vue-zoom'))) S.rendre();
    });
    S.rendre();
  });
  return o;
};

/* préchargement dès l'ouverture du jeu */
modele('four'); modele('frigo');
SZ.M3D = { modele, pret: true };
