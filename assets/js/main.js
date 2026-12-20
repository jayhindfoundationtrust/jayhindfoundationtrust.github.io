/* ==================================================================
   Jayhind Foundation Trust: site script (bilingual: Hindi / English)
   You normally do NOT need to edit this file.
   Content lives in assets/js/content.js
   ================================================================== */
(function () {
  "use strict";
  const S = window.SITE || SITE;

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bi = (en, hi) => (hi && hi !== en ? `<span lang="en">${en}</span><span lang="hi">${hi}</span>` : en);
  const L = (o, k) => bi(esc(o && o[k]), o && o[k + "_hi"] ? esc(o[k + "_hi"]) : "");
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), S);
  const V = (path) => { const i = path.lastIndexOf("."); const o = i < 0 ? S : get(path.slice(0, i)); return L(o, path.slice(i + 1)); };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  const fmtDate = (s) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || ""); return m ? bi(`${+m[3]} ${MONTHS[m[2] - 1]} ${m[1]}`, `${+m[3]} ${MONTHS_HI[m[2] - 1]} ${m[1]}`) : esc(s); };
  const isExternal = (u) => /^https?:\/\//i.test(u || "");
  const linkAttrs = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");
  const initials = (n) => String(n || "").replace(/\[|\]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "JFT";
  const isPlaceholder = (v) => /\[[^\]]*\]/.test(v || "");
  const tel = (p) => "tel:" + String(p || "").replace(/[^\d+]/g, "");

  /* ---------- language ---------- */
  const LANG_KEY = "site-lang";
  const getLang = () => (document.documentElement.classList.contains("lang-en") ? "en" : "hi");
  const titles = { en: document.title, hi: document.body.dataset.titleHi || document.title };
  function setLang(l) {
    const h = document.documentElement;
    h.classList.remove("lang-en", "lang-hi");
    h.classList.add("lang-" + l);
    h.lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
    document.title = titles[l];
    document.querySelectorAll(".lang-switch").forEach((b) => {
      b.textContent = l === "hi" ? "English" : "हिंदी";
      b.setAttribute("aria-label", l === "hi" ? "Switch to English" : "हिंदी में देखें");
    });
  }

  const P = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    school: '<path d="M2 10 12 5l10 5-10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    heart: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 17H6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v4a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 5 17.5L3.5 14a1.5 1.5 0 0 1 2.6-1.5L7 14"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'
  };
  const icon = (n, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const navLink = (href, en, hi) => `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${bi(en, hi)}</a>`;

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.innerHTML = `
      <header class="site-header"><div class="container header-in">
        <a class="brand" href="index.html" aria-label="${esc(S.name)}">
          <img src="assets/images/logo.svg" alt="" width="54" height="54">
          <span class="brand-text"><strong>${V("name")}</strong><small>${V("tagline")}</small></span>
        </a>
        <nav id="main-nav" class="main-nav" aria-label="Main">
          ${navLink("index.html", "Home", "मुख्य पृष्ठ")}
          ${navLink("about.html", "About Us", "हमारे बारे में")}
          <div class="has-sub">
            <a href="activities.html"${current === "activities.html" ? ' aria-current="page"' : ""}>${bi("Activities", "गतिविधियाँ")} ${icon("chevron", "icon icon-xs")}</a>
            <div class="sub">
              <a href="activities.html">${bi("All Activities", "सभी गतिविधियाँ")}</a>
              <a href="${esc(S.school.url)}"><img src="${esc(S.school.logo)}" alt="" width="22" height="26">${V("school.name")}</a>
            </div>
          </div>
          ${navLink("gallery.html", "Gallery", "गैलरी")}
          ${navLink("contact.html", "Contact", "संपर्क")}
          <a class="btn btn-saffron nav-cta" href="contact.html#support">${bi("Support Us", "सहयोग करें")}</a>
        </nav>
        <div class="header-actions">
          <button class="lang-switch" type="button"></button>
          <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menu">${icon("menu")}</button>
        </div>
      </div></header>`;
    const btn = el.querySelector(".nav-toggle");
    const nav = el.querySelector(".main-nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.innerHTML = icon(open ? "close" : "menu");
    });
    el.querySelector(".lang-switch").addEventListener("click", () => setLang(getLang() === "hi" ? "en" : "hi"));
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    const soc = [["facebook", "fb", "Facebook"], ["instagram", "ig", "Instagram"], ["youtube", "yt", "YouTube"]]
      .filter(([k]) => S.social && S.social[k])
      .map(([k, i, l]) => `<a href="${esc(S.social[k])}" target="_blank" rel="noopener" aria-label="${l}">${icon(i)}</a>`).join("");
    el.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <img src="assets/images/logo.svg" alt="" width="60" height="60">
            <strong>${V("name")}</strong>
            <p>${V("tagline")}</p>
            <p class="badge-80g">${icon("check", "icon icon-sm")}${bi("Registered under 12A &amp; 80G", "12A एवं 80G के अंतर्गत पंजीकृत")}</p>
            ${soc ? `<div class="social">${soc}</div>` : ""}
          </div>
          <div><h3>${bi("Explore", "मुख्य लिंक")}</h3><ul>
            <li><a href="about.html">${bi("About Us", "हमारे बारे में")}</a></li><li><a href="activities.html">${bi("Activities", "गतिविधियाँ")}</a></li>
            <li><a href="gallery.html">${bi("Gallery", "गैलरी")}</a></li><li><a href="contact.html">${bi("Contact", "संपर्क")}</a></li>
            <li><a href="contact.html#support">${bi("Support Us", "सहयोग करें")}</a></li>
            <span data-render="footerpages"></span></ul></div>
          <div><h3>${bi("Our School", "हमारा विद्यालय")}</h3>
            <a class="footer-school" href="${esc(S.school.url)}"><img src="${esc(S.school.logo)}" alt="" width="40" height="48"><span>${V("school.name")}<small>${bi("Visit school website →", "विद्यालय की वेबसाइट देखें →")}</small></span></a></div>
          <div><h3>${bi("Contact", "संपर्क")}</h3><ul class="contact-lines">
            <li>${icon("pin")}<span>${V("address")}</span></li>
            <li>${icon("phone")}<a href="${tel(S.phone)}">${esc(S.phone)}</a></li>
            <li>${icon("mail")}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li></ul></div>
        </div>
        <div class="footer-bottom"><div class="container">
          <span>© ${new Date().getFullYear()} ${V("name")}. ${bi("All rights reserved.", "सर्वाधिकार सुरक्षित।")}</span>
          <span>${bi("Registered charitable trust", "पंजीकृत धर्मार्थ ट्रस्ट")}<span data-render="adminlink"></span></span>
        </div></div>
      </footer>`;
  }

  function fillValues() {
    document.querySelectorAll("[data-site]").forEach((el) => { el.innerHTML = V(el.dataset.site); });
    document.querySelectorAll("[data-site-href]").forEach((el) => {
      const u = get(el.dataset.siteHref) || el.dataset.fallback || "";
      el.hidden = !u;
      if (!u) return;
      el.href = u;
      if (isExternal(u)) { el.target = "_blank"; el.rel = "noopener"; }
    });
    document.querySelectorAll("[data-tel]").forEach((el) => { el.href = tel(S.phone); });
    document.querySelectorAll("[data-mailto]").forEach((el) => { el.href = "mailto:" + S.email; });
    document.querySelectorAll("i[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon, "icon " + el.className); });
  }

  const R = {
    schoolfacts(el) {
      el.innerHTML = (S.school.facts || []).map(([k, kh, v, vh]) => `<div><span>${bi(esc(k), esc(kh))}</span><strong>${bi(esc(v), vh ? esc(vh) : "")}</strong></div>`).join("");
    },
    activities(el, limit) {
      el.innerHTML = (S.activities || []).slice(0, limit || 999).map((a, i) => {
        const inner = `<span class="act-icon">${icon(a.icon || "heart")}</span>
          <h3>${L(a, "title")}</h3><p>${L(a, "text")}</p>
          ${a.link ? `<span class="act-link">${i === 0 ? bi("Visit school website", "विद्यालय की वेबसाइट देखें") : bi("Learn more", "और जानें")} ${icon("arrow", "icon icon-sm")}</span>` : ""}`;
        return a.link ? `<a class="activity" href="${esc(a.link)}"${linkAttrs(a.link)}>${inner}</a>` : `<div class="activity">${inner}</div>`;
      }).join("");
    },
    stats(el) {
      el.innerHTML = (S.stats || []).map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${L(s, "label")}</span></div>`).join("");
    },
    trustees(el) {
      el.innerHTML = (S.trustees || []).map((t) => `
        <article class="person">
          <div class="avatar">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(t.name)}</span></div>
          <h3>${L(t, "name")}</h3><p>${L(t, "role")}</p>
        </article>`).join("");
    },
    registrations(el) {
      el.innerHTML = (S.registrations || []).filter(([, , v]) => v)
        .map(([k, kh, v]) => `<div><span>${bi(esc(k), esc(kh))}</span><strong>${esc(v)}</strong></div>`).join("");
    },
    donation(el) {
      const d = S.donation || {};
      const rows = [["UPI ID", "यूपीआई आईडी", d.upiId], ["Account Name", "खाता नाम", d.accountName], ["Account No.", "खाता संख्या", d.accountNo], ["IFSC", "IFSC", d.ifsc], ["Bank", "बैंक", d.bank]].filter(([, , v]) => v);
      el.innerHTML = (rows.length
        ? `<dl class="bank">${rows.map(([k, kh, v]) => `<div><dt>${bi(k, kh)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
        : `<p>${bi("To support our work through a donation, sponsorship or volunteering, please call or email us and we will share the details.",
                  "दान, प्रायोजन या स्वयंसेवा के माध्यम से हमारे कार्य में सहयोग करने के लिए कृपया हमें फ़ोन या ईमेल करें, हम आपको पूरी जानकारी देंगे।")}</p>`)
        + (d.note ? `<p class="badge-80g on-light">${icon("check", "icon icon-sm")}${L(d, "note")}</p>` : "");
    },
    gallery(el, limit) {
      el.innerHTML = (S.gallery || []).slice(0, limit || 999).map((g) => {
        const inner = `<div class="album-cover">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ""}${icon("image", "icon album-ph")}</div>
          <div class="album-body"><h3>${L(g, "title")}</h3><p>${g.date ? fmtDate(g.date) : "&nbsp;"}</p>
          <span class="album-link">${g.link ? bi("View photos", "फोटो देखें") + icon("arrow", "icon icon-sm") : bi("Photos coming soon", "फोटो जल्द ही")}</span></div>`;
        return g.link ? `<a class="album" href="${esc(g.link)}"${linkAttrs(g.link)}>${inner}</a>` : `<div class="album">${inner}</div>`;
      }).join("");
    },
    map(el) {
      const q = S.mapQuery || (isPlaceholder(S.address) ? "" : S.address);
      el.innerHTML = q
        ? `<iframe title="Location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
        : `<div class="map-ph">${icon("pin")}<p>${bi("The map will appear here once the address is filled in.", "पता भरने के बाद यहाँ नक्शा दिखाई देगा।")}</p></div>`;
    }
  };

  function renderAll() {
    document.querySelectorAll("[data-render]").forEach((el) => {
      const fn = R[el.dataset.render];
      if (fn) fn(el, parseInt(el.dataset.limit, 10) || 0);
    });
  }
  window.AHS = { S, R, bi, L, V, esc, fmtDate, icon, linkAttrs, isExternal, initials, renderAll, fillValues, MONTHS, MONTHS_HI, getLang };

  renderHeader();
  renderFooter();
  fillValues();
  renderAll();
  let stored = null;
  const q = /[?&]lang=(en|hi)/.exec(location.search);
  try { stored = q ? q[1] : localStorage.getItem(LANG_KEY); } catch (e) { stored = q ? q[1] : null; }
  setLang(stored === "en" || stored === "hi" ? stored : (S.defaultLang === "en" ? "en" : "hi"));
})();
