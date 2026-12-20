# Jayhind Foundation Trust & Adarsh High School: Website

This one repository holds **two websites**:

| Website | Folder | Address (after publishing) |
|---|---|---|
| Jayhind Foundation Trust | top folder | `https://<project-name>.pages.dev/` |
| Adarsh High School | `adarsh-high-school/` | `https://<project-name>.pages.dev/adarsh-high-school/` |

The trust website links to the school website (home page, the **Activities** menu and the footer), and the school website links back to the trust.

**Cost: ₹0 a year.** The code lives in a **private** GitHub repository and is published free through **Cloudflare Pages**. A domain name such as `jayhindtrust.in` is optional (about ₹600–1,000 a year).

**Languages:** both websites are fully **bilingual: Hindi (default) and English**. Visitors switch with the **"English / हिंदी"** button in the header. See section 2A.

**Technology:** plain **HTML, CSS and JavaScript**. There is no Node.js, Django, database or server to maintain, so nothing to install, update or pay for. Free hosts like Cloudflare Pages serve these files directly.

---

## 1. Folder structure

```
jayhind-foundation-website/
├── index.html            Trust: Home
├── about.html            Trust: About, trustees, registration details
├── activities.html       Trust: Activities (Adarsh High School + others)
├── gallery.html          Trust: Photo albums
├── contact.html          Trust: Contact + Support Us
├── assets/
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
    ├── notices.html      School: Notices, events, downloads
    ├── gallery.html      School: Photo albums
    ├── contact.html      School: Address, phone, map
    ├── disclosure.html   School: Public disclosure (recognition, UDISE, etc.)
    └── assets/
        ├── css/style.css School: colours & design
        ├── js/content.js ★ School: ALL editable details (notices, teachers, toppers…)
        ├── js/main.js    School: site engine (don't need to edit)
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
`https://<project-name>.pages.dev/adarsh-high-school/?lang=en`. This is useful for WhatsApp messages.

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
(school: navy `--navy` and gold `--gold`; trust: green `--green` and saffron `--saffron`).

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

1. Create a Google Form (Name, Parent name, Class applying for, Phone, Village/City, Message).
2. Click **Send** → link icon → copy the link.
3. Paste it into `admissionFormUrl` (and/or `enquiryFormUrl`) in the school `content.js`.
   Buttons like **"Apply / Enquire Online"** start working automatically. While empty, they lead to the contact page or stay hidden.
4. In the Form's **Responses** tab, turn on email notifications or link it to a Sheet.

---

## 7. Publishing: Cloudflare Pages (free, works with a PRIVATE repo)

GitHub Pages only works with **public** repositories on the free plan, so we use **Cloudflare Pages**, which is free, has no bandwidth limit, includes HTTPS, and can read a private GitHub repository.

**One-time setup (about 10 minutes):**
1. Go to https://dash.cloudflare.com/sign-up and sign up with the **trust Gmail**.
2. In the left menu: **Workers & Pages** → **Create** → choose the **Pages** option → **Connect to Git** (the button names may differ slightly).
3. Click **Connect GitHub** → sign in as the trust GitHub account → choose **Only select repositories** → select `jayhind-foundation-website` → Install.
4. Select the repository → **Begin setup**:
   - **Project name:** e.g. `jayhindfoundationtrust`. This becomes the address `https://jayhindfoundationtrust.pages.dev`.
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** *(leave empty, or `/`)*
5. **Save and Deploy.** The site will be live in about 1 minute.

After this, **every change committed to GitHub is published automatically.**

The school site will be at `https://<project-name>.pages.dev/adarsh-high-school/`.

### Later: own domain (optional, ~₹600–1,000 a year)
Buy e.g. `jayhindtrust.in`, then in Cloudflare Pages → your project → **Custom domains** → add it and follow the steps. HTTPS is automatic. No changes are needed in the website files because all links are relative.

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
- [ ] Phone, full address (Mahoba district assumed; please confirm). The map appears automatically once the address is filled in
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
- [ ] Confirm classes (currently "Class 1 to 10")
- [ ] Exact village & PIN in the address (Block Panwari, District Mahoba is filled in); exact `mapQuery`
- [ ] School timings (summer / winter if different)
- [ ] Hostel details (boys / girls, warden, meals) and transport routes (`about.html`, section "Hostel & Transport")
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
