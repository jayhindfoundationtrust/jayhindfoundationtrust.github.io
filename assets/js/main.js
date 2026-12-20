/* ==================================================================
   Jayhind Foundation Trust: site script
   You normally do NOT need to edit this file.
   Content lives in assets/js/content.js
   ================================================================== */
(function () {
  "use strict";
  const S = window.SITE || SITE;

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmtDate = (s) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || ""); return m ? `${+m[3]} ${MONTHS[m[2] - 1]} ${m[1]}` : esc(s); };
  const isExternal = (u) => /^https?:\/\//i.test(u || "");
  const linkAttrs = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");
  const initials = (n) => String(n || "").replace(/\[|\]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "JFT";
  const isPlaceholder = (v) => /\[[^\]]*\]/.test(v || "");
  const tel = (p) => "tel:" + String(p || "").replace(/[^\d+]/g, "");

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
    hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v4a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 5 17.5L3.5 14a1.5 1.5 0 0 1 2.6-1.5L7 14"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'
  };
  const icon = (n, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const navLink = (href, label) => `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`;

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.innerHTML = `
      <header class="site-header"><div class="container header-in">
        <a class="brand" href="index.html" aria-label="${esc(S.name)} – Home">
          <img src="assets/images/logo.svg" alt="" width="54" height="54">
          <span class="brand-text"><strong>${esc(S.name)}</strong><small>${esc(S.tagline)}</small></span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Open menu">${icon("menu")}</button>
        <nav id="main-nav" class="main-nav" aria-label="Main">
          ${navLink("index.html", "Home")}
          ${navLink("about.html", "About Us")}
          <div class="has-sub">
            <a href="activities.html"${current === "activities.html" ? ' aria-current="page"' : ""}>Activities ${icon("chevron", "icon icon-xs")}</a>
            <div class="sub">
              <a href="activities.html">All Activities</a>
              <a href="${esc(S.school.url)}"><img src="${esc(S.school.logo)}" alt="" width="22" height="26">${esc(S.school.name)}</a>
            </div>
          </div>
          ${navLink("gallery.html", "Gallery")}
          ${navLink("contact.html", "Contact")}
          <a class="btn btn-saffron nav-cta" href="contact.html#support">Support Us</a>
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
            <strong>${esc(S.name)}</strong>
            <p>${esc(S.tagline)}.</p>
            ${soc ? `<div class="social">${soc}</div>` : ""}
          </div>
          <div><h3>Explore</h3><ul>
            <li><a href="about.html">About Us</a></li><li><a href="activities.html">Activities</a></li>
            <li><a href="gallery.html">Gallery</a></li><li><a href="contact.html">Contact</a></li>
            <li><a href="contact.html#support">Support Us</a></li></ul></div>
          <div><h3>Our School</h3>
            <a class="footer-school" href="${esc(S.school.url)}"><img src="${esc(S.school.logo)}" alt="" width="40" height="48"><span>${esc(S.school.name)}<small>Visit school website →</small></span></a></div>
          <div><h3>Contact</h3><ul class="contact-lines">
            <li>${icon("pin")}<span>${esc(S.address)}</span></li>
            <li>${icon("phone")}<a href="${tel(S.phone)}">${esc(S.phone)}</a></li>
            <li>${icon("mail")}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li></ul></div>
        </div>
        <div class="footer-bottom"><div class="container">
          <span>© ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</span>
          <span>Registered charitable trust</span>
        </div></div>
      </footer>`;
  }

  function fillValues() {
    document.querySelectorAll("[data-site]").forEach((el) => {
      const v = el.dataset.site.split(".").reduce((o, k) => (o ? o[k] : ""), S);
      el.textContent = v ?? "";
    });
    document.querySelectorAll("[data-site-href]").forEach((el) => {
      const u = el.dataset.siteHref.split(".").reduce((o, k) => (o ? o[k] : ""), S) || el.dataset.fallback || "";
      if (!u) { el.hidden = true; return; }
      el.href = u;
      if (isExternal(u)) { el.target = "_blank"; el.rel = "noopener"; }
    });
    document.querySelectorAll("[data-tel]").forEach((el) => { el.href = tel(S.phone); });
    document.querySelectorAll("[data-mailto]").forEach((el) => { el.href = "mailto:" + S.email; });
    document.querySelectorAll("i[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon, "icon " + el.className); });
  }

  const R = {
    schoolfacts(el) {
      el.innerHTML = (S.school.facts || []).map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("");
    },
    activities(el, limit) {
      el.innerHTML = (S.activities || []).slice(0, limit || 999).map((a, i) => {
        const inner = `<span class="act-icon">${icon(a.icon || "heart")}</span>
          <h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>
          ${a.link ? `<span class="act-link">${i === 0 ? "Visit school website" : "Learn more"} ${icon("arrow", "icon icon-sm")}</span>` : ""}`;
        return a.link ? `<a class="activity" href="${esc(a.link)}"${linkAttrs(a.link)}>${inner}</a>` : `<div class="activity">${inner}</div>`;
      }).join("");
    },
    stats(el) {
      el.innerHTML = (S.stats || []).map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("");
    },
    trustees(el) {
      el.innerHTML = (S.trustees || []).map((t) => `
        <article class="person">
          <div class="avatar">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">` : ""}<span>${initials(t.name)}</span></div>
          <h3>${esc(t.name)}</h3><p>${esc(t.role)}</p>
        </article>`).join("");
    },
    registrations(el) {
      const rows = (S.registrations || []).filter(([, v]) => v);
      el.innerHTML = rows.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("");
    },
    donation(el) {
      const d = S.donation || {};
      const rows = [["UPI ID", d.upiId], ["Account Name", d.accountName], ["Account No.", d.accountNo], ["IFSC", d.ifsc], ["Bank", d.bank]].filter(([, v]) => v);
      el.innerHTML = (rows.length
        ? `<dl class="bank">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
        : `<p>To support our work through a donation, sponsorship or volunteering, please call or email us and we will share the details.</p>`)
        + (d.note ? `<p class="small">${esc(d.note)}</p>` : "");
    },
    gallery(el, limit) {
      el.innerHTML = (S.gallery || []).slice(0, limit || 999).map((g) => {
        const inner = `<div class="album-cover">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ""}${icon("image", "icon album-ph")}</div>
          <div class="album-body"><h3>${esc(g.title)}</h3><p>${g.date ? fmtDate(g.date) : "&nbsp;"}</p>
          <span class="album-link">${g.link ? `View photos ${icon("arrow", "icon icon-sm")}` : "Photos coming soon"}</span></div>`;
        return g.link ? `<a class="album" href="${esc(g.link)}"${linkAttrs(g.link)}>${inner}</a>` : `<div class="album">${inner}</div>`;
      }).join("");
    },
    map(el) {
      const q = S.mapQuery || (isPlaceholder(S.address) ? "" : S.address);
      el.innerHTML = q
        ? `<iframe title="Location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
        : `<div class="map-ph">${icon("pin")}<p>The map will appear here once the address<br>(or <code>mapQuery</code>) is filled in <code>content.js</code>.</p></div>`;
    }
  };

  renderHeader();
  renderFooter();
  fillValues();
  document.querySelectorAll("[data-render]").forEach((el) => {
    const fn = R[el.dataset.render];
    if (fn) fn(el, parseInt(el.dataset.limit, 10) || 0);
  });
})();
