/* صفحة الموقع:
   - إن وُجد مفتاح Google Maps JavaScript API وإحداثيات مؤكدة: خريطة ثلاثية الأبعاد رسمية (maps3d).
   - وإلا: خريطة تفاعلية مضمّنة بالإحداثيات المؤكدة من رابط المشاركة الرسمي + روابط الاتجاهات.
   لا تُستخدم إحداثيات افتراضية أبدًا. */
(function () {
  "use strict";
  var shell = document.getElementById("map-shell");
  if (!shell) return;
  var cfg = window.ALKHABIR_CONFIG || {};
  var lat = cfg.workshopLatitude, lng = cfg.workshopLongitude;
  var hasCoords = typeof lat === "number" && typeof lng === "number";

  function fallbackEmbed() {
    if (!hasCoords) {
      shell.innerHTML = '<div class="map-fallback"><h3>موقع المركز على خرائط جوجل</h3>' +
        '<p>افتح الرابط الرسمي للموقع لعرضه في خرائط جوجل والحصول على الاتجاهات.</p>' +
        '<p><a class="btn btn-primary" href="' + cfg.googleMapsShareUrl + '" target="_blank" rel="noopener">فتح الموقع في خرائط جوجل</a></p></div>';
      return;
    }
    var iframe = document.createElement("iframe");
    iframe.title = "خريطة موقع مركز الخبير";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.src = "https://www.google.com/maps?q=" + lat + "," + lng + "&z=17&output=embed";
    shell.innerHTML = "";
    shell.appendChild(iframe);
  }

  if (!cfg.googleMapsApiKey || !hasCoords) { fallbackEmbed(); return; }

  // تحميل مكتبة الخرائط ثلاثية الأبعاد الرسمية
  window.__alkhabirMapsReady = function () {
    try {
      var map = document.createElement("gmp-map-3d");
      map.setAttribute("center", lat + "," + lng + ",120");
      map.setAttribute("tilt", "62");
      map.setAttribute("heading", "25");
      map.setAttribute("range", "650");
      map.setAttribute("mode", "hybrid");
      shell.innerHTML = "";
      shell.appendChild(map);
      if (window.google && google.maps && google.maps.maps3d) {
        var Marker = google.maps.maps3d.Marker3DElement;
        if (Marker) {
          var marker = new Marker({ position: { lat: lat, lng: lng, altitude: 30 }, label: "مركز الخبير" });
          map.appendChild(marker);
        }
        if (typeof map.flyCameraTo === "function") {
          map.flyCameraTo({
            endCamera: { center: { lat: lat, lng: lng, altitude: 80 }, tilt: 65, heading: 40, range: 420 },
            durationMillis: 4500
          });
        }
      }
    } catch (e) { fallbackEmbed(); }
  };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(cfg.googleMapsApiKey) +
          "&v=beta&libraries=maps3d&callback=__alkhabirMapsReady";
  s.onerror = fallbackEmbed;
  document.head.appendChild(s);
  // إن تأخرت المكتبة أو رُفض المفتاح، اعرض البديل بدل صفحة فارغة
  setTimeout(function () { if (!shell.firstChild) fallbackEmbed(); }, 9000);
})();
