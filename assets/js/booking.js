(function () {
  "use strict";
  var form = document.getElementById("booking-form");
  if (!form) return;
  var cfg = window.ALKHABIR_CONFIG || { whatsappNumber: "201118535821" };

  function normalizePhone(v) {
    var d = String(v || "").replace(/[^\d+]/g, "");
    if (d.indexOf("+20") === 0) d = "0" + d.slice(3);
    else if (d.indexOf("20") === 0 && d.length === 12) d = "0" + d.slice(2);
    return d;
  }
  function validEgyptMobile(v) { return /^01[0125]\d{8}$/.test(normalizePhone(v)); }

  var rules = [
    { id: "customer-name", test: function (v) { return v.trim().length >= 2; } },
    { id: "customer-phone", test: validEgyptMobile },
    { id: "service-type", test: function (v) { return v.trim() !== ""; } },
    { id: "problem-desc", test: function (v) { return v.trim().length >= 5; } }
  ];
  function setInvalid(id, bad) {
    var el = document.getElementById(id);
    if (!el) return;
    var field = el.closest(".field");
    if (field) field.classList.toggle("invalid", bad);
    el.setAttribute("aria-invalid", String(bad));
  }
  rules.forEach(function (r) {
    var el = document.getElementById(r.id);
    if (el) el.addEventListener("blur", function () { setInvalid(r.id, !r.test(el.value)); });
  });

  var consentBox = document.getElementById("privacy-consent");
  if (consentBox) consentBox.addEventListener("change", function () {
    if (consentBox.checked) setInvalid("privacy-consent", false);
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    rules.forEach(function (r) {
      var el = document.getElementById(r.id);
      var bad = !r.test(el.value);
      setInvalid(r.id, bad);
      if (bad && !firstBad) firstBad = el;
    });
    var consent = document.getElementById("privacy-consent");
    var consentBad = !consent.checked;
    setInvalid("privacy-consent", consentBad);
    if (consentBad && !firstBad) firstBad = consent;
    if (firstBad) { firstBad.focus(); return; }

    var get = function (id) { return document.getElementById(id).value.trim(); };
    var lines = [
      "طلب حجز فحص — مركز الخبير للفتيس الأوتوماتيك",
      "--------------------------------",
      "الاسم: " + get("customer-name"),
      "رقم الهاتف: " + normalizePhone(get("customer-phone"))
    ];
    if (get("car-make")) lines.push("ماركة السيارة: " + get("car-make"));
    if (get("car-model")) lines.push("موديل السيارة: " + get("car-model"));
    if (get("car-year")) lines.push("سنة الصنع: " + get("car-year"));
    if (get("trans-type")) lines.push("نوع الفتيس: " + get("trans-type"));
    var symptoms=[].slice.call(form.querySelectorAll('input[name="symptom"]:checked')).map(function(c){return c.value;});
    if (symptoms.length) lines.push("الأعراض: " + symptoms.join("، "));
    lines.push("الخدمة المطلوبة: " + get("service-type"));
    if (get("preferred-time")) lines.push("الموعد المفضل: " + get("preferred-time"));
    if (get("preferred-period")) lines.push("الفترة المفضلة: " + get("preferred-period"));
    lines.push("وصف المشكلة: " + get("problem-desc"));
    lines.push("--------------------------------");
    lines.push("أعلم أن هذا طلب حجز، وسيتواصل معي المركز لتأكيد الموعد.");
    lines.push("الفحص المبدئي مجاني، والتشخيص الفني المتخصص برسوم يتم توضيحها لي.");

    var summary = document.getElementById("booking-summary");
    var submitBtn = form.querySelector('button[type="submit"]');
    if (summary && summary.hidden) {
      summary.textContent = "ملخص طلبك:\n" + lines.join("\n") + "\n\nراجع البيانات، ثم اضغط تأكيد الإرسال. إرسال الرسالة لا يعني تأكيد الحجز؛ سيؤكد المركز الموعد بعد التواصل معك.";
      summary.hidden = false;
      if (submitBtn) submitBtn.textContent = "تأكيد وإرسال عبر واتساب";
      summary.scrollIntoView({behavior:"smooth",block:"center"});
      return;
    }
    if (submitBtn) { submitBtn.disabled = true; setTimeout(function(){submitBtn.disabled=false;},4000); }
    var url = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(lines.join("\n"));
    var note = document.getElementById("booking-success");
    if (note) note.hidden = false;
    window.open(url, "_blank", "noopener");
  });

  /* تنقل خطوات الحجز على الهاتف */
  var panels=[].slice.call(form.querySelectorAll(".step-panel"));
  var bars=[].slice.call(form.querySelectorAll(".booking-progress span"));
  var prevBtn=form.querySelector(".btn-prev"), nextBtn=form.querySelector(".btn-next");
  var cur=0;
  function showStep(i){
    cur=Math.max(0,Math.min(i,panels.length-1));
    panels.forEach(function(p,j){p.classList.toggle("active",j===cur);});
    bars.forEach(function(b,j){b.classList.toggle("on",j<=cur);});
    if(prevBtn)prevBtn.hidden=cur===0;
    if(nextBtn)nextBtn.hidden=cur===panels.length-1;
    form.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function panelValid(i){
    var ok=true;
    panels[i].querySelectorAll("[required]").forEach(function(el){
      var rule=rules.filter(function(r){return r.id===el.id;})[0];
      var bad=rule?!rule.test(el.value):!el.value.trim();
      setInvalid(el.id,bad);
      if(bad){ok=false;el.focus();}
    });
    return ok;
  }
  if(nextBtn)nextBtn.addEventListener("click",function(){if(panelValid(cur))showStep(cur+1);});
  if(prevBtn)prevBtn.addEventListener("click",function(){showStep(cur-1);});
  var clearBtn=document.getElementById("clear-form");
  if(clearBtn) clearBtn.addEventListener("click",function(){form.reset();var sm=document.getElementById("booking-summary");if(sm)sm.hidden=true;});
})();
