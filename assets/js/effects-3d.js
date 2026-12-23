/* تروس ميكانيكية ثلاثية الأبعاد حقيقية بـ WebGL (Three.js) فوق صورة الواجهة.
   بديل آمن: إن غاب WebGL أو فُعّل تقليل الحركة تبقى الصورة وحدها. */
(function () {
  "use strict";
  var holder = document.getElementById("gear-canvas");
  if (!holder || typeof THREE === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  holder.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.6, 9.5);

  scene.add(new THREE.AmbientLight(0x8a93a5, 0.75));
  var key = new THREE.DirectionalLight(0xffd9ae, 1.5); key.position.set(4, 6, 6); scene.add(key);
  var rim = new THREE.PointLight(0xe07b2a, 1.6, 30); rim.position.set(-5, -2, 4); scene.add(rim);

  function gear(radius, teeth, depth, color) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: color, metalness: 0.92, roughness: 0.32 });
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 48), mat);
    disc.rotation.x = Math.PI / 2; g.add(disc);
    var toothGeo = new THREE.BoxGeometry(radius * 0.24, radius * 0.3, depth * 0.96);
    for (var i = 0; i < teeth; i++) {
      var a = (i / teeth) * Math.PI * 2;
      var t = new THREE.Mesh(toothGeo, mat);
      t.position.set(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08, 0);
      t.rotation.z = a + Math.PI / 2;
      g.add(t);
    }
    var hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, depth * 1.5, 32),
      new THREE.MeshStandardMaterial({ color: 0x2b2f38, metalness: 0.9, roughness: 0.4 })
    );
    hub.rotation.x = Math.PI / 2; g.add(hub);
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.68, radius * 0.055, 14, 64),
      new THREE.MeshStandardMaterial({ color: 0xe07b2a, metalness: 0.85, roughness: 0.28, emissive: 0x3a1c05 })
    );
    ring.position.z = depth * 0.55; g.add(ring);
    return g;
  }

  var big = gear(1.55, 18, 0.55, 0xb9c0cb); big.position.set(-0.9, 0.55, 0);
  var mid = gear(1.02, 14, 0.5, 0xd8a05e); mid.position.set(1.55, 1.35, -0.4);
  var small = gear(0.72, 12, 0.45, 0x8f97a6); small.position.set(1.35, -1.25, 0.3);
  scene.add(big, mid, small);

  // جسيمات معدنية خفيفة
  var count = 260, pos = new Float32Array(count * 3);
  for (var i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xf2a65a, size: 0.045, transparent: true, opacity: 0.75 }));
  scene.add(particles);

  var mx = 0, my = 0;
  window.addEventListener("mousemove", function (e) {
    mx = e.clientX / window.innerWidth - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  function resize() {
    var s = holder.clientWidth || 320;
    renderer.setSize(s, s);
    camera.aspect = 1; camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  var running = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { running = en[0].isIntersecting; }).observe(holder);
  }
  var clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    if (!running) return;
    var t = clock.getElapsedTime();
    big.rotation.z = t * 0.32;
    mid.rotation.z = -t * 0.5 + 0.4;
    small.rotation.z = t * 0.72;
    particles.rotation.y = t * 0.03;
    scene.rotation.y += ((mx * 0.55) - scene.rotation.y) * 0.05;
    scene.rotation.x += ((my * 0.35) - scene.rotation.x) * 0.05;
    scene.position.y = Math.sin(t * 0.8) * 0.12;
    renderer.render(scene, camera);
  })();
})();
