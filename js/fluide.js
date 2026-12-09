/* ==========================================================
   Shou'zy Games — la pâte dans le saladier : un vrai petit fluide (WebGL2)
   Navier-Stokes simplifié (advection, pression, projection) sur une grille 128 × 128,
   bornée par l'ovale du saladier. Le fouet pousse la pâte, les ingrédients sont des « taches »
   de matière qui s'étirent et se mélangent ; les grumeaux (canal alpha) s'effacent quand on remue.
   La consistance change la physique : un liquide garde son tourbillon, une pâte épaisse s'arrête vite.
   Aucun dessin : c'est la simulation qui produit la surface (l'image du saladier reste celle de Tripo).
   ========================================================== */
(function (SZ) {
  'use strict';

  const VS = `#version 300 es
  in vec2 aPos; out vec2 vUv;
  void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;
  const ENTETE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform vec2 tx;
  float dedans(vec2 p){ vec2 d = (p - .5) / .5; return step(dot(d, d), 1.); }`;
  const FS = {
    advect: `uniform sampler2D uV, uS; uniform float dt, garde, lisse;
      void main(){ vec2 v = texture(uV, vUv).xy; vec2 p = vUv - dt * v * tx;
        vec4 c = texture(uS, p);
        if (lisse > 0.) c.a *= 1. - lisse * min(1., length(v) * dt * .02);   /* grumeaux qui s'effacent en remuant */
        o = c * garde * dedans(vUv); }`,
    splat: `uniform sampler2D uS; uniform vec2 pt; uniform vec4 val; uniform float r, asp, bruit, amt;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main(){ vec2 d = vUv - pt; d.x *= asp; float g = exp(-dot(d, d) / r);
        vec4 b = texture(uS, vUv);
        if (bruit > 0.) { float m = smoothstep(.45, .75, n(vUv * bruit) * .7 + n(vUv * bruit * 2.3) * .3); g *= mix(.35, 1., m); vec4 v = val; v.a *= m; o = mix(b, v, clamp(g, 0., 1.)); return; }
        if (val.a < -.5) { o = b + vec4(val.xy * g, 0., 0.); return; }   /* force */
        o = mix(b, val, clamp(g, 0., 1.) * amt); }`,
    div: `uniform sampler2D uV;
      vec2 V(vec2 p){ return dedans(p) > .5 ? texture(uV, p).xy : -texture(uV, vUv).xy; }
      void main(){ float L = V(vUv - vec2(tx.x, 0)).x, R = V(vUv + vec2(tx.x, 0)).x, B = V(vUv - vec2(0, tx.y)).y, T = V(vUv + vec2(0, tx.y)).y;
        o = vec4(.5 * (R - L + T - B), 0, 0, 1); }`,
    pression: `uniform sampler2D uP, uD;
      float P(vec2 p){ return dedans(p) > .5 ? texture(uP, p).x : texture(uP, vUv).x; }
      void main(){ float d = texture(uD, vUv).x;
        o = vec4((P(vUv - vec2(tx.x, 0)) + P(vUv + vec2(tx.x, 0)) + P(vUv - vec2(0, tx.y)) + P(vUv + vec2(0, tx.y)) - d) * .25, 0, 0, 1); }`,
    gradient: `uniform sampler2D uP, uV;
      float P(vec2 p){ return dedans(p) > .5 ? texture(uP, p).x : texture(uP, vUv).x; }
      void main(){ vec2 v = texture(uV, vUv).xy;
        v -= .5 * vec2(P(vUv + vec2(tx.x, 0)) - P(vUv - vec2(tx.x, 0)), P(vUv + vec2(0, tx.y)) - P(vUv - vec2(0, tx.y)));
        o = vec4(v * dedans(vUv), 0, 1); }`,
    /* rendu : couleur de la pâte, relief (grumeaux + remous), reflet brillant, bord sombre contre la paroi */
    rendu: `uniform sampler2D uS, uV; uniform float niveau, brillance, opac;
      void main(){
        vec2 d = (vUv - vec2(.5, .5)) / (.5 * niveau);
        float r2 = dot(d, d); if (r2 > 1.) { o = vec4(0); return; }
        vec4 c = texture(uS, vUv); float vit = length(texture(uV, vUv).xy);
        float hC = c.a * .6 + vit * .0035;
        float hL = texture(uS, vUv - vec2(tx.x, 0)).a * .6, hR = texture(uS, vUv + vec2(tx.x, 0)).a * .6;
        float hB = texture(uS, vUv - vec2(0, tx.y)).a * .6, hT = texture(uS, vUv + vec2(0, tx.y)).a * .6;
        vec3 nrm = normalize(vec3((hL - hR) * 11., (hB - hT) * 11., 1.));
        vec3 L = normalize(vec3(-.45, .55, .7));
        float dif = .78 + .32 * dot(nrm, L);
        float spec = pow(max(0., dot(reflect(-L, nrm), vec3(0, 0, 1))), 28.) * brillance;
        /* reflet de la fenêtre sur une pâte lisse */
        vec2 q = (vUv - vec2(.36, .66)) * vec2(1.4, 3.);
        spec += exp(-dot(q, q) * 9.) * .35 * brillance * (1. - c.a);
        vec3 col = c.rgb * dif * (1. + c.a * .12) + spec;   /* les grumeaux, plus secs, sont un peu plus clairs */
        col *= mix(1., .72, smoothstep(.72, 1., r2));            /* ombre contre la paroi */
        float bord = smoothstep(.93, 1., r2);
        o = vec4(mix(col, col * .8, bord), opac * (1. - smoothstep(.97, 1., r2)));
      }`
  };

  SZ.Fluide = function (canvas, opts = {}) {
    const N = opts.res || 128;
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, alpha: true });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
    canvas.width = canvas.height = Math.max(256, opts.taille || 512);
    const compiler = (src) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, ENTETE + src]].forEach(([t, s]) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); });
      gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    let P;
    try { P = Object.fromEntries(Object.entries(FS).map(([k, v]) => [k, compiler(v)])); } catch (e) { console.warn('fluide', e); return null; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const cible = () => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t, f };
    };
    const double = () => { let a = cible(), b = cible(); return { get l() { return a; }, get e() { return b; }, swap() { [a, b] = [b, a]; } }; };
    const vel = double(), dye = double(), pres = double(), div = cible();
    const passe = (prog, dest, uni) => {
      gl.useProgram(prog.p);
      gl.uniform2f(prog.u.tx, 1 / N, 1 / N);
      let unit = 0;
      for (const k in uni) {
        const v = uni[k], loc = prog.u[k]; if (!loc) continue;
        if (v && v.t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(loc, unit++); }
        else if (Array.isArray(v)) gl['uniform' + v.length + 'f'](loc, ...v);
        else gl.uniform1f(loc, v);
      }
      if (dest) { gl.bindFramebuffer(gl.FRAMEBUFFER, dest.f); gl.viewport(0, 0, N, N); }
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const F = {
      ok: true, iter: 18, retenue: .5, niveau: .8, brillance: .6, opac: 0, energie: 0,
      /* une tache d'ingrédient (x, y entre 0 et 1, couleur hex, rayon, grumeaux) */
      tache(x, y, hex, r = .012, grumeaux = 0, bruit = 0) {
        const n = parseInt(hex.slice(1), 16);
        passe(P.splat, dye.e, { uS: dye.l, pt: [x, y], val: [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, grumeaux], r, asp: 1, bruit, amt: 1 });
        dye.swap();
      },
      /* la pâte se fond peu à peu vers une couleur (mélange qui s'homogénéise) */
      teinter(hex, k) {
        const n = parseInt(hex.slice(1), 16);
        passe(P.splat, dye.e, { uS: dye.l, pt: [.5, .5], val: [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, 0], r: 4, asp: 1, bruit: 0, amt: Math.min(1, k) });
        dye.swap();
      },
      pousser(x, y, dx, dy, r = .0025) {
        passe(P.splat, vel.e, { uS: vel.l, pt: [x, y], val: [dx, dy, 0, -1], r, asp: 1, bruit: 0, amt: 1 });
        vel.swap();
      },
      /* remplit tout le saladier d'une couleur (pâte déjà mélangée) */
      remplir(hex, grumeaux = 0) { for (let i = 0; i < 3; i++) F.tache(.5, .5, hex, 4, grumeaux); },
      pas(dt) {
        if (!(dt > 0)) dt = 1 / 60;
        dt = Math.min(dt, 1 / 30);
        passe(P.advect, vel.e, { uV: vel.l, uS: vel.l, dt, garde: Math.pow(F.retenue, dt), lisse: 0 }); vel.swap();
        passe(P.div, div, { uV: vel.l });
        /* moins d'itérations si l'appareil peine (moyenne des images) */
        F.dtMoy = F.dtMoy ? F.dtMoy * .95 + dt * .05 : dt;
        if (F.dtMoy > 1 / 42) F.iter = Math.max(8, F.iter - 1); else if (F.dtMoy < 1 / 56) F.iter = Math.min(18, F.iter + 1);
        for (let i = 0; i < F.iter; i++) { passe(P.pression, pres.e, { uP: pres.l, uD: div }); pres.swap(); }
        passe(P.gradient, vel.e, { uP: pres.l, uV: vel.l }); vel.swap();
        passe(P.advect, dye.e, { uV: vel.l, uS: dye.l, dt, garde: 1, lisse: 1.6 }); dye.swap();
        gl.clearColor(0, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        passe(P.rendu, null, { uS: dye.l, uV: vel.l, niveau: F.niveau, brillance: F.brillance, opac: F.opac });
        gl.disable(gl.BLEND);
      },
      detruire() { const e = gl.getExtension('WEBGL_lose_context'); e && e.loseContext(); }
    };
    return F;
  };
})(window.SZ);
