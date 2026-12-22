/* ==================================================================
   live.js: connects the website to the Admin Panel (Google Sheets).
   Used by BOTH the trust and the school website. You do not need to
   edit this file. The connection links are in assets/js/config.js.

   • Loads notices, events, exams, downloads, gallery, sections and
     fees that the staff enter in the Admin Panel.
   • Shows saved data instantly, then refreshes it in the background.
   • If the Admin Panel is not set up (or offline), the website simply
     uses the content in content.js, so nothing breaks.
   ================================================================== */
(function () {
  "use strict";
  const A = window.AHS;
  if (!A) return;
  const { S, R, bi, L, esc, fmtDate, linkAttrs, MONTHS, MONTHS_HI } = A;
  // own small icon set, so this file works the same on both websites
  const IC = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    bus: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 10h16M8 17v3M16 17v3"/><circle cx="8" cy="13.5" r=".8"/><circle cx="16" cy="13.5" r=".8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shirt: '<path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
    check: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    bed: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 17H6"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3.5"/>',
    plus: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19 13 11"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    grad: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>'
  };
  const icon = (n, cls) => `<svg class="${cls || "icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;
  const CFG = window.SITE_CONFIG || {};
  const API = (CFG.apiUrl || "").trim();
  const SITE_KEY = S.siteKey || "school";
  const CACHE_KEY = "jh-live-v1";
  const live = { loaded: false, data: null };

  const ymd = (s) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : 0; };
  const forThisSite = (x) => !x.site || x.site === "both" || x.site === SITE_KEY;
  const thumb = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w || 800}`;
  const money = (n) => (n < 0 ? "−" : "") + "₹" + Math.abs(Number(n) || 0).toLocaleString("en-IN");
  const ymText = (m) => { const p = String(m || "").split("-"); return p.length >= 2 ? bi(`${MONTHS[p[1] - 1]} ${p[0]}`, `${MONTHS_HI[p[1] - 1]} ${p[0]}`) : esc(m); };
  // simple text → HTML: blank line = new paragraph, "- " = bullet, links become clickable
  function richText(t) {
    const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    return String(t || "").trim().split(/\n\s*\n/).map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) return "<ul>" + lines.map((l) => `<li>${linkify(l.replace(/^\s*[-•*]\s+/, ""))}</li>`).join("") + "</ul>";
      return `<p>${lines.map(linkify).join("<br>")}</p>`;
    }).join("");
  }
  const LT = (o, k) => bi(richText(o[k]), o[k + "_hi"] ? richText(o[k + "_hi"]) : "");

  /* ---------- merge Admin Panel data into SITE ---------- */
  function apply(d) {
    if (!d || !d.ok) return;
    live.data = d; live.loaded = true;
    const pick = (arr) => (arr || []).filter(forThisSite);
    const notices = pick(d.notices), events = pick(d.events), downloads = pick(d.downloads), albums = pick(d.albums);
    if (notices.length) S.notices = notices.sort((a, b) => ymd(b.date) - ymd(a.date));
    if (events.length) S.events = events;
    if (downloads.length) S.downloads = downloads.sort((a, b) => ymd(b.date) - ymd(a.date));
    if (albums.length) S.gallery = albums.map((a) => ({ title: a.title, title_hi: a.title_hi, date: a.date, cover: a.cover ? thumb(a.cover, 700) : "", link: a.link, album: a }));
    S.exams = d.exams || [];
    S.sections = pick(d.sections);
    S.fees = d.fees;
    const st = d.settings || {};
    if (SITE_KEY === "school") {
      if (st.admissionFormUrl) S.admissionFormUrl = st.admissionFormUrl;
      if (typeof st.admissionsOpen === "boolean") S.admissionsOpen = st.admissionsOpen;
      if (st.admissionsText) { S.admissionsText = st.admissionsText; S.admissionsText_hi = st.admissionsText_hi; }
      S.feeNote = st.feeNote; S.feeNote_hi = st.feeNote_hi; S.hostelNote = st.hostelNote; S.hostelNote_hi = st.hostelNote_hi;
      if (st.feeDisclaimer) { S.feeDisclaimer = st.feeDisclaimer; S.feeDisclaimer_hi = st.feeDisclaimer_hi; }
      if (typeof st.tickerOn === "boolean") S.tickerOn = st.tickerOn;
      // academic pages: the Admin Panel list replaces the starter content (defaults.js) once that tab exists
      ["calendar", "facilities", "corner", "links", "rules", "faq", "committees", "achievements"].forEach((k) => { if (Array.isArray(d[k])) S[k] = d[k]; });
      if (Array.isArray(d.ticker)) S.tickerItems = d.ticker;
    }
  }

  const todayStr = (() => { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); })();
  const linkTo = (u) => (u ? ` href="${esc(u)}"${linkAttrs(u)}` : "");
  const empty = (en, hi, ic) => `<p class="live-empty">${icon(ic || "info")}${bi(en, hi)}</p>`;
  const byOrderThenDate = (a, b) => ymd(b.date) - ymd(a.date);

  /* ---------- new renderers ---------- */

  // gallery: albums from the Admin Panel open in a lightbox on the page
  const baseGallery = R.gallery;
  R.gallery = function (el, limit) {
    baseGallery(el, limit);
    const items = (S.gallery || []).slice(0, limit || 999);
    el.querySelectorAll(".album").forEach((card, i) => {
      const g = items[i];
      if (!g || !g.album || !g.album.photos || !g.album.photos.length) return;
      card.addEventListener("click", (e) => { e.preventDefault(); openLightbox(g.album, 0); });
      const p = card.querySelector(".album-body p");
      if (p) p.innerHTML += ` · ${g.album.photos.length} ${bi("photos", "फोटो")}`;
    });
  };

  // exam date sheet, grouped by exam, filter by class
  R.examsheet = function (el) {
    const rows = (S.exams || []).slice();
    if (!rows.length) {
      el.innerHTML = `<p class="live-empty">${icon("calendar")}${bi("The exam date sheet will be published here.", "परीक्षा कार्यक्रम यहाँ प्रकाशित किया जाएगा।")}</p>`;
      return;
    }
    const classes = Array.from(new Set(rows.map((r) => r.class))).sort((a, b) => (a === "All" ? -1 : b === "All" ? 1 : a - b));
    const exams = Array.from(new Set(rows.map((r) => r.exam)));
    el.innerHTML = `<div class="exam-filter"><label>${bi("Show class", "कक्षा चुनें")}
        <select class="exam-class"><option value="">${esc(A.getLang() === "hi" ? "सभी कक्षाएँ" : "All classes")}</option>${classes.filter((c) => c !== "All").map((c) => `<option value="${esc(c)}">${A.getLang() === "hi" ? "कक्षा " : "Class "}${esc(c)}</option>`).join("")}</select></label></div>
      <div class="exam-body"></div>`;
    const body = el.querySelector(".exam-body");
    const draw = (cls) => {
      body.innerHTML = exams.map((ex) => {
        const list = rows.filter((r) => r.exam === ex && (!cls || r.class === cls || r.class === "All")).sort((a, b) => ymd(a.date) - ymd(b.date) || (+a.class || 0) - (+b.class || 0));
        if (!list.length) return "";
        const h = list[0];
        return `<div class="exam-block"><h3>${L(h, "exam")}</h3><div class="table-wrap"><table class="data-table exam-table">
          <thead><tr><th>${bi("Date", "तारीख")}</th><th>${bi("Day", "दिन")}</th><th>${bi("Class", "कक्षा")}</th><th>${bi("Subject", "विषय")}</th><th>${bi("Time", "समय")}</th></tr></thead><tbody>
          ${list.map((r) => { const t = ymd(r.date); const d = t ? new Date(t) : null;
            return `<tr><td>${fmtDate(r.date)}</td><td>${d ? bi(d.toLocaleDateString("en-IN", { weekday: "long" }), d.toLocaleDateString("hi-IN", { weekday: "long" })) : ""}</td>
              <td>${r.class === "All" ? bi("All", "सभी") : esc(r.class)}</td><td>${L(r, "subject")}</td><td>${esc(r.time)}</td></tr>`; }).join("")}
          </tbody></table></div></div>`;
      }).join("") || `<p class="live-empty">${bi("No papers for this class.", "इस कक्षा के लिए कोई प्रश्नपत्र नहीं।")}</p>`;
    };
    el.querySelector(".exam-class").addEventListener("change", (e) => draw(e.target.value));
    draw("");
  };

  // custom sections on the home page
  function sectionHtml(s, full) {
    const btn = s.buttonText && s.buttonLink ? `<p><a class="btn btn-gold btn-primary" href="${esc(s.buttonLink)}"${linkAttrs(s.buttonLink)}>${L(s, "buttonText")}</a></p>` : "";
    const img = s.image ? `<div class="cs-img"><img src="${thumb(s.image, 1200)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";
    return `<article class="custom-section${img ? " has-img" : ""}${full ? " full" : ""}">${img}<div class="cs-text">${full ? "" : `<h2>${L(s, "title")}</h2>`}${LT(s, "body")}${btn}
      ${!full && (s.placement === "both") ? `<p><a class="cs-more" href="page.html?s=${encodeURIComponent(s.slug)}">${bi("Read more", "और पढ़ें")} ${icon("arrow", "icon icon-sm")}</a></p>` : ""}</div></article>`;
  }
  R.sections = function (el) {
    const list = (S.sections || []).filter((s) => s.placement === "home" || s.placement === "both");
    const wrap = el.closest("[data-sections-wrap]") || el;
    wrap.hidden = !list.length;
    el.innerHTML = list.map((s) => sectionHtml(s, false)).join("");
  };
  // links to separate pages in the footer
  R.footerpages = function (el) {
    const list = (S.sections || []).filter((s) => s.placement === "page" || s.placement === "both");
    el.outerHTML = `<span data-render="footerpages" style="display:contents">${list.map((s) => `<li><a href="page.html?s=${encodeURIComponent(s.slug)}">${L(s, "title")}</a></li>`).join("")}</span>`;
  };
  // page.html?s=slug
  R.page = function (el) {
    const slug = (/[?&]s=([^&]+)/.exec(location.search) || [])[1];
    const s = (S.sections || []).filter((x) => x.slug === decodeURIComponent(slug || ""))[0];
    const h = document.querySelector("[data-page-title]");
    if (!s) {
      if (h) h.innerHTML = bi("Page", "पेज");
      el.innerHTML = live.loaded || !API ? `<p class="live-empty">${bi("This page is not available.", "यह पेज उपलब्ध नहीं है।")} <a href="index.html">${bi("Go to home page", "मुख्य पृष्ठ पर जाएँ")}</a></p>`
        : `<p class="live-empty">${bi("Loading…", "लोड हो रहा है…")}</p>`;
      return;
    }
    if (h) h.innerHTML = L(s, "title");
    document.title = (s.title || "") + " | " + (S.name || "");
    el.innerHTML = sectionHtml(s, true);
  };
  // "Admin login" link in the footer (only if set up)
  R.adminlink = function (el) {
    el.innerHTML = CFG.adminUrl ? ` · <a href="${esc(CFG.adminUrl)}" target="_blank" rel="noopener nofollow">${bi("Staff login", "स्टाफ़ लॉगिन")}</a>` : "";
  };
  // Online admission: verify email with a code (OTP), then open the Google Form
  R.applyform = function (el) {
    if (el.dataset.ready) return;                 // never reset while a parent is in the middle
    if (!API) {
      el.innerHTML = `<div class="live-empty">${icon("file")}<p>${bi("The online admission form will be available here soon. Meanwhile, please visit the school office.",
        "ऑनलाइन प्रवेश फ़ॉर्म जल्द ही यहाँ उपलब्ध होगा। तब तक कृपया विद्यालय कार्यालय आएँ।")}</p></div>`;
      return;
    }
    if (live.loaded && S.admissionsOpen === false) {
      el.innerHTML = `<div class="live-empty">${icon("info")}<p>${bi("Online admissions are closed at the moment. Please check the notice board for the next admission dates.",
        "अभी ऑनलाइन प्रवेश बंद हैं। अगली प्रवेश तिथियों के लिए सूचना पट्ट देखें।")}</p></div>`;
      return;
    }
    el.dataset.ready = "1";
    el.innerHTML = `<div class="apply-card">
      <ol class="apply-steps">
        <li class="on" data-s="1"><b class="n">1</b>${bi("Your email", "आपका ईमेल")}</li>
        <li data-s="2"><b class="n">2</b>${bi("Enter code", "कोड डालें")}</li>
        <li data-s="3"><b class="n">3</b>${bi("Fill the form", "फ़ॉर्म भरें")}</li>
      </ol>
      <form class="apply-step s1">
        <label>${bi("Parent's email address", "अभिभावक का ईमेल पता")}
          <input type="email" name="email" required autocomplete="email" placeholder="name@gmail.com"></label>
        <button class="btn btn-gold" type="submit">${bi("Send code", "कोड भेजें")}</button>
        <p class="fee-help">${bi("We will email you a 6-digit code to confirm that this email is yours.", "हम आपको 6 अंकों का कोड ईमेल करेंगे, जिससे पुष्टि होगी कि यह ईमेल आपका है।")}</p>
      </form>
      <form class="apply-step s2" hidden>
        <p class="sent-to"></p>
        <label>${bi("6-digit code from the email", "ईमेल में आया 6 अंकों का कोड")}
          <input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="123456"></label>
        <button class="btn btn-gold" type="submit">${bi("Verify", "सत्यापित करें")}</button>
        <p class="fee-help">${bi("Did not get it? Check the Spam folder, or", "कोड नहीं मिला? स्पैम फ़ोल्डर देखें, या")} <a href="#" class="change-email">${bi("use another email", "दूसरा ईमेल डालें")}</a>.</p>
      </form>
      <div class="apply-step s3" hidden>
        <p class="verified">${icon("info")}<span></span></p>
        <a class="btn btn-navy btn-lg open-form" target="_blank" rel="noopener" href="#">${bi("Open Admission Form", "प्रवेश फ़ॉर्म खोलें")} ${icon("arrow", "icon icon-sm")}</a>
        <p class="fee-help">${bi("The form opens in a new tab with your email already filled in. Choose the class first; then fill the student, parent and facility details.",
          "फ़ॉर्म नए टैब में खुलेगा, जिसमें आपका ईमेल पहले से भरा होगा। पहले कक्षा चुनें, फिर विद्यार्थी, अभिभावक एवं सुविधाओं की जानकारी भरें।")}</p>
      </div>
      <p class="apply-msg" aria-live="polite"></p>
    </div>`;
    const f1 = el.querySelector(".s1"), f2 = el.querySelector(".s2"), s3 = el.querySelector(".s3"), msg = el.querySelector(".apply-msg");
    let email = "";
    const step = (n) => {
      [f1, f2, s3].forEach((x, i) => { x.hidden = i !== n - 1; });
      el.querySelectorAll(".apply-steps li").forEach((li) => li.classList.toggle("on", +li.dataset.s <= n));
      msg.innerHTML = "";
    };
    const say = (en, hi, bad) => { msg.className = "apply-msg" + (bad ? " error" : ""); msg.innerHTML = bi(en, hi); };
    const ERR = {
      bad_email: ["Please enter a correct email address.", "कृपया सही ईमेल पता लिखें।"],
      closed: ["Online admissions are closed at the moment.", "अभी ऑनलाइन प्रवेश बंद हैं।"],
      too_many: ["Too many tries. Please wait for an hour and try again.", "बहुत अधिक प्रयास। एक घंटे बाद पुनः प्रयास करें।"],
      quota: ["Too many requests today. Please try again tomorrow or visit the school office.", "आज बहुत अधिक अनुरोध हुए। कल पुनः प्रयास करें या विद्यालय कार्यालय आएँ।"],
      wrong_code: ["This code is not correct. Please check the email and try again.", "कोड सही नहीं है। ईमेल देखकर पुनः प्रयास करें।"],
      expired: ["The code has expired. Please ask for a new code.", "कोड की समय-सीमा समाप्त हो गई। नया कोड मँगाएँ।"],
      net: ["Could not connect to the school server. Please try again.", "विद्यालय सर्वर से कनेक्ट नहीं हो सका। पुनः प्रयास करें।"],
      unknown_action: ["Online verification is not ready yet. Please try again later.", "ऑनलाइन सत्यापन अभी तैयार नहीं है। कृपया बाद में प्रयास करें।"]
    };
    const post = async (body) => {
      try {
        const r0 = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
        const j = await r0.json();
        if (j && j.error === "unknown_action") console.warn("The 'Website data' deployment runs old code. Apps Script → Deploy → Manage deployments → Edit → Version: New version → Deploy.");
        return j;
      } catch (e) { return { ok: false, error: "net" }; }
    };
    const showDone = (d) => {
      el.querySelector(".open-form").href = d.url;
      el.querySelector(".verified span").innerHTML = bi(`Email verified: <strong>${esc(d.email)}</strong>`, `ईमेल सत्यापित: <strong>${esc(d.email)}</strong>`);
      step(3);
    };
    // every visit (and every page refresh) starts again with email verification
    try { sessionStorage.removeItem("jh-apply"); } catch (e) { /* ignore */ }
    el.querySelector(".open-form").addEventListener("click", () => {
      // the form opens in a new tab; this page goes back to step 1 for a new application
      setTimeout(() => {
        email = ""; f1.reset(); f2.reset();
        el.querySelector(".open-form").href = "#";
        step(1);
        say("The admission form has opened in a new tab. To apply for another child, verify the email again.",
            "प्रवेश फ़ॉर्म नए टैब में खुल गया है। दूसरे बच्चे के आवेदन के लिए ईमेल फिर से सत्यापित करें।");
      }, 400);
    });

    f1.addEventListener("submit", async (e) => {
      e.preventDefault();
      email = f1.email.value.trim().toLowerCase();
      const b = f1.querySelector("button"); b.disabled = true; say("Sending code…", "कोड भेजा जा रहा है…");
      const r = await post({ action: "otp_send", email });
      b.disabled = false;
      if (!r.ok) { const m = ERR[r.error] || ERR.net; say(m[0], m[1], true); return; }
      step(2);
      el.querySelector(".sent-to").innerHTML = bi(`We have sent a 6-digit code to <strong>${esc(email)}</strong>. It is valid for 10 minutes.`, `हमने <strong>${esc(email)}</strong> पर 6 अंकों का कोड भेजा है। यह 10 मिनट तक मान्य है।`);
      f2.code.value = ""; f2.code.focus();
    });
    f2.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = f2.querySelector("button"); b.disabled = true; say("Checking…", "जाँच हो रही है…");
      const r = await post({ action: "otp_verify", email, code: f2.code.value.trim() });
      b.disabled = false;
      if (!r.ok) { const m = ERR[r.error] || ERR.net; say(m[0], m[1], true); if (r.error === "expired" || r.error === "too_many") step(1); return; }
      showDone({ email, url: r.url });
    });
    el.querySelector(".change-email").addEventListener("click", (e) => { e.preventDefault(); step(1); f1.email.focus(); });
    // coming back with the browser's Back button also starts again
    window.addEventListener("pageshow", (e) => { if (e.persisted) { email = ""; f1.reset(); f2.reset(); el.querySelector(".open-form").href = "#"; step(1); } });
  };

  /* ---------- news bar (top of every page) ---------- */
  const baseTicker = R.ticker;
  R.ticker = function (el) {
    if (S.tickerOn === false) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    const items = (S.tickerItems || []).filter((t) => (t.text || t.text_hi) && (!t.until || t.until >= todayStr));
    if (!items.length) { baseTicker(el); return; }      // nothing added in the Admin Panel: latest notices
    const row = items.map((t) => `<span>${t.link ? `<a href="${esc(t.link)}"${linkAttrs(t.link)}>${L(t, "text")}</a>` : L(t, "text")}</span>`).join("");
    el.className = "ticker";
    el.innerHTML = `<div class="container ticker-in"><strong class="ticker-label">${icon("info")}${bi("Latest", "नवीनतम")}</strong>
      <div class="ticker-track" aria-live="off"><div class="ticker-move">${row}${row}</div></div>
      <a class="ticker-all" href="notices.html">${bi("All notices", "सभी सूचनाएँ")}</a></div>`;
  };

  /* ---------- academic calendar ---------- */
  const CAL_TYPES = {
    holiday: ["Holiday", "अवकाश"], vacation: ["Vacation", "दीर्घावकाश"], exam: ["Exam", "परीक्षा"],
    ptm: ["PTM", "अभिभावक बैठक"], event: ["Event", "कार्यक्रम"], activity: ["Activity", "गतिविधि"], other: ["Other", "अन्य"]
  };
  const calType = (t) => (CAL_TYPES[t] ? t : "other");
  const dObj = (s) => { const t = ymd(s); return t ? new Date(t) : null; };
  const dShort = (s) => { const d = dObj(s); return d ? bi(`${d.getDate()} ${MONTHS[d.getMonth()]}`, `${d.getDate()} ${A.MONTHS_HI_SHORT ? A.MONTHS_HI_SHORT[d.getMonth()] : MONTHS_HI[d.getMonth()]}`) : ""; };
  const weekday = (s) => { const d = dObj(s); return d ? bi(d.toLocaleDateString("en-IN", { weekday: "short" }), d.toLocaleDateString("hi-IN", { weekday: "short" })) : ""; };
  // calendar entries + school events + one entry per exam (first to last paper)
  function calItems() {
    const out = (S.calendar || []).map((c) => Object.assign({}, c, { type: calType(c.type) }));
    (S.events || []).filter(forThisSite).forEach((e) => { if (e.date) out.push({ date: e.date, title: e.title, title_hi: e.title_hi, details: e.details, details_hi: e.details_hi, type: "event" }); });
    const ex = {};
    (S.exams || []).forEach((r) => { if (!r.date) return; const k = r.exam; ex[k] = ex[k] || { title: r.exam, title_hi: r.exam_hi, date: r.date, endDate: r.date, type: "exam", link: "notices.html#exams" };
      if (r.date < ex[k].date) ex[k].date = r.date; if (r.date > ex[k].endDate) ex[k].endDate = r.date; });
    Object.keys(ex).forEach((k) => { if (ex[k].endDate === ex[k].date) ex[k].endDate = ""; out.push(ex[k]); });
    return out.filter((c) => ymd(c.date)).sort((a, b) => ymd(a.date) - ymd(b.date));
  }
  const calEnd = (c) => (c.endDate && ymd(c.endDate) > ymd(c.date) ? c.endDate : c.date);
  function calRow(c) {
    const d = dObj(c.date), range = calEnd(c) !== c.date;
    const days = range ? Math.round((ymd(c.endDate) - ymd(c.date)) / 864e5) + 1 : 0;
    const past = calEnd(c) < todayStr, now = c.date <= todayStr && calEnd(c) >= todayStr;
    const T = CAL_TYPES[c.type];
    return `<li class="cal-item t-${c.type}${past ? " past" : ""}${now ? " now" : ""}">
      <div class="cal-date"><strong>${d.getDate()}</strong><span>${weekday(c.date)}</span></div>
      <div class="cal-body"><h4>${c.link ? `<a href="${esc(c.link)}">${L(c, "title")}</a>` : L(c, "title")}</h4>
        <p class="cal-meta"><span class="cal-chip">${bi(T[0], T[1])}</span>${range ? `${dShort(c.date)} – ${dShort(c.endDate)} · ${days} ${bi("days", "दिन")}` : ""}${now ? ` <span class="cal-today">${bi("Today", "आज")}</span>` : ""}</p>
        ${c.details ? `<p class="cal-details">${L(c, "details")}</p>` : ""}</div></li>`;
  }
  R.calendar = function (el) {
    const all = calItems();
    if (!all.length) { el.innerHTML = empty("The academic calendar will be published here.", "शैक्षणिक कैलेंडर यहाँ प्रकाशित किया जाएगा।", "calendar"); return; }
    const filters = [["all", "All", "सभी"], ["holiday", "Holidays", "अवकाश"], ["exam", "Exams", "परीक्षाएँ"], ["event", "Events", "कार्यक्रम"], ["ptm", "PTM", "अभिभावक बैठक"]];
    const sel = el.dataset.f || "all";
    const pdf = S.academicCalendarUrl ? `<a class="btn btn-sm btn-outline" href="${esc(S.academicCalendarUrl)}" target="_blank" rel="noopener">${icon("download", "icon icon-sm")}${bi("Calendar PDF", "कैलेंडर PDF")}</a>` : "";
    el.innerHTML = `<div class="cal-tools"><div class="chips" role="tablist">${filters.map(([k, en, hi]) => `<button type="button" class="chip-btn${k === sel ? " on" : ""}" data-f="${k}" aria-pressed="${k === sel}">${bi(en, hi)}</button>`).join("")}</div>
        <div class="cal-legend">${["holiday", "exam", "event", "ptm"].map((k) => `<span class="lg t-${k}">${bi(CAL_TYPES[k][0], CAL_TYPES[k][1])}</span>`).join("")}${pdf}</div></div>
      <div class="cal-months"></div>`;
    const box = el.querySelector(".cal-months");
    const draw = (f) => {
      const list = all.filter((c) => f === "all" || c.type === f || (f === "holiday" && c.type === "vacation"));
      const months = {};
      list.forEach((c) => { const k = c.date.slice(0, 7); (months[k] = months[k] || []).push(c); });
      const keys = Object.keys(months).sort();
      const thisMonth = todayStr.slice(0, 7);
      box.innerHTML = keys.length ? keys.map((k) => `<section class="cal-month${k === thisMonth ? " current" : ""}${k < thisMonth ? " past" : ""}" id="m-${k}">
          <h3>${ymText(k)}${k === thisMonth ? ` <span class="cal-today">${bi("This month", "इस माह")}</span>` : ""}</h3>
          <ul class="cal-list">${months[k].map(calRow).join("")}</ul></section>`).join("")
        : empty("Nothing in this category yet.", "इस श्रेणी में अभी कुछ नहीं है।", "calendar");
      if (A.reveal) A.reveal();
    };
    el.querySelectorAll(".chip-btn").forEach((b) => b.addEventListener("click", () => {
      el.dataset.f = b.dataset.f;
      el.querySelectorAll(".chip-btn").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      draw(b.dataset.f);
    }));
    draw(sel);
    // open at the current month the first time
    if (!el.dataset.scrolled) { el.dataset.scrolled = "1"; const cur = box.querySelector(".cal-month.current"); if (cur && location.hash === "") setTimeout(() => cur.scrollIntoView({ block: "start", behavior: "smooth" }), 300); }
  };
  R.holidays = function (el) {
    const list = calItems().filter((c) => c.type === "holiday" || c.type === "vacation");
    if (!list.length) { el.innerHTML = empty("The holiday list will be published here.", "अवकाश सूची यहाँ प्रकाशित की जाएगी।", "calendar"); return; }
    el.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>${bi("Date", "तिथि")}</th><th>${bi("Day", "दिन")}</th><th>${bi("Holiday", "अवकाश")}</th><th class="num">${bi("Days", "दिन")}</th></tr></thead><tbody>
      ${list.map((c) => { const range = calEnd(c) !== c.date; const days = range ? Math.round((ymd(c.endDate) - ymd(c.date)) / 864e5) + 1 : 1;
        return `<tr class="${calEnd(c) < todayStr ? "past" : ""}"><td>${fmtDate(c.date)}${range ? " – " + fmtDate(c.endDate) : ""}</td><td>${weekday(c.date)}</td><td>${L(c, "title")}</td><td class="num">${days}</td></tr>`; }).join("")}
      </tbody></table></div>`;
  };
  // home page: what is coming up
  R.upcoming = function (el, limit) {
    const list = calItems().filter((c) => calEnd(c) >= todayStr).slice(0, limit || 5);
    if (!list.length) { R.events(el, limit); return; }
    el.innerHTML = list.map((c) => { const d = dObj(c.date), T = CAL_TYPES[c.type];
      return `<li><div class="date-badge t-${c.type}"><strong>${d.getDate()}</strong><span>${bi(MONTHS[d.getMonth()], (A.MONTHS_HI_SHORT || MONTHS_HI)[d.getMonth()])}</span></div>
        <div><h3>${L(c, "title")}</h3><p><span class="cal-chip t-${c.type}">${bi(T[0], T[1])}</span>${calEnd(c) !== c.date ? ` ${bi("till", "तक")} ${dShort(c.endDate)}` : ""}${c.details ? " · " + L(c, "details") : ""}</p></div></li>`; }).join("");
  };

  /* ---------- facilities ---------- */
  R.facilities = function (el, limit) {
    const list = (S.facilities || []).slice(0, limit || 999);
    if (!list.length) { el.innerHTML = empty("Details of our facilities will be published here.", "सुविधाओं का विवरण यहाँ प्रकाशित किया जाएगा।"); return; }
    el.innerHTML = list.map((f) => `<article class="fac-card${f.image ? " has-img" : ""}">
        <div class="fac-media">${f.image ? `<img src="${thumb(f.image, 900)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="fac-ic">${icon(IC[f.icon] ? f.icon : "star")}</span></div>
        <div class="fac-body"><h3>${L(f, "title")}</h3>${LT(f, "body")}</div></article>`).join("");
  };

  /* ---------- student corner (class-wise) ---------- */
  const CORNER_TYPES = [["homework", "Homework", "गृहकार्य", "pencil"], ["timetable", "Timetable", "समय-सारिणी", "table"], ["syllabus", "Syllabus", "पाठ्यक्रम", "list"],
    ["books", "Book List", "पुस्तक सूची", "book"], ["material", "Study Material", "अध्ययन सामग्री", "file"], ["other", "Other", "अन्य", "info"]];
  const cornerType = (t) => CORNER_TYPES.filter((x) => x[0] === t)[0] || CORNER_TYPES[5];
  R.corner = function (el) {
    const all = (S.corner || []).slice();
    let cls = el.dataset.cls; if (cls === undefined) { try { cls = localStorage.getItem("jh-class") || ""; } catch (e) { cls = ""; } }
    let typ = el.dataset.typ || "";
    const classes = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
    el.innerHTML = `<div class="corner-tools">
        <div class="corner-classes"><span class="lbl">${bi("Class", "कक्षा")}</span>${classes.map((c) => `<button type="button" class="cls-btn" data-c="${c}">${c}</button>`).join("")}<button type="button" class="cls-btn all" data-c="">${bi("All", "सभी")}</button></div>
        <div class="chips">${[["", "Everything", "सभी"]].concat(CORNER_TYPES.slice(0, 5)).map(([k, en, hi]) => `<button type="button" class="chip-btn" data-t="${k}">${bi(en, hi)}</button>`).join("")}</div>
      </div><div class="corner-list"></div>`;
    const box = el.querySelector(".corner-list");
    const draw = () => {
      el.dataset.cls = cls; el.dataset.typ = typ;
      el.querySelectorAll(".cls-btn").forEach((b) => b.classList.toggle("on", b.dataset.c === cls));
      el.querySelectorAll(".chip-btn").forEach((b) => b.classList.toggle("on", b.dataset.t === typ));
      const list = all.filter((x) => (!cls || x.class === cls || x.class === "All" || !x.class) && (!typ || x.type === typ || (typ === "material" && !CORNER_TYPES.some((t) => t[0] === x.type))))
        .sort((a, b) => (a.type === "homework" ? 0 : 1) - (b.type === "homework" ? 0 : 1) || byOrderThenDate(a, b));
      box.innerHTML = list.length ? list.map((x) => {
        const T = cornerType(x.type);
        const due = x.dueDate ? (x.dueDate < todayStr ? "over" : x.dueDate === todayStr ? "today" : "soon") : "";
        return `<article class="corner-item t-${T[0]}"><span class="ci-ic">${icon(T[3])}</span><div class="ci-body">
          <p class="ci-meta"><span class="cal-chip">${bi(T[1], T[2])}</span>${x.class && x.class !== "All" ? `<span>${bi("Class", "कक्षा")} ${esc(x.class)}</span>` : `<span>${bi("All classes", "सभी कक्षाएँ")}</span>`}${x.subject ? `<span>${L(x, "subject")}</span>` : ""}${x.date ? `<span>${fmtDate(x.date)}</span>` : ""}</p>
          <h3>${L(x, "title")}</h3>${x.details ? LT(x, "details") : ""}
          ${due ? `<p class="ci-due ${due}">${icon("clock", "icon icon-sm")}${due === "over" ? bi("Was due on", "जमा करने की तिथि थी") : due === "today" ? bi("Due today", "आज जमा करें") : bi("Submit by", "जमा करने की तिथि")} ${fmtDate(x.dueDate)}</p>` : ""}</div>
          ${x.link ? `<a class="btn btn-sm btn-navy"${linkTo(x.link)}>${icon(/drive\.google|\.pdf|\.xlsx?|\.docx?/i.test(x.link) ? "download" : "external", "icon icon-sm")}${bi("Open", "खोलें")}</a>` : ""}</article>`;
      }).join("") : empty(cls ? `Nothing posted for Class ${cls} yet.` : "Nothing posted yet.", cls ? `कक्षा ${cls} के लिए अभी कुछ नहीं डाला गया है।` : "अभी कुछ नहीं डाला गया है।", "book");
      if (A.reveal) A.reveal();
    };
    el.querySelectorAll(".cls-btn").forEach((b) => b.addEventListener("click", () => { cls = b.dataset.c; try { localStorage.setItem("jh-class", cls); } catch (e) { /* ignore */ } draw(); }));
    el.querySelectorAll(".chip-btn").forEach((b) => b.addEventListener("click", () => { typ = b.dataset.t; draw(); }));
    draw();
  };

  /* ---------- important links ---------- */
  R.links = function (el) {
    const list = (S.links || []).filter((x) => x.url);
    if (!list.length) { el.innerHTML = empty("Important links will be published here.", "महत्वपूर्ण लिंक यहाँ प्रकाशित किए जाएँगे।"); return; }
    const cats = Array.from(new Set(list.map((x) => x.category || "Other")));
    const CAT_HI = { "Board & Results": "बोर्ड एवं परिणाम", Scholarships: "छात्रवृत्ति", "Free e-books & learning": "निःशुल्क ई-पुस्तकें एवं अध्ययन", "Student services": "विद्यार्थी सेवाएँ", Other: "अन्य" };
    const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
    el.innerHTML = cats.map((c) => `<div class="link-group"><h2 class="group-title">${bi(esc(c), esc(CAT_HI[c] || c))}</h2><div class="link-grid">
      ${list.filter((x) => (x.category || "Other") === c).map((x) => `<a class="link-card" href="${esc(x.url)}" target="_blank" rel="noopener">
        <span class="lc-ic">${icon("external")}</span><span class="lc-body"><strong>${L(x, "title")}</strong>${x.details ? `<span>${L(x, "details")}</span>` : ""}<small>${esc(host(x.url))}</small></span></a>`).join("")}
      </div></div>`).join("");
  };

  /* ---------- rules & uniform ---------- */
  const RULE_CATS = { timings: ["School Timings", "विद्यालय का समय", "clock"], uniform: ["Uniform", "गणवेश", "shirt"], attendance: ["Attendance", "उपस्थिति", "check"],
    conduct: ["Code of Conduct", "आचार संहिता", "shield"], parents: ["For Parents", "अभिभावकों हेतु", "users"], hostel: ["Hostel", "छात्रावास", "bed"], transport: ["Transport", "वाहन", "bus"], other: ["Other", "अन्य", "info"] };
  R.rules = function (el) {
    const list = S.rules || [];
    if (!list.length) { el.innerHTML = empty("School rules will be published here.", "विद्यालय के नियम यहाँ प्रकाशित किए जाएँगे।"); return; }
    const cat = (r) => (RULE_CATS[r.category] ? r.category : "other");
    const used = Object.keys(RULE_CATS).filter((k) => list.some((r) => cat(r) === k));
    el.innerHTML = `<nav class="chips rule-nav">${used.map((k) => `<a class="chip-btn" href="#r-${k}">${icon(RULE_CATS[k][2], "icon icon-sm")}${bi(RULE_CATS[k][0], RULE_CATS[k][1])}</a>`).join("")}</nav>
      <div class="rule-grid">${used.map((k) => list.filter((r) => cat(r) === k).map((r, i) => `<article class="rule-card"${i === 0 ? ` id="r-${k}"` : ""}>
        <div class="rule-head"><span class="rule-ic">${icon(RULE_CATS[k][2])}</span><div><small>${bi(RULE_CATS[k][0], RULE_CATS[k][1])}</small><h3>${L(r, "title")}</h3></div></div>
        <div class="rule-body">${LT(r, "body")}</div></article>`).join("")).join("")}</div>`;
  };

  /* ---------- FAQ (with search on the FAQ page) ---------- */
  const FAQ_HI = { Admission: "प्रवेश", Fees: "शुल्क", "Hostel & Transport": "छात्रावास एवं वाहन", General: "सामान्य", Exams: "परीक्षा", Other: "अन्य" };
  R.faq = function (el, limit) {
    const want = (el.dataset.cat || "").split(",").map((x) => x.trim()).filter(Boolean);
    const all = (S.faq || []).filter((q) => !want.length || want.indexOf(q.category) >= 0);
    if (!all.length) { el.innerHTML = empty("Questions and answers will be published here.", "प्रश्न एवं उत्तर यहाँ प्रकाशित किए जाएँगे।"); return; }
    const item = (q) => `<details><summary>${L(q, "question")}</summary><div class="faq-a">${LT(q, "answer")}</div></details>`;
    if (!el.dataset.full) { el.innerHTML = all.slice(0, limit || 999).map(item).join(""); return; }
    const cats = Array.from(new Set(all.map((q) => q.category || "Other")));
    el.innerHTML = `<div class="faq-tools"><label class="faq-search">${icon("search")}<input type="search" placeholder="${A.getLang() === "hi" ? "प्रश्न खोजें…" : "Search questions…"}" aria-label="Search"></label>
        <div class="chips"><button type="button" class="chip-btn on" data-c="">${bi("All", "सभी")}</button>${cats.map((c) => `<button type="button" class="chip-btn" data-c="${esc(c)}">${bi(esc(c), esc(FAQ_HI[c] || c))}</button>`).join("")}</div></div>
      <div class="faq-list"></div>`;
    const box = el.querySelector(".faq-list"), inp = el.querySelector("input");
    let cat = "";
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      const list = all.filter((x) => (!cat || (x.category || "Other") === cat) && (!q || [x.question, x.question_hi, x.answer, x.answer_hi].join(" ").toLowerCase().indexOf(q) >= 0));
      box.innerHTML = list.length ? list.map(item).join("") : empty("No question matches your search.", "आपकी खोज से कोई प्रश्न नहीं मिला।", "search");
    };
    inp.addEventListener("input", draw);
    el.querySelectorAll(".chip-btn").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.c; el.querySelectorAll(".chip-btn").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    draw();
  };

  /* ---------- committees ---------- */
  function memberRows(text) {
    return String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const m = /^(.*?)\s+(?:[–—-]|\|)\s+(.*)$/.exec(l);
      return `<li><strong>${esc(m ? m[1] : l)}</strong>${m ? `<span>${esc(m[2])}</span>` : ""}</li>`;
    }).join("");
  }
  R.committees = function (el) {
    const list = S.committees || [];
    if (!list.length) { el.innerHTML = empty("Committee details will be published here.", "समितियों का विवरण यहाँ प्रकाशित किया जाएगा।", "users"); return; }
    el.innerHTML = list.map((c) => `<article class="com-card"><div class="com-head"><span class="com-ic">${icon("users")}</span><h3>${L(c, "title")}</h3></div>
      ${c.about ? `<div class="com-about">${LT(c, "about")}</div>` : ""}
      ${c.members ? bi(`<ul class="members">${memberRows(c.members)}</ul>`, c.members_hi ? `<ul class="members">${memberRows(c.members_hi)}</ul>` : "") : ""}</article>`).join("");
  };

  /* ---------- achievements & alumni ---------- */
  R.achievements = function (el, limit) {
    const type = el.dataset.type || "";
    const list = (S.achievements || []).filter((a) => !type || (a.type || "achievement") === type).slice(0, limit || 999);
    if (!list.length) {
      el.innerHTML = type === "alumni" ? empty("Stories of our former students will appear here.", "हमारे पूर्व छात्रों की कहानियाँ यहाँ दिखाई देंगी।", "grad")
        : empty("Achievements will be added here soon.", "उपलब्धियाँ जल्द ही यहाँ जोड़ी जाएँगी।", "trophy");
      return;
    }
    el.innerHTML = list.map((a) => `<article class="ach-card${a.image ? " has-img" : ""}">
      <div class="ach-media">${a.image ? `<img src="${thumb(a.image, 800)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="ach-ic">${icon(a.type === "alumni" ? "grad" : "trophy")}</span>${a.year ? `<span class="ach-year">${esc(a.year)}</span>` : ""}</div>
      <div class="ach-body"><h3>${L(a, "title")}</h3>${a.body ? LT(a, "body") : ""}</div></article>`).join("");
  };

  /* ---------- fee disclaimer ---------- */
  const disclaimerHtml = () => `<div class="fee-disclaimer" role="note">${icon("info")}<p>${bi(esc(S.feeDisclaimer || "The fees shown here are tentative and only for guidance. The final fee is confirmed by the school office at the time of admission. Please contact the school office for the exact amount."),
    esc(S.feeDisclaimer_hi || "यहाँ दिखाया गया शुल्क अनुमानित है और केवल जानकारी के लिए है। अंतिम शुल्क प्रवेश के समय विद्यालय कार्यालय द्वारा तय किया जाता है। सही राशि के लिए कृपया विद्यालय कार्यालय से संपर्क करें।"))}</p></div>`;
  R.feedisclaimer = function (el) { el.innerHTML = disclaimerHtml(); };

  /* ---------- FEES ---------- */
  function feeReady(el) {
    if (S.fees && S.fees.classes && S.fees.classes.length) return true;
    el.innerHTML = `<p class="live-empty">${icon("file")}${API && !live.loaded ? bi("Loading fee details…", "शुल्क विवरण लोड हो रहा है…")
      : bi("Fee details will be published here. Please contact the school office.", "शुल्क विवरण यहाँ प्रकाशित किया जाएगा। कृपया विद्यालय कार्यालय से संपर्क करें।")}</p>`;
    return false;
  }
  const HEADS = [["admission", "Admission (one-time)", "प्रवेश (एकमुश्त)"], ["tuition", "Tuition / month", "शिक्षण / माह"], ["exam", "Exam / year", "परीक्षा / वर्ष"], ["annual", "Annual", "वार्षिक"], ["other", "Other", "अन्य"]];

  R.feetable = function (el) {
    if (!feeReady(el)) return;
    const F = S.fees;
    const used = HEADS.filter(([k]) => F.classes.some((c) => Number(c[k])));
    el.innerHTML = `<div class="table-wrap"><table class="data-table fee-table"><thead><tr><th>${bi("Class", "कक्षा")}</th>${used.map(([, en, hi]) => `<th>${bi(en, hi)}</th>`).join("")}</tr></thead>
      <tbody>${F.classes.slice().sort((a, b) => a.class - b.class).map((c) => `<tr><th scope="row">${bi("Class ", "कक्षा ")}${esc(c.class)}</th>${used.map(([k]) => `<td>${money(c[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="fee-extra">
        ${F.hostelMonthly ? `<div>${icon("home")}<span>${bi("Boys' hostel", "बालक छात्रावास")}</span><strong>${money(F.hostelMonthly)} ${bi("/ month", "/ माह")}</strong>${F.hostelOneTime ? `<small>+ ${money(F.hostelOneTime)} ${bi("one-time", "एकमुश्त")}</small>` : ""}</div>` : ""}
        ${(F.routes || []).filter((r) => r.monthly).map((r) => `<div>${icon("bus")}<span>${L(r, "route")}</span><strong>${money(r.monthly)} ${bi("/ month", "/ माह")}</strong></div>`).join("")}
      </div>
      <p class="fee-session">${bi("Session", "सत्र")} ${esc(F.session || "")} · ${ymText(F.sessionStart)} – ${ymText(F.sessionEnd)}</p>`;
  };

  function statementHtml(s, today) {
    const g = s.groups;
    const status = (r) => { let c = r.status; if (c === "due" && r.month && today && r.month < today) c = "overdue";
      return `<span class="chip chip-${c}">${({ paid: bi("Paid", "जमा"), partial: bi("Part paid", "आंशिक"), due: bi("Due", "देय"), overdue: bi("Overdue", "बकाया") })[c]}</span>`; };
    return `<div class="fee-summary">
        <div><span>${bi("School", "विद्यालय")}</span><strong>${money(g.school)}</strong></div>
        ${g.hostel ? `<div><span>${bi("Hostel", "छात्रावास")}</span><strong>${money(g.hostel)}</strong></div>` : ""}
        ${g.transport ? `<div><span>${bi("Transport", "वाहन")}</span><strong>${money(g.transport)}</strong></div>` : ""}
        <div class="total"><span>${bi("Total", "कुल")}</span><strong>${money(s.total)}</strong></div>
      </div>
      <p class="fee-period">${icon("calendar")}${bi("Fee period", "शुल्क अवधि")}: <strong>${ymText(s.from)} – ${ymText(s.to)}</strong> (${s.months} ${bi("months", "माह")})
        · ${bi("Every month", "प्रति माह")}: <strong>${money(s.monthlyTotal)}</strong></p>
      <div class="table-wrap"><table class="data-table"><tbody>
        ${s.lines.map((l) => `<tr><td>${bi(esc(l.label), esc(l.label_hi))}${l.perMonth ? ` <small>(${money(l.perMonth)} × ${l.months})</small>` : ""}</td><td class="num">${money(l.amount)}</td></tr>`).join("")}
        <tr class="total-row"><th>${bi("Total", "कुल")}</th><th class="num">${money(s.total)}</th></tr></tbody></table></div>
      ${s.rows && s.rows.length ? `<details class="fee-months"${today ? " open" : ""}><summary>${bi("Month-wise payment plan", "माहवार भुगतान विवरण")}</summary>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>${bi("Month", "माह")}</th><th class="num">${bi("Amount", "राशि")}</th>${today ? `<th class="num">${bi("Paid", "जमा")}</th><th>${bi("Status", "स्थिति")}</th>` : ""}</tr></thead><tbody>
        ${s.rows.map((r) => `<tr><td>${r.month ? ymText(r.month) : bi(esc(r.label), esc(r.label_hi))}</td><td class="num">${money(r.net)}</td>${today ? `<td class="num">${money(r.paid)}</td><td>${status(r)}</td>` : ""}</tr>`).join("")}
        </tbody></table></div></details>` : ""}`;
  }

  R.feecalc = function (el) {
    if (!feeReady(el)) return;
    const F = S.fees;
    const sig = JSON.stringify(F) + A.getLang();
    if (el.dataset.sig === sig) return;          // same fees: keep the visitor's choices
    el.dataset.sig = sig;
    const months = window.monthsBetween(F.sessionStart, F.sessionEnd);
    const opt = (v, t, sel) => `<option value="${esc(v)}"${sel ? " selected" : ""}>${t}</option>`;
    const hi = A.getLang() === "hi";
    el.innerHTML = `<form class="fee-form" onsubmit="return false">
        <label>${bi("Class", "कक्षा")}<select name="class">${F.classes.slice().sort((a, b) => a.class - b.class).map((c) => opt(c.class, (hi ? "कक्षा " : "Class ") + esc(c.class))).join("")}</select></label>
        <label>${bi("Admission", "प्रवेश")}<select name="newAdmission">${opt("Yes", hi ? "नया प्रवेश" : "New admission", true)}${opt("No", hi ? "पुराना विद्यार्थी" : "Existing student")}</select></label>
        <label>${bi("Student", "विद्यार्थी")}<select name="gender">${opt("Boy", hi ? "बालक" : "Boy", true)}${opt("Girl", hi ? "बालिका" : "Girl")}</select></label>
        <label>${bi("Boys' hostel", "बालक छात्रावास")}<select name="hostel">${opt("No", hi ? "नहीं" : "No", true)}${opt("Yes", hi ? "हाँ" : "Yes")}</select></label>
        <label>${bi("School transport", "विद्यालय वाहन")}<select name="route">${opt("", hi ? "नहीं" : "No", true)}${(F.routes || []).map((r) => opt(r.id, esc(hi ? r.route_hi || r.route : r.route))).join("")}</select></label>
        <label>${bi("From month", "किस माह से")}<select name="feeFrom">${months.map((m, i) => opt(m, ymTextPlain(m, hi), i === 0)).join("")}</select></label>
        <label>${bi("To month", "किस माह तक")}<select name="feeTo">${months.map((m, i) => opt(m, ymTextPlain(m, hi), i === months.length - 1)).join("")}</select></label>
      </form>
      <p class="hostel-note">${icon("info")}<span class="fee-hint"></span></p>
      <div class="fee-result" aria-live="polite"></div>`;
    const form = el.querySelector("form"), out = el.querySelector(".fee-result"), hint = el.querySelector(".fee-hint");
    // hostel OR transport (never both); hostel only for boys
    const sync = () => {
      const girl = form.gender.value === "Girl";
      if (girl) form.hostel.value = "No";
      if (form.hostel.value === "Yes") form.route.value = "";
      form.hostel.disabled = girl || form.route.value !== "";
      form.route.disabled = form.hostel.value === "Yes";
      hint.innerHTML = girl ? bi(esc(S.hostelNote || "Hostel is available for boys only."), esc(S.hostelNote_hi || "छात्रावास केवल बालकों के लिए उपलब्ध है।"))
        : form.hostel.value === "Yes" ? bi("Hostel students do not need school transport. To choose transport, set hostel to “No”.", "छात्रावास में रहने वाले विद्यार्थियों को वाहन की आवश्यकता नहीं होती। वाहन चुनने के लिए छात्रावास “नहीं” करें।")
        : form.route.value ? bi("Transport is selected, so hostel is not available. To choose hostel, set transport to “No”.", "वाहन चुना गया है, इसलिए छात्रावास उपलब्ध नहीं है। छात्रावास चुनने के लिए वाहन “नहीं” करें।")
        : bi("Choose either the boys' hostel or school transport (not both).", "बालक छात्रावास या विद्यालय वाहन में से कोई एक चुनें (दोनों नहीं)।");
    };
    const calc = () => {
      sync();
      const st = {}; Array.from(form.elements).forEach((x) => { if (x.name) st[x.name] = x.value; });
      if (st.feeTo < st.feeFrom) { out.innerHTML = `<p class="live-empty">${bi("“To month” must be after “From month”.", "“किस माह तक” बाद का माह होना चाहिए।")}</p>`; return; }
      if (st.gender === "Girl") st.hostel = "No";
      out.innerHTML = statementHtml(window.feeStatement(st, F, []), "") + disclaimerHtml();
    };
    form.addEventListener("change", calc);
    calc();
  };
  function ymTextPlain(m, hi) { const p = String(m).split("-"); return (hi ? MONTHS_HI : MONTHS)[p[1] - 1] + " " + p[0]; }

  R.feecheck = function (el) {
    if (el.dataset.ready) return;                // never wipe a typed ID or a shown result
    if (!API) {
      el.innerHTML = `<p class="live-empty">${icon("info")}${bi("Online fee status will be available soon. Please contact the school office.", "ऑनलाइन शुल्क स्थिति जल्द उपलब्ध होगी। कृपया विद्यालय कार्यालय से संपर्क करें।")}</p>`;
      return;
    }
    el.innerHTML = `<form class="fee-form fee-check">
        <label>${bi("Student ID", "विद्यार्थी आईडी")}<input name="id" required placeholder="AHS-2027-0001" autocomplete="off" style="text-transform:uppercase"></label>
        <label>${bi("Date of birth", "जन्म तिथि")}<input name="dob" type="date" required></label>
        <button class="btn btn-navy" type="submit">${icon("search")}${bi("Check my fee", "मेरा शुल्क देखें")}</button>
      </form>
      <p class="fee-help">${bi("The Student ID is printed on your fee receipt. Ask the school office if you do not have it.", "विद्यार्थी आईडी आपकी शुल्क रसीद पर छपी है। न होने पर विद्यालय कार्यालय से पूछें।")}</p>
      <div class="fee-result" aria-live="polite"></div>`;
    el.dataset.ready = "1";
    const form = el.querySelector("form"), out = el.querySelector(".fee-result");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button"); btn.disabled = true;
      out.innerHTML = `<p class="live-empty">${bi("Checking…", "जाँच हो रही है…")}</p>`;
      try {
        const res = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "fee", id: form.id.value.trim(), dob: form.dob.value }) });
        const r = await res.json();
        if (!r.ok) {
          out.innerHTML = `<p class="live-empty error">${r.error === "locked"
            ? bi("Too many wrong tries. Please try again after 15 minutes.", "बहुत अधिक गलत प्रयास। 15 मिनट बाद पुनः प्रयास करें।")
            : bi("No student found with this ID and date of birth. Please check and try again.", "इस आईडी और जन्म तिथि से कोई विद्यार्थी नहीं मिला। कृपया जाँच कर पुनः प्रयास करें।")}</p>`;
        } else {
          const s = r.statement, st = r.student;
          out.innerHTML = `<div class="fee-student"><div><strong>${esc(st.name)}</strong><span>${esc(st.id)} · ${bi("Class", "कक्षा")} ${esc(st.class)}${st.section ? "-" + esc(st.section) : ""} · ${bi("Session", "सत्र")} ${esc(st.session)}</span></div>
              <div class="fee-balance ${s.balance > 0 ? "due" : "clear"}"><span>${bi("Balance to pay", "शेष देय राशि")}</span><strong>${money(Math.max(0, s.balance))}</strong>
              <small>${bi("Paid", "जमा")} ${money(s.paid)} ${bi("of", "में से")} ${money(s.total)}</small></div></div>
            ${statementHtml(s, r.today)}
            ${s.payments.length ? `<h3>${bi("Payments received", "प्राप्त भुगतान")}</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>${bi("Receipt", "रसीद")}</th><th>${bi("Date", "तारीख")}</th><th class="num">${bi("Amount", "राशि")}</th></tr></thead><tbody>
              ${s.payments.map((p) => `<tr><td>${esc(p.receipt)}</td><td>${fmtDate(p.date)}</td><td class="num">${money(p.amount)}</td></tr>`).join("")}</tbody></table></div>` : ""}
            ${r.note ? `<p class="fee-help">${bi(esc(r.note), esc(r.note_hi || ""))}</p>` : ""}
            <p><button class="btn btn-sm btn-outline" type="button" onclick="window.print()">${icon("download", "icon icon-sm")}${bi("Print / Save", "प्रिंट / सेव करें")}</button></p>`;
        }
      } catch (err) {
        console.warn("Fee check failed. apiUrl in assets/js/config.js must be the 'Website data' deployment (Execute as: Me, Who has access: Anyone).", err);
        out.innerHTML = `<p class="live-empty error">${bi("Could not connect to the school server. Please try again later or contact the school office.", "विद्यालय सर्वर से कनेक्ट नहीं हो सका। कृपया बाद में प्रयास करें या विद्यालय कार्यालय से संपर्क करें।")}</p>`;
      }
      btn.disabled = false;
    });
  };

  /* ---------- lightbox ---------- */
  let lb = null;
  function openLightbox(album, i) {
    if (!lb) {
      lb = document.createElement("div");
      lb.className = "lightbox"; lb.hidden = true;
      lb.innerHTML = `<button class="lb-close" aria-label="Close">×</button><button class="lb-prev" aria-label="Previous">‹</button>
        <figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="Next">›</button>`;
      document.body.appendChild(lb);
      lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-close")) close(); });
      lb.querySelector(".lb-prev").onclick = () => show(lb._i - 1);
      lb.querySelector(".lb-next").onclick = () => show(lb._i + 1);
      document.addEventListener("keydown", (e) => { if (lb.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(lb._i - 1); if (e.key === "ArrowRight") show(lb._i + 1); });
      let x0 = null;
      lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(lb._i + (dx < 0 ? 1 : -1)); x0 = null; });
    }
    function close() { lb.hidden = true; document.body.style.overflow = ""; }
    function show(n) {
      const ph = lb._a.photos; lb._i = (n + ph.length) % ph.length;
      const img = lb.querySelector("img");
      img.src = thumb(ph[lb._i].id, 1600);
      img.onerror = function () { this.onerror = null; this.src = "https://lh3.googleusercontent.com/d/" + ph[lb._i].id + "=w1600"; };
      lb.querySelector("figcaption").innerHTML = `${L(lb._a, "title")} · ${lb._i + 1} / ${ph.length}${ph[lb._i].caption ? " · " + esc(ph[lb._i].caption) : ""}`;
    }
    lb._a = album; lb.hidden = false; document.body.style.overflow = "hidden"; show(i);
  }

  /* ---------- load ---------- */
  function rerender() {
    A.renderAll();
    A.fillValues();
    document.dispatchEvent(new CustomEvent("live-data"));
  }
  try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); if (API && c && c.api === API) apply(c.data); } catch (e) { /* ignore */ }
  rerender();
  if (API) {
    fetch(API + (API.indexOf("?") < 0 ? "?" : "&") + "action=data", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d || !d.ok) return;
        const changed = !live.data || JSON.stringify(live.data) !== JSON.stringify(d);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ api: API, data: d })); } catch (e) { /* storage full */ }
        apply(d);
        live.loaded = true;
        if (changed) rerender(); else { live.loaded = true; }
      })
      .catch((e) => { console.warn("Admin Panel data not available, using content.js", e); live.loaded = true; rerender(); });
  }
})();
