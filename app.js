/* QUBE redesign: shared interactions */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile menu ---------- */
  var toggle = $(".menu-toggle"), menu = $("#mobile-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  /* ---------- Cart (persisted in localStorage, works on file://) ---------- */
  var CART_KEY = "qube_cart_v1";
  var BASE = (document.body && document.body.getAttribute("data-base")) || ".";
  var PRODUCT_IMAGES = {
    jar: {
      "Citrus Burst": {
        src: BASE + "/assets/product-qube-jar-scoop.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of orange Citrus Burst drink"
      },
      "Tart Cherry": {
        src: BASE + "/assets/product-tub-cherry.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of dark cherry-red Tart Cherry drink"
      },
      "Unflavored": {
        src: BASE + "/assets/product-tub-unflavored.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of clear Unflavored drink"
      }
    },
    sticks: {
      "Citrus Burst": {
        src: BASE + "/assets/product-sticks-citrus-v3.webp",
        alt: "Five matte deep-navy QUBE Citrus Burst travel stick packs with orange bands reading 5G CREATINE 2G BETA-ALANINE"
      },
      "Tart Cherry": {
        src: BASE + "/assets/product-sticks-cherry-v3.webp",
        alt: "Five matte deep-navy QUBE Tart Cherry travel stick packs with deep cherry-red bands reading 5G CREATINE 2G BETA-ALANINE"
      },
      "Unflavored": {
        src: BASE + "/assets/product-sticks-unflavored-v3.webp",
        alt: "Five matte deep-navy QUBE Unflavored travel stick packs with warm cream bands reading 5G CREATINE 2G BETA-ALANINE"
      }
    },
    bundle: {
      "Citrus Burst": {
        src: BASE + "/assets/product-bundle-citrus-v3.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of orange Citrus Burst drink and three navy QUBE Citrus Burst travel stick packs with orange bands"
      },
      "Tart Cherry": {
        src: BASE + "/assets/product-bundle-cherry-v3.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of dark cherry-red Tart Cherry drink and three navy QUBE Tart Cherry travel stick packs with deep cherry-red bands"
      },
      "Unflavored": {
        src: BASE + "/assets/product-bundle-unflavored-v3.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of clear Unflavored drink and three navy QUBE Unflavored travel stick packs with warm cream bands"
      }
    }
  };
  function productMedia(fmt, flavor) {
    var byFmt = PRODUCT_IMAGES[fmt];
    if (!byFmt) return null;
    var key = flavor;
    if (key && key.indexOf("Tart Cherry") === 0) key = "Tart Cherry";
    return byFmt[key] || byFmt["Citrus Burst"];
  }
  /* Product page gallery only: citrus bundle uses the Johns Hopkins bottle shot. */
  function galleryMedia(fmt, flavor) {
    var media = productMedia(fmt, flavor);
    if (!media) return null;
    var key = flavor;
    if (key && key.indexOf("Tart Cherry") === 0) key = "Tart Cherry";
    if (fmt === "bundle" && (!key || key === "Citrus Burst")) {
      return {
        src: BASE + "/assets/product-bundle-citrus-jhu-logo.webp",
        alt: "Matte deep-navy QUBE canister beside a clear athletic water bottle of orange Citrus Burst drink with a Johns Hopkins University logo, and three navy QUBE Citrus Burst travel stick packs with orange bands"
      };
    }
    return media;
  }
  var PRODUCTS = {
    jar: { name: "Home QUBE Tub + Square-Cup Scoop", img: BASE + "/assets/product-qube-jar-scoop.webp", servings: 30 },
    sticks: { name: "Travel Sticks (30-pack)", img: BASE + "/assets/product-sticks-citrus-v3.webp", servings: 30 },
    bundle: { name: "Home + Gym Bag Bundle", img: BASE + "/assets/product-bundle-citrus-v3.webp", servings: 60 }
  };
  function readCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { return []; } }
  function writeCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function money(n) { return "$" + n.toFixed(2); }
  var drawer = $("#cart-drawer"), overlay = $("#overlay"), lastFocus = null;

  function cartCount() { return readCart().reduce(function (a, i) { return a + i.qty; }, 0); }
  function updateBadge() {
    var n = cartCount();
    $$(".cart-count").forEach(function (b) { b.textContent = n; b.setAttribute("data-zero", n === 0 ? "true" : "false"); });
    $$(".cart-open").forEach(function (b) { b.setAttribute("aria-label", "Open preorder bag, " + n + (n === 1 ? " item" : " items")); });
  }
  function renderCart() {
    var body = $("#cart-items"); if (!body) return;
    var cart = readCart();
    if (!cart.length) {
      body.innerHTML = '<div class="cart-empty"><p>Your preorder bag is empty.</p><a class="btn btn-dark" href="' + BASE + '/product/">Shop QUBE</a></div>';
      $("#cart-subtotal").textContent = "$0.00";
      $("#cart-checkout").setAttribute("aria-disabled", "true");
      return;
    }
    $("#cart-checkout").removeAttribute("aria-disabled");
    var sub = 0;
    body.innerHTML = cart.map(function (it, idx) {
      var p = PRODUCTS[it.id] || { name: it.id, img: "" };
      var media = productMedia(it.id, it.flavor);
      var itemImg = (media && media.src) || p.img;
      sub += it.price * it.qty;
      return '<div class="cart-item" data-idx="' + idx + '">' +
        '<img src="' + itemImg + '" alt="">' +
        '<div><h3>' + p.name + '</h3><div class="meta">' + it.flavor + ' &middot; ' + (it.plan === "sub" ? "Subscribe &amp; save 20%" : "One-time") + '</div>' +
        '<div class="qty"><button type="button" data-act="dec" aria-label="Decrease quantity of ' + p.name + '">&minus;</button><span aria-live="polite">' + it.qty + '</span><button type="button" data-act="inc" aria-label="Increase quantity of ' + p.name + '">+</button></div></div>' +
        '<div class="right"><strong>' + money(it.price * it.qty) + '</strong><button type="button" class="remove" data-act="rm" aria-label="Remove ' + p.name + '">Remove</button></div></div>';
    }).join("");
    $("#cart-subtotal").textContent = money(sub);
  }
  function openCart() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    renderCart();
    drawer.classList.add("open"); overlay.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawer.removeAttribute("inert");
    document.body.style.overflow = "hidden";
    var c = $(".drawer-close", drawer); if (c) c.focus();
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove("open"); overlay.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.QubeCart = {
    add: function (item) {
      var cart = readCart();
      var found = cart.filter(function (c) { return c.id === item.id && c.flavor === item.flavor && c.plan === item.plan; })[0];
      if (found) found.qty += item.qty; else cart.push(item);
      writeCart(cart); updateBadge(); openCart();
    }
  };
  $$(".cart-open").forEach(function (b) { b.addEventListener("click", openCart); });
  $$(".drawer-close").forEach(function (b) { b.addEventListener("click", closeCart); });
  if (overlay) overlay.addEventListener("click", function () { closeCart(); closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (drawer && drawer.classList.contains("open")) closeCart();
    closeModal();
  });
  var cartItems = $("#cart-items");
  if (cartItems) cartItems.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]"); if (!btn) return;
    var row = btn.closest(".cart-item"); var idx = +row.getAttribute("data-idx");
    var cart = readCart(); if (!cart[idx]) return;
    var act = btn.getAttribute("data-act");
    if (act === "inc") cart[idx].qty += 1;
    if (act === "dec") { cart[idx].qty -= 1; if (cart[idx].qty <= 0) cart.splice(idx, 1); }
    if (act === "rm") cart.splice(idx, 1);
    writeCart(cart); updateBadge(); renderCart();
  });
  var checkout = $("#cart-checkout");
  if (checkout) checkout.addEventListener("click", function () {
    if (checkout.getAttribute("aria-disabled") === "true") return;
    var note = $("#cart-note");
    note.textContent = "Thanks! This is a design prototype, so no payment is taken. On the live site this button will open secure checkout, and Founding Roster members get first access.";
    note.hidden = false;
  });
  updateBadge();

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); if (en.target.hasAttribute("data-animate")) runAnimations(en.target); } });
    }, { threshold: 0.2 });
    reveals.forEach(function (el) { io.observe(el); });
    $$("[data-animate]").forEach(function (el) { if (!el.classList.contains("reveal")) io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
    $$("[data-animate]").forEach(function (el) { runAnimations(el); });
  }

  /* ---------- Counters + bars ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var from = parseFloat(el.getAttribute("data-from") || "0");
    if (reduceMotion) { el.textContent = prefix + target.toFixed(dec) + suffix; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = from + (target - from) * eased;
      el.textContent = prefix + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function runAnimations(root) {
    $$("[data-count]", root).forEach(countUp);
    if (root.hasAttribute("data-count")) countUp(root);
    $$("[data-w]", root).forEach(function (b) { b.style.width = b.getAttribute("data-w") + "%"; });
    $$("[data-h]", root).forEach(function (b) {
      var h = parseFloat(b.getAttribute("data-h"));
      // Water tanks: map liters 40..45 to 15..95% height so differences are visible
      if (b.hasAttribute("data-liters")) h = 15 + ((h - 40) / 5) * 80;
      b.style.height = h + "%";
    });
    root.classList.add("played");
    if (root.id === "graphic-water" || $(".wtank", root)) animateWater(root);
  }
  function resetAnimations(root) {
    $$("[data-w]", root).forEach(function (b) { b.style.width = "0"; });
    $$("[data-h]", root).forEach(function (b) { b.style.height = "0"; });
    root.classList.remove("played");
    setTimeout(function () { runAnimations(root); }, 60);
  }
  $$("[data-replay]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var root = document.getElementById(btn.getAttribute("data-replay"));
      if (!root) return;
      if (root.hasAttribute("data-custom-replay")) { root.dispatchEvent(new CustomEvent("replay")); return; }
      resetAnimations(root);
    });
  });

  /* ---------- Water graphic sequence (Powers 2003) ---------- */
  function animateWater(root) {
    var fills = $$(".wtank .fill", root), vals = $$(".wtank .v", root);
    var data = [41.98, 43.35, 44.02];
    fills.forEach(function (f, i) {
      var pct = 15 + ((data[i] - 40) / 5) * 80;
      setTimeout(function () {
        f.style.height = pct + "%";
        if (vals[i]) { vals[i].setAttribute("data-from", i === 0 ? "40" : String(data[i - 1])); vals[i].setAttribute("data-count", String(data[i])); countUp(vals[i]); }
      }, reduceMotion ? 0 : i * 700);
    });
  }

  /* ---------- Training day tabs ---------- */
  var dayTabs = $$(".tabs .tab[data-day]");
  if (dayTabs.length) {
    var selectDay = function (tab) {
      dayTabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; });
      var id = tab.getAttribute("data-day");
      $$(".day-copy [data-day-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-day-panel") !== id; });
      var img = tab.getAttribute("data-img");
      $$(".day-media img").forEach(function (im) { im.classList.toggle("active", im.getAttribute("data-img") === img); });
    };
    dayTabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectDay(t); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = (i + 1) % dayTabs.length;
        if (e.key === "ArrowLeft") n = (i - 1 + dayTabs.length) % dayTabs.length;
        if (n !== null) { e.preventDefault(); dayTabs[n].focus(); selectDay(dayTabs[n]); }
      });
    });
  }

  /* ---------- 3D cube ---------- */
  var PILLARS = [
    { label: "Performance", dose: "5 g creatine monohydrate + 2 g beta-alanine", text: "Creatine tops up phosphocreatine, the fast backup fuel behind sprints, jumps and heavy sets. Beta-alanine builds carnosine, which helps buffer the acid that builds during hard efforts, so power holds for longer.", cite: '<a class="cite" href="https://pubmed.ncbi.nlm.nih.gov/40944139/" target="_blank" rel="noopener">Kazeminasab et al., 2025</a> &middot; <a class="cite" href="https://doi.org/10.1186/s12970-015-0090-y" target="_blank" rel="noopener">ISSN beta-alanine, 2015</a>' },
    { label: "Recovery", dose: "1,000 mg tart cherry extract", text: "Standardized for anthocyanins, the pigments behind tart cherry's deep red. Studied for supporting the return of strength and jump height and easing soreness in the days after strenuous exercise.", cite: '<a class="cite" href="https://pubmed.ncbi.nlm.nih.gov/33440334/" target="_blank" rel="noopener">Hill et al., 2021</a>' },
    { label: "Inflammation", dose: "500 mg curcumin (from turmeric)", text: "Curcumin is studied for supporting a healthy inflammatory response after hard training, with lower muscle-damage markers and better range of motion in pooled trials.", cite: '<a class="cite" href="https://pubmed.ncbi.nlm.nih.gov/35574627/" target="_blank" rel="noopener">Beba et al., 2022</a>' },
    { label: "Hydration", dose: "Balanced electrolyte blend: sodium, potassium, magnesium", text: "Sodium, potassium and magnesium support fluid balance and the electrical signals muscles run on. Creatine also draws water into muscle cells, which is why research links it with more total body water.", cite: '<a class="cite" href="https://doi.org/10.3390/nu9090946" target="_blank" rel="noopener">Zhang et al., 2017</a> &middot; <a class="cite" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC155510/" target="_blank" rel="noopener">Powers et al., 2003</a>' }
  ];
  $$(".cube-widget").forEach(function (w) {
    var cube = $(".cube", w), face = 0, turns = 0;
    var rots = ["rotateX(-18deg) rotateY(-28deg)", "rotateX(-18deg) rotateY(-118deg)", "rotateX(-18deg) rotateY(-208deg)", "rotateX(-18deg) rotateY(62deg)"];
    var detail = $(".pillar-detail", w);
    function show(i) {
      face = (i + 4) % 4;
      // keep rotation continuous
      var base = [-28, -118, -208, -298][face];
      cube.style.transform = "rotateX(-18deg) rotateY(" + (base + 360 * turns) + "deg)";
      $$(".face-btn", w).forEach(function (b, j) { b.setAttribute("aria-pressed", j === face ? "true" : "false"); });
      if (detail) {
        var p = PILLARS[face];
        detail.innerHTML = '<p class="dose-line">Face 0' + (face + 1) + ' &middot; ' + p.label + '</p><h3>' + p.dose + '</h3><p class="muted">' + p.text + '</p><p class="src">Sources: ' + p.cite + '</p>';
      }
    }
    $$(".face-btn", w).forEach(function (b, j) { b.addEventListener("click", function () { show(j); }); });

    var scene = $(".scene", w), sx = null;
    if (scene) {
      scene.addEventListener("pointerdown", function (e) { sx = e.clientX; });
      scene.addEventListener("pointerup", function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx; sx = null;
        if (Math.abs(dx) > 30) { if (dx < 0) { if (face === 3) turns++; show(face + 1); } else { if (face === 0) turns--; show(face - 1); } }
        else { if (face === 3) turns++; show(face + 1); }
      });
      scene.style.cursor = "grab";
      scene.style.touchAction = "pan-y";
    }
    show(0);
  });

  /* ---------- Founding roster form (Netlify Forms) ---------- */
  $$("form[data-roster]").forEach(function (f) {
    var pending = false;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (pending) return;
      var name = f.querySelector("[name=name]"), email = f.querySelector("[name=email]");
      var sport = f.querySelector("[name=sport]"), bot = f.querySelector("[name=bot-field]");
      var button = f.querySelector("button[type=submit]");
      var error = f.querySelector("[data-form-error]");
      var ne = f.querySelector("[data-err=name]"), ee = f.querySelector("[data-err=email]");
      var ok = true;
      ne.textContent = ""; ee.textContent = "";
      error.hidden = true; error.textContent = "";
      name.removeAttribute("aria-invalid"); email.removeAttribute("aria-invalid");
      if (!name.value.trim()) { ne.textContent = "Please enter your name."; name.setAttribute("aria-invalid", "true"); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { ee.textContent = "Please enter a valid email address."; email.setAttribute("aria-invalid", "true"); ok = false; }
      if (!ok) {
        (name.getAttribute("aria-invalid") ? name : email).focus();
        return;
      }
      var body = new URLSearchParams();
      body.set("form-name", "founding-roster");
      body.set("name", name.value.trim());
      body.set("email", email.value.trim());
      body.set("sport", sport ? sport.value.trim() : "");
      body.set("bot-field", bot ? bot.value : "");

      pending = true;
      var label = button.textContent;
      button.disabled = true;
      button.textContent = "Sending...";
      f.setAttribute("aria-busy", "true");
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString()
      }).then(function (response) {
        if (response.status < 200 || response.status >= 300) throw new Error("Signup was not accepted");
        var fields = f.querySelector("[data-fields]"), success = f.querySelector(".form-success");
        fields.hidden = true; success.classList.add("show");
        f.querySelector("[data-success-name]").textContent = name.value.trim().split(" ")[0];
        success.setAttribute("tabindex", "-1"); success.focus();
      }).catch(function () {
        error.textContent = "Sorry, we couldn't confirm your signup. Your details are still here. Please check your connection and try again.";
        error.hidden = false;
      }).then(function () {
        pending = false;
        button.disabled = false;
        button.textContent = label;
        f.removeAttribute("aria-busy");
      });
    });
  });

  /* ---------- Product page ---------- */
  var pdp = $("#pdp");
  if (pdp) {
    var state = { format: "jar", flavor: "Citrus Burst", plan: "sub", qty: 1 };
    var FORMATS = {
      jar: { price: 39, servings: 30, img: "jar", label: "Home QUBE Tub + Square-Cup Scoop" },
      sticks: { price: 45, servings: 30, img: "sticks", label: "Travel Sticks (30-pack)" },
      bundle: { price: 76, servings: 60, img: "bundle", label: "Home + Gym Bag Bundle" }
    };
    var mainImg = $("#gallery-main-img"), mainBox = $("#gallery-main");
    var currentThumbKey = "jar";
    /* Preload all 9 flavor x format images for instant switching, but only after the page has loaded,
       so they do not compete with the main product image (largest contentful paint). */
    function preloadVariants() {
      ["jar", "sticks", "bundle"].forEach(function (fmtKey) {
        ["Citrus Burst", "Tart Cherry", "Unflavored"].forEach(function (flv) {
          var m = galleryMedia(fmtKey, flv);
          if (m) { var pre = new Image(); pre.src = m.src; }
        });
      });
    }
    function schedulePreload() {
      if (window.requestIdleCallback) window.requestIdleCallback(preloadVariants, { timeout: 3000 });
      else setTimeout(preloadVariants, 1500);
    }
    if (document.readyState === "complete") schedulePreload();
    else window.addEventListener("load", schedulePreload);
    function price(fmt, plan) { var p = FORMATS[fmt].price; return plan === "sub" ? p * 0.8 : p; }
    function syncFlavorThumbs() {
      ["jar", "sticks", "bundle"].forEach(function (fmtKey) {
        var m = galleryMedia(fmtKey, state.flavor);
        var thumbImg = $('.thumb[data-key="' + fmtKey + '"] img');
        if (m && thumbImg) {
          thumbImg.setAttribute("src", m.src);
          thumbImg.setAttribute("alt", m.alt);
        }
      });
    }
    function swapMainSrc(src, alt) {
      if (!mainImg) return;
      if (mainImg.getAttribute("src") === src) { mainImg.alt = alt; return; }
      mainImg.classList.add("is-swapping");
      mainImg.alt = alt;
      mainImg.src = src;
      requestAnimationFrame(function () {
        setTimeout(function () { mainImg.classList.remove("is-swapping"); }, 60);
      });
    }
    function setMain(key) {
      currentThumbKey = key;
      $$(".thumb").forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-key") === key ? "true" : "false"); });
      if (key === "facts") { mainBox.classList.add("show-facts"); return; }
      mainBox.classList.remove("show-facts");
      var m = galleryMedia(key, state.flavor);
      if (m) { swapMainSrc(m.src, m.alt); return; }
      var t = $('.thumb[data-key="' + key + '"] img');
      if (t) { swapMainSrc(t.getAttribute("src"), t.getAttribute("alt")); }
    }
    $$(".thumb").forEach(function (t) { t.addEventListener("click", function () { setMain(t.getAttribute("data-key")); }); });
    function render() {
      var f = FORMATS[state.format];
      $$("[data-format]").forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-format") === state.format ? "true" : "false"); });
      $$("[data-flavor]").forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-flavor") === state.flavor ? "true" : "false"); });
      $$("[data-plan]").forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-plan") === state.plan ? "true" : "false"); });
      $("#flavor-current").textContent = state.flavor;
      $("#format-current").textContent = f.label;
      ["jar", "sticks", "bundle"].forEach(function (k) {
        var el = $('[data-from-price="' + k + '"]'); if (el) el.textContent = "From " + money(FORMATS[k].price * 0.8);
      });
      $("#plan-sub-price").textContent = money(price(state.format, "sub"));
      $("#plan-sub-was").textContent = money(f.price);
      $("#plan-one-price").textContent = money(f.price);
      var p = price(state.format, state.plan);
      var per = p / f.servings;
      $("#per-serving").textContent = money(per) + " per serving";
      $("#add-price").textContent = money(p * state.qty);
      $("#pdp-qty").textContent = state.qty;
    }
    $$("[data-format]").forEach(function (b) { b.addEventListener("click", function () { state.format = b.getAttribute("data-format"); setMain(FORMATS[state.format].img); render(); }); });
    $$("[data-flavor]").forEach(function (b) { b.addEventListener("click", function () { state.flavor = b.getAttribute("data-flavor"); syncFlavorThumbs(); setMain(FORMATS[state.format].img); render(); }); });
    $$("[data-plan]").forEach(function (b) { b.addEventListener("click", function () { state.plan = b.getAttribute("data-plan"); render(); }); });
    $("#qty-inc").addEventListener("click", function () { state.qty = Math.min(20, state.qty + 1); render(); });
    $("#qty-dec").addEventListener("click", function () { state.qty = Math.max(1, state.qty - 1); render(); });
    $("#add-to-bag").addEventListener("click", function () {
      window.QubeCart.add({ id: state.format, flavor: state.flavor, plan: state.plan, qty: state.qty, price: price(state.format, state.plan) });
    });
    syncFlavorThumbs();
    render();

    /* Formula tiles */
    var tiles = $$(".pillar-tile");
    tiles.forEach(function (t) {
      t.addEventListener("click", function () {
        tiles.forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        var id = t.getAttribute("data-pillar");
        $$("[data-pillar-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-pillar-panel") !== id; });
      });
    });
  }

  /* ---------- Accordion ---------- */
  $$(".acc-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", open ? "false" : "true");
      document.getElementById(b.getAttribute("aria-controls")).hidden = open;
    });
  });

  /* ---------- Backup tank slider ---------- */
  var tank = $("#graphic-tank");
  if (tank) {
    var slider = $("#week-slider");
    var levels = [62, 72, 81, 89, 95]; // illustrative fill, weeks 0 to 4
    var caps = ["Baseline", "Building", "Building", "Near full", "Topped up"];
    var liquid = $("#tank-liquid"), wave = $("#tank-wave"), wk = $("#week-label"), st = $("#week-state"), pctEl = $("#week-pct");
    function setWeek(w, animate) {
      var lvl = levels[w];
      var top = 250 - (lvl / 100) * 200; // tank interior y 50..250
      liquid.setAttribute("y", top); liquid.setAttribute("height", 250 - top);
      wave.setAttribute("transform", "translate(0," + top + ")");
      wk.textContent = "Week " + w;
      st.textContent = caps[w];
      pctEl.textContent = w === 0 ? "About 60 to 80% saturated on a normal diet" : (w === 4 ? "+20 to 40% muscle creatine vs. baseline" : "Stores climbing with 5 g a day");
      slider.setAttribute("aria-valuetext", "Week " + w + ", " + caps[w]);
    }
    slider.addEventListener("input", function () { stopPlay(); setWeek(+slider.value); });
    var playTimer = null;
    function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } }
    function play() {
      stopPlay();
      var w = 0; slider.value = 0; setWeek(0);
      if (reduceMotion) { slider.value = 4; setWeek(4); return; }
      playTimer = setInterval(function () { w++; slider.value = w; setWeek(w); if (w >= 4) stopPlay(); }, 900);
    }
    $("#tank-play").addEventListener("click", play);
    tank.addEventListener("replay", play);
    setWeek(0);
    if ("IntersectionObserver" in window) {
      var tio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { play(); tio.disconnect(); } }, { threshold: 0.35 });
      tio.observe(tank);
    } else play();
  }

  /* ---------- Day After curve ---------- */
  var curve = $("#graphic-dayafter");
  if (curve) {
    var hs = $("#hour-slider");
    var dotA = $("#dot-none"), dotB = $("#dot-sup");
    // Illustrative curves: y in SVG units. Both start at baseline, dip after hard exercise, supported recovery returns sooner.
    function yNone(h) { return 80 + 120 * Math.exp(-Math.pow((h - 40) / 34, 2)) * (h < 40 ? (h / 40) : 1) * 0 + dip(h, 40, 62, 120); }
    function dip(h, peak, width, depth) {
      if (h <= 0) return 0;
      var rise = Math.min(1, h / peak);
      var v = h <= peak ? Math.sin(rise * Math.PI / 2) : Math.exp(-(h - peak) / width);
      return depth * v;
    }
    function buildPath(fn) {
      var d = "";
      for (var h = 0; h <= 96; h += 2) { var x = 60 + (h / 96) * 600; var y = 80 + fn(h); d += (h === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1); }
      return d;
    }
    var none = function (h) { return dip(h, 48, 40, 120); };
    var sup = function (h) { return dip(h, 30, 22, 78); };
    $("#curve-none").setAttribute("d", buildPath(none));
    $("#curve-sup").setAttribute("d", buildPath(sup));
    function setHour(h) {
      var x = 60 + (h / 96) * 600;
      $("#hour-line").setAttribute("x1", x); $("#hour-line").setAttribute("x2", x);
      dotA.setAttribute("cx", x); dotA.setAttribute("cy", 80 + none(h));
      dotB.setAttribute("cx", x); dotB.setAttribute("cy", 80 + sup(h));
      $("#hour-readout").textContent = h + " h";
      var phase = h === 0 ? "Before the session" : h <= 24 ? "Soreness building" : h <= 48 ? "Peak soreness window" : "Returning toward baseline";
      $("#phase-readout").textContent = phase;
    }
    hs.addEventListener("input", function () { setHour(+hs.value); });
    setHour(24);
    var playBtn = $("#curve-play"), ct = null;
    function playCurve() {
      if (ct) clearInterval(ct);
      var h = 0; hs.value = 0; setHour(0);
      if (reduceMotion) { hs.value = 96; setHour(96); return; }
      ct = setInterval(function () { h += 2; hs.value = h; setHour(h); if (h >= 96) clearInterval(ct); }, 70);
    }
    playBtn.addEventListener("click", playCurve);
    curve.addEventListener("replay", playCurve);
  }

  /* ---------- Research subnav highlight ---------- */
  var subLinks = $$(".subnav a");
  if (subLinks.length && "IntersectionObserver" in window) {
    var secs = subLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) subLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    secs.forEach(function (s) { sio.observe(s); });
  }

  /* ---------- Blog filters + article modal ---------- */
  var pills = $$(".pill[data-filter]");
  if (pills.length) {
    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        var f = p.getAttribute("data-filter");
        pills.forEach(function (x) { x.setAttribute("aria-pressed", x === p ? "true" : "false"); });
        var shown = 0;
        $$("[data-cat]").forEach(function (c) {
          var on = f === "all" || c.getAttribute("data-cat").split(" ").indexOf(f) > -1;
          c.hidden = !on; if (on) shown++;
        });
        $("#filter-status").textContent = shown + (shown === 1 ? " article" : " articles");
      });
    });
  }
  var modal = $("#article-modal");
  function closeModal() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open"); document.body.style.overflow = "";
    if (modalOpener) modalOpener.focus();
  }
  var modalOpener = null;
  if (modal) {
    $$("[data-article]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var tpl = document.getElementById("art-" + a.getAttribute("data-article"));
        if (!tpl) return;
        modalOpener = a;
        $("#modal-content").innerHTML = tpl.innerHTML;
        modal.classList.add("open"); document.body.style.overflow = "hidden";
        modal.scrollTop = 0;
        $(".close", modal).focus();
      });
    });
    $(".close", modal).addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  }
})();

/* Keep blog card metadata aligned when some cards wrap onto extra lines. */
(function () {
  var groups = [];
  document.querySelectorAll(".post").forEach(function (card) {
    var meta = card.querySelector(":scope > .body > .meta");
    if (!meta) return;
    var group = groups.find(function (g) { return g.parent === card.parentElement; });
    if (!group) {
      group = { parent: card.parentElement, metas: [] };
      groups.push(group);
    }
    group.metas.push(meta);
  });
  if (!groups.length) return;

  function align() {
    groups.forEach(function (g) {
      var hidden = Array.from(g.parent.children).filter(function (c) {
        return c.classList.contains("post") && c.hidden;
      });
      hidden.forEach(function (c) { c.hidden = false; });
      g.metas.forEach(function (m) { m.style.removeProperty("min-height"); });
      var max = Math.max.apply(null, g.metas.map(function (m) {
        return m.getBoundingClientRect().height;
      }));
      if (max > 0) {
        g.metas.forEach(function (m) { m.style.minHeight = Math.ceil(max * 100) / 100 + "px"; });
      }
      hidden.forEach(function (c) { c.hidden = true; });
    });
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; align(); });
  }
  align();
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  if ("ResizeObserver" in window) {
    var widths = new Map();
    var observer = new ResizeObserver(function (entries) {
      entries.forEach(function (e) {
        var w = e.contentRect.width;
        if (widths.get(e.target) !== w) {
          widths.set(e.target, w);
          schedule();
        }
      });
    });
    groups.forEach(function (g) { observer.observe(g.parent); });
  }
})();
