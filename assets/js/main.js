(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  // إظهار الصفحة الحالية داخل شريط التنقل القابل للتمرير على الهاتف
  var nav = document.querySelector(".nav"), cur = nav && nav.querySelector("[aria-current]");
  if (cur && nav.scrollWidth > nav.clientWidth) {
    var n = nav.getBoundingClientRect(), c = cur.getBoundingClientRect();
    nav.scrollLeft += c.left + c.width / 2 - (n.left + n.width / 2);
  }

  var els = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  // ميلان البطاقات (ماوس فقط)
  if (!reduced && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll(".tilt").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
        el.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
      });
    });
  }

  // مستكشف المكونات
  var box = document.getElementById("part-info");
  if (box) {
    var btns = [].slice.call(document.querySelectorAll(".parts-btns button")), initial = box.innerHTML;
    var select = function (id) {
      btns.forEach(function (b) {
        var on = b.dataset.id === id;
        b.setAttribute("aria-pressed", String(on));
        if (on) {
          var p = b.getAttribute("data-part").split("|");
          box.innerHTML = "<h3></h3><p></p>";
          box.firstChild.textContent = p[0]; box.lastChild.textContent = p[1];
        }
      });
      if (!id) box.innerHTML = initial;
    };
    btns.forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("aria-pressed") === "true" ? null : b.dataset.id); });
    });
  }
})();
