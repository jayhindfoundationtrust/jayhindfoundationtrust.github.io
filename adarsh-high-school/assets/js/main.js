/* ==================================================================
   Adarsh High School: site script (bilingual: Hindi / English)
   You normally do NOT need to edit this file.
   Content lives in assets/js/content.js
   ================================================================== */
(function () {
  "use strict";
  const S = window.SITE || SITE;

  /* ---------- helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // bi(en, hi): both languages; CSS shows only the selected one. Arguments are HTML.
  const bi = (en, hi) => (hi && hi !== en ? `<span lang="en">${en}</span><span lang="hi">${hi}</span>` : en);
  // L(obj, "title") uses obj.title and obj.title_hi (if present)
  const L = (o, k) => bi(esc(o && o[k]), o && o[k + "_hi"] ? esc(o[k + "_hi"]) : "");
  const V = (k) => L(S, k);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  const MONTHS_HI_SHORT = ["जन", "फ़र", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सितं", "अक्टू", "नवं", "दिसं"];
  function parseDate(s) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || "").trim());
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], t: new Date(+m[1], +m[2] - 1, +m[3]).getTime() };
  }
  function fmtDate(s) {
    const p = parseDate(s);
    return p ? bi(`${p.d} ${MONTHS[p.m - 1]} ${p.y}`, `${p.d} ${MONTHS_HI[p.m - 1]} ${p.y}`) : esc(s);
  }
  const isExternal = (u) => /^https?:\/\//i.test(u || "");
  const linkAttrs = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");
  const initials = (n) => String(n || "").replace(/\[|\]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "AHS";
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

  /* ---------- icons (simple line icons) ---------- */
  const P = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 17H6"/>',
    board: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>',
    lang: '<path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 8-7 9"/><path d="m13 21 4-9 4 9M14.5 18h5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    bed: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="2"/>',
    bus: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 10h16M8 17v3M16 17v3"/><circle cx="8" cy="13.5" r=".8"/><circle cx="16" cy="13.5" r=".8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'
  };
  const icon = (n, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

  /* ---------- header ---------- */
  // [link, English, Hindi, (optional) drop-down items]
  const NAV = [
    ["index.html", "Home", "मुख्य पृष्ठ"],
    ["about.html", "About", "परिचय", [
      ["about.html", "About Us", "हमारे बारे में"],
      ["facilities.html", "Facilities", "सुविधाएँ"],
      ["committees.html", "Committees", "समितियाँ"],
      ["achievements.html", "Achievements & Alumni", "उपलब्धियाँ एवं पूर्व छात्र"],
      ["disclosure.html", "Public Disclosure", "सार्वजनिक प्रकटीकरण"]]],
    ["academics.html", "Academics", "शैक्षणिक", [
      ["academics.html", "Academic Structure", "शैक्षणिक संरचना"],
      ["calendar.html", "Academic Calendar", "शैक्षणिक कैलेंडर"],
      ["student-corner.html", "Student Corner", "विद्यार्थी कॉर्नर"],
      ["notices.html#exams", "Exam Date Sheet", "परीक्षा कार्यक्रम"],
      ["rules.html", "Rules & Uniform", "नियम एवं गणवेश"],
      ["links.html", "Important Links", "महत्वपूर्ण लिंक"]]],
    ["admissions.html", "Admissions", "प्रवेश", [
      ["admissions.html", "Admission Process", "प्रवेश प्रक्रिया"],
      ["admissions.html#apply", "Apply Online", "ऑनलाइन आवेदन"],
      ["faq.html", "FAQ", "सामान्य प्रश्न"]]],
    ["fees.html", "Fees", "शुल्क"],
    ["faculty.html", "Faculty", "शिक्षकगण"],
    ["notices.html", "Notices", "सूचनाएँ"],
    ["gallery.html", "Gallery", "गैलरी"],
    ["contact.html", "Contact", "संपर्क"]
  ];
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const page = (h) => h.split("#")[0];

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    const chev = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const links = NAV.map(([href, en, hi, sub]) => {
      if (!sub) return `<a href="${href}"${page(href) === current ? ' aria-current="page"' : ""}>${bi(en, hi)}</a>`;
      const on = sub.some(([h]) => page(h) === current);
      return `<div class="nav-item has-sub">
          <a class="nav-top" href="${href}"${on ? ' aria-current="page"' : ""}>${bi(en, hi)}</a>
          <button class="sub-toggle" type="button" aria-expanded="false" aria-label="${esc(en)}: more">${chev}</button>
          <div class="sub">${sub.map(([h, e, hh]) => `<a href="${h}"${page(h) === current && h.indexOf("#") < 0 ? ' aria-current="page"' : ""}>${bi(e, hh)}</a>`).join("")}</div>
        </div>`;
    }).join("");
    el.innerHTML = `
      <div class="topbar"><div class="container topbar-in">
        <div class="topbar-info">
          <a href="${tel(S.phone)}">${icon("phone")}${esc(S.phone)}</a>
          <a href="mailto:${esc(S.email)}">${icon("mail")}${esc(S.email)}</a>
          <span class="hide-sm">${icon("clock")}${V("schoolTimings")}</span>
        </div>
        <a class="topbar-trust" href="${esc(S.trustUrl)}">${bi("A unit of " + esc(S.trustName), esc(S.trustName_hi) + " की एक इकाई")}</a>
      </div></div>
      <header class="site-header"><div class="container header-in">
        <a class="brand" href="index.html" aria-label="${esc(S.name)}">
          <img src="assets/images/logo.svg" alt="" width="52" height="62">
          <span class="brand-text"><strong>${V("name")}</strong><small>${V("board")} · ${bi("Estd.", "स्थापना")} ${esc(S.established)}</small></span>
        </a>
        <nav id="main-nav" class="main-nav" aria-label="Main">${links}
          <a class="btn btn-gold nav-cta" href="admissions.html#apply">${bi("Apply Now", "आवेदन करें")}</a>
        </nav>
        <div class="header-actions">
          <button class="lang-switch" type="button"></button>
          <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menu">${icon("menu")}</button>
        </div>
      </div></header>
      <div data-render="ticker"></div>`;
    const btn = el.querySelector(".nav-toggle");
    const nav = el.querySelector(".main-nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.innerHTML = icon(open ? "close" : "menu");
    });
    el.querySelector(".lang-switch").addEventListener("click", () => setLang(getLang() === "hi" ? "en" : "hi"));
    // drop-down menus: hover on computers, tap the arrow on phones
    el.querySelectorAll(".has-sub").forEach((item) => {
      const t = item.querySelector(".sub-toggle");
      t.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !item.classList.contains("open");
        el.querySelectorAll(".has-sub.open").forEach((x) => { x.classList.remove("open"); x.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); });
        item.classList.toggle("open", open);
        t.setAttribute("aria-expanded", open);
      });
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".has-sub")) el.querySelectorAll(".has-sub.open").forEach((x) => x.classList.remove("open")); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") el.querySelectorAll(".has-sub.open").forEach((x) => x.classList.remove("open")); });
    // header gets a shadow once the page is scrolled
    const hdr = el.querySelector(".site-header");
    const onScroll = () => { hdr.classList.toggle("scrolled", window.scrollY > 40); toTop.classList.toggle("show", window.scrollY > 600); };
    const toTop = document.createElement("button");
    toTop.className = "to-top"; toTop.type = "button"; toTop.setAttribute("aria-label", "Back to top");
    toTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(toTop);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- footer ---------- */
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
            <img src="assets/images/logo.svg" alt="" width="56" height="67">
            <div><strong>${V("name")}</strong><em>“${esc(S.motto)}”</em></div>
            <p>${V("classes")} · ${V("medium")} · ${V("board")}</p>
            ${soc ? `<div class="social">${soc}</div>` : ""}
          </div>
          <div><h3>${bi("Quick Links", "त्वरित लिंक")}</h3><ul class="footer-links">
            ${[["about.html", "About Us", "हमारे बारे में"], ["admissions.html", "Admissions", "प्रवेश"], ["fees.html", "Fees", "शुल्क"], ["faculty.html", "Faculty", "शिक्षकगण"],
               ["facilities.html", "Facilities", "सुविधाएँ"], ["calendar.html", "Academic Calendar", "शैक्षणिक कैलेंडर"], ["student-corner.html", "Student Corner", "विद्यार्थी कॉर्नर"],
               ["notices.html#exams", "Exam Date Sheet", "परीक्षा कार्यक्रम"], ["rules.html", "Rules & Uniform", "नियम एवं गणवेश"], ["faq.html", "FAQ", "सामान्य प्रश्न"],
               ["committees.html", "Committees", "समितियाँ"], ["achievements.html", "Achievements", "उपलब्धियाँ"], ["links.html", "Important Links", "महत्वपूर्ण लिंक"],
               ["gallery.html", "Gallery", "गैलरी"], ["contact.html", "Contact", "संपर्क"], ["disclosure.html", "Public Disclosure", "सार्वजनिक प्रकटीकरण"]]
              .map(([h, en, hi]) => `<li><a href="${h}">${bi(en, hi)}</a></li>`).join("")}
            <span data-render="footerpages"></span></ul></div>
          <div><h3>${bi("Contact", "संपर्क")}</h3><ul class="contact-lines">
            <li>${icon("pin")}<span>${V("address")}</span></li>
            <li>${icon("phone")}<span><a href="${tel(S.phone)}">${esc(S.phone)}</a>${S.phone2 ? `, <a href="${tel(S.phone2)}">${esc(S.phone2)}</a>` : ""}</span></li>
            <li>${icon("mail")}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
            <li>${icon("clock")}<span>${bi("Office:", "कार्यालय:")} ${V("officeHours")}</span></li></ul></div>
          <div><h3>${bi("Managed by", "संचालक")}</h3>
            <p>${bi(`${esc(S.name)} is run by <a href="${esc(S.trustUrl)}">${esc(S.trustName)}</a>, a charitable trust working for education and community welfare.`,
                    `${esc(S.name_hi)} का संचालन <a href="${esc(S.trustUrl)}">${esc(S.trustName_hi)}</a> द्वारा किया जाता है, जो शिक्षा एवं समाज कल्याण के लिए कार्यरत एक धर्मार्थ ट्रस्ट है।`)}</p>
            <a class="btn btn-outline-light btn-sm" href="${esc(S.trustUrl)}">${bi("Visit Trust Website", "ट्रस्ट की वेबसाइट देखें")}</a></div>
        </div>
        <div class="footer-bottom"><div class="container">
          <span>© ${new Date().getFullYear()} ${V("name")}. ${bi("All rights reserved.", "सर्वाधिकार सुरक्षित।")}</span>
          <span>${bi("A unit of " + esc(S.trustName), esc(S.trustName_hi) + " की एक इकाई")}<span data-render="adminlink"></span></span>
        </div></div>
      </footer>`;
  }

  /* ---------- fill simple values: <span data-site="phone"></span> ---------- */
  function fillValues() {
    document.querySelectorAll("[data-site]").forEach((el) => { el.innerHTML = V(el.dataset.site); });
    document.querySelectorAll("[data-site-href]").forEach((el) => {
      const u = S[el.dataset.siteHref] || el.dataset.fallback || "";
      el.hidden = !u;
      if (!u) return;
      el.href = u;
      if (isExternal(u)) { el.target = "_blank"; el.rel = "noopener"; }
    });
    document.querySelectorAll("[data-tel]").forEach((el) => { el.href = tel(S.phone); });
    document.querySelectorAll("[data-mailto]").forEach((el) => { el.href = "mailto:" + S.email; });
    if (!S.admissionsOpen) document.querySelectorAll("[data-admissions-only]").forEach((el) => el.remove());
    // <i data-icon="flask"></i>  ->  line icon
    document.querySelectorAll("i[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon, "icon " + el.className); });
  }

  /* ---------- list renderers: <ul data-render="notices" data-limit="5"> ---------- */
  const R = {
    ticker(el) {
      const items = (S.notices || []).slice(0, 6);
      if (!items.length) { el.remove(); return; }
      const row = items.map((n) => `<span>${n.link ? `<a href="${esc(n.link)}"${linkAttrs(n.link)}>${L(n, "title")}</a>` : L(n, "title")}</span>`).join("");
      el.className = "ticker";
      el.innerHTML = `<div class="container ticker-in"><strong class="ticker-label">${icon("bell")}${bi("Latest", "नवीनतम")}</strong>
        <div class="ticker-track" aria-live="off"><div class="ticker-move">${row}${row}</div></div>
        <a class="ticker-all" href="notices.html">${bi("All notices", "सभी सूचनाएँ")}</a></div>`;
    },
    quickinfo(el) {
      const q = [["book", "Classes", "कक्षाएँ", "classes"], ["board", "Board", "बोर्ड", "board"], ["lang", "Medium", "माध्यम", "medium"], ["clock", "School Timings", "विद्यालय समय", "schoolTimings"]];
      el.innerHTML = q.map(([i, en, hi, k]) => `<div class="quick-item">${icon(i)}<div><span>${bi(en, hi)}</span><strong>${V(k)}</strong></div></div>`).join("");
    },
    notices(el, limit) {
      const items = (S.notices || []).slice().sort((a, b) => (parseDate(b.date)?.t || 0) - (parseDate(a.date)?.t || 0)).slice(0, limit || 999);
      if (!items.length) { el.innerHTML = `<li class="empty">${bi("No notices at the moment.", "अभी कोई सूचना नहीं है।")}</li>`; return; }
      el.innerHTML = items.map((n) => {
        const t = L(n, "title");
        return `<li><time datetime="${esc(n.date)}">${fmtDate(n.date)}</time>
          <div>${n.tag ? `<span class="tag">${L(n, "tag")}</span>` : ""}${n.link ? `<a href="${esc(n.link)}"${linkAttrs(n.link)}>${t} ${icon("file", "icon icon-sm")}</a>` : `<span>${t}</span>`}</div></li>`;
      }).join("");
    },
    events(el, limit) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      let items = (S.events || []).slice().sort((a, b) => (parseDate(a.date)?.t || 0) - (parseDate(b.date)?.t || 0));
      const upcoming = items.filter((e) => (parseDate(e.date)?.t || 0) >= today.getTime());
      if (upcoming.length) items = upcoming;
      items = items.slice(0, limit || 999);
      if (!items.length) { el.innerHTML = `<li class="empty">${bi("No upcoming events.", "कोई आगामी कार्यक्रम नहीं।")}</li>`; return; }
      el.innerHTML = items.map((e) => {
        const p = parseDate(e.date);
        return `<li><div class="date-badge"><strong>${p ? p.d : ""}</strong><span>${p ? bi(MONTHS[p.m - 1], MONTHS_HI_SHORT[p.m - 1]) : ""}</span></div>
          <div><h3>${L(e, "title")}</h3>${e.details ? `<p>${L(e, "details")}</p>` : ""}</div></li>`;
      }).join("");
    },
    stats(el) {
      el.innerHTML = (S.stats || []).map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${L(s, "label")}</span></div>`).join("");
    },
    toppers(el) {
      el.innerHTML = (S.toppers || []).map((t) => `
        <article class="topper">
          <div class="avatar avatar-lg">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(t.name)}</span></div>
          <strong class="score">${esc(t.score)}</strong><h3>${L(t, "name")}</h3><p>${L(t, "detail")}</p>
        </article>`).join("");
    },
    faculty(el) {
      el.innerHTML = (S.faculty || []).map((f) => `
        <article class="person">
          <div class="avatar">${f.photo ? `<img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(f.name)}</span></div>
          <h3>${L(f, "name")}</h3><p class="role">${L(f, "role")}${f.subject ? ` · ${L(f, "subject")}` : ""}</p>
          ${f.qualification ? `<p class="qual">${esc(f.qualification)}</p>` : ""}
        </article>`).join("");
    },
    gallery(el, limit) {
      el.innerHTML = (S.gallery || []).slice(0, limit || 999).map((g) => {
        const inner = `<div class="album-cover">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ""}${icon("image", "icon album-ph")}</div>
          <div class="album-body"><h3>${L(g, "title")}</h3><p>${g.date ? fmtDate(g.date) : "&nbsp;"}</p>
          <span class="album-link">${g.link ? bi("View photos", "फोटो देखें") + icon("arrow", "icon icon-sm") : bi("Photos coming soon", "फोटो जल्द ही")}</span></div>`;
        return g.link ? `<a class="album" href="${esc(g.link)}"${linkAttrs(g.link)}>${inner}</a>` : `<div class="album">${inner}</div>`;
      }).join("");
    },
    downloads(el) {
      el.innerHTML = (S.downloads || []).map((d) => `<li>${icon("file")}<span>${L(d, "title")}</span>${d.link
        ? `<a class="btn btn-sm btn-navy" href="${esc(d.link)}"${linkAttrs(d.link)}>${icon("download", "icon icon-sm")}${bi("Download", "डाउनलोड")}</a>`
        : `<span class="soon">${bi("Available soon", "जल्द उपलब्ध")}</span>`}</li>`).join("");
    },
    disclosure(el) {
      // each row: [label, label_hi, value, value_hi(optional)]
      el.innerHTML = `<tbody>${(S.disclosure || []).map(([k, kh, v, vh], i) =>
        `<tr><td>${i + 1}</td><th scope="row">${bi(esc(k), esc(kh))}</th><td>${bi(esc(v), vh ? esc(vh) : "")}</td></tr>`).join("")}</tbody>`;
    },
    map(el) {
      const q = S.mapQuery || (isPlaceholder(S.address) ? "" : S.address);
      el.innerHTML = q
        ? `<iframe title="School location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
        : `<div class="map-ph">${icon("pin")}<p>${bi("The map will appear here once the address is filled in.", "पता भरने के बाद यहाँ नक्शा दिखाई देगा।")}</p></div>`;
    }
  };

  function renderAll() {
    document.querySelectorAll("[data-render]").forEach((el) => {
      const fn = R[el.dataset.render];
      if (fn) fn(el, parseInt(el.dataset.limit, 10) || 0);
    });
  }

  /* ---------- optional Google Sheet (published CSV) ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
        else if (c === '"') q = false;
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(f); rows.push(row); row = []; f = "";
      } else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim().toLowerCase());
    return rows.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
  }
  function normaliseDate(s) {
    // accepts YYYY-MM-DD or DD/MM/YYYY (Indian Google Sheets default)
    const m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(String(s).trim());
    return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : s;
  }
  async function loadSheet(url, key) {
    if (!url) return false;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return false;
      const rows = parseCSV(await res.text()).map((r) => ({ ...r, date: normaliseDate(r.date || "") }));
      if (rows.length) { S[key] = rows; return true; }
    } catch (e) { console.warn("Could not load Google Sheet for", key, e); }
    return false;
  }

  /* ---------- gentle animations: blocks fade in while scrolling, numbers count up ---------- */
  const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let io = null;
  const REVEAL = ".section-head, .card, .panel, .topper, .person, .album, .steps li, .qa-tile, .fac-card, .com-card, .link-card, .rule-card, .cal-month, .ach-card, .custom-section, .fee-card, .principal-card, .info-card, .stat, .corner-item";
  function countUp(el) {
    const m = /^(\d+)(.*)$/.exec(el.textContent.trim());
    if (!m || calm) return;
    const end = +m[1], rest = m[2], t0 = performance.now(), dur = 1200;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + rest; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function reveal() {
    if (calm || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js-reveal");
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.classList.contains("stat")) en.target.querySelectorAll("strong").forEach(countUp);
      io.unobserve(en.target);
    }), { rootMargin: "0px 0px -40px 0px" });
    const vh = window.innerHeight || 800;
    document.querySelectorAll(REVEAL).forEach((el) => {
      if (el.dataset.rv) return;
      el.dataset.rv = "1";
      // already on the screen (e.g. refreshed with new data): show at once, no blinking
      if (el.getBoundingClientRect().top < vh) { if (el.classList.contains("stat") && !animatedOnce) el.querySelectorAll("strong").forEach(countUp); return; }
      el.classList.add("rv");
      const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib % 4, 3) * 70 + "ms";
      io.observe(el);
    });
    animatedOnce = true;
    setTimeout(showVisible, 1500);
  }
  let animatedOnce = false;
  // safety net: anything on the screen is always shown, even if the browser's observer is late
  function showVisible() {
    const vh = window.innerHeight || 800;
    document.querySelectorAll(".rv:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < vh) { el.classList.add("in"); if (io) io.unobserve(el); } });
  }
  let svTick = false;
  window.addEventListener("scroll", () => { if (svTick) return; svTick = true; setTimeout(() => { svTick = false; showVisible(); }, 250); }, { passive: true });
  document.addEventListener("live-data", reveal);

  /* ---------- shared with live.js (admin-panel data) ---------- */
  window.AHS = { S, R, bi, L, V, esc, fmtDate, parseDate, icon, linkAttrs, isExternal, initials, renderAll, fillValues, MONTHS, MONTHS_HI, MONTHS_HI_SHORT, getLang, reveal };

  /* ---------- start ---------- */
  renderHeader();
  renderFooter();
  fillValues();
  renderAll();
  let stored = null;
  const q = /[?&]lang=(en|hi)/.exec(location.search);
  try { stored = q ? q[1] : localStorage.getItem(LANG_KEY); } catch (e) { stored = q ? q[1] : null; }
  setLang(stored === "en" || stored === "hi" ? stored : (S.defaultLang === "en" ? "en" : "hi"));
  reveal();
  Promise.all([loadSheet(S.noticesSheetCsv, "notices"), loadSheet(S.eventsSheetCsv, "events")])
    .then((r) => { if (r.some(Boolean)) { renderAll(); reveal(); } });
})();
