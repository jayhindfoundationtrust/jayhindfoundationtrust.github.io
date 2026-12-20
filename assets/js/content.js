/* ==================================================================
   JAYHIND FOUNDATION TRUST: EDIT THE WEBSITE CONTENT HERE
   ------------------------------------------------------------------
   Change the values inside the quotes "..." and save.
   Keep the commas and brackets as they are.
   Anything in [square brackets] is a placeholder, so replace it.
   A link left as "" (empty) will simply not be shown.
   See README.md for step-by-step help.
   ================================================================== */

const SITE = {

  /* ---------- Basic details ---------- */
  name: "Jayhind Foundation Trust",
  tagline: "Serving society through education and service",
  established: "[Year]",
  founder: "[Founder's Name]",

  /* ---------- Contact ---------- */
  phone: "+91 XXXXX XXXXX",
  phone2: "",
  email: "jayhindfoundationtrust.offical@gmail.com",
  address: "[Street / Village], [City], [District], [State] – [PIN]",
  mapQuery: "",        // what to search on Google Maps. Empty = uses address
  officeHours: "10:00 AM – 5:00 PM (Mon – Sat)",
  enquiryFormUrl: "",  // Google Form link for enquiries / volunteers (optional)
  social: { facebook: "", instagram: "", youtube: "" },

  /* ---------- Our school (shown on the home page) ---------- */
  school: {
    name: "Adarsh High School",
    url: "adarsh-high-school/",             // the school website (leave as is)
    logo: "assets/images/adarsh-high-school-logo.svg",
    about: "Our flagship institution, Adarsh High School, provides quality and affordable education with strong values, dedicated teachers and a disciplined environment, preparing students for board examinations and for life.",
    facts: [
      ["Classes", "1 to 10"],
      ["Board", "[Board Name]"],
      ["Medium", "[Hindi / English]"],
      ["Established", "[Year]"]
    ]
  },

  /* ---------- Activities ----------
     The first one is the school. Add/remove items as needed.
     icon can be: school, award, heart, users, leaf, book
     link: a page/website to open (optional)                              */
  activities: [
    { title: "Adarsh High School", icon: "school", link: "adarsh-high-school/",
      text: "Quality school education from Class 1 to 10 with strong values and excellent board results." },
    { title: "Scholarships & Student Support", icon: "award", link: "",
      text: "[Example] Fee support, books and uniforms for deserving students from economically weaker families." },
    { title: "Health & Awareness Camps", icon: "heart", link: "",
      text: "[Example] Free health check-up camps and awareness drives on hygiene, nutrition and well-being." },
    { title: "Community Welfare", icon: "users", link: "",
      text: "[Example] Support for families in need, cleanliness drives and celebrations that bring the community together." }
  ],

  /* ---------- Numbers shown on the home page ---------- */
  stats: [
    { value: "[000]+", label: "Students educated" },
    { value: "[00]+",  label: "Years of service" },
    { value: "[00]+",  label: "Scholarships given" },
    { value: "[00]+",  label: "Community programmes" }
  ],

  /* ---------- Trustees (photo: put file in assets/images/trustees/) ---------- */
  trustees: [
    { name: "[Name]", role: "Founder & Chairperson", photo: "" },
    { name: "[Name]", role: "Secretary",            photo: "" },
    { name: "[Name]", role: "Treasurer",            photo: "" },
    { name: "[Name]", role: "Trustee",              photo: "" }
  ],

  /* ---------- Registration details (leave value "" to hide a row) ---------- */
  registrations: [
    ["Trust Registration No.", "[Registration No. & Date]"],
    ["PAN", "[PAN]"],
    ["12A Registration", "[12A No.]"],
    ["80G Registration", "[80G No.]"],
    ["NGO Darpan ID", "[Darpan ID]"]
  ],

  /* ---------- Support / donation details (all empty = section shows "contact us") ---------- */
  donation: {
    note: "Donations to Jayhind Foundation Trust may be eligible for tax benefits under Section 80G. [Remove this line if not applicable]",
    upiId: "",
    accountName: "",
    accountNo: "",
    ifsc: "",
    bank: ""
  },

  /* ---------- Gallery albums (link = Google Drive folder / Photos album) ---------- */
  gallery: [
    { title: "Annual Day – Adarsh High School", date: "2026-12-01", link: "", cover: "" },
    { title: "Health Check-up Camp",            date: "2026-10-02", link: "", cover: "" },
    { title: "Independence Day",                date: "2026-08-15", link: "", cover: "" },
    { title: "Scholarship Distribution",        date: "2026-07-01", link: "", cover: "" },
    { title: "Tree Plantation Drive",           date: "2026-06-05", link: "", cover: "" },
    { title: "Community Programmes",            date: "",           link: "", cover: "" }
  ]
};
