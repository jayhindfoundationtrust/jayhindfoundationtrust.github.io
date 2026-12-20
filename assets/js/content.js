/* ==================================================================
   JAYHIND FOUNDATION TRUST: EDIT THE WEBSITE CONTENT HERE
   जयहिंद फाउंडेशन ट्रस्ट: वेबसाइट की सामग्री यहाँ बदलें
   ------------------------------------------------------------------
   • Change only the text inside quotes "..." and keep commas/brackets.
   • Every text has an English version and a Hindi version (ending _hi).
     If a _hi version is missing, the English text is shown in both.
   • Anything in [square brackets] is a placeholder, so replace it.
   • A link left as "" (empty) is not shown.
   See README.md for step-by-step help.
   ================================================================== */

const SITE = {

  siteKey: "trust",    // do not change

  /* Language shown first to new visitors: "hi" or "en" */
  defaultLang: "hi",

  /* ---------- Basic details ---------- */
  name: "Jayhind Foundation Trust",
  name_hi: "जयहिंद फाउंडेशन ट्रस्ट",
  tagline: "Serving society through education and service",
  tagline_hi: "शिक्षा और सेवा के माध्यम से समाज निर्माण",
  established: "XXXX",
  founder: "[Founder's Name]",
  founder_hi: "[संस्थापक का नाम]",

  /* ---------- Contact ---------- */
  phone: "+91 94502 74153",
  phone2: "",
  email: "jayhindfoundationtrust.offical@gmail.com",
  address: "Village & Post Pahariya, Block Panwari, District Mahoba, Uttar Pradesh – 210429",
  address_hi: "ग्राम एवं पोस्ट पहाड़िया, विकासखंड पनवाड़ी, जनपद महोबा, उत्तर प्रदेश – 210429",
  mapQuery: "Pahariya, Panwari, Mahoba, Uttar Pradesh 210429",   // what Google Maps searches
  officeHours: "10:00 AM – 5:00 PM (Mon – Sat)",
  officeHours_hi: "प्रातः 10:00 – सायं 5:00 (सोम – शनि)",
  enquiryFormUrl: "",  // Google Form link for enquiries / volunteers (optional)
  social: { facebook: "", instagram: "", youtube: "" },

  /* ---------- Our school (shown on the home and activities pages) ---------- */
  school: {
    name: "Adarsh High School",
    name_hi: "आदर्श हाई स्कूल",
    url: "adarsh-high-school/index.html",   // the school website (leave as is)
    logo: "assets/images/adarsh-high-school-logo.svg",
    about: "Our flagship institution in Pahariya (Panwari, Mahoba) provides quality, affordable Hindi-medium education under the UP Board, with dedicated teachers, a disciplined environment, a boys' hostel and school transport.",
    about_hi: "पहाड़िया (पनवाड़ी, महोबा) स्थित हमारा प्रमुख शिक्षण संस्थान यूपी बोर्ड के अंतर्गत हिंदी माध्यम में गुणवत्तापूर्ण एवं किफ़ायती शिक्षा प्रदान करता है। यहाँ समर्पित शिक्षक, अनुशासित वातावरण, बालक छात्रावास और विद्यालय वाहन की सुविधा उपलब्ध है।",
    // [label, Hindi label, value, Hindi value]
    facts: [
      ["Classes", "कक्षाएँ", "1 to 10", "1 से 10"],
      ["Board", "बोर्ड", "UP Board", "यूपी बोर्ड"],
      ["Medium", "माध्यम", "Hindi", "हिंदी"],
      ["Facilities", "सुविधाएँ", "Boys' Hostel & Transport", "बालक छात्रावास एवं परिवहन"]
    ]
  },

  /* ---------- Activities ----------
     The first one is the school. Add/remove items as needed.
     icon can be: school, award, heart, users, leaf, book
     link: a page/website to open (optional)                              */
  activities: [
    { title: "Adarsh High School", title_hi: "आदर्श हाई स्कूल", icon: "school", link: "adarsh-high-school/index.html",
      text: "Quality Hindi-medium education from Class 1 to 10 (UP Board) in Pahariya, Panwari (Mahoba), with a boys' hostel and school transport.",
      text_hi: "पहाड़िया, पनवाड़ी (महोबा) में कक्षा 1 से 10 तक हिंदी माध्यम में गुणवत्तापूर्ण शिक्षा (यूपी बोर्ड), बालक छात्रावास एवं विद्यालय वाहन सुविधा सहित।" },
    { title: "Scholarships & Student Support", title_hi: "छात्रवृत्ति एवं विद्यार्थी सहायता", icon: "award", link: "",
      text: "[Example] Fee support, books and uniforms for deserving students from economically weaker families.",
      text_hi: "[उदाहरण] आर्थिक रूप से कमज़ोर परिवारों के योग्य विद्यार्थियों को शुल्क, पुस्तकें और गणवेश में सहायता।" },
    { title: "Health & Awareness Camps", title_hi: "स्वास्थ्य एवं जागरूकता शिविर", icon: "heart", link: "",
      text: "[Example] Free health check-up camps and awareness drives on hygiene, nutrition and well-being.",
      text_hi: "[उदाहरण] निःशुल्क स्वास्थ्य जाँच शिविर तथा स्वच्छता, पोषण और स्वास्थ्य पर जागरूकता अभियान।" },
    { title: "Community Welfare", title_hi: "समाज कल्याण", icon: "users", link: "",
      text: "[Example] Support for families in need, cleanliness drives and events that bring the community together.",
      text_hi: "[उदाहरण] ज़रूरतमंद परिवारों की सहायता, स्वच्छता अभियान और समाज को जोड़ने वाले आयोजन।" }
  ],

  /* ---------- Numbers shown on the home page ---------- */
  stats: [
    { value: "XXX+",  label: "Students educated",     label_hi: "विद्यार्थियों को शिक्षा" },
    { value: "XX+",   label: "Years of service",      label_hi: "वर्षों की सेवा" },
    { value: "XX+",   label: "Scholarships given",    label_hi: "छात्रवृत्तियाँ प्रदान" },
    { value: "XX+",   label: "Community programmes",  label_hi: "सामुदायिक कार्यक्रम" }
  ],

  /* ---------- Trustees (photo: put file in assets/images/trustees/) ---------- */
  trustees: [
    { name: "[Name]", name_hi: "[नाम]", role: "Founder & Chairperson", role_hi: "संस्थापक एवं अध्यक्ष", photo: "" },
    { name: "[Name]", name_hi: "[नाम]", role: "Secretary",             role_hi: "सचिव",              photo: "" },
    { name: "[Name]", name_hi: "[नाम]", role: "Treasurer",             role_hi: "कोषाध्यक्ष",          photo: "" },
    { name: "[Name]", name_hi: "[नाम]", role: "Trustee",               role_hi: "ट्रस्टी",             photo: "" }
  ],

  /* ---------- Registration details: [label, Hindi label, value] (value "" hides the row) ---------- */
  registrations: [
    ["Trust Registration No.", "ट्रस्ट पंजीकरण संख्या", "XXXXX"],
    ["PAN", "पैन", "XXXXX"],
    ["12A Registration", "12A पंजीकरण", "XXXXX"],
    ["80G Registration", "80G पंजीकरण", "XXXXX"],
    ["NGO Darpan ID", "एनजीओ दर्पण आईडी", "XXXXX"]
  ],

  /* ---------- Support / donation ----------
     Bank / UPI details are NOT shown publicly (left empty on purpose).
     Visitors are asked to call or email; share details privately.        */
  donation: {
    note: "Donations to Jayhind Foundation Trust are eligible for tax deduction under Section 80G of the Income Tax Act, 1961.",
    note_hi: "जयहिंद फाउंडेशन ट्रस्ट को दिया गया दान आयकर अधिनियम, 1961 की धारा 80G के अंतर्गत कर कटौती के योग्य है।",
    upiId: "", accountName: "", accountNo: "", ifsc: "", bank: ""
  },

  /* ---------- Gallery albums (link = Google Drive folder / Photos album) ---------- */
  gallery: [
    { title: "Annual Day – Adarsh High School", title_hi: "वार्षिकोत्सव – आदर्श हाई स्कूल", date: "2026-12-01", link: "", cover: "" },
    { title: "Health Check-up Camp",            title_hi: "स्वास्थ्य जाँच शिविर",          date: "2026-10-02", link: "", cover: "" },
    { title: "Independence Day",                title_hi: "स्वतंत्रता दिवस",              date: "2026-08-15", link: "", cover: "" },
    { title: "Scholarship Distribution",        title_hi: "छात्रवृत्ति वितरण",             date: "2026-07-01", link: "", cover: "" },
    { title: "Tree Plantation Drive",           title_hi: "वृक्षारोपण अभियान",            date: "2026-06-05", link: "", cover: "" },
    { title: "Community Programmes",            title_hi: "सामुदायिक कार्यक्रम",           date: "",           link: "", cover: "" }
  ]
};
