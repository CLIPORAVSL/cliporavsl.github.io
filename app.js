/* CLIPORA landing — one file, no build step. */

(function () {
  "use strict";

  // ── nomor admin ───────────────────────────────────────────
  var WA_NUMBER = "6285199080101"; // 0851-9908-0101
  var WA_BASE = "https://wa.me/" + WA_NUMBER + "?text=";

  function waHref(plan) {
    var text = plan
      ? "Halo admin CLIPORA, saya mau beli " + plan + ". Mau minta QRIS dan info pembayarannya."
      : "Halo admin CLIPORA, saya mau tanya soal aplikasinya.";
    return WA_BASE + encodeURIComponent(text);
  }

  function wireWa() {
    var nodes = document.querySelectorAll(".js-wa, [data-plan]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var plan = el.getAttribute("data-plan") || "";
      el.setAttribute("href", waHref(plan));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    }
  }

  // ── nav ───────────────────────────────────────────────────
  function wireNav() {
    var nav = document.getElementById("nav");
    var burger = document.getElementById("burger");
    if (!nav) return;

    var onScroll = function () {
      nav.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (burger) {
      burger.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A" && nav.classList.contains("open")) {
          nav.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  // ── marquee contoh klip ───────────────────────────────────
  var BASE = "https://socialvisuals.pro/";
  var CLIPS = [
    ["assets/contoh-clip1.mp4", "v2-media/original-1.jpg", "Contoh klip 1"],
    ["assets/contoh-clip2.mp4", "v2-media/original-2.jpg", "Contoh klip 2"],
    ["assets/contoh-clip3.mp4", "v2-media/original-3.jpg", "Contoh klip 3"],
    ["assets/contoh-clip4.mp4", "v2-media/original-4.jpg", "Contoh klip 4"],
    ["assets/contoh-clip5.mp4", "v2-media/original-5.jpg", "Contoh klip 5"],
    ["assets/contoh-clip6.mp4", "v2-media/original-6.jpg", "Contoh klip 6"],
    ["assets/contoh-clip7.mp4", "v2-media/original-7.jpg", "Contoh klip 7"],
    ["assets/contoh-clip8.mp4", "v2-media/original-8.jpg", "Contoh klip 8"],
    ["assets/contoh-clip9.mp4", "v2-media/original-9.jpg", "Contoh klip 9"],
    ["v2-media/portrait.mp4", "v2-media/portrait.jpg", "Caption portrait"],
    ["v2-media/font-style.mp4", "v2-media/font-style.jpg", "Gaya font"],
    ["v2-media/box-highlight.mp4", "v2-media/box-highlight.jpg", "Box highlight"],
    ["v2-media/gaming.mp4", "v2-media/gaming.jpg", "Split gaming"]
  ];

  function buildMarquee() {
    var track = document.getElementById("marqueeTrack");
    if (!track) return;

    var frag = document.createDocumentFragment();
    var make = function (item, hidden) {
      var card = document.createElement("div");
      card.className = "clip-card";
      if (hidden) card.setAttribute("aria-hidden", "true");

      var video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      if (hidden) video.tabIndex = -1;
      video.poster = BASE + item[1];
      video.setAttribute("aria-label", item[2]);

      var source = document.createElement("source");
      source.src = BASE + item[0];
      source.type = "video/mp4";
      video.appendChild(source);
      card.appendChild(video);
      frag.appendChild(card);
    };

    CLIPS.forEach(function (item) { make(item, false); });
    CLIPS.forEach(function (item) { make(item, true); });
    track.appendChild(frag);
  }

  // Putar video hanya saat kelihatan, biar hemat baterai.
  function wireVideos() {
    var videos = document.querySelectorAll(".clip-card video, .feature-media video");
    if (!videos.length) return;

    if (!("IntersectionObserver" in window)) {
      videos.forEach(function (v) { v.play().catch(function () {}); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.25 });

    videos.forEach(function (v, i) {
      // Jangan semua klip main di detik yang sama.
      v.addEventListener("loadeddata", function once() {
        v.removeEventListener("loadeddata", once);
        try { v.currentTime = (i % 5) * 0.6; } catch (e) {}
      });
      io.observe(v);
    });
  }

  // ── tab contoh caption ────────────────────────────────────
  function wireTabs() {
    var image = document.getElementById("swapImage");
    var tabs = document.querySelectorAll(".tabs [data-swap]");
    if (!image || !tabs.length) return;

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-swap");
        if (!src) return;
        tabs.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        image.style.opacity = "0";
        var pre = new Image();
        pre.onload = function () {
          image.src = src;
          image.style.transition = "opacity .25s ease";
          image.style.opacity = "1";
        };
        pre.onerror = function () { image.style.opacity = "1"; };
        pre.src = src;
      });
    });
  }

  // ── QRIS: pakai assets/qris.png kalau sudah ada ───────────
  function wireQris() {
    var slot = document.getElementById("qrSlot");
    if (!slot) return;

    var probe = new Image();
    probe.onload = function () {
      var img = document.createElement("img");
      img.src = "assets/qris.png";
      img.alt = "Kode QRIS pembayaran CLIPORA";
      img.width = 168;
      img.height = 168;
      slot.innerHTML = "";
      slot.appendChild(img);
    };
    probe.src = "assets/qris.png";
  }

  // ── reveal on scroll ──────────────────────────────────────
  function wireReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    nodes.forEach(function (n) { io.observe(n); });
  }

  function boot() {
    wireWa();
    wireNav();
    buildMarquee();
    wireVideos();
    wireTabs();
    wireQris();
    wireReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
