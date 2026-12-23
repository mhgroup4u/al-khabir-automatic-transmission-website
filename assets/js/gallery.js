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
      lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
      show(visible().indexOf(fig));
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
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
      if (e.key === "ArrowLeft") show(idx + 1);
      if (e.key === "ArrowRight") show(idx - 1);
    });
    var tx = null;
    lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      tx = null;
    }, { passive: true });
  }
  // كاروسيل ثلاثي الأبعاد
  var track = document.querySelector(".carousel-track");
  if (track) {
    var slides = track.children, n = slides.length, angle = 0;
    var radius = Math.round((Math.min(560, window.innerWidth * 0.78) / 2) / Math.tan(Math.PI / n)) + 90;
    for (var i = 0; i < n; i++) {
      slides[i].style.transform = "translate(-50%,-58%) rotateY(" + (i * 360 / n) + "deg) translateZ(" + radius + "px)";
    }
    function rotate(dir) { angle += dir * (360 / n); track.style.transform = "translateZ(-" + radius + "px) rotateY(" + angle + "deg)"; }
    track.style.transform = "translateZ(-" + radius + "px)";
    var prev = document.getElementById("carousel-prev"), next = document.getElementById("carousel-next");
    if (prev) prev.addEventListener("click", function () { rotate(1); });
    if (next) next.addEventListener("click", function () { rotate(-1); });
  }
})();
