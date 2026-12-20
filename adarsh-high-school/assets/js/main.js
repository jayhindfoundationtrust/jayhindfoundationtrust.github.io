/* ==================================================================
   Adarsh High School: site script
   You normally do NOT need to edit this file.
   Content lives in assets/js/content.js
   ================================================================== */
(function () {
  "use strict";
  const S = window.SITE || SITE;

  /* ---------- helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function parseDate(s) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || "").trim());
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], t: new Date(+m[1], +m[2] - 1, +m[3]).getTime() };
  }
  function fmtDate(s) {
    const p = parseDate(s);
    return p ? `${p.d} ${MONTHS[p.m - 1]} ${p.y}` : esc(s);
  }
  const isExternal = (u) => /^https?:\/\//i.test(u || "");
  const linkAttrs = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");
  const initials = (n) => String(n || "").replace(/\[|\]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "AHS";
  const isPlaceholder = (v) => /\[[^\]]*\]/.test(v || "");
  const tel = (p) => "tel:" + String(p || "").replace(/[^\d+]/g, "");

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
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'
  };
  const icon = (n, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  window.AHS_ICON = icon;

  /* ---------- header ---------- */
  const NAV = [
    ["index.html", "Home"],
    ["about.html", "About Us"],
    ["academics.html", "Academics"],
    ["admissions.html", "Admissions"],
    ["faculty.html", "Faculty"],
    ["notices.html", "Notices"],
    ["gallery.html", "Gallery"],
    ["contact.html", "Contact"]
  ];
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    const links = NAV.map(([href, label]) =>
      `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
    el.innerHTML = `
      <div class="topbar"><div class="container topbar-in">
        <div class="topbar-info">
          <a href="${tel(S.phone)}">${icon("phone")}${esc(S.phone)}</a>
          <a href="mailto:${esc(S.email)}">${icon("mail")}${esc(S.email)}</a>
          <span class="hide-sm">${icon("clock")}${esc(S.schoolTimings)}</span>
        </div>
        <a class="topbar-trust" href="${esc(S.trustUrl)}">A unit of ${esc(S.trustName)}</a>
      </div></div>
      <header class="site-header"><div class="container header-in">
        <a class="brand" href="index.html" aria-label="${esc(S.name)} – Home">
          <img src="assets/images/logo.svg" alt="" width="52" height="62">
          <span class="brand-text"><strong>${esc(S.name)}</strong><small>${esc(S.board)} · Estd. ${esc(S.established)}</small></span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Open menu">${icon("menu")}</button>
        <nav id="main-nav" class="main-nav" aria-label="Main">${links}
          <a class="btn btn-gold nav-cta" href="admissions.html">Apply Now</a>
        </nav>
      </div></header>`;
    const btn = el.querySelector(".nav-toggle");
    const nav = el.querySelector(".main-nav");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      btn.innerHTML = icon(open ? "close" : "menu");
    });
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
            <div><strong>${esc(S.name)}</strong><em>“${esc(S.motto)}”</em></div>
            <p>${esc(S.classes)} · ${esc(S.medium)} · ${esc(S.board)}</p>
            ${soc ? `<div class="social">${soc}</div>` : ""}
          </div>
          <div><h3>Quick Links</h3><ul>
            ${NAV.slice(1).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}
            <li><a href="disclosure.html">Mandatory Disclosure</a></li></ul></div>
          <div><h3>Contact</h3><ul class="contact-lines">
            <li>${icon("pin")}<span>${esc(S.address)}</span></li>
            <li>${icon("phone")}<a href="${tel(S.phone)}">${esc(S.phone)}</a>${S.phone2 ? `, <a href="${tel(S.phone2)}">${esc(S.phone2)}</a>` : ""}</li>
            <li>${icon("mail")}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
            <li>${icon("clock")}<span>Office: ${esc(S.officeHours)}</span></li></ul></div>
          <div><h3>Managed by</h3>
            <p>${esc(S.name)} is run by <a href="${esc(S.trustUrl)}">${esc(S.trustName)}</a>, a charitable trust working for education and community welfare.</p>
            <a class="btn btn-outline-light btn-sm" href="${esc(S.trustUrl)}">Visit Trust Website</a></div>
        </div>
        <div class="footer-bottom"><div class="container">
          <span>© ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</span>
          <span>A unit of ${esc(S.trustName)}</span>
        </div></div>
      </footer>`;
  }

  /* ---------- fill simple values: <span data-site="phone"></span> ---------- */
  function fillValues() {
    document.querySelectorAll("[data-site]").forEach((el) => { el.textContent = S[el.dataset.site] ?? ""; });
    document.querySelectorAll("[data-site-href]").forEach((el) => {
      const u = S[el.dataset.siteHref] || el.dataset.fallback || "";
      if (!u) { el.hidden = true; return; }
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
      const row = items.map((n) => `<span>${n.link ? `<a href="${esc(n.link)}"${linkAttrs(n.link)}>${esc(n.title)}</a>` : esc(n.title)}</span>`).join("");
      el.className = "ticker";
      el.innerHTML = `<div class="container ticker-in"><strong class="ticker-label">${icon("bell")}Latest</strong>
        <div class="ticker-track" aria-live="off"><div class="ticker-move">${row}${row}</div></div>
        <a class="ticker-all" href="notices.html">All notices</a></div>`;
    },
    quickinfo(el) {
      const q = [["book", "Classes", S.classes], ["board", "Board", S.board], ["lang", "Medium", S.medium], ["clock", "School Timings", S.schoolTimings]];
      el.innerHTML = q.map(([i, l, v]) => `<div class="quick-item">${icon(i)}<div><span>${l}</span><strong>${esc(v)}</strong></div></div>`).join("");
    },
    notices(el, limit) {
      const items = (S.notices || []).slice().sort((a, b) => (parseDate(b.date)?.t || 0) - (parseDate(a.date)?.t || 0)).slice(0, limit || 999);
      if (!items.length) { el.innerHTML = '<li class="empty">No notices at the moment.</li>'; return; }
      el.innerHTML = items.map((n) => {
        const t = esc(n.title);
        return `<li><time datetime="${esc(n.date)}">${fmtDate(n.date)}</time>
          <div>${n.tag ? `<span class="tag">${esc(n.tag)}</span>` : ""}${n.link ? `<a href="${esc(n.link)}"${linkAttrs(n.link)}>${t} ${icon("file", "icon icon-sm")}</a>` : `<span>${t}</span>`}</div></li>`;
      }).join("");
    },
    events(el, limit) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      let items = (S.events || []).slice().sort((a, b) => (parseDate(a.date)?.t || 0) - (parseDate(b.date)?.t || 0));
      const upcoming = items.filter((e) => (parseDate(e.date)?.t || 0) >= today.getTime());
      if (upcoming.length) items = upcoming;
      items = items.slice(0, limit || 999);
      if (!items.length) { el.innerHTML = '<li class="empty">No upcoming events.</li>'; return; }
      el.innerHTML = items.map((e) => {
        const p = parseDate(e.date);
        return `<li><div class="date-badge"><strong>${p ? p.d : ""}</strong><span>${p ? MONTHS[p.m - 1] : ""}</span></div>
          <div><h3>${esc(e.title)}</h3>${e.details ? `<p>${esc(e.details)}</p>` : ""}</div></li>`;
      }).join("");
    },
    stats(el) {
      el.innerHTML = (S.stats || []).map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("");
    },
    toppers(el) {
      el.innerHTML = (S.toppers || []).map((t) => `
        <article class="topper">
          <div class="avatar avatar-lg">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(t.name)}</span></div>
          <strong class="score">${esc(t.score)}</strong><h3>${esc(t.name)}</h3><p>${esc(t.detail)}</p>
        </article>`).join("");
    },
    faculty(el) {
      el.innerHTML = (S.faculty || []).map((f) => `
        <article class="person">
          <div class="avatar">${f.photo ? `<img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(f.name)}</span></div>
          <h3>${esc(f.name)}</h3><p class="role">${esc(f.role)}${f.subject ? ` · ${esc(f.subject)}` : ""}</p>
          ${f.qualification ? `<p class="qual">${esc(f.qualification)}</p>` : ""}
        </article>`).join("");
    },
    gallery(el, limit) {
      el.innerHTML = (S.gallery || []).slice(0, limit || 999).map((g) => {
        const inner = `<div class="album-cover">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ""}${icon("image", "icon album-ph")}</div>
          <div class="album-body"><h3>${esc(g.title)}</h3><p>${g.date ? fmtDate(g.date) : "&nbsp;"}</p>
          <span class="album-link">${g.link ? "View photos" : "Photos coming soon"}${g.link ? icon("arrow", "icon icon-sm") : ""}</span></div>`;
        return g.link ? `<a class="album" href="${esc(g.link)}"${linkAttrs(g.link)}>${inner}</a>` : `<div class="album">${inner}</div>`;
      }).join("");
    },
    downloads(el) {
      el.innerHTML = (S.downloads || []).map((d) => `<li>${icon("file")}<span>${esc(d.title)}</span>${d.link
        ? `<a class="btn btn-sm btn-navy" href="${esc(d.link)}"${linkAttrs(d.link)}>${icon("download", "icon icon-sm")}Download</a>`
        : '<span class="soon">Available soon</span>'}</li>`).join("");
    },
    disclosure(el) {
      el.innerHTML = `<tbody>${(S.disclosure || []).map(([k, v], i) => `<tr><td>${i + 1}</td><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody>`;
    },
    map(el) {
      const q = S.mapQuery || (isPlaceholder(S.address) ? "" : S.address);
      el.innerHTML = q
        ? `<iframe title="School location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
        : `<div class="map-ph">${icon("pin")}<p>The map will appear here once the school address<br>(or <code>mapQuery</code>) is filled in <code>content.js</code>.</p></div>`;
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

  /* ---------- start ---------- */
  renderHeader();
  renderFooter();
  fillValues();
  renderAll();
  Promise.all([loadSheet(S.noticesSheetCsv, "notices"), loadSheet(S.eventsSheetCsv, "events")])
    .then((r) => { if (r.some(Boolean)) renderAll(); });
})();
