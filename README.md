# Jayhind Foundation Trust & Adarsh High School: Website

This one repository holds **two websites**:

| Website | Folder | Address (after publishing) |
|---|---|---|
| Jayhind Foundation Trust | top folder | `https://jayhindfoundationtrust.github.io/` |
| Adarsh High School | `adarsh-high-school/` | `https://jayhindfoundationtrust.github.io/adarsh-high-school/` |

The trust website links to the school website (home page, the **Activities** menu and the footer), and the school website links back to the trust.

**Cost: ₹0 a year.** Hosted free on **GitHub Pages** from the repository `jayhindfoundationtrust/jayhindfoundationtrust.github.io`. A domain name such as `jayhindtrust.in` is optional (about ₹600–1,000 a year).

**Languages:** both websites are fully **bilingual: Hindi (default) and English**. Visitors switch with the **"English / हिंदी"** button in the header. See section 2A.

**Admin Panel (no coding):** staff log in with Gmail and update notices, exam date sheet, events, PDF/Excel files, photo gallery, new sections/pages, students, fees and fee receipts. Data is kept free in **Google Sheets + Google Drive**. Parents apply online with a class-wise **Google Form**, and students check their fees on the website. **One-time setup: [`admin-backend/SETUP.md`](admin-backend/SETUP.md)** · Daily use: section 0 below.

**Technology:** plain **HTML, CSS and JavaScript**. There is no Node.js, Django, database or server to maintain, so nothing to install, update or pay for. Free hosts like Cloudflare Pages serve these files directly.

---

## 0. Admin Panel: daily use (for school staff)

Open the **Admin Panel link** (bookmark it; it is also in the website footer as *Staff login*) → sign in with your Gmail.
Changes appear on the website within about **5 minutes**. / बदलाव लगभग 5 मिनट में वेबसाइट पर दिखते हैं।

| I want to… / मुझे करना है… | In the Admin Panel |
|---|---|
| Scrolling news bar (top of every page) / समाचार पट्टी | **Scrolling News Bar → Add new** → message + optional *Show until* date (on/off: **Settings → Website**) |
| Holidays, vacations, PTM, events / अवकाश, PTM | **Academic Calendar → Add new** → date (+ *To date* for vacations) → type |
| Homework, timetable, syllabus, book list / गृहकार्य, समय-सारिणी | **Student Corner → Add new** → class → type → attach file or paste link (homework: *Submit by* date) |
| Rules, uniform, timings, parents' guide / नियम, गणवेश | **Rules & Uniform** (one card each, points one per line) |
| Important links (UP Board, scholarships…) / महत्वपूर्ण लिंक | **Important Links → Add new** |
| Facilities with photos / सुविधाएँ | **Facilities** → edit a card → upload a real photo |
| Committees (SMC, anti-bullying, safety, grievance) / समितियाँ | **Committees** → members one per line as `Name – Role` |
| Achievements and alumni / उपलब्धियाँ, पूर्व छात्र | **Achievements & Alumni → Add new** → type *Achievement* or *Alumni* |
| FAQ / सामान्य प्रश्न | **FAQ → Add new** → question + answer + group |
| Put up a notice (with PDF / Excel / photo) / सूचना लगानी है | **Notice Board → Add new** → title (English + हिंदी) → attach file → Save |
| Publish the exam date sheet / परीक्षा कार्यक्रम | **Exam Date Sheet → Add new** → one row per paper → *Save & add next* |
| Upload syllabus, results, fee list (PDF / Excel) / फ़ाइल अपलोड | **PDF / Excel Files → Add new** → choose category → upload |
| Add photos / फोटो जोड़ने हैं | **Photo Gallery → New album** → open it → *Upload photos* (select many at once) |
| Add a new section or page / नया अनुभाग या पेज | **Website Sections → Add new** → *Home page* or *Separate page* |
| See online admission forms / ऑनलाइन आवेदन देखें | **Admission Requests** → check **✔ Email verified** → *Add as student* |
| Add a student (gets a permanent ID) / विद्यार्थी जोड़ें | **Students → Add student** → note the **Student ID** (e.g. `AHS-2027-0001`) and give it to the parents |
| Take fees and print receipt / शुल्क जमा व रसीद | **Fee Payments → Record payment** → choose student → amount → *Save & print receipt* |
| See a student's dues / बकाया देखें | **Students → 🧾 Fees** (month-wise: paid / part paid / due / overdue; printable) |
| Set fees for the new session / नए सत्र का शुल्क | **Fee Settings** → session months, class-wise fees, hostel, transport routes, *disclaimer* text → Save |
| Open / close admissions banner / प्रवेश बैनर | **Settings → Admissions open?** |
| Give a teacher access / किसी को एक्सेस देना | **Settings → Admins → Add admin** (main admin only) |

**What parents and students see on the website**
- **Apply Now** → *Admissions* page → verify email with a 6-digit code → **Open Admission Form** (class-wise Google Form, opens in a new tab).
- **Fees** page → fee structure table, a **fee calculator** (class + new/old student + boy/girl + boys' hostel **or** transport route, not both + from month → to month; a "fees are tentative" note is shown), and **My Fee Status**: Student ID + date of birth → total, paid, balance, month-wise status and receipts.
- **Notices** page → notices, events, downloads and the **exam date sheet** (filter by class).
- **Academics** menu → Academic Calendar (with holiday list), Student Corner (choose class → homework, timetable, syllabus, book list), Rules & Uniform, Important Links. **About** menu → Facilities, Committees, Achievements & Alumni. **Admissions** menu → FAQ (searchable).
- Sections/pages you create appear on the home page and/or in the footer.

**Rules that keep records safe:** student IDs never change and are never reused; students are never deleted (set *Left* / *Passed Out*); receipts can't be edited, only **cancelled** with a reason; hostel is allowed for boys only, and a student takes **either** the hostel **or** school transport (the admission form asks gender first and shows hostel only to boys).

> While the Admin Panel is not connected (`assets/js/config.js` empty), the websites show the sample content from the `content.js` files. Once the Admin Panel has notices / events / downloads / albums, those **replace** the samples automatically.

---

## 1. Folder structure

```
jayhind-foundation-website/
├── index.html            Trust: Home
├── about.html            Trust: About, trustees, registration details
├── activities.html       Trust: Activities (Adarsh High School + others)
├── gallery.html          Trust: Photo albums
├── contact.html          Trust: Contact + Support Us
├── page.html             Trust: pages created in the Admin Panel
├── admin-backend/        ★ Admin Panel code (Code.gs, Admin.html) + SETUP.md
├── assets/
│   ├── js/config.js      ★ Admin Panel links (apiUrl, adminUrl): shared by both websites
│   ├── js/live.js        Loads Admin Panel data (both websites; don't need to edit)
│   ├── js/fees-calc.js   Fee calculation (same as in Code.gs; don't edit)
│   ├── css/live.css      Styles for fees, exam sheet, sections, photo viewer
│   ├── css/style.css     Trust: colours & design
│   ├── js/content.js     ★ Trust: ALL editable details (phone, trustees, activities…)
│   ├── js/main.js        Trust: site engine (don't need to edit)
│   └── images/           Trust: logo.svg, photos
│
└── adarsh-high-school/
    ├── index.html        School: Home
    ├── about.html        School: History, vision, principal's message, facilities
    ├── academics.html    School: Classes, subjects, exams, timings
    ├── admissions.html   School: Process, eligibility, documents, FAQ
    ├── faculty.html      School: Teachers
    ├── notices.html      School: Notices, events, downloads, exam date sheet
    ├── fees.html         School: Fee structure, fee calculator, "My Fee Status"
    ├── page.html         School: pages created in the Admin Panel
    ├── gallery.html      School: Photo albums
    ├── contact.html      School: Address, phone, map
    ├── disclosure.html   School: Public disclosure (recognition, UDISE, etc.)
    ├── calendar.html     School: Academic calendar + holiday list
    ├── student-corner.html School: Class-wise homework, timetable, syllabus, book list
    ├── facilities.html   School: Facilities with photos
    ├── rules.html        School: Timings, uniform, attendance, conduct, parents' guide
    ├── committees.html   School: SMC, anti-bullying, child safety, grievance, PTA
    ├── achievements.html School: Achievements, toppers, alumni
    ├── faq.html          School: Frequently asked questions (searchable)
    ├── links.html        School: Important links (UP Board, scholarships, e-books)
    └── assets/
        ├── css/style.css School: colours & design
        ├── js/content.js ★ School: ALL editable details (notices, teachers, toppers…)
        ├── js/main.js    School: site engine (don't need to edit)
        ├── js/defaults.js School: starter content for the academic pages (used until the Admin Panel is connected)
        └── images/       School: logo.svg (+ logo-1000.png / logo-300.png for print & WhatsApp), photos
```

**Rule of thumb:** for most changes you only edit the two `content.js` files (marked ★).

---

## 2. How to make a change (no software needed)

1. Open the repository on **github.com** (logged in as the trust account).
2. Click the file, for example `adarsh-high-school/assets/js/content.js`.
3. Click the **✏️ pencil icon** (Edit).
4. Make the change, then click **Commit changes…** → **Commit changes**.
5. The website updates automatically in about 1 minute.

> ⚠️ In `content.js`, only change text **inside the quotes** `"..."`. Keep every comma `,`, bracket `[ ] { }` and quote mark. If the page suddenly shows blank sections after an edit, a comma or quote is probably missing. Undo it from the file's **History** on GitHub.
>
> Inside a text, use the curly apostrophe `’` or write `\"` for quotes, e.g. `"Principal’s message"`.

---

## 2A. Hindi & English (bilingual)

**In `content.js`:** most items have two versions. The Hindi one ends in `_hi`:
```js
{ date: "2027-01-05", title: "School reopens", title_hi: "विद्यालय पुनः प्रारंभ", link: "", tag: "Notice", tag_hi: "सूचना" },
```
If you leave out the `_hi` version, the English text is shown in both languages.

**In the `.html` pages:** every text is written twice, next to each other:
```html
<span lang="en">Our Activities</span><span lang="hi">हमारी गतिविधियाँ</span>
<p lang="en">English paragraph…</p>
<p lang="hi">हिंदी अनुच्छेद…</p>
```
Always change **both**. The website shows only the selected language.

**Default language:** `defaultLang: "hi"` at the top of each `content.js`. Change it to `"en"` to make English the default.
Visitors' choice is remembered, and it carries over between the trust and school sites.

**Link in a fixed language:** add `?lang=en` or `?lang=hi` to any address, e.g.
`https://jayhindfoundationtrust.github.io/adarsh-high-school/?lang=en`. This is useful for WhatsApp messages.

**Typing Hindi:** use Google Input Tools / the Gboard Hindi keyboard, or type in Google Translate and copy.

---

## 3. Common tasks

### Change phone, email, address, timings
Edit the **Contact** / **Basic details** part at the top of each `content.js`.
The new values appear everywhere (top bar, footer, contact page) automatically.

### Add a notice (school)
In `adarsh-high-school/assets/js/content.js`, find `notices:` and add a line at the top:
```js
{ date: "2027-01-05", title: "School reopens after winter vacation", link: "", tag: "Holiday" },
```
- `date` is always `YYYY-MM-DD`. Notices are sorted newest first automatically.
- `link`: paste a Google Drive PDF link (see section 4) or leave `""`.
- `tag`: a short label such as Exam, Holiday, PTM, Result or Admission (or `""`).
- The latest notices also scroll in the **"Latest"** bar on the home page.

### Add an event (school)
Same as notices, under `events:`. Past events hide automatically and only upcoming ones are shown.

### Add / change a teacher
Under `faculty:`. To add a photo, upload it to `adarsh-high-school/assets/images/faculty/` (e.g. `sharma.jpg`) and write `photo: "assets/images/faculty/sharma.jpg"`. Without a photo, the initials are shown.

### Toppers
Under `toppers:`, same as teachers (photos go in `assets/images/toppers/`).

### Gallery albums
Under `gallery:` in either `content.js`:
```js
{ title: "Annual Day 2026", date: "2026-12-01", link: "https://drive.google.com/drive/folders/....", cover: "assets/images/gallery/annual-day.jpg" },
```
- `link`: the Google Drive folder (or Google Photos album) with all the photos.
- `cover`: one small photo stored in this repository (optional; otherwise a placeholder icon shows).

### Downloads (syllabus, calendar, fee structure)
Under `downloads:` in the school `content.js`, paste Google Drive links.

### Change the main photos
Upload a photo with **exactly** these names (JPG). The page uses it automatically:

| Photo | Save as |
|---|---|
| School home page banner | `adarsh-high-school/assets/images/hero.jpg` |
| Principal | `adarsh-high-school/assets/images/principal.jpg` |
| School building (About page) | `adarsh-high-school/assets/images/building.jpg` |
| Trust home page photo | `assets/images/hero.jpg` |
| Trust "Who we are" photo | `assets/images/about.jpg` |
| Trust "Our story" photo | `assets/images/story.jpg` |

To upload on GitHub: open the folder → **Add file** → **Upload files** → drag the photo → **Commit changes**.

**Keep photos small**, under 300 KB each. Resize/compress first at https://squoosh.app (free): width about 1600 px for banners and 600 px for portraits.

### Replace the trust logo (from the hard copy)
1. Scan or photograph the logo on a plain white background.
2. Ideally get it as **PNG with transparent background** (e.g. remove.bg, free) or **SVG**.
3. Upload it to `assets/images/` and either
   - name it `logo.svg` (if SVG) to replace the temporary one, **or**
   - name it `logo.png` and in `assets/js/main.js` change both `assets/images/logo.svg` to `assets/images/logo.png`, and in every trust `.html` file change the `<link rel="icon" ...>` line the same way.

### School logo
For printing (letterheads, ID cards, banners) or WhatsApp, use the PNG versions with a transparent background:
`adarsh-high-school/assets/images/logo-1000.png` (large) and `logo-300.png` (small).

The school crest (`adarsh-high-school/assets/images/logo.svg`) was designed for this website: a shield with a lamp of knowledge (diya), an open book and the initials **AHS**. Colours are navy and gold. A copy is also in `assets/images/adarsh-high-school-logo.svg` for the trust site. If you change the school logo, replace **both** files.

### Change page text (history, principal's message, etc.)
Open the `.html` file. Text you should personalise is marked with comments like:
```html
<!-- EDIT: replace with the principal's own message -->
```
Edit only the words between tags like `<p>` and `</p>`.

### Change colours
At the top of each `assets/css/style.css`, change the colour codes in `:root`
(school: shades of blue `--navy-3`, `--navy`, `--navy-2`, `--gold` (bright blue accent), `--gold-2`, `--gold-soft`; trust: green `--green` and saffron `--saffron`).

### Add a new activity to the trust
In `assets/js/content.js` under `activities:` add:
```js
{ title: "Free Coaching Centre", icon: "book", link: "", text: "Evening coaching for Class 9–12 students." },
```
Icons available: `school`, `award`, `heart`, `users`, `leaf`, `book`.

---

## 4. Using Google Drive for PDFs and photos

Use the **trust's Google account** (not a personal one) so links never break when someone leaves.

**Suggested folders**
```
Jayhind Foundation Trust/
  Gallery/
Adarsh High School/
  Notices/2026-27/
  Gallery/Annual Day 2026/
  Downloads/
```

**Getting a link:** right-click the file or folder → **Share** → *General access*: **Anyone with the link – Viewer** → **Copy link**. Paste it into `content.js`.

- PDFs (notices, calendar, fee structure): paste the file link.
- Albums: paste the **folder** link (or a Google Photos album link).
- Videos: upload to **YouTube** (can be *Unlisted*) instead of Drive.
- Do **not** use Drive links as `cover` images or banner photos. Google blocks them from showing inside other websites, so keep those few photos in this repository.

---

## 5. (Optional) Let staff update notices from a Google Sheet

Teachers can then update notices **without touching GitHub**.

1. Create a Google Sheet with these column headings in row 1:
   `date | title | link | tag`
   (dates like `2027-01-05` or `05/01/2027`)
2. **File → Share → Publish to web** → choose the sheet → **Comma-separated values (.csv)** → **Publish** → copy the link.
3. In `adarsh-high-school/assets/js/content.js` paste it into `noticesSheetCsv: "..."`.

The website now reads notices from the Sheet (changes appear within a few minutes).
For events, do the same with columns `date | title | details` and `eventsSheetCsv`.

---

## 6. Admission / enquiry forms (Google Forms)

> **With the Admin Panel you don't need this section:** `setup()` creates the class-wise admission form automatically and the website shows it on the Admissions page (`#apply`). The steps below are only for running without the Admin Panel.

1. Create a Google Form (Name, Parent name, Class applying for, Phone, Village/City, Message).
2. Click **Send** → link icon → copy the link.
3. Paste it into `admissionFormUrl` (and/or `enquiryFormUrl`) in the school `content.js`.
   Buttons like **"Apply / Enquire Online"** start working automatically. While empty, they lead to the contact page or stay hidden.
4. In the Form's **Responses** tab, turn on email notifications or link it to a Sheet.

---

## 7. Publishing on GitHub Pages (free)

GitHub Pages is free **only for public repositories**. The website is public anyway, and this repository contains only the website files. Never put passwords, bank details or students' personal data in it.

**One-time setup (5 minutes):**
1. Open https://github.com/jayhindfoundationtrust/jayhindfoundationtrust.github.io
2. **Settings** → scroll to the bottom (**Danger Zone**) → **Change repository visibility** → **Make public** → confirm.
3. **Settings** → **Pages** (left menu):
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and folder `/ (root)` → **Save**
4. Wait 1–2 minutes. The site is live at:
   - Trust: **https://jayhindfoundationtrust.github.io/**
   - School: **https://jayhindfoundationtrust.github.io/adarsh-high-school/**

After this, **every change committed to GitHub goes live automatically** within a minute or two (see **Actions** tab for progress).

> The repository **must** keep the name `jayhindfoundationtrust.github.io` (same as the GitHub username) for this short address to work. If the username is ever changed, rename the repository to match.
>
> The empty file `.nojekyll` tells GitHub to publish the files exactly as they are. Do not delete it.

### Later: own domain (optional, ~₹600–1,000 a year)
Buy e.g. `jayhindtrust.in`, then **Settings → Pages → Custom domain**, enter it, and add the DNS records GitHub shows at your domain seller. Tick **Enforce HTTPS**. No changes are needed in the website files because all links are relative.

### Alternative: keep the repository private
Cloudflare Pages (free) can publish from a private repository: dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git → select this repository → Framework: None, build command empty → Deploy.

---

## 8. Preview on your own computer (optional)

Download the repository (**Code → Download ZIP**), unzip it and double-click `index.html`. Most things work offline.
For a perfect preview (map, Google Sheet), open a terminal in the folder and run:
```
python3 -m http.server 8000
```
then open http://localhost:8000.

---

## 9. Checklist: details still to fill in

Search for `[` in the two `content.js` files and in the `.html` files to find every placeholder.

**Trust** (`assets/js/content.js`)
- [ ] Year founded, founder's name
- [x] Phone and address (Pahariya, Panwari, Mahoba 210429)
- [ ] Trustees' names, roles and photos
- [ ] Registration no., PAN, 12A, 80G, NGO Darpan ID (or remove rows)
- [ ] Bank / UPI details are intentionally **not shown** (decision: share privately on request)
- [ ] Other activities (the 3 examples are marked `[Example]`)
- [ ] Numbers in `stats`
- [ ] Trust logo scan (section 3)
- [ ] History text in `about.html` and `index.html` (English **and** Hindi)
- [ ] Registration numbers for 12A and 80G (registered: yes)

**School** (`adarsh-high-school/assets/js/content.js`)
- [ ] Year established, recognition (मान्यता) no., UP Board school code, UDISE+ code
- [x] Classes: 1 to 10
- [x] Address: Village & Post Pahariya, Block Panwari, District Mahoba – 210429
- [ ] School email is temporary (`skaavi36@gmail.com`); change it in `content.js` later
- [ ] School timings (summer / winter if different)
- [x] Hostel: boys only
- [ ] Check hostel facilities (warden, meals) and transport routes in `about.html`
- [ ] Principal's name and photo, principal's message (`about.html`)
- [ ] School phone, email, address
- [ ] Real notices and events (remove the "(sample notice)" ones)
- [ ] Teachers, toppers, stats
- [ ] Gallery Drive links, downloads
- [ ] Admission Google Form link
- [ ] Age eligibility and FAQ answers (`admissions.html`), subjects (`academics.html`)
- [ ] Facilities list (`about.html`): keep only those that exist
- [ ] Public disclosure table

---

## 10. Account safety

- GitHub and Google accounts: 2-step verification **ON**; keep the recovery codes with the trust office.
- Keep the repository **private**. Never commit passwords, student phone numbers, Aadhaar numbers or other personal data, because the **website itself is public**.
- Add a second trusted person as a collaborator (GitHub repo → Settings → Collaborators) so the site never depends on one person.

**Numbers marked `XXXXX` / `XX`** (year, registration, 12A/80G, UDISE, recognition, stats) are deliberately left for you to fill in. Search for `XX` in the `content.js` files.
