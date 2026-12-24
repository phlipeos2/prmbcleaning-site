/* PRMB Cleaning: vidro embaçado do topo. O visitante passa o dedo ou o mouse e limpa.
   Sem dependências. Só desenha quando algo muda; dorme fora da tela. Sem WebGL ou com
   "reduzir movimento" ligado, a foto aparece limpa e nada disto roda. */
(() => {
  const hero = document.querySelector('[data-fog]');
  if (!hero) return;
  const root = document.documentElement;
  const clear = () => { root.classList.remove('fog-on'); hero.classList.add('is-clear'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return clear();

  const img = hero.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-fog';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return clear();

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;uniform sampler2D uImg,uBlur,uMask;uniform vec2 uRes,uCover,uOff,uPx;uniform float uDpr;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 uvc(vec2 s){return vec2(s.x,1.-s.y)*uCover+uOff;}
// gotas de condensação: grade com uma gota por célula; devolve desvio (xy) e corpo (z)
vec3 beads(vec2 s,float cell,float seed){vec2 g=s/cell,i=floor(g),f=fract(g)-.5;float r=h(i+seed);
 vec2 c=(vec2(h(i+seed+7.1),h(i+seed+3.7))-.5)*.62;float rad=mix(.05,.3,r*r);vec2 d=f-c;float l=length(d);
 float b=smoothstep(rad,rad*.72,l)*step(.38,h(i+seed+11.));return vec3(d/max(rad,.001)*b,b);}
void main(){
 float m=texture2D(uMask,vec2(v.x,1.-v.y)).r;
 float mx=texture2D(uMask,vec2(v.x+uPx.x*2.,1.-v.y)).r-texture2D(uMask,vec2(v.x-uPx.x*2.,1.-v.y)).r;
 float my=texture2D(uMask,vec2(v.x,1.-v.y-uPx.y*2.)).r-texture2D(uMask,vec2(v.x,1.-v.y+uPx.y*2.)).r;
 vec2 grad=vec2(mx,my);
 vec2 s=gl_FragCoord.xy/uDpr;
 vec3 b1=beads(s,7.,1.),b2=beads(s,15.,5.);
 float edge=clamp(length(grad)*1.6,0.,1.);
 float fog=1.-smoothstep(.18,.82,m);
 // foto limpa, com a lâmina de água na borda da passada
 vec2 w=grad*vec2(18.,18.)/uRes*uDpr;
 vec3 sharp=texture2D(uImg,uvc(v+w)).rgb;
 // foto através do vapor
 vec3 soft=texture2D(uBlur,uvc(v)).rgb;
 vec3 mist=mix(soft,vec3(.925,.962,.966),.62);
 mist+=(h(floor(s*1.5))-.5)*.022;
 // cada gota mostra um pedaço nítido, virado, da foto
 vec3 d=b2.z>.0?b2:b1;
 vec3 drop=texture2D(uImg,uvc(v-d.xy*vec2(26.,26.)/uRes*uDpr)).rgb;
 drop=mix(drop,vec3(1.),.24)+max(0.,dot(normalize(vec3(-d.xy,1.)),normalize(vec3(-.4,.7,.6)))-.86)*2.2;
 mist=mix(mist,drop,d.z*(b2.z>.0?.5:.3));
 vec3 c=mix(sharp,mist,fog);
 c+=edge*(.16*step(0.,grad.y+grad.x)-.05)*(1.-abs(fog-.5));
 gl_FragColor=vec4(c,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return clear();
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return clear();
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pl = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(pl); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    return t; };
  tex(0); tex(1); tex(2);
  gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uBlur'), 1); gl.uniform1i(U('uMask'), 2);

  // máscara: branco = limpo. Baixa resolução; o shader suaviza a borda.
  const mask = document.createElement('canvas'), mc = mask.getContext('2d', { willReadFrequently: false });
  const K = 3;
  let W = 0, H = 0, dpr = 1, ready = false, dirty = true, visible = true, raf = 0, last = null;
  let drips = [], sweep = null, wiped = 0, touched = false;

  const upload = (unit, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };
  const loadPhoto = () => {
    upload(0, img);
    const b = document.createElement('canvas'); b.width = 72; b.height = Math.max(24, Math.round(72 * img.naturalHeight / img.naturalWidth));
    const c = b.getContext('2d'); c.imageSmoothingQuality = 'high'; c.filter = 'blur(1.4px)'; c.drawImage(img, 0, 0, b.width, b.height);
    // segunda passada por upscale, para não aparecer a grade dos 72 px
    const b2 = document.createElement('canvas'); b2.width = b.width * 4; b2.height = b.height * 4;
    const c2 = b2.getContext('2d'); c2.imageSmoothingQuality = 'high'; c2.filter = 'blur(6px)'; c2.drawImage(b, -6, -6, b2.width + 12, b2.height + 12);
    upload(1, b2);
  };
  const size = () => {
    const r = hero.getBoundingClientRect(); const nw = Math.round(r.width), nh = Math.round(r.height);
    if (!nw || !nh || (nw === W && Math.abs(nh - H) < 2)) return false;
    let keep = null;
    if (W) { keep = document.createElement('canvas'); keep.width = mask.width; keep.height = mask.height; keep.getContext('2d').drawImage(mask, 0, 0); }
    W = nw; H = nh; dpr = Math.min(devicePixelRatio || 1, W > 900 ? 1.25 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    mask.width = Math.ceil(W / K); mask.height = Math.ceil(H / K);
    mc.fillStyle = '#000'; mc.fillRect(0, 0, mask.width, mask.height);
    if (keep) mc.drawImage(keep, 0, 0, mask.width, mask.height);
    const ar = W / H, ia = img.naturalWidth / img.naturalHeight, pos = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
    const cx = ar < ia ? ar / ia : 1, cy = ar < ia ? 1 : ia / ar;
    gl.uniform2f(U('uCover'), cx, cy); gl.uniform2f(U('uOff'), (1 - cx) * (pos[0] || 0) / 100, (1 - cy) * (pos[1] || 0) / 100);
    gl.uniform2f(U('uRes'), canvas.width, canvas.height); gl.uniform1f(U('uDpr'), dpr); gl.uniform2f(U('uPx'), 1 / mask.width, 1 / mask.height);
    return dirty = true;
  };
  const dab = (x, y, r) => { const g = mc.createRadialGradient(x / K, y / K, 0, x / K, y / K, r / K); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.72, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); mc.fillStyle = g; mc.beginPath(); mc.arc(x / K, y / K, r / K, 0, 6.2832); mc.fill(); };
  const stroke = (a, b, r) => { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / (r * .22))); for (let i = 1; i <= n; i++) dab(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, r); wiped += d; dirty = true; };
  const drip = (x, y) => { if (drips.length < 14) drips.push({ x, y, r: 2.2 + Math.random() * 2.6, v: 26 + Math.random() * 60, left: 60 + Math.random() * 190, wob: Math.random() * 6 }); };

  const draw = () => { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  let then = 0;
  const tick = (now) => {
    raf = 0; const dt = Math.min(.05, (now - (then || now)) / 1000); then = now;
    if (sweep) {
      // a passada de abertura: o mesmo arco da logo, de baixo para cima, da esquerda para a direita
      sweep.t = Math.min(1, sweep.t + dt / sweep.dur); const e = sweep.t < .5 ? 4 * sweep.t ** 3 : 1 - (-2 * sweep.t + 2) ** 3 / 2;
      const a = Math.PI + e * (Math.PI / 2), p = { x: sweep.cx + Math.cos(a) * sweep.R, y: sweep.cy + Math.sin(a) * sweep.Ry };
      if (sweep.p) stroke(sweep.p, p, sweep.w); sweep.p = p;
      if (sweep.t >= 1) { for (let i = 0; i < 5; i++) { const q = Math.PI + (.15 + i * .17) * Math.PI / 2; drip(sweep.cx + Math.cos(q) * (sweep.R - sweep.w * .86), sweep.cy + Math.sin(q) * (sweep.Ry - sweep.w * .86)); } sweep = null; hero.classList.add('is-swept'); }
    }
    for (const d of drips) { const s = d.v * dt; d.left -= s; d.y += s; d.x += Math.sin(d.y / 9 + d.wob) * .18; dab(d.x, d.y, d.r * 1.5); dirty = true; }
    drips = drips.filter((d) => d.left > 0 && d.y < H);
    if (dirty && visible) { draw(); dirty = false; }
    if (visible && (sweep || drips.length || dirty)) wake(); else then = 0;
  };
  const wake = () => { if (!raf && ready) raf = requestAnimationFrame(tick); };

  const at = (e) => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const move = (p, r) => {
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < 260) { stroke(last, p, r); if (Math.random() < .035) drip(p.x + (Math.random() - .5) * r, p.y + r * .8); }
    last = p; if (!touched && wiped > 900 && !sweep) { touched = true; hero.classList.add('is-wiped'); } wake();
  };
  const start = () => {
    if (ready) return; loadPhoto(); hero.querySelector('.hero-photo').appendChild(canvas); ready = true; size(); draw();
    canvas.classList.add('is-on');
    const mob = W < 760 || H > W;
    sweep = mob ? { t: 0, dur: 1.5, cx: W * 1.02, cy: H * 1.04, R: W * .74, Ry: H * .37, w: W * .24 }
                : { t: 0, dur: 1.7, cx: W * 1.0, cy: H * 1.1, R: W * .46, Ry: H * .81, w: Math.min(W * .118, 230) };
    setTimeout(wake, 450);
    hero.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(at(e), Math.min(96, W * .065)); }, { passive: true });
    hero.addEventListener('pointerleave', () => { last = null; });
    // no celular o vidro limpa mesmo quando o dedo só está rolando a página
    hero.addEventListener('touchstart', (e) => { last = at(e.touches[0]); }, { passive: true });
    hero.addEventListener('touchmove', (e) => { move(at(e.touches[0]), 46); }, { passive: true });
    hero.addEventListener('touchend', () => { last = null; }, { passive: true });
    new ResizeObserver(() => { if (size()) wake(); }).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { dirty = true; wake(); } }).observe(hero);
    img.addEventListener('load', () => { loadPhoto(); W = 0; size(); wake(); });
  };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); clear(); canvas.remove(); });
  if (img.complete && img.naturalWidth) start(); else { img.addEventListener('load', start, { once: true }); img.addEventListener('error', clear, { once: true }); }
})();
