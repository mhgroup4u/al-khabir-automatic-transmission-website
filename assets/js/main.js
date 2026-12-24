(function () {
  "use strict";
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector(".nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // ميلان ثلاثي الأبعاد خفيف لبطاقة الواجهة (ماوس فقط)
  var card = document.querySelector("[data-tilt]");
  if (card && !reduced && window.matchMedia("(hover:hover)").matches) {
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = "rotateY(" + (x * -7) + "deg) rotateX(" + (y * 7) + "deg)";
    });
    card.addEventListener("mouseleave", function () { card.style.transform = ""; });
  }
})();

/* مستكشف مكونات الفتيس */
(function(){
  var box=document.getElementById("part-info");
  if(!box)return;
  document.querySelectorAll(".parts-btns button").forEach(function(btn){
    btn.addEventListener("click",function(){
      document.querySelectorAll(".parts-btns button").forEach(function(b){b.classList.remove("on");});
      btn.classList.add("on");
      var parts=btn.getAttribute("data-part").split("|");
      box.innerHTML="<h3>"+parts[0]+"</h3><p>"+parts[1]+"</p>";
    });
  });
})();
