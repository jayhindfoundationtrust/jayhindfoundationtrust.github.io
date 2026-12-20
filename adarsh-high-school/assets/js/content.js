/* ==================================================================
   ADARSH HIGH SCHOOL: EDIT THE WEBSITE CONTENT HERE
   आदर्श हाई स्कूल: वेबसाइट की सामग्री यहाँ बदलें
   ------------------------------------------------------------------
   • Change only the text inside quotes "..." and keep commas/brackets.
   • Every text has an English version and a Hindi version (ending _hi),
     e.g.  title: "Winter vacation",  title_hi: "शीतकालीन अवकाश"
     If a _hi version is missing, the English text is shown in both.
   • Anything in [square brackets] is a placeholder, so replace it.
   • Dates are always YYYY-MM-DD, e.g. "2027-01-26".
   • A link left as "" (empty) is not shown.
   See README.md for step-by-step help.
   ================================================================== */

const SITE = {

  siteKey: "school",   // do not change

  /* ---------- Language shown first to new visitors: "hi" or "en" ----------
     Visitors can switch any time with the "English / हिंदी" button.     */
  defaultLang: "hi",

  /* ---------- Basic details ---------- */
  name: "Adarsh High School",
  name_hi: "आदर्श हाई स्कूल",
  tagline: "Knowledge · Discipline · Character",
  tagline_hi: "ज्ञान · अनुशासन · संस्कार",
  motto: "विद्या ददाति विनयम्",              // shown in the footer
  established: "XXXX",
  board: "UP Board",
  board_hi: "यूपी बोर्ड",
  boardFull: "Uttar Pradesh Madhyamik Shiksha Parishad (UP Board), Prayagraj",
  boardFull_hi: "उत्तर प्रदेश माध्यमिक शिक्षा परिषद (यूपी बोर्ड), प्रयागराज",
  classes: "Class 1 to 10",
  classes_hi: "कक्षा 1 से 10",
  medium: "Hindi Medium",
  medium_hi: "हिंदी माध्यम",
  schoolTimings: "8:00 AM – 2:00 PM (Mon – Sat)",
  schoolTimings_hi: "प्रातः 8:00 – अपराह्न 2:00 (सोम – शनि)",
  officeHours: "9:00 AM – 3:00 PM (Mon – Sat)",
  officeHours_hi: "प्रातः 9:00 – अपराह्न 3:00 (सोम – शनि)",
  principalName: "[Principal's Name]",
  principalName_hi: "[प्रधानाचार्य का नाम]",

  /* ---------- Contact ---------- */
  phone: "+91 94502 74153",
  phone2: "",                               // optional second number
  email: "skaavi36@gmail.com",                 // temporary, change later
  address: "Village & Post Pahariya, Block Panwari, District Mahoba, Uttar Pradesh – 210429",
  address_hi: "ग्राम एवं पोस्ट पहाड़िया, विकासखंड पनवाड़ी, जनपद महोबा, उत्तर प्रदेश – 210429",
  mapQuery: "Pahariya, Panwari, Mahoba, Uttar Pradesh 210429",   // what Google Maps searches. Put the exact school name/location here later

  /* ---------- Links (paste Google Form / Drive links here) ---------- */
  trustName: "Jayhind Foundation Trust",
  trustName_hi: "जयहिंद फाउंडेशन ट्रस्ट",
  trustUrl: "../index.html",                // the trust website (leave as is)
  admissionFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLScagezyHF3Hm-vs1jHlRNCUNx2zgVLh6GvrCFZNAetNvaJ0tg/viewform",  // online admission Google Form (made by the Admin Panel setup)
  enquiryFormUrl: "",                       // Google Form for general enquiries
  feeStructureUrl: "",                      // Drive link to fee structure PDF
  academicCalendarUrl: "",                  // Drive link to academic calendar PDF
  social: { facebook: "", instagram: "", youtube: "" },

  /* ---------- Admissions banner ---------- */
  admissionsOpen: true,                     // true = show "Admissions Open" banner
  admissionsText: "Admissions open for session 2027–28",
  admissionsText_hi: "सत्र 2027–28 के लिए प्रवेश प्रारंभ",

  /* ---------- Google Sheet (optional, for staff to update notices) ----
     Columns: date | title | title_hi | link | tag | tag_hi
     File > Share > Publish to web > choose the sheet > CSV > Publish.
     Paste that link below; the list in this file is then ignored.        */
  noticesSheetCsv: "",
  eventsSheetCsv: "",                       // columns: date | title | title_hi | details | details_hi

  /* ---------- Numbers shown on the home page ---------- */
  stats: [
    { value: "XXX+",  label: "Students",              label_hi: "विद्यार्थी" },
    { value: "XX+",   label: "Qualified Teachers",    label_hi: "योग्य शिक्षक" },
    { value: "XX%",   label: "High School Result",    label_hi: "हाईस्कूल परीक्षा परिणाम" },
    { value: "XX+",   label: "Years of Excellence",   label_hi: "वर्षों का अनुभव" }
  ],

  /* ---------- Notice board (newest first) ---------- */
  notices: [
    { date: "2026-12-18", tag: "Exam", tag_hi: "परीक्षा",
      title: "Pre-board examination time table for Class 10 (sample notice)",
      title_hi: "कक्षा 10 की प्री-बोर्ड परीक्षा समय-सारणी (नमूना सूचना)", link: "" },
    { date: "2026-12-15", tag: "Holiday", tag_hi: "अवकाश",
      title: "Winter vacation from 25 December to 1 January (sample notice)",
      title_hi: "25 दिसंबर से 1 जनवरी तक शीतकालीन अवकाश (नमूना सूचना)", link: "" },
    { date: "2026-12-10", tag: "PTM", tag_hi: "अभिभावक बैठक",
      title: "Parent–Teacher Meeting on Saturday, 22 December (sample notice)",
      title_hi: "शनिवार, 22 दिसंबर को अभिभावक-शिक्षक बैठक (नमूना सूचना)", link: "" },
    { date: "2026-12-05", tag: "Admission", tag_hi: "प्रवेश",
      title: "Admissions open for session 2027–28 (sample notice)",
      title_hi: "सत्र 2027–28 के लिए प्रवेश प्रारंभ (नमूना सूचना)", link: "" },
    { date: "2026-11-28", tag: "Result", tag_hi: "परिणाम",
      title: "Half-yearly examination results declared (sample notice)",
      title_hi: "अर्धवार्षिक परीक्षा परिणाम घोषित (नमूना सूचना)", link: "" }
  ],

  /* ---------- Upcoming events ---------- */
  events: [
    { date: "2027-01-12", title: "National Youth Day", title_hi: "राष्ट्रीय युवा दिवस",
      details: "Speech and essay competition", details_hi: "भाषण एवं निबंध प्रतियोगिता" },
    { date: "2027-01-26", title: "Republic Day Celebration", title_hi: "गणतंत्र दिवस समारोह",
      details: "Flag hoisting, parade and cultural programme", details_hi: "ध्वजारोहण, परेड एवं सांस्कृतिक कार्यक्रम" },
    { date: "2027-02-02", title: "Class 10 Pre-Board Exams", title_hi: "कक्षा 10 प्री-बोर्ड परीक्षा",
      details: "As per the time table on the notice board", details_hi: "सूचना पट्ट पर दी गई समय-सारणी के अनुसार" },
    { date: "2027-02-28", title: "National Science Day", title_hi: "राष्ट्रीय विज्ञान दिवस",
      details: "Science exhibition by students", details_hi: "विद्यार्थियों द्वारा विज्ञान प्रदर्शनी" }
  ],

  /* ---------- Toppers (photo: put file in assets/images/toppers/) ---------- */
  toppers: [
    { name: "[Student Name]", name_hi: "[विद्यार्थी का नाम]", detail: "High School · 2025–26", detail_hi: "हाईस्कूल · 2025–26", score: "XX.X%", photo: "" },
    { name: "[Student Name]", name_hi: "[विद्यार्थी का नाम]", detail: "High School · 2025–26", detail_hi: "हाईस्कूल · 2025–26", score: "XX.X%", photo: "" },
    { name: "[Student Name]", name_hi: "[विद्यार्थी का नाम]", detail: "High School · 2025–26", detail_hi: "हाईस्कूल · 2025–26", score: "XX.X%", photo: "" }
  ],

  /* ---------- Teachers (photo: put file in assets/images/faculty/) ---------- */
  faculty: [
    { name: "[Principal's Name]", name_hi: "[प्रधानाचार्य का नाम]", role: "Principal", role_hi: "प्रधानाचार्य", subject: "", qualification: "[M.A., B.Ed.]", photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Mathematics",    subject_hi: "गणित",          qualification: "[M.Sc., B.Ed.]", photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Science",        subject_hi: "विज्ञान",        qualification: "[M.Sc., B.Ed.]", photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Hindi",          subject_hi: "हिंदी",          qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "English",        subject_hi: "अंग्रेज़ी",       qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Social Science", subject_hi: "सामाजिक विज्ञान", qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Sanskrit",       subject_hi: "संस्कृत",        qualification: "[M.A., B.Ed.]",  photo: "" },
    { name: "[Teacher Name]", name_hi: "[शिक्षक का नाम]", role: "Teacher", role_hi: "शिक्षक", subject: "Computer",       subject_hi: "कंप्यूटर",       qualification: "[BCA / MCA]",    photo: "" }
  ],

  /* ---------- Photo gallery albums ----------
     link  = Google Drive folder / Google Photos album (shared as "Anyone with the link")
     cover = one small photo saved in assets/images/gallery/ (optional)            */
  gallery: [
    { title: "Annual Day",          title_hi: "वार्षिकोत्सव",           date: "2026-12-01", link: "", cover: "" },
    { title: "Independence Day",    title_hi: "स्वतंत्रता दिवस",        date: "2026-08-15", link: "", cover: "" },
    { title: "Science Exhibition",  title_hi: "विज्ञान प्रदर्शनी",       date: "2026-02-28", link: "", cover: "" },
    { title: "Sports Day",          title_hi: "खेल दिवस",              date: "2026-01-20", link: "", cover: "" },
    { title: "Hostel & Campus",     title_hi: "छात्रावास एवं परिसर",    date: "",           link: "", cover: "" },
    { title: "Educational Tour",    title_hi: "शैक्षिक भ्रमण",          date: "",           link: "", cover: "" }
  ],

  /* ---------- Downloads (Drive links to PDFs) ---------- */
  downloads: [
    { title: "Academic Calendar 2026–27",   title_hi: "शैक्षणिक कैलेंडर 2026–27", link: "" },
    { title: "Syllabus – Class 9 & 10",     title_hi: "पाठ्यक्रम – कक्षा 9 व 10",  link: "" },
    { title: "Fee Structure",               title_hi: "शुल्क विवरण",              link: "" },
    { title: "Admission Form (printable)",  title_hi: "प्रवेश फ़ॉर्म (प्रिंट हेतु)", link: "" },
    { title: "Book List",                   title_hi: "पुस्तक सूची",              link: "" }
  ],

  /* ---------- Public disclosure: [label, Hindi label, value, Hindi value (optional)] ---------- */
  disclosure: [
    ["Name of the School", "विद्यालय का नाम", "Adarsh High School", "आदर्श हाई स्कूल"],
    ["Managed by", "संचालक संस्था", "Jayhind Foundation Trust", "जयहिंद फाउंडेशन ट्रस्ट"],
    ["Address", "पता", "Village & Post Pahariya, Block Panwari, District Mahoba, Uttar Pradesh – 210429", "ग्राम एवं पोस्ट पहाड़िया, विकासखंड पनवाड़ी, जनपद महोबा, उत्तर प्रदेश – 210429"],
    ["Principal", "प्रधानाचार्य", "[Principal's Name]", "[प्रधानाचार्य का नाम]"],
    ["Board", "बोर्ड", "UP Board (Uttar Pradesh Madhyamik Shiksha Parishad)", "उत्तर प्रदेश माध्यमिक शिक्षा परिषद (यूपी बोर्ड)"],
    ["Recognition (Manyata) No. & Year", "मान्यता संख्या एवं वर्ष", "XXXXX"],
    ["UP Board School Code", "यूपी बोर्ड विद्यालय कोड", "XXXXX"],
    ["UDISE+ Code", "यू-डाइस+ कोड", "XXXXX"],
    ["Year of Establishment", "स्थापना वर्ष", "XXXX"],
    ["Classes Run", "संचालित कक्षाएँ", "Class 1 to 10", "कक्षा 1 से 10"],
    ["Medium of Instruction", "शिक्षण माध्यम", "Hindi", "हिंदी"],
    ["Total Teachers", "कुल शिक्षक", "XX"],
    ["Total Students", "कुल विद्यार्थी", "XXX"],
    ["Classrooms", "कक्षा-कक्ष", "XX"],
    ["Laboratories", "प्रयोगशालाएँ", "[Science Lab, Computer Lab]", "[विज्ञान प्रयोगशाला, कंप्यूटर प्रयोगशाला]"],
    ["Library", "पुस्तकालय", "XXXX books", "XXXX पुस्तकें"],
    ["Hostel", "छात्रावास", "Available (boys only)", "उपलब्ध (केवल छात्रों / बालकों हेतु)"],
    ["Transport", "परिवहन सुविधा", "Available", "उपलब्ध"],
    ["Playground", "खेल का मैदान", "[Yes]", "[हाँ]"],
    ["Drinking Water & Separate Toilets", "पेयजल एवं पृथक शौचालय", "[Yes]", "[हाँ]"]
  ]
};
