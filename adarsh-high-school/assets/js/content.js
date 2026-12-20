/* ==================================================================
   ADARSH HIGH SCHOOL: EDIT THE WEBSITE CONTENT HERE
   ------------------------------------------------------------------
   Most text, lists and contact details on the school website come
   from this one file. Change the values inside the quotes "..." and
   save. Keep the commas and brackets as they are.

   Anything in [square brackets] is a placeholder, so replace it.
   Dates must be written as YYYY-MM-DD, e.g. "2027-01-26".
   A link left as "" (empty) simply will not be shown.
   See README.md for step-by-step help.
   ================================================================== */

const SITE = {

  /* ---------- Basic details ---------- */
  name: "Adarsh High School",
  tagline: "Knowledge · Discipline · Character",
  motto: "Vidya Dadati Vinayam",            // shown in the footer
  established: "[Year]",
  board: "[Board Name]",                    // e.g. "MP Board (MPBSE)" or "CBSE"
  affiliationNo: "[Affiliation No.]",
  udise: "[UDISE Code]",
  classes: "Class 1 to 10",
  medium: "[Hindi / English] Medium",
  schoolTimings: "8:00 AM – 2:00 PM (Mon – Sat)",
  officeHours: "9:00 AM – 3:00 PM (Mon – Sat)",
  principalName: "[Principal's Name]",

  /* ---------- Contact ---------- */
  phone: "+91 XXXXX XXXXX",
  phone2: "",                               // optional second number
  email: "[school-email]@gmail.com",
  address: "[Street / Village], [City], [District], [State] – [PIN]",
  mapQuery: "",   // what to search on Google Maps, e.g. "Adarsh High School, Bhopal". Empty = uses address

  /* ---------- Links (paste Google Form / Drive links here) ---------- */
  trustName: "Jayhind Foundation Trust",
  trustUrl: "../",                          // the trust website (leave as "../")
  admissionFormUrl: "",                     // Google Form for online admission enquiry
  enquiryFormUrl: "",                       // Google Form for general enquiries
  feeStructureUrl: "",                      // Drive link to fee structure PDF
  academicCalendarUrl: "",                  // Drive link to academic calendar PDF
  social: { facebook: "", instagram: "", youtube: "" },

  /* ---------- Admissions banner ---------- */
  admissionsOpen: true,                     // true = show "Admissions Open" banner
  admissionsText: "Admissions open for session 2027–28",

  /* ---------- Google Sheet (optional, for staff to update notices) ----
     Make a Google Sheet with columns:  date | title | link | tag
     File > Share > Publish to web > choose the sheet > CSV > Publish.
     Paste that link below. The website will then read notices from the
     Sheet automatically and the list in this file is ignored.          */
  noticesSheetCsv: "",
  eventsSheetCsv: "",                       // columns: date | title | details

  /* ---------- Numbers shown on the home page ---------- */
  stats: [
    { value: "[000]+", label: "Students" },
    { value: "[00]+",  label: "Qualified Teachers" },
    { value: "[00]%",  label: "Class 10 Board Result" },
    { value: "[00]+",  label: "Years of Excellence" }
  ],

  /* ---------- Notice board (newest first) ---------- */
  notices: [
    { date: "2026-12-18", title: "Pre-board examination time table for Class 10 (sample notice)", link: "", tag: "Exam" },
    { date: "2026-12-15", title: "Winter vacation from 25 December to 1 January (sample notice)", link: "", tag: "Holiday" },
    { date: "2026-12-10", title: "Parent–Teacher Meeting on Saturday, 22 December (sample notice)", link: "", tag: "PTM" },
    { date: "2026-12-05", title: "Admissions open for session 2027–28 (sample notice)", link: "", tag: "Admission" },
    { date: "2026-11-28", title: "Half-yearly examination results declared (sample notice)", link: "", tag: "Result" }
  ],

  /* ---------- Upcoming events ---------- */
  events: [
    { date: "2027-01-12", title: "National Youth Day",           details: "Speech and essay competition" },
    { date: "2027-01-26", title: "Republic Day Celebration",     details: "Flag hoisting, parade and cultural programme" },
    { date: "2027-02-02", title: "Class 10 Pre-Board Exams",     details: "As per the time table on the notice board" },
    { date: "2027-02-28", title: "National Science Day",         details: "Science exhibition by students" }
  ],

  /* ---------- Toppers / achievers (photo: put file in assets/images/toppers/) ---------- */
  toppers: [
    { name: "[Student Name]", detail: "Class 10 · 2025–26", score: "[00.0]%", photo: "" },
    { name: "[Student Name]", detail: "Class 10 · 2025–26", score: "[00.0]%", photo: "" },
    { name: "[Student Name]", detail: "Class 10 · 2025–26", score: "[00.0]%", photo: "" }
  ],

  /* ---------- Teachers (photo: put file in assets/images/faculty/) ---------- */
  faculty: [
    { name: "[Principal's Name]", role: "Principal",       subject: "",                 qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]",     role: "Senior Teacher",  subject: "Mathematics",      qualification: "[M.Sc., B.Ed.]", photo: "" },
    { name: "[Teacher Name]",     role: "Senior Teacher",  subject: "Science",          qualification: "[M.Sc., B.Ed.]", photo: "" },
    { name: "[Teacher Name]",     role: "Teacher",         subject: "English",          qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]",     role: "Teacher",         subject: "Hindi",            qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]",     role: "Teacher",         subject: "Social Science",   qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]",     role: "Teacher",         subject: "Computer Science", qualification: "[BCA / MCA]",    photo: "" },
    { name: "[Teacher Name]",     role: "Teacher",         subject: "Physical Education", qualification: "[B.P.Ed.]",    photo: "" }
  ],

  /* ---------- Photo gallery albums ----------
     link  = Google Drive folder / Google Photos album link (shared as "Anyone with the link")
     cover = one small photo saved in assets/images/gallery/ (optional)            */
  gallery: [
    { title: "Annual Day",            date: "2026-12-01", link: "", cover: "" },
    { title: "Independence Day",      date: "2026-08-15", link: "", cover: "" },
    { title: "Science Exhibition",    date: "2026-02-28", link: "", cover: "" },
    { title: "Sports Day",            date: "2026-01-20", link: "", cover: "" },
    { title: "Classrooms & Campus",   date: "",           link: "", cover: "" },
    { title: "Educational Tour",      date: "",           link: "", cover: "" }
  ],

  /* ---------- Downloads (Drive links to PDFs) ---------- */
  downloads: [
    { title: "Academic Calendar 2026–27", link: "" },
    { title: "Syllabus – Class 9 & 10",   link: "" },
    { title: "Fee Structure",             link: "" },
    { title: "Admission Form (printable)", link: "" },
    { title: "Book List",                 link: "" }
  ],

  /* ---------- Mandatory public disclosure ---------- */
  disclosure: [
    ["Name of the School", "Adarsh High School"],
    ["Managed by", "Jayhind Foundation Trust"],
    ["Address", "[Full address]"],
    ["Principal", "[Principal's Name]"],
    ["Board / Affiliation No.", "[Board Name] / [Affiliation No.]"],
    ["UDISE Code", "[UDISE Code]"],
    ["Year of Establishment", "[Year]"],
    ["Recognition Status", "[Recognised by … / Order No. …]"],
    ["Classes Run", "Class 1 to 10"],
    ["Medium of Instruction", "[Hindi / English]"],
    ["Total Teachers", "[00]"],
    ["Total Students", "[000]"],
    ["Classrooms", "[00]"],
    ["Laboratories", "[Science Lab, Computer Lab]"],
    ["Library", "[0000] books"],
    ["Playground", "[Yes / Size]"],
    ["Drinking Water & Separate Toilets", "[Yes]"],
    ["School Management Committee", "[List / link]"]
  ]
};
