# Admin Panel: one-time setup (about 20 minutes, ₹0)

The Admin Panel lets school staff update the website **without any coding**:
notices, exam date sheet, events, PDF/Excel files, photo gallery, new sections or pages,
the online admission form, students (with permanent IDs), fees and fee receipts.

Everything is stored in **Google Sheets + Google Drive** of the trust's Google account,
which is free. Nothing is stored on GitHub except the website itself.

> Do all steps while signed in to **jayhindfoundationtrust.offical@gmail.com**
> (the trust account). This account becomes the **main admin**.

---

## Step 1: Create the data sheet

1. Open <https://sheets.google.com> → **Blank spreadsheet**.
2. Rename it (top-left) to **Jayhind Website Data**.

## Step 2: Add the Admin Panel code

1. In the sheet, click **Extensions → Apps Script**. A new tab opens.
2. Rename the project (top-left "Untitled project") to **Jayhind Admin Panel**.
3. You will see a file **Code.gs** containing a few lines. **Delete everything** in it.
4. On GitHub, open `admin-backend/Code.gs` → click **Copy raw file** (the copy icon) →
   paste it into Code.gs in Apps Script.
5. Click the **+** next to "Files" → **HTML** → name it exactly **Admin** (no ".html").
   Delete what is inside, then copy-paste `admin-backend/Admin.html` from GitHub into it.
6. Click 💾 **Save** (or Ctrl + S).

## Step 3: Run the setup (creates sheets, Drive folder and admission form)

1. At the top, choose the function **setup** in the drop-down next to ▶ **Run**, then click **Run**.
2. Google asks for permission → **Review permissions** → choose the trust account.
3. You'll see **"Google hasn't verified this app"**. This is normal for your own script.
   Click **Advanced** → **Go to Jayhind Admin Panel (unsafe)** → **Allow**.
4. Wait until the log says **Setup complete**. In your sheet you will now see tabs like
   *Settings, Notices, Exams, Students, Payments…* and **Admission Requests**.
   In Google Drive there is a new folder **Jayhind Website Files**, plus the
   **Admission Form** (Google Form).

## Step 4: Publish two web links

The code is published twice: once for the **website** (read-only data), once for the **Admin Panel** (login).

### 4a. Website data link
1. Click **Deploy → New deployment** → ⚙️ (Select type) → **Web app**.
2. Description: `Website data`
3. **Execute as: Me** (the trust account)
4. **Who has access: Anyone**
5. **Deploy** → copy the **Web app URL** (ends with `/exec`). This is the **apiUrl**.

### 4b. Admin Panel link
1. Again **Deploy → New deployment** → **Web app**.
2. Description: `Admin Panel`
3. **Execute as: User accessing the web app**
4. **Who has access: Anyone with Google account**
5. **Deploy** → copy the URL. This is the **adminUrl**. **Bookmark it**: this is where staff log in.

> ⚠️ **You must end up with TWO DIFFERENT links.** 4a ("Anyone", execute as Me) is for the website.
> 4b ("Anyone with Google account", user accessing) is for staff login.
> If you put the 4b link in `apiUrl`, the website cannot read anything: no fees, no admission form,
> and "My Fee Status" says *Could not connect*.
>
> **10-second test:** open the 4a link with `?action=ping` added at the end, in an **Incognito** window
> (`https://script.google.com/macros/s/…/exec?action=ping`). It must show `{"ok":true,"version":"1.4"}` (the newest version number).
> If it shows a Google sign-in page instead, that deployment is the wrong kind: redo 4a.

## Step 5: Connect the website

On GitHub open `assets/js/config.js` → ✏️ Edit → paste the two links:

```js
window.SITE_CONFIG = {
  apiUrl: "https://script.google.com/macros/s/AKfy...xyz/exec",   // 4a: Website data
  adminUrl: "https://script.google.com/macros/s/AKfy...abc/exec"  // 4b: Admin Panel
};
```

**Commit changes.** Within 1–2 minutes the website shows the data from the Admin Panel,
the fee calculator and the online admission form.

## Step 6: Fill the basics in the Admin Panel

Open the Admin Panel link (4b), sign in with the trust account, and:

1. **Fee Settings**: session, class-wise fees, hostel fee, transport routes → **Save**.
2. **Settings**: check the admission banner text and receipt details.
3. **Settings → Admins**: add the Gmail address of each staff member who should update the website.
   They open the same Admin Panel link and sign in with **their own** Gmail.
   (The first time, they also see "Google hasn't verified this app" → Advanced → Go to… → Allow.)

Done ✅

---

## Try everything with demo data (optional, recommended)

1. In Apps Script choose **loadDemoData** in the drop-down → **Run**.
   It adds sample notices, an event, an exam date sheet, a download, a section/page, an empty album,
   a transport route, 2 demo students with payments, and sample class fees (only if your fees are still all 0).
   Everything is marked **[DEMO]** / **DEMO-**. It does **not** use up real student IDs or receipt numbers.
2. Wait about 5 minutes (or open the website in a new Incognito window), then test:

| Test | Where | Expected |
|---|---|---|
| Notices, events | School home + *Notices* page | "[DEMO] …" notices and event |
| Exam date sheet | *Notices* page → bottom | Table; choose *Class 9* → only Maths + Drawing |
| Custom section + page | School and trust home page; footer link "[DEMO] Scholarship Scheme" | Section with bullets and button |
| Fee table + calculator | *Fees* page | Class-wise table; change class / hostel / route / months → total changes |
| **My Fee Status** | *Fees* page | ID **DEMO-0001** + DOB **14-05-2012** → balance, month-wise status. **DEMO-0002** + **20-08-2016** → with transport |
| Wrong ID | *Fees* page | "No student found…" (5 wrong tries → locked 15 min) |
| Admission form | *Admissions* page → *Apply Online* | Google Form; choose a class → class questions → student details |
| Admission request | Submit the form once, then Admin Panel → *Admission Requests* | Your entry → **Add as student** → you get a real ID (AHS-…) |
| Payment + receipt | Admin Panel → *Fee Payments → Record payment* → DEMO-0002 | Receipt opens for printing; website balance goes down |
| Photos | Admin Panel → *Photo Gallery* → "[DEMO] Sample Album" → upload 2–3 photos | Website gallery → click album → photo viewer |
| Notice with PDF | Admin Panel → *Notice Board → Add new* → attach a PDF | Website notice has a file icon; click opens the PDF |

3. When done: run **removeDemoData** → all DEMO items are deleted.
   Delete your test admission form response directly in the sheet tab *Admission Requests* (and the test student,
   if you created one, will stay with its ID; set its status to *Left*).

---

## Good to know

| Topic | Details |
|---|---|
| Cost | ₹0. Google Sheets, Drive, Forms and Apps Script are free. Free Google accounts allow about 20,000 website data requests a day, which is far more than a school needs (data is cached 5 minutes). |
| Storage | 15 GB free Google Drive. Photos are automatically resized to about 300 KB each before upload, so that is roughly 40,000 photos. |
| Student data | Stays private in the Google Sheet. The website only shows a student's fees after entering **Student ID + date of birth** (5 wrong tries → locked 15 minutes). |
| Student ID | Created automatically, e.g. `AHS-2027-0001`. Permanent: it never changes and is never reused. Students are never deleted; set status "Left" or "Passed Out". |
| Receipts | Numbered automatically (`R-2027-00001`). A receipt cannot be edited or deleted; it can only be **cancelled** with a reason, so the accounts stay correct. |
| Backup | Once a month: open the sheet → **File → Download → Microsoft Excel**. Keep the file safely. |
| Admission form | Created automatically with class-wise questions. To change questions: Admin Panel → Admission Requests → **Edit form questions**. Do **not** rename the questions *Class applying for*, *Student's full name*, *Date of birth*, *Gender*, *Father's name*, *Mother's name*, *Mobile number*, *Full address*, *Boys' hostel required?*, *School transport required?* because the Admin Panel reads them. |
| Hostel | Boys only: the Admin Panel refuses hostel for a girl student. |
| Editing the sheet directly | Possible, but prefer the Admin Panel. Never change the **first row** (column names) or the `lastStudentNo` / `lastReceiptNo` settings. |

## Email OTP for the admission form

Parents must verify their email before they get the admission form:
**Admissions → Apply Online → email → 6-digit code → "Open Admission Form"** (opens the Google Form with the
email and a verification number already filled in). In **Admin Panel → Admission Requests**, each application shows
**✔ Email verified** or **⚠ Not verified** (someone opened the form another way: call the parent to confirm).

- Codes are sent free from the trust Gmail. Limit: about **100 emails a day** (Google's free limit), which is plenty for admissions.
- A code is valid 10 minutes; max 3 codes per email per hour and 5 wrong tries.
- Turning admissions off (**Settings → Admissions open? → No**) also stops new codes.
- The `setup` function adds two questions at the top of the Google Form: *Parent's email* and *Verification number*.
  Do not delete or rename them.

## Version 1.4: academic pages (do this once)

Version 1.4 adds the academic pages (calendar, news bar, Student Corner, rules, links, facilities, committees,
achievements, FAQ), a fee disclaimer, and *hostel for boys only / hostel OR transport* in the admission form.
1. Copy-paste the new **Code.gs** and **Admin.html** into Apps Script → Save.
2. Choose **setup** → **Run**. It creates the 9 new tabs and fills them **once** with starter content
   (the same content the website already shows), and changes the admission form's facility questions:
   the form now asks the student's gender, then shows *None / Boys' hostel / School transport* to boys and
   *None / School transport* to girls. Old applications are kept and still read correctly.
3. **Deploy → Manage deployments** → for **both** deployments: ✏️ Edit → Version: **New version** → **Deploy**.
4. Open the website-data link with `?action=ping`: it must show `{"ok":true,"version":"1.4"}`.
5. In the Admin Panel, replace the placeholders: committee members (`[Name]`), and add the festival holidays
   (Holi, Diwali, Eid…) to **Academic Calendar** as the UP Government list is announced.

If you delete starter rows in the Admin Panel, running setup again will **not** bring them back.

## Updating the code later

If a new version of `Code.gs` / `Admin.html` is pushed to GitHub:
1. Copy-paste the new files into Apps Script (as in Step 2) → Save.
2. **Deploy → Manage deployments** → for **each** of the two deployments: ✏️ Edit → Version: **New version** → **Deploy**.
   The links stay the same, so nothing changes on the website.
3. If new tabs or columns were added, run **setup** once more (safe: it never deletes data).

## Troubleshooting

| Problem | Fix |
|---|---|
| Website shows the old sample notices | `apiUrl` in `assets/js/config.js` is empty or wrong, or the "Website data" deployment is not set to *Anyone*. Open `apiUrl` + `?action=ping` in a browser: it should show `{"ok":true…}`. |
| "Admin Panel – Access needed" | Sign in with the trust account or an added admin. In Chrome with several Google accounts, open the link in an **Incognito** window and sign in with just that account. |
| Changes take time to appear | The website refreshes data every 5 minutes; press reload. |
| "Exceeded maximum execution time" while uploading | Upload fewer photos at a time (20–30). |
