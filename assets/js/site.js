(function () {
  var d = document, h = d.documentElement;
  h.classList.add("js");

  // mobile menu
  var btn = d.querySelector(".menu-btn");
  if (btn) btn.addEventListener("click", function () {
    var open = h.classList.toggle("nav-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && h.classList.contains("nav-open")) { h.classList.remove("nav-open"); btn && btn.setAttribute("aria-expanded", "false"); }
  });

  // reveal on scroll
  var els = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  // back to top
  var top = d.querySelector(".fab .top");
  if (top) {
    var onScroll = function () { top.classList.toggle("show", window.scrollY > 900); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  // pilot / contact form -> opens the visitor's email app (static hosting, no data stored)
  var f = d.querySelector("form[data-mailto]");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    var data = new FormData(f), lines = [];
    data.forEach(function (v, k) { if (k !== "_subject" && String(v).trim()) lines.push(k + ": " + v); });
    var subject = (data.get("_subject") || "Droppey enquiry") + (data.get("Company") ? " — " + data.get("Company") : "");
    window.location.href = "mailto:" + f.getAttribute("data-mailto") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    var ok = f.querySelector(".form-ok"); if (ok) ok.hidden = false;
  });


  // hero: dotted lines from the Droppey Mind card down to the robots in the render (desktop)
  var hero = d.querySelector(".hero[data-anchors]");
  function lines() {
    if (!hero) return;
    var old = hero.querySelector(".hero-lines"); if (old) old.remove();
    var card = hero.querySelector(".console"), img = hero.querySelector(".hero-bg img");
    if (!card || !img || window.innerWidth <= 1080) return;
    var hr = hero.getBoundingClientRect(), cr = card.getBoundingClientRect();
    var W = hr.width, H = hr.height, ar = 2560 / 1440, iw, ih, ox, oy;
    if (W / H > ar) { iw = W; ih = W / ar; ox = 0; oy = (H - ih) * 0.88; } else { ih = H; iw = H * ar; oy = 0; ox = (W - iw) * 0.5; }
    var pts = JSON.parse(hero.getAttribute("data-anchors"));
    var ns = "http://www.w3.org/2000/svg", svg = d.createElementNS(ns, "svg");
    svg.setAttribute("class", "hero-lines"); svg.setAttribute("aria-hidden", "true");
    var sy = cr.bottom - hr.top - 6, n = pts.length, out = "";
    pts.forEach(function (p, i) {
      var ex = ox + p[0] * iw, ey = oy + p[1] * ih;
      var sx = cr.left - hr.left + cr.width * (0.18 + 0.64 * (n === 1 ? 0.5 : i / (n - 1)));
      var my = (sy + ey) / 2;
      out += '<path d="M' + sx + " " + sy + " C" + sx + " " + my + " " + ex + " " + my + " " + ex + " " + ey + '"/>' +
        '<circle class="s" cx="' + sx + '" cy="' + sy + '" r="3"/><circle class="p" cx="' + ex + '" cy="' + ey + '" r="6"/><circle class="e" cx="' + ex + '" cy="' + ey + '" r="4.5"/>';
    });
    svg.innerHTML = out;
    hero.insertBefore(svg, hero.querySelector(".hero-inner"));
  }
  if (hero) {
    var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(lines, 120); });
    var im = hero.querySelector(".hero-bg img");
    if (im && !im.complete) im.addEventListener("load", lines); 
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(lines); else lines();
  }

  var y = d.querySelectorAll("[data-year]");
  y.forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
