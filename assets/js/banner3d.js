/* بانر بعمق ثلاثي الأبعاد: تُزاح نقاط الصورة حسب خريطة عمق، مع ضوء يتبع المؤشر.
   لا حركة تلقائية: يستجيب للماوس (أو التمرير على اللمس) ثم يسكن.
   بدون WebGL أو عند تقليل الحركة تبقى الصورة العادية كما هي. */
(function () {
  "use strict";
  var box = document.querySelector(".banner"), img = box && box.querySelector("img");
  if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: false, preserveDrawingBuffer: false });
  if (!gl) return;
  cv.setAttribute("aria-hidden", "true");

  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, shader(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr, shader(gl.FRAGMENT_SHADER,
    "precision highp float;varying vec2 u;uniform sampler2D c,d;uniform vec2 o,m;uniform float l,r;" +
    "void main(){vec2 q=u;for(int i=0;i<5;i++)q=u+o*(texture2D(d,q).r-.45);" +
    "float z=texture2D(d,q).r;vec3 k=texture2D(c,q).rgb;vec2 e=(u-m)*vec2(r,1.);" +
    "k*=1.+l*(.12+.5*z)*exp(-dot(e,e)*7.);gl_FragColor=vec4(k,1.);}"));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["c", "d", "o", "m", "l", "r"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.uniform1i(U.c, 0); gl.uniform1i(U.d, 1);
  var tex = [0, 1].map(function (i) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    return t;
  });
  function upload(i, im) {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  }

  var now = { x: 0, y: 0, l: 0, mx: .5, my: .4 }, to = { x: 0, y: 0, l: 0, mx: .5, my: .4 }, raf = 0, ready = false, last = 0;
  function draw() {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.o, now.x, now.y); gl.uniform2f(U.m, now.mx, now.my);
    gl.uniform1f(U.l, now.l); gl.uniform1f(U.r, cv.width / cv.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(t) {
    raf = 0;
    var e = 1 - Math.exp(-Math.min((t - last) / 1000, .1) * 7), rest = true; last = t;
    for (var k in now) { now[k] += (to[k] - now[k]) * e; if (Math.abs(to[k] - now[k]) > 1e-4) rest = false; }
    draw();
    if (!rest) raf = requestAnimationFrame(tick);
  }
  function wake() { if (ready && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function size() {
    var k = Math.min(devicePixelRatio || 1, 2), w = Math.min(Math.round(box.clientWidth * k), 2000);
    cv.width = w; cv.height = Math.round(w * box.clientHeight / box.clientWidth);
    if (ready) draw();
  }
  var token = 0;
  function load() {
    var id = ++token, dm = new Image();
    dm.onload = function () {
      if (id !== token) return;
      upload(0, img); upload(1, dm);
      if (!ready) { img.parentNode.insertAdjacentElement("afterend", cv); ready = true; }
      size();
    };
    dm.src = "assets/images/optimized/depth-" + (img.currentSrc.indexOf("mobile") > -1 ? "mobile" : "wide") + ".webp";
  }
  if (img.complete && img.naturalWidth) load();
  img.addEventListener("load", load); // يتبدل المصدر عند تغير المقاس
  new ResizeObserver(size).observe(box);
  cv.addEventListener("webglcontextlost", function () { ready = false; cv.remove(); });

  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var hero = box.parentNode;
    hero.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      to.x = (x - .5) * .034; to.y = (y - .5) * .034; to.l = 1; to.mx = x; to.my = y; wake();
    });
    hero.addEventListener("pointerleave", function () { to.x = to.y = to.l = 0; wake(); });
  } else {
    addEventListener("scroll", function () {
      var k = Math.min(scrollY / box.clientHeight, 1);
      if (to.y === k * .05) return;
      to.y = k * .05; to.l = k * .8; to.my = .3 + k * .5; wake();
    }, { passive: true });
  }
})();
