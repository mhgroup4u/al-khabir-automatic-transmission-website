(function () {
  "use strict";
  var figures = Array.prototype.slice.call(document.querySelectorAll(".masonry figure"));
  // الفلاتر
  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".filter-btn").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      var f = btn.getAttribute("data-filter");
      figures.forEach(function (fig) {
        fig.hidden = !(f === "all" || fig.getAttribute("data-category") === f);
      });
    });
  });
  // صندوق العرض
  var lb = document.getElementById("lightbox");
  if (lb && figures.length) {
    var img = lb.querySelector("img"), cap = lb.querySelector("figcaption"), idx = 0, lastFocus = null;
    function visible() { return figures.filter(function (f) { return !f.hidden; }); }
    function show(i) {
      var list = visible(); if (!list.length) return;
      idx = (i + list.length) % list.length;
      var im = list[idx].querySelector("img");
      img.src = im.getAttribute("data-full") || im.src;
      img.alt = im.alt;
      cap.textContent = list[idx].querySelector("figcaption").textContent;
    }
    function open(fig) {
      lastFocus = document.activeElement;
      lb.classList.add("open"); document.body.style.overflow = "hidden"; lb.setAttribute("aria-hidden", "false");
      show(visible().indexOf(fig));
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("open"); document.body.style.overflow = ""; lb.setAttribute("aria-hidden", "true");
      if (lastFocus) lastFocus.focus();
    }
    figures.forEach(function (fig) {
      fig.setAttribute("tabindex", "0"); fig.setAttribute("role", "button");
      fig.addEventListener("click", function () { open(fig); });
      fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(fig); } });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var b = [].slice.call(lb.querySelectorAll("button")), k = b.indexOf(document.activeElement);
        e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
      if (e.key === "ArrowLeft") show(idx + 1);
      if (e.key === "ArrowRight") show(idx - 1);
    });
    var tx = null;
    lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 45) show(idx + (dx > 0 ? 1 : -1));
      tx = null;
    }, { passive: true });
  }
  // عارض ثلاثي الأبعاد: الشريحة النشطة في المقدمة والبقية مائلة في العمق
  var flow = document.querySelector(".coverflow");
  if (flow) {
    var slides = [].slice.call(flow.children), n = slides.length, at = 0, sx = null, swiped = false;
    var go = function (i) {
      at = (i + n) % n;
      slides.forEach(function (s, j) {
        var d = (j - at + n) % n;
        if (d > n / 2) d -= n; // أقصر مسافة دائرية
        var a = Math.abs(d);
        // بالعربية: التالي يظهر على اليسار
        s.style.transform = "translateX(calc(-50% - " + d * 52 + "%)) translateZ(" + -a * 220 + "px) rotateY(" + (d ? (d > 0 ? 38 : -38) : 0) + "deg)";
        s.style.opacity = a > 2 ? 0 : a === 2 ? 0.45 : 1;
        s.style.zIndex = 10 - a;
        s.style.pointerEvents = a > 2 ? "none" : "";
        s.classList.toggle("on", !d);
        s.setAttribute("aria-hidden", String(!!d));
      });
    };
    slides.forEach(function (s, j) { s.addEventListener("click", function () { if (!swiped) go(j); }); });
    flow.addEventListener("pointerdown", function (e) { sx = e.clientX; swiped = false; });
    window.addEventListener("pointerup", function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { swiped = true; go(at + (dx > 0 ? 1 : -1)); }
    });
    document.getElementById("carousel-prev").addEventListener("click", function () { go(at - 1); });
    document.getElementById("carousel-next").addEventListener("click", function () { go(at + 1); });
    go(0);
  }
})();
