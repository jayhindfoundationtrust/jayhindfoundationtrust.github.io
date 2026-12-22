/* =====================================================================
   Jayhind Foundation Trust · Adarsh High School: Website Admin Backend
   ---------------------------------------------------------------------
   Google Apps Script, bound to the Google Sheet "Jayhind Website Data".
   It provides:
     1. The ADMIN PANEL (Admin.html): staff log in with Google.
     2. A small DATA SERVICE that the website reads (notices, gallery,
        exams, fees, sections, calendar, news bar, facilities, student
        corner, links, rules, FAQ, committees, achievements) and the
        student fee lookup.
   Storage: Google Sheets (data) + Google Drive (files & photos). Cost: ₹0.

   Setup: see admin-backend/SETUP.md. Run setup() once, then deploy.
   You do not need to change anything in this file.
   ===================================================================== */

var APP_VERSION = '1.4'; // shown by ?action=ping: check that both deployments run the newest version
var TZ = 'Asia/Kolkata';

/* ---------- Sheet layouts (first row = these column keys) ---------- */
var SHEETS = {
  Settings:     ['key', 'value', 'note'],
  Notices:      ['id', 'date', 'title', 'title_hi', 'tag', 'tag_hi', 'link', 'fileId', 'site', 'visible', 'createdOn'],
  Events:       ['id', 'date', 'title', 'title_hi', 'details', 'details_hi', 'site', 'visible'],
  Exams:        ['id', 'exam', 'exam_hi', 'class', 'date', 'subject', 'subject_hi', 'time', 'visible'],
  Downloads:    ['id', 'date', 'title', 'title_hi', 'category', 'link', 'fileId', 'site', 'visible'],
  Albums:       ['id', 'title', 'title_hi', 'date', 'site', 'folderId', 'coverId', 'visible', 'order'],
  Photos:       ['id', 'albumId', 'fileId', 'caption', 'order', 'createdOn'],
  Sections:     ['id', 'title', 'title_hi', 'body', 'body_hi', 'imageId', 'buttonText', 'buttonText_hi', 'buttonLink', 'placement', 'site', 'order', 'visible', 'slug'],
  FeeStructure: ['class', 'admission', 'tuition', 'exam', 'annual', 'other', 'note'],
  Transport:    ['id', 'route', 'route_hi', 'monthly', 'visible'],
  Students:     ['id', 'name', 'father', 'mother', 'dob', 'gender', 'class', 'section', 'mobile', 'address', 'hostel', 'route',
                 'feeFrom', 'feeTo', 'newAdmission', 'concession', 'concessionNote', 'session', 'status', 'formRow', 'notes', 'createdOn', 'updatedOn', 'email'],
  Verifications: ['token', 'email', 'createdOn'],
  Payments:     ['receipt', 'date', 'studentId', 'session', 'amount', 'mode', 'head', 'remarks', 'status', 'enteredBy', 'createdOn'],
  // academic pages (v1.4)
  Calendar:     ['id', 'date', 'endDate', 'title', 'title_hi', 'type', 'details', 'details_hi', 'visible'],
  Ticker:       ['id', 'text', 'text_hi', 'link', 'until', 'order', 'visible'],
  Facilities:   ['id', 'title', 'title_hi', 'body', 'body_hi', 'icon', 'imageId', 'order', 'visible'],
  Corner:       ['id', 'class', 'type', 'subject', 'subject_hi', 'title', 'title_hi', 'details', 'details_hi', 'link', 'fileId', 'date', 'dueDate', 'visible'],
  Links:        ['id', 'title', 'title_hi', 'url', 'category', 'details', 'details_hi', 'order', 'visible'],
  Rules:        ['id', 'category', 'title', 'title_hi', 'body', 'body_hi', 'order', 'visible'],
  FAQ:          ['id', 'question', 'question_hi', 'answer', 'answer_hi', 'category', 'order', 'visible'],
  Committees:   ['id', 'title', 'title_hi', 'about', 'about_hi', 'members', 'members_hi', 'order', 'visible'],
  Achievements: ['id', 'type', 'year', 'title', 'title_hi', 'body', 'body_hi', 'imageId', 'order', 'visible']
};
var KEY_COL = { Settings: 'key', FeeStructure: 'class', Payments: 'receipt' }; // default key column is "id"
var EDITABLE = ['Notices', 'Events', 'Exams', 'Downloads', 'Albums', 'Sections', 'Transport', 'Students', 'Payments',
  'Calendar', 'Ticker', 'Facilities', 'Corner', 'Links', 'Rules', 'FAQ', 'Committees', 'Achievements'];
var ACADEMIC = ['Calendar', 'Ticker', 'Facilities', 'Corner', 'Links', 'Rules', 'FAQ', 'Committees', 'Achievements'];

var DEFAULT_SETTINGS = [
  ['schoolName', 'Adarsh High School', 'Shown on receipts'],
  ['schoolName_hi', 'आदर्श हाई स्कूल', ''],
  ['schoolAddress', 'Village & Post Pahariya, Block Panwari, District Mahoba (UP) – 210429', 'Shown on receipts'],
  ['schoolPhone', '+91 94502 74153', 'Shown on receipts'],
  ['session', '2027-28', 'Current academic session'],
  ['sessionStart', '2027-04', 'First month of fees (YYYY-MM)'],
  ['sessionEnd', '2028-03', 'Last month of fees (YYYY-MM)'],
  ['admissionsOpen', 'Yes', 'Yes / No'],
  ['admissionsText', 'Admissions open for session 2027–28', ''],
  ['admissionsText_hi', 'सत्र 2027–28 के लिए प्रवेश प्रारंभ', ''],
  ['admissionFormUrl', '', 'Filled automatically by setup()'],
  ['admissionFormEditUrl', '', 'Filled automatically by setup()'],
  ['admissionFormId', '', 'Filled automatically by setup()'],
  ['hostelMonthly', '0', 'Boys hostel fee per month (₹)'],
  ['hostelOneTime', '0', 'Hostel admission / security, one-time (₹)'],
  ['hostelNote', 'Hostel is available for boys only.', ''],
  ['hostelNote_hi', 'छात्रावास केवल छात्रों (बालकों) के लिए उपलब्ध है।', ''],
  ['feeNote', 'Fees are payable at the school office. Please keep your receipt.', ''],
  ['feeNote_hi', 'शुल्क विद्यालय कार्यालय में जमा करें। कृपया रसीद संभाल कर रखें।', ''],
  ['feeDisclaimer', 'The fees shown here are tentative and only for guidance. The final fee is confirmed by the school office at the time of admission. Please contact the school office for the exact amount.', 'Shown on the Fees page'],
  ['feeDisclaimer_hi', 'यहाँ दिखाया गया शुल्क अनुमानित है और केवल जानकारी के लिए है। अंतिम शुल्क प्रवेश के समय विद्यालय कार्यालय द्वारा तय किया जाता है। सही राशि के लिए कृपया विद्यालय कार्यालय से संपर्क करें।', ''],
  ['tickerOn', 'Yes', 'Scrolling news bar on the website: Yes / No'],
  ['studentIdPrefix', 'AHS', 'Student IDs look like AHS-2027-0001'],
  ['lastStudentNo', '0', 'Do not edit: used for unique student IDs'],
  ['lastReceiptNo', '0', 'Do not edit: used for receipt numbers'],
  ['admins', '', 'Extra admin Gmail addresses, comma separated (managed from the Admin Panel)'],
  ['folderId', '', 'Google Drive folder for website files (filled by setup)'],
  ['websiteUrl', 'https://jayhindfoundationtrust.github.io/adarsh-high-school/index.html', '']
];

var FEE_HEADS = [
  ['admission', 'Admission fee (one-time, new students)', 'प्रवेश शुल्क (एकमुश्त, नए विद्यार्थी)'],
  ['tuition', 'Tuition fee (per month)', 'शिक्षण शुल्क (प्रति माह)'],
  ['exam', 'Exam fee (per year)', 'परीक्षा शुल्क (वार्षिक)'],
  ['annual', 'Annual charges (per year)', 'वार्षिक शुल्क'],
  ['other', 'Other charges (per year)', 'अन्य शुल्क (वार्षिक)']
];

/* SEED:BEGIN (starter content, generated; setup() copies it into each new tab once) */
var SEED = {"Calendar":[{"id":"cal1","date":"2027-01-26","endDate":"","title":"Republic Day (flag hoisting, cultural programme)","title_hi":"गणतंत्र दिवस (ध्वजारोहण, सांस्कृतिक कार्यक्रम)","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal2","date":"2027-04-01","endDate":"","title":"New session 2027–28 begins","title_hi":"नया सत्र 2027–28 प्रारंभ","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal3","date":"2027-04-14","endDate":"","title":"Dr. B. R. Ambedkar Jayanti","title_hi":"डॉ. भीमराव अंबेडकर जयंती","type":"holiday","details":"Holiday dates follow the UP Government / UP Board holiday list. Festival holidays are announced on the notice board.","details_hi":"अवकाश की तिथियाँ उत्तर प्रदेश सरकार / यूपी बोर्ड की अवकाश तालिका के अनुसार। त्योहारों के अवकाश की सूचना सूचना पट्ट पर दी जाएगी।","visible":"Yes"},{"id":"cal4","date":"2027-05-20","endDate":"2027-06-30","title":"Summer vacation","title_hi":"ग्रीष्मकालीन अवकाश","type":"vacation","details":"Holiday dates follow the UP Government / UP Board holiday list. Festival holidays are announced on the notice board.","details_hi":"अवकाश की तिथियाँ उत्तर प्रदेश सरकार / यूपी बोर्ड की अवकाश तालिका के अनुसार। त्योहारों के अवकाश की सूचना सूचना पट्ट पर दी जाएगी।","visible":"Yes"},{"id":"cal5","date":"2027-07-01","endDate":"","title":"School reopens after summer vacation","title_hi":"ग्रीष्मावकाश के बाद विद्यालय पुनः प्रारंभ","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal6","date":"2027-08-15","endDate":"","title":"Independence Day (flag hoisting, cultural programme)","title_hi":"स्वतंत्रता दिवस (ध्वजारोहण, सांस्कृतिक कार्यक्रम)","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal7","date":"2027-09-05","endDate":"","title":"Teachers' Day","title_hi":"शिक्षक दिवस","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal8","date":"2027-10-02","endDate":"","title":"Gandhi Jayanti","title_hi":"गांधी जयंती","type":"holiday","details":"Holiday dates follow the UP Government / UP Board holiday list. Festival holidays are announced on the notice board.","details_hi":"अवकाश की तिथियाँ उत्तर प्रदेश सरकार / यूपी बोर्ड की अवकाश तालिका के अनुसार। त्योहारों के अवकाश की सूचना सूचना पट्ट पर दी जाएगी।","visible":"Yes"},{"id":"cal9","date":"2027-11-14","endDate":"","title":"Children's Day","title_hi":"बाल दिवस","type":"event","details":"","details_hi":"","visible":"Yes"},{"id":"cal10","date":"2027-12-25","endDate":"","title":"Christmas","title_hi":"क्रिसमस","type":"holiday","details":"Holiday dates follow the UP Government / UP Board holiday list. Festival holidays are announced on the notice board.","details_hi":"अवकाश की तिथियाँ उत्तर प्रदेश सरकार / यूपी बोर्ड की अवकाश तालिका के अनुसार। त्योहारों के अवकाश की सूचना सूचना पट्ट पर दी जाएगी।","visible":"Yes"},{"id":"cal11","date":"2027-12-31","endDate":"2028-01-14","title":"Winter vacation","title_hi":"शीतकालीन अवकाश","type":"vacation","details":"Holiday dates follow the UP Government / UP Board holiday list. Festival holidays are announced on the notice board.","details_hi":"अवकाश की तिथियाँ उत्तर प्रदेश सरकार / यूपी बोर्ड की अवकाश तालिका के अनुसार। त्योहारों के अवकाश की सूचना सूचना पट्ट पर दी जाएगी।","visible":"Yes"},{"id":"cal12","date":"2028-01-26","endDate":"","title":"Republic Day (flag hoisting, cultural programme)","title_hi":"गणतंत्र दिवस (ध्वजारोहण, सांस्कृतिक कार्यक्रम)","type":"event","details":"","details_hi":"","visible":"Yes"}],"Facilities":[{"id":"fac1","icon":"book","title":"Library","title_hi":"पुस्तकालय","body":"A library with textbooks, reference books, story books, newspapers and magazines in Hindi and English. Students get a library period every week and can borrow books.","body_hi":"हिंदी एवं अंग्रेज़ी की पाठ्य पुस्तकें, संदर्भ ग्रंथ, कहानी की पुस्तकें, समाचार पत्र एवं पत्रिकाएँ। प्रत्येक सप्ताह पुस्तकालय कालांश और पुस्तकें घर ले जाने की सुविधा।","imageId":"","order":"1","visible":"Yes"},{"id":"fac2","icon":"flask","title":"Science Laboratory","title_hi":"विज्ञान प्रयोगशाला","body":"Practical work in physics, chemistry and biology for Classes 9 and 10, as required by the UP Board syllabus, under a teacher's guidance.","body_hi":"यूपी बोर्ड पाठ्यक्रम के अनुसार कक्षा 9 व 10 के लिए भौतिकी, रसायन एवं जीव विज्ञान के प्रयोग, शिक्षक के मार्गदर्शन में।","imageId":"","order":"2","visible":"Yes"},{"id":"fac3","icon":"monitor","title":"Computer Room","title_hi":"कंप्यूटर कक्ष","body":"Basic computer education: typing, MS Office, internet safety and digital skills.","body_hi":"कंप्यूटर की बुनियादी शिक्षा: टाइपिंग, एमएस ऑफ़िस, इंटरनेट सुरक्षा एवं डिजिटल कौशल।","imageId":"","order":"3","visible":"Yes"},{"id":"fac4","icon":"trophy","title":"Playground & Sports","title_hi":"खेल मैदान एवं खेलकूद","body":"A playground for kabaddi, kho-kho, volleyball, cricket and athletics. Daily PT and yoga, and an annual sports day.","body_hi":"कबड्डी, खो-खो, वॉलीबॉल, क्रिकेट एवं एथलेटिक्स के लिए खेल मैदान। प्रतिदिन पीटी एवं योग तथा वार्षिक खेलकूद दिवस।","imageId":"","order":"4","visible":"Yes"},{"id":"fac5","icon":"bed","title":"Boys' Hostel","title_hi":"बालक छात्रावास","body":"A safe hostel for boys from distant villages, with a warden, nutritious meals, fixed study hours and evening self-study under supervision.","body_hi":"दूर के गाँवों के छात्रों (बालकों) के लिए सुरक्षित छात्रावास: वार्डन की देखरेख, पौष्टिक भोजन, निश्चित अध्ययन समय एवं सायंकालीन स्व-अध्ययन।","imageId":"","order":"5","visible":"Yes"},{"id":"fac6","icon":"bus","title":"School Transport","title_hi":"विद्यालय वाहन","body":"School vehicles on routes around Pahariya and Panwari, with a trained driver and attendant.","body_hi":"पहाड़िया एवं पनवाड़ी के आसपास के मार्गों पर विद्यालय वाहन, प्रशिक्षित चालक एवं सहायक के साथ।","imageId":"","order":"6","visible":"Yes"},{"id":"fac7","icon":"drop","title":"Clean Drinking Water","title_hi":"स्वच्छ पेयजल","body":"Clean, filtered drinking water and separate, clean toilets for boys and girls.","body_hi":"स्वच्छ एवं फ़िल्टर किया हुआ पेयजल तथा बालक-बालिकाओं के लिए अलग-अलग स्वच्छ शौचालय।","imageId":"","order":"7","visible":"Yes"},{"id":"fac8","icon":"camera","title":"CCTV & Safety","title_hi":"सीसीटीवी एवं सुरक्षा","body":"CCTV cameras in the campus, a fire extinguisher, a boundary wall and a gate register for visitors.","body_hi":"परिसर में सीसीटीवी कैमरे, अग्निशामक यंत्र, चारदीवारी एवं आगंतुकों के लिए गेट रजिस्टर।","imageId":"","order":"8","visible":"Yes"},{"id":"fac9","icon":"plus","title":"First Aid & Health","title_hi":"प्राथमिक चिकित्सा एवं स्वास्थ्य","body":"A first-aid box in every block and regular health check-ups with the local health centre.","body_hi":"प्रत्येक भवन में प्राथमिक चिकित्सा बॉक्स एवं स्थानीय स्वास्थ्य केंद्र के सहयोग से नियमित स्वास्थ्य जाँच।","imageId":"","order":"9","visible":"Yes"}],"Rules":[{"id":"rule1","category":"timings","title":"School timings","title_hi":"विद्यालय का समय","body":"- School: 8:00 AM – 2:00 PM (Monday – Saturday)\n- Summer and winter timings, if changed, are announced on the notice board.\n- Students must reach school 10 minutes before the morning assembly.\n- Office: 9:00 AM – 3:00 PM (Monday – Saturday)","body_hi":"- विद्यालय: प्रातः 8:00 – अपराह्न 2:00 (सोमवार – शनिवार)\n- ग्रीष्म एवं शीतकाल में समय बदलने पर सूचना पट्ट पर सूचित किया जाएगा।\n- विद्यार्थी प्रार्थना सभा से 10 मिनट पहले विद्यालय पहुँचें।\n- कार्यालय: प्रातः 9:00 – अपराह्न 3:00 (सोमवार – शनिवार)","order":"1","visible":"Yes"},{"id":"rule2","category":"uniform","title":"Uniform – Boys","title_hi":"गणवेश – बालक","body":"- Summer: white shirt, navy blue trousers, black shoes, navy blue socks, school belt and tie\n- Winter: add a navy blue sweater or blazer\n- Hair neatly cut; nails trimmed","body_hi":"- ग्रीष्मकाल: सफ़ेद शर्ट, गहरी नीली पैंट, काले जूते, नीले मोज़े, विद्यालय की बेल्ट एवं टाई\n- शीतकाल: साथ में गहरा नीला स्वेटर या ब्लेज़र\n- बाल व्यवस्थित कटे हों; नाखून कटे हों","order":"2","visible":"Yes"},{"id":"rule3","category":"uniform","title":"Uniform – Girls","title_hi":"गणवेश – बालिका","body":"- Summer: white kurta / shirt, navy blue salwar / skirt, white dupatta, black shoes, school belt and tie\n- Winter: add a navy blue sweater or blazer\n- Hair neatly tied with black or blue ribbons","body_hi":"- ग्रीष्मकाल: सफ़ेद कुर्ता / शर्ट, गहरी नीली सलवार / स्कर्ट, सफ़ेद दुपट्टा, काले जूते, विद्यालय की बेल्ट एवं टाई\n- शीतकाल: साथ में गहरा नीला स्वेटर या ब्लेज़र\n- बाल काले या नीले रिबन से व्यवस्थित बँधे हों","order":"3","visible":"Yes"},{"id":"rule4","category":"attendance","title":"Attendance","title_hi":"उपस्थिति","body":"- At least 75% attendance is needed to appear in the annual and UP Board examinations.\n- For leave, parents must send a written application. Medical leave needs a doctor's certificate.\n- If a student is absent for 3 days without information, the school will contact the parents.","body_hi":"- वार्षिक एवं यूपी बोर्ड परीक्षा में बैठने के लिए कम से कम 75% उपस्थिति आवश्यक है।\n- अवकाश हेतु अभिभावक लिखित प्रार्थना पत्र भेजें। चिकित्सा अवकाश हेतु डॉक्टर का प्रमाण पत्र आवश्यक है।\n- बिना सूचना 3 दिन अनुपस्थित रहने पर विद्यालय अभिभावक से संपर्क करेगा।","order":"4","visible":"Yes"},{"id":"rule5","category":"conduct","title":"Code of conduct","title_hi":"आचार संहिता","body":"- Be punctual, come in clean and complete uniform, and bring the school diary every day.\n- Respect teachers, staff and fellow students. Bullying, ragging and bad language are strictly not allowed.\n- Mobile phones are not allowed in the school.\n- Keep the classroom and campus clean, and take care of school property.\n- Students may leave the school during school hours only with a parent and the principal's permission.","body_hi":"- समय पर आएँ, स्वच्छ एवं पूर्ण गणवेश में रहें और प्रतिदिन विद्यालय डायरी साथ लाएँ।\n- शिक्षकों, कर्मचारियों एवं सहपाठियों का सम्मान करें। धमकाना, रैगिंग एवं अपशब्दों का प्रयोग पूर्णतः वर्जित है।\n- विद्यालय में मोबाइल फ़ोन लाना वर्जित है।\n- कक्षा एवं परिसर को स्वच्छ रखें और विद्यालय की संपत्ति की देखभाल करें।\n- विद्यालय समय में विद्यार्थी केवल अभिभावक के साथ एवं प्रधानाचार्य की अनुमति से ही बाहर जा सकते हैं।","order":"5","visible":"Yes"},{"id":"rule6","category":"parents","title":"Guide for parents","title_hi":"अभिभावकों के लिए मार्गदर्शिका","body":"- Check your child's diary and homework every day.\n- Attend every Parent–Teacher Meeting (PTM); dates are on the Academic Calendar.\n- Pay fees by the 10th of every month at the school office and keep the receipt.\n- Inform the office if your mobile number or address changes.\n- Check fees online on the website with the Student ID and date of birth.","body_hi":"- प्रतिदिन बच्चे की डायरी एवं गृहकार्य देखें।\n- प्रत्येक अभिभावक–शिक्षक बैठक (PTM) में आएँ; तिथियाँ शैक्षणिक कैलेंडर में दी गई हैं।\n- प्रत्येक माह की 10 तारीख तक विद्यालय कार्यालय में शुल्क जमा करें और रसीद संभालकर रखें।\n- मोबाइल नंबर या पता बदलने पर कार्यालय को सूचित करें।\n- वेबसाइट पर विद्यार्थी आईडी एवं जन्म तिथि से शुल्क ऑनलाइन देखें।","order":"6","visible":"Yes"},{"id":"rule7","category":"hostel","title":"Hostel rules (boys)","title_hi":"छात्रावास के नियम (बालक)","body":"- Follow the fixed timetable for waking up, meals, study and lights-off.\n- Leaving the hostel needs the warden's permission. Parents may visit on Sundays.\n- Keep your room clean. Valuables and cash should be deposited with the warden.","body_hi":"- जागने, भोजन, अध्ययन एवं सोने की निर्धारित समय-सारिणी का पालन करें।\n- छात्रावास से बाहर जाने के लिए वार्डन की अनुमति आवश्यक है। अभिभावक रविवार को मिल सकते हैं।\n- अपना कमरा स्वच्छ रखें। कीमती सामान एवं नकद राशि वार्डन के पास जमा करें।","order":"7","visible":"Yes"},{"id":"rule8","category":"transport","title":"Transport rules","title_hi":"वाहन के नियम","body":"- Be at the pick-up point 5 minutes early. The vehicle will not wait.\n- Stay seated and follow the driver's and attendant's instructions.\n- Inform the office in advance about any change in the pick-up point.","body_hi":"- पिक-अप स्थान पर 5 मिनट पहले पहुँचें। वाहन प्रतीक्षा नहीं करेगा।\n- अपनी सीट पर बैठे रहें और चालक एवं सहायक के निर्देशों का पालन करें।\n- पिक-अप स्थान बदलने की सूचना पहले से कार्यालय को दें।","order":"8","visible":"Yes"}],"FAQ":[{"id":"faq1","category":"Admission","question":"When does the admission process start?","question_hi":"प्रवेश प्रक्रिया कब शुरू होती है?","answer":"Admissions usually begin in February–March for the session starting in April. The dates are posted on the notice board and in the scrolling news bar.","answer_hi":"अप्रैल से प्रारंभ होने वाले सत्र के लिए प्रवेश सामान्यतः फ़रवरी–मार्च में शुरू होते हैं। तिथियाँ सूचना पट्ट एवं वेबसाइट की समाचार पट्टी पर दी जाती हैं।","order":"1","visible":"Yes"},{"id":"faq2","category":"Admission","question":"What is the minimum age for Class 1?","question_hi":"कक्षा 1 के लिए न्यूनतम आयु क्या है?","answer":"The child should be at least 6 years old on 1 April of the admission year.","answer_hi":"प्रवेश वर्ष की 1 अप्रैल को बच्चे की आयु कम से कम 6 वर्ष होनी चाहिए।","order":"2","visible":"Yes"},{"id":"faq3","category":"Admission","question":"Which documents are needed for admission?","question_hi":"प्रवेश के लिए कौन से दस्तावेज़ आवश्यक हैं?","answer":"- Birth certificate (Class 1) or Transfer Certificate (TC) and last marksheet (other classes)\n- Aadhaar card of the student and a parent\n- 4 passport-size photos\n- Caste / income certificate, if a scholarship is needed","answer_hi":"- जन्म प्रमाण पत्र (कक्षा 1) या स्थानांतरण प्रमाण पत्र (टी.सी.) एवं पिछली अंकतालिका (अन्य कक्षाएँ)\n- विद्यार्थी एवं अभिभावक का आधार कार्ड\n- 4 पासपोर्ट आकार की फोटो\n- छात्रवृत्ति हेतु जाति / आय प्रमाण पत्र","order":"3","visible":"Yes"},{"id":"faq4","category":"Admission","question":"Is there an entrance test?","question_hi":"क्या प्रवेश परीक्षा होती है?","answer":"For higher classes, a simple test in Hindi, English and Mathematics may be taken to understand the student's level.","answer_hi":"उच्च कक्षाओं के लिए विद्यार्थी का स्तर जानने हेतु हिंदी, अंग्रेज़ी और गणित की सरल परीक्षा ली जा सकती है।","order":"4","visible":"Yes"},{"id":"faq5","category":"Admission","question":"How do I apply online?","question_hi":"ऑनलाइन आवेदन कैसे करें?","answer":"Go to Admissions → Apply Online, verify your email with the 6-digit code and fill the admission form. Then bring the original documents to the school office.","answer_hi":"प्रवेश → ऑनलाइन आवेदन पर जाएँ, 6 अंकों के कोड से ईमेल सत्यापित करें और प्रवेश फ़ॉर्म भरें। फिर मूल दस्तावेज़ लेकर विद्यालय कार्यालय आएँ।","order":"5","visible":"Yes"},{"id":"faq6","category":"Fees","question":"How and when are fees paid?","question_hi":"शुल्क कैसे और कब जमा करें?","answer":"Fees are paid at the school office by the 10th of every month. Every payment gets a printed receipt with a receipt number.","answer_hi":"शुल्क प्रत्येक माह की 10 तारीख तक विद्यालय कार्यालय में जमा होता है। हर भुगतान पर रसीद संख्या सहित छपी रसीद दी जाती है।","order":"6","visible":"Yes"},{"id":"faq7","category":"Fees","question":"How can I check my fee status online?","question_hi":"शुल्क की स्थिति ऑनलाइन कैसे देखें?","answer":"Open Fees → My Fee Status and enter the Student ID (printed on the fee receipt) and date of birth.","answer_hi":"शुल्क → मेरी शुल्क स्थिति खोलें और विद्यार्थी आईडी (शुल्क रसीद पर छपी) एवं जन्म तिथि दर्ज करें।","order":"7","visible":"Yes"},{"id":"faq8","category":"Fees","question":"Are scholarships or fee concessions available?","question_hi":"क्या छात्रवृत्ति या शुल्क में छूट मिलती है?","answer":"Jayhind Foundation Trust supports deserving and economically weaker students. Eligible students can also apply for UP Government scholarships (see Important Links).","answer_hi":"जयहिंद फाउंडेशन ट्रस्ट योग्य एवं आर्थिक रूप से कमज़ोर विद्यार्थियों की सहायता करता है। पात्र विद्यार्थी उत्तर प्रदेश सरकार की छात्रवृत्ति हेतु भी आवेदन कर सकते हैं (महत्वपूर्ण लिंक देखें)।","order":"8","visible":"Yes"},{"id":"faq9","category":"Hostel & Transport","question":"Is there a hostel?","question_hi":"क्या छात्रावास की सुविधा है?","answer":"Yes, for boys only. The hostel is for boys from distant villages. A hostel student does not need school transport.","answer_hi":"हाँ, केवल छात्रों (बालकों) के लिए। छात्रावास दूर के गाँवों के छात्रों के लिए है। छात्रावास में रहने वाले विद्यार्थी को विद्यालय वाहन की आवश्यकता नहीं होती।","order":"9","visible":"Yes"},{"id":"faq10","category":"Hostel & Transport","question":"Is school transport available?","question_hi":"क्या विद्यालय वाहन की सुविधा है?","answer":"Yes. School vehicles run on routes around Pahariya and Panwari. Routes and monthly charges are on the Fees page.","answer_hi":"हाँ, पहाड़िया एवं पनवाड़ी के आसपास के मार्गों पर विद्यालय वाहन चलते हैं। मार्ग एवं मासिक शुल्क शुल्क पेज पर दिए गए हैं।","order":"10","visible":"Yes"},{"id":"faq11","category":"General","question":"How do I get a Transfer Certificate (TC) or character certificate?","question_hi":"स्थानांतरण प्रमाण पत्र (टी.सी.) या चरित्र प्रमाण पत्र कैसे मिलेगा?","answer":"Give a written application at the school office. After all dues are cleared, the certificate is usually ready within 3 working days.","answer_hi":"विद्यालय कार्यालय में लिखित प्रार्थना पत्र दें। सभी देय शुल्क जमा होने के बाद प्रमाण पत्र सामान्यतः 3 कार्य दिवस में तैयार हो जाता है।","order":"11","visible":"Yes"},{"id":"faq12","category":"General","question":"Whom should I contact with a complaint or suggestion?","question_hi":"शिकायत या सुझाव के लिए किससे संपर्क करें?","answer":"Contact the class teacher or the principal. You can also contact the Grievance Redressal Committee (see Committees).","answer_hi":"कक्षा अध्यापक या प्रधानाचार्य से संपर्क करें। आप शिकायत निवारण समिति से भी संपर्क कर सकते हैं (समितियाँ देखें)।","order":"12","visible":"Yes"}],"Committees":[{"id":"com1","title":"School Management Committee (SMC)","title_hi":"विद्यालय प्रबंध समिति (SMC)","about":"Plans and reviews the school's development, budget, infrastructure and academic progress. Meets every month.","about_hi":"विद्यालय के विकास, बजट, भवन एवं शैक्षिक प्रगति की योजना एवं समीक्षा करती है। प्रत्येक माह बैठक होती है।","members":"[Name] – Chairperson (Manager, Jayhind Foundation Trust)\n[Name] – Member Secretary (Principal)\n[Name] – Teacher representative\n[Name] – Parent representative\n[Name] – Parent representative (woman)","members_hi":"[नाम] – अध्यक्ष (प्रबंधक, जयहिंद फाउंडेशन ट्रस्ट)\n[नाम] – सदस्य सचिव (प्रधानाचार्य)\n[नाम] – शिक्षक प्रतिनिधि\n[नाम] – अभिभावक प्रतिनिधि\n[नाम] – अभिभावक प्रतिनिधि (महिला)","order":"1","visible":"Yes"},{"id":"com2","title":"Anti-Bullying & Discipline Committee","title_hi":"रैगिंग / धमकाना निरोधक एवं अनुशासन समिति","about":"Keeps the campus free from bullying, ragging and violence, and handles discipline cases fairly.","about_hi":"परिसर को धमकाने, रैगिंग एवं हिंसा से मुक्त रखती है और अनुशासन संबंधी मामलों का निष्पक्ष निपटारा करती है।","members":"[Name] – Convener (Senior teacher)\n[Name] – Member (Teacher)\n[Name] – Member (Parent)","members_hi":"[नाम] – संयोजक (वरिष्ठ शिक्षक)\n[नाम] – सदस्य (शिक्षक)\n[नाम] – सदस्य (अभिभावक)","order":"2","visible":"Yes"},{"id":"com3","title":"Child Protection & Safety Committee","title_hi":"बाल संरक्षण एवं सुरक्षा समिति","about":"Ensures the safety and well-being of every child, including protection under the POCSO Act. Any student can approach a member in confidence.","about_hi":"प्रत्येक बच्चे की सुरक्षा एवं कल्याण सुनिश्चित करती है, जिसमें पॉक्सो अधिनियम के अंतर्गत संरक्षण भी शामिल है। कोई भी विद्यार्थी किसी सदस्य से गोपनीय रूप से बात कर सकता है।","members":"[Name] – Chairperson (Principal)\n[Name] – Member (Woman teacher)\n[Name] – Member (Parent)\n[Name] – Member (Hostel warden)","members_hi":"[नाम] – अध्यक्ष (प्रधानाचार्य)\n[नाम] – सदस्य (महिला शिक्षिका)\n[नाम] – सदस्य (अभिभावक)\n[नाम] – सदस्य (छात्रावास वार्डन)","order":"3","visible":"Yes"},{"id":"com4","title":"Grievance Redressal Committee","title_hi":"शिकायत निवारण समिति","about":"Parents and students can give a complaint or suggestion in writing at the office or by phone at +91 94502 74153. Complaints are answered within 7 working days.","about_hi":"अभिभावक एवं विद्यार्थी कार्यालय में लिखित रूप से या फ़ोन +91 94502 74153 पर शिकायत या सुझाव दे सकते हैं। शिकायतों का उत्तर 7 कार्य दिवस में दिया जाता है।","members":"[Name] – Chairperson (Principal)\n[Name] – Member (Senior teacher)\n[Name] – Member (Parent)","members_hi":"[नाम] – अध्यक्ष (प्रधानाचार्य)\n[नाम] – सदस्य (वरिष्ठ शिक्षक)\n[नाम] – सदस्य (अभिभावक)","order":"4","visible":"Yes"},{"id":"com5","title":"Parent–Teacher Association (PTA)","title_hi":"अभिभावक–शिक्षक संघ (PTA)","about":"Brings parents and teachers together for the progress of students. Parent–Teacher Meetings are held after every examination.","about_hi":"विद्यार्थियों की प्रगति के लिए अभिभावकों एवं शिक्षकों को साथ लाता है। प्रत्येक परीक्षा के बाद अभिभावक–शिक्षक बैठक होती है।","members":"[Name] – President (Parent)\n[Name] – Secretary (Teacher)\n[Name] – Member (Parent)\n[Name] – Member (Teacher)","members_hi":"[नाम] – अध्यक्ष (अभिभावक)\n[नाम] – सचिव (शिक्षक)\n[नाम] – सदस्य (अभिभावक)\n[नाम] – सदस्य (शिक्षक)","order":"5","visible":"Yes"}],"Links":[{"id":"lnk1","category":"Board & Results","title":"UP Board (UPMSP) official website","title_hi":"यूपी बोर्ड (माध्यमिक शिक्षा परिषद) की आधिकारिक वेबसाइट","url":"https://upmsp.edu.in/","details":"Class 9 & 10 registration, admit cards, syllabus, model papers and circulars.","details_hi":"कक्षा 9 व 10 पंजीकरण, प्रवेश पत्र, पाठ्यक्रम, मॉडल पेपर एवं परिपत्र।","order":"1","visible":"Yes"},{"id":"lnk2","category":"Board & Results","title":"UP Board results","title_hi":"यूपी बोर्ड परीक्षा परिणाम","url":"https://results.upmsp.edu.in/","details":"High School (Class 10) board exam results.","details_hi":"हाईस्कूल (कक्षा 10) बोर्ड परीक्षा परिणाम।","order":"2","visible":"Yes"},{"id":"lnk3","category":"Scholarships","title":"UP scholarship portal","title_hi":"उत्तर प्रदेश छात्रवृत्ति पोर्टल","url":"https://scholarship.up.gov.in/","details":"Pre-matric scholarship for Classes 9 & 10 (SC / ST / OBC / General / Minority).","details_hi":"कक्षा 9 व 10 के लिए पूर्वदशम (प्री-मैट्रिक) छात्रवृत्ति (अनुसूचित जाति / जनजाति / पिछड़ा वर्ग / सामान्य / अल्पसंख्यक)।","order":"3","visible":"Yes"},{"id":"lnk4","category":"Scholarships","title":"National Scholarship Portal","title_hi":"राष्ट्रीय छात्रवृत्ति पोर्टल","url":"https://scholarships.gov.in/","details":"Central Government scholarships, e.g. the National Means-cum-Merit Scholarship (NMMS).","details_hi":"केंद्र सरकार की छात्रवृत्तियाँ, जैसे राष्ट्रीय आय एवं योग्यता आधारित छात्रवृत्ति (NMMS)।","order":"4","visible":"Yes"},{"id":"lnk5","category":"Free e-books & learning","title":"NCERT textbooks (free PDF)","title_hi":"एनसीईआरटी पाठ्य पुस्तकें (निःशुल्क PDF)","url":"https://ncert.nic.in/textbook.php","details":"UP Board follows NCERT books for most subjects. Hindi and English versions.","details_hi":"अधिकांश विषयों में यूपी बोर्ड एनसीईआरटी पुस्तकों का अनुसरण करता है। हिंदी एवं अंग्रेज़ी संस्करण।","order":"5","visible":"Yes"},{"id":"lnk6","category":"Free e-books & learning","title":"DIKSHA","title_hi":"दीक्षा (DIKSHA)","url":"https://diksha.gov.in/","details":"Free videos, practice questions and e-books, chapter by chapter.","details_hi":"अध्यायवार निःशुल्क वीडियो, अभ्यास प्रश्न एवं ई-पुस्तकें।","order":"6","visible":"Yes"},{"id":"lnk7","category":"Free e-books & learning","title":"ePathshala","title_hi":"ई-पाठशाला","url":"https://epathshala.nic.in/","details":"NCERT e-books, audio and video for all classes.","details_hi":"सभी कक्षाओं के लिए एनसीईआरटी ई-पुस्तकें, ऑडियो एवं वीडियो।","order":"7","visible":"Yes"},{"id":"lnk8","category":"Free e-books & learning","title":"PM eVIDYA","title_hi":"पीएम ई-विद्या","url":"https://pmevidya.education.gov.in/","details":"Free TV and online classes for every class.","details_hi":"प्रत्येक कक्षा के लिए निःशुल्क टीवी एवं ऑनलाइन कक्षाएँ।","order":"8","visible":"Yes"},{"id":"lnk9","category":"Student services","title":"APAAR ID (One Nation One Student ID)","title_hi":"अपार आईडी (वन नेशन वन स्टूडेंट आईडी)","url":"https://apaar.education.gov.in/","details":"Permanent digital ID for every student's academic records.","details_hi":"प्रत्येक विद्यार्थी के शैक्षिक अभिलेखों के लिए स्थायी डिजिटल आईडी।","order":"9","visible":"Yes"}],"Corner":[{"id":"sc1","class":"All","type":"syllabus","subject":"All subjects","subject_hi":"सभी विषय","title":"UP Board syllabus (Class 9 & 10) – official website","title_hi":"यूपी बोर्ड पाठ्यक्रम (कक्षा 9 व 10) – आधिकारिक वेबसाइट","details":"Open the website and choose ‘Syllabus’.","details_hi":"वेबसाइट खोलें और ‘पाठ्यक्रम’ चुनें।","link":"https://upmsp.edu.in/","fileId":"","date":"2026-12-01","dueDate":"","visible":"Yes"},{"id":"sc2","class":"All","type":"books","subject":"All subjects","subject_hi":"सभी विषय","title":"Free NCERT textbooks (Class 1–10)","title_hi":"निःशुल्क एनसीईआरटी पाठ्य पुस्तकें (कक्षा 1–10)","details":"Download chapter-wise PDF books in Hindi.","details_hi":"हिंदी में अध्यायवार PDF पुस्तकें डाउनलोड करें।","link":"https://ncert.nic.in/textbook.php","fileId":"","date":"2026-12-01","dueDate":"","visible":"Yes"}]};
/* SEED:END */

/* =====================================================================
   SETUP: run once from the Apps Script editor (Run ▶ setup)
   ===================================================================== */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open this script from the Google Sheet (Extensions → Apps Script) and run again.');
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SSID', ss.getId());
  resetCaches_(); forgetSettings_(); _ss = ss; // use this one spreadsheet object everywhere during setup
  props.setProperty('OWNER', Session.getEffectiveUser().getEmail().toLowerCase());

  Object.keys(SHEETS).forEach(function (name) { ensureSheet_(ss, name, SHEETS[name]); });

  // remove the default empty "Sheet1" (done early, before anything else reads the sheets)
  var s1 = ss.getSheetByName('Sheet1');
  if (s1 && ss.getSheets().length > 1 && s1.getLastRow() === 0) { ss.deleteSheet(s1); SpreadsheetApp.flush(); _sheets = {}; }

  // default settings (only adds missing keys)
  var settings = readRows_('Settings');
  var have = {};
  settings.forEach(function (r) { have[r.key] = true; });
  DEFAULT_SETTINGS.forEach(function (d) { if (!have[d[0]]) appendRow_('Settings', { key: d[0], value: d[1], note: d[2] }); });

  // fee structure rows for class 1..10
  if (readRows_('FeeStructure').length === 0) {
    for (var c = 1; c <= 10; c++) appendRow_('FeeStructure', { 'class': String(c), admission: '0', tuition: '0', exam: '0', annual: '0', other: '0', note: '' });
  }
  if (readRows_('Transport').length === 0) {
    appendRow_('Transport', { id: newId_(), route: 'Route 1 – [village names]', route_hi: 'मार्ग 1 – [गाँवों के नाम]', monthly: '0', visible: 'Yes' });
  }

  // Drive folders
  var folder = rootFolder_();
  ['Notices', 'Downloads', 'Gallery', 'Sections', 'Facilities', 'Achievements', 'Student Corner'].forEach(function (n) { subFolder_(folder, n); });

  // starter content for the academic pages (only into new, empty tabs; only once)
  seedContent_();

  // Admission Google Form
  if (!getSetting_('admissionFormId')) createAdmissionForm_();
  upgradeAdmissionForm_(); // email OTP questions + one facility choice (hostel only for boys)

  resetCaches_(); forgetSettings_(); // re-read after the form added its responses tab
  bumpVersion_();
  Logger.log('Setup complete. Admission form: ' + getSetting_('admissionFormUrl'));
  return 'OK';
}

function ensureSheet_(ss, name, cols) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  if (!head[0]) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#0f2c52').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  } else {
    cols.forEach(function (c) { // add any new columns at the end
      if (head.indexOf(c) < 0) { var n = sh.getLastColumn() + 1; sh.getRange(1, n).setValue(c).setFontWeight('bold').setBackground('#0f2c52').setFontColor('#ffffff'); }
    });
  }
  sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getLastColumn(), cols.length)).setNumberFormat('@'); // keep everything as plain text
  delete _heads[name]; delete _sheets[name];
  return sh;
}

/* Copies the starter content (SEED, above) into a tab once. If staff later
   delete everything in a tab, running setup() again does NOT add it back. */
function seedContent_() {
  Object.keys(SEED).forEach(function (name) {
    var flag = 'seeded_' + name;
    if (getSetting_(flag)) return;
    if (readRows_(name).length === 0 && SEED[name].length) {
      var rows = SEED[name].map(function (o) { return rowArray_(name, o); });
      sheet_(name).getRange(2, 1, rows.length, rows[0].length).setValues(rows);
      changed_(name);
    }
    setSetting_(flag, 'Yes');
  });
}

/* =====================================================================
   WEB ENTRY POINTS
   ===================================================================== */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'data') return json_(publicData_());
  if (p.action === 'ping') return json_({ ok: true, version: APP_VERSION });
  return adminPage_();
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }
  if (body.action === 'fee') return json_(feeLookup_(body.id, body.dob));
  if (body.action === 'otp_send') return json_(otpSend_(body.email));
  if (body.action === 'otp_verify') return json_(otpVerify_(body.email, body.code));
  return json_({ ok: false, error: 'unknown_action' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function adminPage_() {
  var me = currentEmail_();
  if (!isAdmin_()) {
    var t = HtmlService.createHtmlOutput(
      '<div style="font-family:system-ui,sans-serif;max-width:560px;margin:60px auto;padding:24px;border:1px solid #ddd;border-radius:12px">' +
      '<h2 style="color:#0f2c52">Admin Panel – Access needed</h2>' +
      '<p>' + (me ? 'You are signed in as <b>' + me + '</b>, which is not an admin.' : 'Please open the <b>Admin Panel link</b> (not the website data link) and sign in with your Google account.') + '</p>' +
      '<p>Ask the main admin to add your Gmail address in <b>Admin Panel → Settings → Admins</b>.</p>' +
      '<hr><p>आप इस पैनल के एडमिन नहीं हैं। मुख्य एडमिन से अपना Gmail पता <b>Settings → Admins</b> में जुड़वाएँ।</p></div>');
    return t.setTitle('Admin Panel');
  }
  return HtmlService.createTemplateFromFile('Admin').evaluate()
    .setTitle('Admin Panel – Adarsh High School')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* =====================================================================
   AUTH
   ===================================================================== */
function currentEmail_() { return String(Session.getActiveUser().getEmail() || '').toLowerCase(); }
function ownerEmail_() { return String(PropertiesService.getScriptProperties().getProperty('OWNER') || '').toLowerCase(); }
function adminList_() {
  return String(getSetting_('admins') || '').split(/[,;\s]+/).map(function (s) { return s.trim().toLowerCase(); }).filter(String);
}
function isAdmin_() {
  var me = currentEmail_();
  if (!me) return false;
  if (me === ownerEmail_()) return true;
  try { return adminList_().indexOf(me) >= 0; } catch (e) { return false; } // no access to the sheet = not an admin
}
function requireAdmin_() { if (!isAdmin_()) throw new Error('Not authorised. Please sign in with an admin Google account.'); }
function requireOwner_() { if (currentEmail_() !== ownerEmail_()) throw new Error('Only the main admin (' + ownerEmail_() + ') can do this.'); }

/* =====================================================================
   SHEET HELPERS
   ===================================================================== */
var _ss = null, _cache = {}, _sheets = {}, _heads = {}, _settingsFromCache = false;
function ss_() {
  if (_ss) return _ss;
  var active = null;
  try { active = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { /* not available */ }
  var id = PropertiesService.getScriptProperties().getProperty('SSID');
  _ss = active && (!id || active.getId() === id) ? active : (id ? SpreadsheetApp.openById(id) : active);
  return _ss;
}
function sheet_(name) {
  if (_sheets[name]) return _sheets[name];
  var sh = ss_().getSheetByName(name);
  if (!sh) throw new Error('Sheet "' + name + '" is missing. Run setup() again.');
  return (_sheets[name] = sh);
}
function resetCaches_() { _ss = null; _cache = {}; _sheets = {}; _heads = {}; }
/* Settings are read on every action (admin check), so they are also kept in
   Google's fast cache for 5 minutes and refreshed whenever they change. */
var SETTINGS_CACHE = 'settings_rows_v1';
function forgetSettings_() { try { CacheService.getScriptCache().remove(SETTINGS_CACHE); } catch (e) { /* ignore */ } }
function cellStr_(v, key) {
  if (v instanceof Date) {
    if (/^(feeFrom|feeTo|sessionStart|sessionEnd)$/.test(key || '')) return Utilities.formatDate(v, TZ, 'yyyy-MM');
    return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  }
  return v === null || v === undefined ? '' : String(v);
}
function readRows_(name) {
  if (_cache[name]) return _cache[name];
  if (name === 'Settings') {
    try { var hit = CacheService.getScriptCache().get(SETTINGS_CACHE); if (hit) { _settingsFromCache = true; return (_cache.Settings = JSON.parse(hit)); } } catch (e) { /* ignore */ }
    _settingsFromCache = false;
  }
  var sh = sheet_(name);
  var last = sh.getLastRow(), cols = sh.getLastColumn();
  if (last < 2 || cols < 1) return (_cache[name] = []);
  var vals = sh.getRange(1, 1, last, cols).getValues();
  var head = vals[0].map(String);
  _heads[name] = head;
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var o = {}, empty = true;
    for (var j = 0; j < head.length; j++) { if (!head[j]) continue; o[head[j]] = cellStr_(vals[i][j], head[j]); if (o[head[j]] !== '') empty = false; }
    if (!empty) { o._row = i + 1; out.push(o); }
  }
  if (name === 'Settings') { try { CacheService.getScriptCache().put(SETTINGS_CACHE, JSON.stringify(out), 300); } catch (e) { /* ignore */ } }
  return (_cache[name] = out);
}
function headers_(name) {
  if (_heads[name]) return _heads[name];
  var sh = sheet_(name);
  return (_heads[name] = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String));
}
function changed_(name) { delete _cache[name]; if (name === 'Settings') forgetSettings_(); }
function rowArray_(name, obj) { return headers_(name).map(function (h) { return obj[h] === undefined || obj[h] === null ? '' : String(obj[h]); }); }
function appendRow_(name, obj) {
  var sh = sheet_(name);
  var row = rowArray_(name, obj);
  var r = sh.getLastRow() + 1;
  var max = sh.getMaxRows();
  if (r > max) { // sheet is full: add 500 empty plain-text rows
    sh.insertRowsAfter(max, 500);
    sh.getRange(max + 1, 1, 500, Math.max(sh.getMaxColumns(), row.length)).setNumberFormat('@');
  }
  sh.getRange(r, 1, 1, row.length).setValues([row]); // rows are already plain text (set in setup)
  changed_(name);
}
function updateRow_(name, rowNo, obj) {
  var sh = sheet_(name);
  var row = rowArray_(name, obj);
  sh.getRange(rowNo, 1, 1, row.length).setValues([row]);
  changed_(name);
}
function findRow_(name, key, value) {
  var rows = readRows_(name);
  for (var i = 0; i < rows.length; i++) if (String(rows[i][key]) === String(value)) return rows[i];
  return null;
}
function getSetting_(key) { var r = findRow_('Settings', 'key', key); return r ? r.value : ''; }
function freshSettings_() { if (_settingsFromCache) { delete _cache.Settings; forgetSettings_(); _settingsFromCache = false; } }
function setSetting_(key, value) {
  freshSettings_(); // always write using the real sheet, never the fast cache
  var r = findRow_('Settings', 'key', key);
  if (r) { r.value = String(value); updateRow_('Settings', r._row, r); }
  else appendRow_('Settings', { key: key, value: String(value), note: '' });
}
function settingsObj_() { var o = {}; readRows_('Settings').forEach(function (r) { o[r.key] = r.value; }); return o; }
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function clean_(o) { var c = {}; Object.keys(o).forEach(function (k) { if (k.charAt(0) !== '_') c[k] = o[k]; }); return c; }
function isYes_(v) { return /^(yes|y|true|1|हाँ)$/i.test(String(v || '').trim()); }
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function bumpVersion_() { CacheService.getScriptCache().remove(PUBLIC_CACHE + '_n'); }
function optRows_(name) { try { return readRows_(name); } catch (e) { return null; } } // null = tab missing (setup not run yet)
/* The website data can be larger than one cache entry (100 KB), so it is
   stored in parts. */
var PUBLIC_CACHE = 'public_v2', PART = 30000;
function cachePutBig_(key, str, secs) {
  var cache = CacheService.getScriptCache(), o = {}, n = Math.ceil(str.length / PART);
  if (n > 40) return; // too big: do not cache
  for (var i = 0; i < n; i++) o[key + '_' + i] = str.substr(i * PART, PART);
  o[key + '_n'] = String(n);
  try { cache.putAll(o, secs); } catch (e) { /* ignore */ }
}
function cacheGetBig_(key) {
  var cache = CacheService.getScriptCache(), n = Number(cache.get(key + '_n') || 0);
  if (!n) return null;
  var keys = []; for (var i = 0; i < n; i++) keys.push(key + '_' + i);
  var got = cache.getAll(keys), out = '';
  for (var j = 0; j < n; j++) { if (got[keys[j]] === undefined || got[keys[j]] === null) return null; out += got[keys[j]]; }
  return out;
}

/* ---------- Drive helpers ---------- */
function rootFolder_() {
  var id = getSetting_('folderId');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* recreate */ } }
  var f = DriveApp.createFolder('Jayhind Website Files');
  // keep it next to the spreadsheet
  try { var parent = DriveApp.getFileById(ss_().getId()).getParents(); if (parent.hasNext()) f.moveTo(parent.next()); } catch (e) { /* ignore */ }
  setSetting_('folderId', f.getId());
  return f;
}
function subFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function fileUrl_(id) { return id ? 'https://drive.google.com/file/d/' + id + '/view' : ''; }
function thumbUrl_(id, w) { return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 800) : ''; }

/* =====================================================================
   PUBLIC DATA (read by the website, cached for 5 minutes)
   ===================================================================== */
function publicData_() {
  var hit = cacheGetBig_(PUBLIC_CACHE);
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* rebuild */ } }
  var vis = function (r) { return r.visible === '' || isYes_(r.visible); };
  var s = settingsObj_();
  var photos = readRows_('Photos');
  var today = today_();
  // academic pages: undefined (left out) if the tab does not exist yet, so the website keeps its starter content
  var pub = function (name, fn) { var rows = optRows_(name); return rows === null ? undefined : rows.filter(vis).sort(byOrder_).map(fn); };
  var data = {
    ok: true,
    updated: now_(),
    settings: {
      session: s.session, sessionStart: s.sessionStart, sessionEnd: s.sessionEnd,
      admissionsOpen: isYes_(s.admissionsOpen), admissionsText: s.admissionsText, admissionsText_hi: s.admissionsText_hi,
      hostelNote: s.hostelNote, hostelNote_hi: s.hostelNote_hi,
      feeNote: s.feeNote, feeNote_hi: s.feeNote_hi,
      feeDisclaimer: s.feeDisclaimer, feeDisclaimer_hi: s.feeDisclaimer_hi,
      tickerOn: s.tickerOn === undefined || s.tickerOn === '' ? true : isYes_(s.tickerOn)
    },
    notices: readRows_('Notices').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, tag: r.tag, tag_hi: r.tag_hi, link: r.link || fileUrl_(r.fileId), site: r.site || 'school' };
    }),
    events: readRows_('Events').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, details: r.details, details_hi: r.details_hi, site: r.site || 'school' };
    }),
    exams: readRows_('Exams').filter(vis).map(function (r) {
      return { exam: r.exam, exam_hi: r.exam_hi, 'class': r['class'], date: r.date, subject: r.subject, subject_hi: r.subject_hi, time: r.time };
    }),
    downloads: readRows_('Downloads').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, category: r.category, link: r.link || fileUrl_(r.fileId), site: r.site || 'school' };
    }),
    albums: readRows_('Albums').filter(vis).sort(byOrder_).map(function (a) {
      var ph = photos.filter(function (p) { return p.albumId === a.id; }).sort(byOrder_);
      var cover = a.coverId || (ph[0] && ph[0].fileId) || '';
      return {
        id: a.id, title: a.title, title_hi: a.title_hi, date: a.date, site: a.site || 'school',
        cover: cover, link: a.folderId ? 'https://drive.google.com/drive/folders/' + a.folderId : '',
        photos: ph.map(function (p) { return { id: p.fileId, caption: p.caption }; })
      };
    }),
    sections: readRows_('Sections').filter(vis).sort(byOrder_).map(function (r) {
      return { slug: r.slug || r.id, title: r.title, title_hi: r.title_hi, body: r.body, body_hi: r.body_hi, image: r.imageId,
        buttonText: r.buttonText, buttonText_hi: r.buttonText_hi, buttonLink: r.buttonLink, placement: r.placement || 'home', site: r.site || 'school' };
    }),
    fees: feeConfig_(s),
    calendar: pub('Calendar', function (r) { return { date: r.date, endDate: r.endDate, title: r.title, title_hi: r.title_hi, type: r.type || 'event', details: r.details, details_hi: r.details_hi }; }),
    ticker: pub('Ticker', function (r) { return { text: r.text, text_hi: r.text_hi, link: r.link, until: r.until }; }),
    facilities: pub('Facilities', function (r) { return { title: r.title, title_hi: r.title_hi, body: r.body, body_hi: r.body_hi, icon: r.icon, image: r.imageId }; }),
    corner: pub('Corner', function (r) { return { 'class': r['class'] || 'All', type: r.type, subject: r.subject, subject_hi: r.subject_hi, title: r.title, title_hi: r.title_hi,
      details: r.details, details_hi: r.details_hi, link: r.link || fileUrl_(r.fileId), date: r.date, dueDate: r.dueDate }; }),
    links: pub('Links', function (r) { return { title: r.title, title_hi: r.title_hi, url: r.url, category: r.category, details: r.details, details_hi: r.details_hi }; }),
    rules: pub('Rules', function (r) { return { category: r.category, title: r.title, title_hi: r.title_hi, body: r.body, body_hi: r.body_hi }; }),
    faq: pub('FAQ', function (r) { return { category: r.category, question: r.question, question_hi: r.question_hi, answer: r.answer, answer_hi: r.answer_hi }; }),
    committees: pub('Committees', function (r) { return { title: r.title, title_hi: r.title_hi, about: r.about, about_hi: r.about_hi, members: r.members, members_hi: r.members_hi }; }),
    achievements: pub('Achievements', function (r) { return { type: r.type || 'achievement', year: r.year, title: r.title, title_hi: r.title_hi, body: r.body, body_hi: r.body_hi, image: r.imageId }; })
  };
  if (data.ticker) data.ticker = data.ticker.filter(function (t) { return !t.until || t.until >= today; }); // hide after the "show until" date
  try { cachePutBig_(PUBLIC_CACHE, JSON.stringify(data), 300); } catch (e) { /* not cached */ }
  return data;
}
function byOrder_(a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); }

function feeConfig_(s) {
  s = s || settingsObj_();
  return {
    session: s.session, sessionStart: s.sessionStart, sessionEnd: s.sessionEnd,
    hostelMonthly: Number(s.hostelMonthly) || 0, hostelOneTime: Number(s.hostelOneTime) || 0,
    classes: readRows_('FeeStructure').map(function (r) {
      return { 'class': r['class'], admission: Number(r.admission) || 0, tuition: Number(r.tuition) || 0, exam: Number(r.exam) || 0,
        annual: Number(r.annual) || 0, other: Number(r.other) || 0, note: r.note };
    }),
    routes: readRows_('Transport').filter(function (r) { return r.visible === '' || isYes_(r.visible); })
      .map(function (r) { return { id: r.id, route: r.route, route_hi: r.route_hi, monthly: Number(r.monthly) || 0 }; })
  };
}

/* =====================================================================
   FEE CALCULATION (same logic is used on the website calculator)
   ===================================================================== */
function monthsBetween(from, to) {
  var out = [];
  if (!/^\d{4}-\d{1,2}$/.test(from || '') || !/^\d{4}-\d{1,2}$/.test(to || '')) return out;
  var a = from.split('-').map(Number), b = to.split('-').map(Number);
  var y = a[0], m = a[1], guard = 0;
  while ((y < b[0] || (y === b[0] && m <= b[1])) && guard++ < 36) {
    out.push(y + '-' + (m < 10 ? '0' : '') + m);
    m++; if (m > 12) { m = 1; y++; }
  }
  return out;
}

/**
 * st:   { class, hostel, route, feeFrom, feeTo, newAdmission, concession }
 * fees: feeConfig_() result
 * payments: [{ amount, status, date, receipt, mode }]
 */
function feeStatement(st, fees, payments) {
  var num = function (x) { return Number(String(x === undefined || x === null ? '' : x).replace(/[^\d.\-]/g, '')) || 0; };
  var yes = function (v) { return /^(yes|y|true|1|हाँ)$/i.test(String(v || '').trim()); };
  var cls = null;
  (fees.classes || []).forEach(function (c) { if (String(c['class']) === String(st['class'])) cls = c; });
  cls = cls || { admission: 0, tuition: 0, exam: 0, annual: 0, other: 0 };
  var route = null;
  (fees.routes || []).forEach(function (r) { if (st.route && (r.id === st.route || r.route === st.route)) route = r; });
  var from = st.feeFrom || fees.sessionStart, to = st.feeTo || fees.sessionEnd;
  var months = monthsBetween(from, to);
  var n = months.length;
  var hostel = yes(st.hostel), isNew = yes(st.newAdmission);
  var monthly = { tuition: num(cls.tuition), hostel: hostel ? num(fees.hostelMonthly) : 0, transport: route ? num(route.monthly) : 0 };
  var monthlyTotal = monthly.tuition + monthly.hostel + monthly.transport;

  var once = [];
  var add = function (arr, group, key, label, label_hi, amount) { if (amount) arr.push({ group: group, key: key, label: label, label_hi: label_hi, amount: amount }); };
  if (isNew) add(once, 'school', 'admission', 'Admission fee (one-time)', 'प्रवेश शुल्क (एकमुश्त)', num(cls.admission));
  add(once, 'school', 'exam', 'Exam fee (yearly)', 'परीक्षा शुल्क (वार्षिक)', num(cls.exam));
  add(once, 'school', 'annual', 'Annual charges', 'वार्षिक शुल्क', num(cls.annual));
  add(once, 'school', 'other', 'Other charges', 'अन्य शुल्क', num(cls.other));
  if (hostel && isNew) add(once, 'hostel', 'hostelOneTime', 'Hostel admission (one-time)', 'छात्रावास प्रवेश शुल्क (एकमुश्त)', num(fees.hostelOneTime));

  var lines = once.slice();
  add(lines, 'school', 'tuition', 'Tuition fee', 'शिक्षण शुल्क', monthly.tuition * n);
  add(lines, 'hostel', 'hostel', 'Hostel fee', 'छात्रावास शुल्क', monthly.hostel * n);
  add(lines, 'transport', 'transport', 'Transport fee' + (route ? ' (' + route.route + ')' : ''), 'परिवहन शुल्क' + (route ? ' (' + (route.route_hi || route.route) + ')' : ''), monthly.transport * n);
  lines.forEach(function (l) {
    if (l.key === 'tuition' || l.key === 'hostel' || l.key === 'transport') { l.perMonth = monthly[l.key]; l.months = n; }
  });
  var concession = Math.abs(num(st.concession));
  if (concession) lines.push({ group: 'school', key: 'concession', label: 'Concession / scholarship', label_hi: 'छूट / छात्रवृत्ति', amount: -concession });

  var groups = { school: 0, hostel: 0, transport: 0 };
  var total = 0;
  lines.forEach(function (l) { groups[l.group] = (groups[l.group] || 0) + l.amount; total += l.amount; });

  var valid = (payments || []).filter(function (p) { return String(p.status || '').toLowerCase() !== 'cancelled'; });
  var paid = 0;
  valid.forEach(function (p) { paid += num(p.amount); });

  // Schedule: one row for one-time/yearly charges, then one row per month.
  var onceTotal = 0;
  once.forEach(function (l) { onceTotal += l.amount; });
  var rows = [];
  if (onceTotal) rows.push({ key: 'start', label: 'At admission / yearly charges', label_hi: 'प्रवेश / वार्षिक शुल्क', due: onceTotal });
  months.forEach(function (m) { rows.push({ key: m, month: m, due: monthlyTotal }); });
  // concession reduces the last rows first; payments fill from the first row
  var c = concession;
  for (var i = rows.length - 1; i >= 0 && c > 0; i--) { var d = Math.min(c, rows[i].due); rows[i].concession = d; c -= d; }
  var left = paid;
  rows.forEach(function (r) {
    var need = r.due - (r.concession || 0);
    var p = Math.max(0, Math.min(left, need));
    left -= p;
    r.net = need; r.paid = p; r.balance = need - p;
    r.status = r.balance <= 0 ? 'paid' : (p > 0 ? 'partial' : 'due');
  });

  return {
    from: from, to: to, months: n, monthly: monthly, monthlyTotal: monthlyTotal,
    lines: lines, groups: groups, total: total, concession: concession,
    paid: paid, balance: total - paid, advance: left > 0 ? left : 0,
    rows: rows,
    payments: valid.map(function (p) { return { receipt: p.receipt, date: p.date, amount: num(p.amount), mode: p.mode, head: p.head }; })
  };
}

/* ---------- public student fee lookup (ID + date of birth) ---------- */
function feeLookup_(id, dob) {
  id = String(id || '').trim().toUpperCase();
  dob = String(dob || '').trim();
  if (!id || !dob) return { ok: false, error: 'missing' };
  var cache = CacheService.getScriptCache();
  var k = 'fail_' + id;
  var fails = Number(cache.get(k) || 0);
  if (fails >= 5) return { ok: false, error: 'locked' };
  var st = findRow_('Students', 'id', id);
  if (!st || normDate_(st.dob) !== normDate_(dob)) {
    cache.put(k, String(fails + 1), 900);
    return { ok: false, error: 'not_found' };
  }
  cache.remove(k);
  var s = settingsObj_();
  var session = st.session || s.session;
  var pays = readRows_('Payments').filter(function (p) { return p.studentId === st.id && (p.session || session) === session; });
  return {
    ok: true,
    student: { id: st.id, name: st.name, 'class': st['class'], section: st.section, hostel: st.hostel, route: st.route, session: session, status: st.status },
    statement: feeStatement(st, feeConfig_(s), pays),
    note: s.feeNote, note_hi: s.feeNote_hi, today: Utilities.formatDate(new Date(), TZ, 'yyyy-MM')
  };
}
function normDate_(d) {
  d = String(d || '').trim();
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(d);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(d);
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  return d;
}

/* =====================================================================
   ADMIN API (called from Admin.html with google.script.run)
   ===================================================================== */
function apiBootstrap() {
  requireAdmin_();
  var s = settingsObj_();
  var lists = {};
  var missing = [];
  EDITABLE.concat(['Photos', 'FeeStructure']).forEach(function (n) {
    var rows = optRows_(n);
    if (rows === null) { missing.push(n); rows = []; }
    lists[n] = rows.map(clean_);
  });
  return {
    me: currentEmail_(), owner: ownerEmail_(), isOwner: currentEmail_() === ownerEmail_(),
    admins: adminList_(), settings: s, lists: lists, feeHeads: FEE_HEADS,
    spreadsheetUrl: ss_().getUrl(), folderUrl: s.folderId ? 'https://drive.google.com/drive/folders/' + s.folderId : '',
    today: today_(), version: APP_VERSION, missing: missing,
    dash: (function () { try { return apiDashboard(); } catch (e) { return null; } })()
  };
}

function apiSave(name, obj) {
  requireAdmin_();
  if (EDITABLE.indexOf(name) < 0) throw new Error('Not editable: ' + name);
  return withLock_(function () {
    var key = KEY_COL[name] || 'id';
    var o = {};
    Object.keys(obj || {}).forEach(function (k) { if (SHEETS[name].indexOf(k) >= 0) o[k] = obj[k] === null || obj[k] === undefined ? '' : String(obj[k]).trim(); });
    var existing = o[key] ? findRow_(name, key, o[key]) : null;

    if (name === 'Students') {
      if (!o.name) throw new Error('Student name is required.');
      if (!o['class']) throw new Error('Class is required.');
      if (/girl|female|बालिका/i.test(o.gender || '') && isYes_(o.hostel)) throw new Error('Hostel is available for boys only.');
      if (isYes_(o.hostel) && o.route) throw new Error('A hostel student cannot also take school transport. Choose either hostel or a transport route.');
      o.updatedOn = now_();
      if (!existing) { o.id = nextStudentId_(); o.createdOn = now_(); if (!o.session) o.session = getSetting_('session'); if (!o.status) o.status = 'Active'; }
      else { o.id = existing.id; o.createdOn = existing.createdOn; } // ID never changes
    } else if (name === 'Payments') {
      if (existing) {
        // only status / remarks of an existing receipt may change (cancel), amount is locked
        existing.status = o.status || existing.status;
        existing.remarks = o.remarks !== undefined ? o.remarks : existing.remarks;
        updateRow_(name, existing._row, existing);
        bumpVersion_();
        return clean_(existing);
      }
      if (!o.studentId || !findRow_('Students', 'id', o.studentId)) throw new Error('Please choose a valid student.');
      if (!(Number(o.amount) > 0)) throw new Error('Amount must be more than 0.');
      o.receipt = nextReceiptNo_();
      o.session = o.session || getSetting_('session');
      o.date = o.date || today_();
      o.status = 'Valid';
      o.enteredBy = currentEmail_();
      o.createdOn = now_();
      appendRow_(name, o);
      return o;
    } else {
      if (!o[key]) o[key] = newId_();
      if (name === 'Notices' && !existing) o.createdOn = now_();
      if (name === 'Sections') o.slug = o.slug || slug_(o.title) || o.id;
      if (name === 'Calendar' && o.endDate && o.date && o.endDate < o.date) throw new Error('"To date" must be on or after the start date.');
      if (name === 'Links' && o.url && !/^https?:\/\//i.test(o.url)) o.url = 'https://' + o.url;
      if (name === 'Albums' && !o.folderId) o.folderId = subFolder_(subFolder_(rootFolder_(), 'Gallery'), (o.title || 'Album') + ' – ' + o.id).getId();
    }
    if (existing) { var merged = clean_(existing); Object.keys(o).forEach(function (k) { merged[k] = o[k]; }); updateRow_(name, existing._row, merged); o = merged; }
    else appendRow_(name, o);
    bumpVersion_();
    return o;
  });
}

function apiDelete(name, id) {
  requireAdmin_();
  if (EDITABLE.indexOf(name) < 0 || name === 'Payments') throw new Error('Cannot delete from ' + name + '.');
  if (name === 'Students') throw new Error('Students are never deleted (their ID is permanent). Set status to "Left" instead.');
  return withLock_(function () {
    var key = KEY_COL[name] || 'id';
    var row = findRow_(name, key, id);
    if (!row) return true;
    if (name === 'Albums') {
      readRows_('Photos').filter(function (p) { return p.albumId === id; }).reverse().forEach(function (p) { trashFile_(p.fileId); sheet_('Photos').deleteRow(p._row); delete _cache.Photos; });
      if (row.folderId) { try { DriveApp.getFolderById(row.folderId).setTrashed(true); } catch (e) { /* ignore */ } }
      row = findRow_(name, key, id);
    }
    if (row.fileId) trashFile_(row.fileId);
    if (row.imageId) trashFile_(row.imageId);
    sheet_(name).deleteRow(row._row);
    delete _cache[name];
    bumpVersion_();
    return true;
  });
}

function apiSaveGrid(name, rows) {
  requireAdmin_();
  if (['FeeStructure'].indexOf(name) < 0) throw new Error('Not a grid: ' + name);
  return withLock_(function () {
    (rows || []).forEach(function (r) {
      var ex = findRow_(name, 'class', r['class']);
      var o = {};
      SHEETS[name].forEach(function (k) { o[k] = r[k] === undefined ? (ex ? ex[k] : '') : String(r[k]); });
      if (ex) updateRow_(name, ex._row, o); else appendRow_(name, o);
    });
    bumpVersion_();
    return readRows_(name).map(clean_);
  });
}

var SETTING_KEYS = ['session', 'sessionStart', 'sessionEnd', 'admissionsOpen', 'admissionsText', 'admissionsText_hi', 'admissionFormUrl',
  'hostelMonthly', 'hostelOneTime', 'hostelNote', 'hostelNote_hi', 'feeNote', 'feeNote_hi', 'schoolName', 'schoolName_hi',
  'schoolAddress', 'schoolPhone', 'websiteUrl', 'studentIdPrefix', 'feeDisclaimer', 'feeDisclaimer_hi', 'tickerOn'];
function apiSaveSettings(obj) {
  requireAdmin_();
  return withLock_(function () {
    Object.keys(obj || {}).forEach(function (k) { if (SETTING_KEYS.indexOf(k) >= 0) setSetting_(k, obj[k]); });
    bumpVersion_();
    return settingsObj_();
  });
}

function apiAddAdmin(email) {
  requireOwner_();
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Please enter a valid Gmail address.');
  var list = adminList_();
  if (list.indexOf(email) < 0) list.push(email);
  setSetting_('admins', list.join(', '));
  DriveApp.getFileById(ss_().getId()).addEditor(email);
  rootFolder_().addEditor(email);
  return list;
}
function apiRemoveAdmin(email) {
  requireOwner_();
  email = String(email || '').trim().toLowerCase();
  var list = adminList_().filter(function (e) { return e !== email; });
  setSetting_('admins', list.join(', '));
  try { DriveApp.getFileById(ss_().getId()).removeEditor(email); } catch (e) { /* ignore */ }
  try { rootFolder_().removeEditor(email); } catch (e) { /* ignore */ }
  return list;
}

/* ---------- uploads ---------- */
function apiUpload(kind, name, mime, base64) {
  requireAdmin_();
  var folders = { notice: 'Notices', download: 'Downloads', section: 'Sections', facility: 'Facilities', achievement: 'Achievements', corner: 'Student Corner' };
  if (!folders[kind]) throw new Error('Unknown upload type.');
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'application/octet-stream', name || 'file');
  var f = subFolder_(rootFolder_(), folders[kind]).createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { fileId: f.getId(), url: fileUrl_(f.getId()), name: f.getName() };
}

function apiUploadPhoto(albumId, name, mime, base64) {
  requireAdmin_();
  var album = findRow_('Albums', 'id', albumId);
  if (!album) throw new Error('Album not found.');
  var folder;
  try { folder = DriveApp.getFolderById(album.folderId); } catch (e) { folder = subFolder_(subFolder_(rootFolder_(), 'Gallery'), album.title + ' – ' + album.id); }
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'image/jpeg', name || 'photo.jpg');
  var f = folder.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var p = { id: newId_(), albumId: albumId, fileId: f.getId(), caption: '', order: String(Date.now()), createdOn: now_() };
  withLock_(function () { appendRow_('Photos', p); });
  bumpVersion_();
  return p;
}

function apiDeletePhoto(photoId) {
  requireAdmin_();
  return withLock_(function () {
    var p = findRow_('Photos', 'id', photoId);
    if (!p) return true;
    trashFile_(p.fileId);
    sheet_('Photos').deleteRow(p._row);
    delete _cache.Photos;
    bumpVersion_();
    return true;
  });
}

function trashFile_(id) { if (!id) return; try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { /* already gone */ } }
function slug_(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }

/* ---------- student IDs & receipt numbers (never reused) ---------- */
function nextStudentId_() {
  freshSettings_();
  var n = (Number(getSetting_('lastStudentNo')) || 0) + 1;
  setSetting_('lastStudentNo', n);
  var prefix = getSetting_('studentIdPrefix') || 'AHS';
  var year = Utilities.formatDate(new Date(), TZ, 'yyyy');
  var id = prefix + '-' + year + '-' + ('000' + n).slice(-4);
  while (findRow_('Students', 'id', id)) { n++; setSetting_('lastStudentNo', n); id = prefix + '-' + year + '-' + ('000' + n).slice(-4); }
  return id;
}
function nextReceiptNo_() {
  freshSettings_();
  var n = (Number(getSetting_('lastReceiptNo')) || 0) + 1;
  setSetting_('lastReceiptNo', n);
  return 'R-' + Utilities.formatDate(new Date(), TZ, 'yyyy') + '-' + ('0000' + n).slice(-5);
}

/* ---------- statements & dashboard ---------- */
function apiStatement(studentId) {
  requireAdmin_();
  var st = findRow_('Students', 'id', studentId);
  if (!st) throw new Error('Student not found.');
  var s = settingsObj_();
  var session = st.session || s.session;
  var pays = readRows_('Payments').filter(function (p) { return p.studentId === st.id && (p.session || session) === session; });
  return { student: clean_(st), statement: feeStatement(st, feeConfig_(s), pays), settings: s, today: Utilities.formatDate(new Date(), TZ, 'yyyy-MM') };
}

function apiDashboard() {
  requireAdmin_();
  var s = settingsObj_();
  var fees = feeConfig_(s);
  var students = readRows_('Students').filter(function (st) { return !st.status || st.status === 'Active'; });
  var pays = readRows_('Payments');
  var collected = 0, outstanding = 0, thisMonth = 0;
  var ym = Utilities.formatDate(new Date(), TZ, 'yyyy-MM');
  pays.forEach(function (p) {
    if (String(p.status).toLowerCase() === 'cancelled' || (p.session && p.session !== s.session)) return;
    collected += Number(p.amount) || 0;
    if (String(p.date).slice(0, 7) === ym) thisMonth += Number(p.amount) || 0;
  });
  var byClass = {};
  students.forEach(function (st) {
    var mine = pays.filter(function (p) { return p.studentId === st.id && (p.session || s.session) === s.session; });
    var stt = feeStatement(st, fees, mine);
    if (stt.balance > 0) outstanding += stt.balance;
    byClass[st['class']] = (byClass[st['class']] || 0) + 1;
  });
  return {
    students: students.length, hostel: students.filter(function (x) { return isYes_(x.hostel); }).length,
    transport: students.filter(function (x) { return !!x.route; }).length,
    collected: collected, thisMonth: thisMonth, outstanding: outstanding, byClass: byClass,
    notices: readRows_('Notices').length, requests: apiAdmissions().filter(function (r) { return !r.added; }).length,
    session: s.session
  };
}

/* =====================================================================
   ADMISSION GOOGLE FORM (class-wise)
   ===================================================================== */
var FQ = {
  cls: 'Class applying for / किस कक्षा में प्रवेश चाहिए',
  name: "Student's full name / विद्यार्थी का पूरा नाम",
  dob: 'Date of birth / जन्म तिथि',
  gender: 'Gender / लिंग',
  category: 'Category / वर्ग',
  father: "Father's name / पिता का नाम",
  mother: "Mother's name / माता का नाम",
  occupation: "Parent's occupation / अभिभावक का व्यवसाय",
  mobile: 'Mobile number / मोबाइल नंबर',
  whatsapp: 'WhatsApp number (if different) / व्हाट्सऐप नंबर (यदि अलग हो)',
  address: 'Full address (village, post, block, district, PIN) / पूरा पता (ग्राम, पोस्ट, विकासखंड, जनपद, पिन)',
  hostel: "Boys' hostel required? / क्या बालक छात्रावास चाहिए?",
  transport: 'School transport required? / क्या विद्यालय वाहन चाहिए?',
  pickup: 'Village / pick-up point for transport / वाहन हेतु गाँव / स्थान',
  prevSchool: 'Previous school name / पिछले विद्यालय का नाम',
  email: "Parent's email (verified on the school website) / अभिभावक का ईमेल (विद्यालय वेबसाइट पर सत्यापित)",
  vcode: 'Verification number / सत्यापन संख्या',
  facility: 'Facility required / आवश्यक सुविधा'
};
var FAC = { none: 'None / कोई नहीं', hostel: "Boys' hostel / बालक छात्रावास", transport: 'School transport / विद्यालय वाहन' };

function createAdmissionForm_() {
  var s = settingsObj_();
  var form = FormApp.create('Admission Form – Adarsh High School / प्रवेश फ़ॉर्म – आदर्श हाई स्कूल');
  form.setDescription(
    'Adarsh High School, Village & Post Pahariya, Block Panwari, District Mahoba (UP). UP Board · Hindi medium · Class 1 to 10.\n' +
    'Session: ' + (s.session || '') + '. Please fill all details correctly. Bring original documents to the school office.\n\n' +
    'आदर्श हाई स्कूल, ग्राम एवं पोस्ट पहाड़िया, विकासखंड पनवाड़ी, जनपद महोबा (उ.प्र.)। कृपया सभी जानकारी सही भरें और मूल दस्तावेज़ विद्यालय कार्यालय में लाएँ।');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('Thank you! Your application has been received. The school office will contact you soon. Please bring the required documents to the office.\n\nधन्यवाद! आपका आवेदन प्राप्त हो गया है। विद्यालय कार्यालय शीघ्र ही आपसे संपर्क करेगा। कृपया आवश्यक दस्तावेज़ कार्यालय में लाएँ।');

  var yesNo = ['Yes / हाँ', 'No / नहीं'];
  var tcOpts = ['Yes / हाँ', 'No / नहीं', 'Will bring later / बाद में लाएँगे'];

  // Page 1: class
  var clsItem = form.addListItem().setTitle(FQ.cls).setRequired(true)
    .setHelpText('Choose the class. Questions for that class will follow. / कक्षा चुनें, उसी कक्षा के प्रश्न आगे आएँगे।');

  // Class 1
  var p1 = form.addPageBreakItem().setTitle('Class 1 details / कक्षा 1 विवरण')
    .setHelpText('Birth certificate is required for Class 1 (minimum age 6 years on 1 April). / कक्षा 1 हेतु जन्म प्रमाण पत्र आवश्यक है (1 अप्रैल को न्यूनतम आयु 6 वर्ष)।');
  form.addMultipleChoiceItem().setTitle('Has the child attended Anganwadi / pre-school? / क्या बच्चा आंगनवाड़ी / प्री-स्कूल गया है?').setChoiceValues(yesNo);
  form.addMultipleChoiceItem().setTitle('Birth certificate available? / क्या जन्म प्रमाण पत्र उपलब्ध है?').setChoiceValues(yesNo).setRequired(true);

  // Class 2–8
  var p28 = form.addPageBreakItem().setTitle('Class 2 to 8 details / कक्षा 2 से 8 विवरण');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Last class passed / उत्तीर्ण अंतिम कक्षा').setRequired(true);
  form.addTextItem().setTitle('Percentage / grade in last class / पिछली कक्षा में प्रतिशत / ग्रेड');
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Class 9
  var p9 = form.addPageBreakItem().setTitle('Class 9 details / कक्षा 9 विवरण');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Class 8 result (percentage / grade) / कक्षा 8 का परिणाम (प्रतिशत / ग्रेड)').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Board of previous school / पिछले विद्यालय का बोर्ड').setChoiceValues(['UP Board / यूपी बोर्ड', 'UP Basic Shiksha Parishad / बेसिक शिक्षा परिषद', 'CBSE', 'Other / अन्य']);
  form.addMultipleChoiceItem().setTitle('Optional subject preference / वैकल्पिक विषय').setChoiceValues(['Sanskrit / संस्कृत', 'Drawing / चित्रकला', 'Computer / कंप्यूटर']);
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Class 10
  var p10 = form.addPageBreakItem().setTitle('Class 10 details / कक्षा 10 विवरण')
    .setHelpText('Admission to Class 10 depends on UP Board rules for Class 9 registration. / कक्षा 10 में प्रवेश यूपी बोर्ड के कक्षा 9 पंजीकरण नियमों पर निर्भर है।');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Class 9 result (percentage) / कक्षा 9 का परिणाम (प्रतिशत)').setRequired(true);
  form.addTextItem().setTitle('UP Board Class 9 registration no. (if any) / यूपी बोर्ड कक्षा 9 पंजीकरण संख्या (यदि हो)');
  form.addMultipleChoiceItem().setTitle('Optional subject / वैकल्पिक विषय').setChoiceValues(['Sanskrit / संस्कृत', 'Drawing / चित्रकला', 'Computer / कंप्यूटर']);
  form.addParagraphTextItem().setTitle('Reason for changing school / विद्यालय बदलने का कारण');
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Common: student
  var pStudent = form.addPageBreakItem().setTitle('Student details / विद्यार्थी का विवरण');
  form.addTextItem().setTitle(FQ.name).setHelpText('As in birth certificate / TC / जन्म प्रमाण पत्र / टी.सी. के अनुसार').setRequired(true);
  form.addDateItem().setTitle(FQ.dob).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.gender).setChoiceValues(['Boy / बालक', 'Girl / बालिका']).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.category).setChoiceValues(['General / सामान्य', 'OBC / पिछड़ा वर्ग', 'SC / अनुसूचित जाति', 'ST / अनुसूचित जनजाति']);

  // Common: parents
  form.addPageBreakItem().setTitle('Parent / guardian details / अभिभावक का विवरण');
  form.addTextItem().setTitle(FQ.father).setRequired(true);
  form.addTextItem().setTitle(FQ.mother).setRequired(true);
  form.addTextItem().setTitle(FQ.occupation);
  var mob = form.addTextItem().setTitle(FQ.mobile).setRequired(true);
  mob.setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[6-9][0-9]{9}$').setHelpText('Enter a 10-digit mobile number / 10 अंकों का मोबाइल नंबर लिखें').build());
  form.addTextItem().setTitle(FQ.whatsapp);
  form.addParagraphTextItem().setTitle(FQ.address).setRequired(true);

  // Common: facilities
  form.addPageBreakItem().setTitle('Facilities / सुविधाएँ').setHelpText('Hostel is for boys only. / छात्रावास केवल बालकों के लिए है।');
  form.addMultipleChoiceItem().setTitle(FQ.hostel).setChoiceValues(['Yes / हाँ', 'No / नहीं', 'Not applicable (girl) / लागू नहीं (बालिका)']).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.transport).setChoiceValues(yesNo).setRequired(true);
  form.addTextItem().setTitle(FQ.pickup);

  // Declaration
  form.addPageBreakItem().setTitle('Declaration / घोषणा');
  form.addCheckboxItem().setTitle('Declaration / घोषणा').setRequired(true)
    .setChoiceValues(['I confirm that the information given is correct and I will submit the original documents at the school office. / मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है और मूल दस्तावेज़ विद्यालय कार्यालय में जमा करूँगा/करूँगी।']);

  // Navigation: class choice → class section → student section
  var choices = [clsItem.createChoice('Class 1 / कक्षा 1', p1)];
  for (var c = 2; c <= 8; c++) choices.push(clsItem.createChoice('Class ' + c + ' / कक्षा ' + c, p28));
  choices.push(clsItem.createChoice('Class 9 / कक्षा 9', p9));
  choices.push(clsItem.createChoice('Class 10 / कक्षा 10', p10));
  clsItem.setChoices(choices);
  p28.setGoToPage(pStudent); // after Class 1 page → Student
  p9.setGoToPage(pStudent);  // after Class 2–8 page → Student
  p10.setGoToPage(pStudent); // after Class 9 page → Student
  // after Class 10 page the form continues to Student naturally

  // Responses go into this spreadsheet
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss_().getId());
  try { DriveApp.getFileById(form.getId()).moveTo(rootFolder_()); } catch (e) { /* ignore */ }

  setSetting_('admissionFormId', form.getId());
  setSetting_('admissionFormUrl', form.getPublishedUrl());
  setSetting_('admissionFormEditUrl', form.getEditUrl());
  SpreadsheetApp.flush();
  resetCaches_();
  // rename the responses tab
  ss_().getSheets().forEach(function (sh) {
    try { if (sh.getFormUrl() && sh.getFormUrl().indexOf(form.getId()) >= 0) sh.setName('Admission Requests'); } catch (e) { /* ignore */ }
  });
  return form.getPublishedUrl();
}

function apiCreateForm() { requireOwner_(); var u = createAdmissionForm_(); upgradeAdmissionForm_(); return u; }

/* =====================================================================
   EMAIL OTP for the online admission form (free: sent from this Gmail)
   Website → enter email → 6-digit code by email → verify → the website
   opens the Google Form with email + verification number filled in.
   The Admin Panel marks each application "Email verified" or not.
   ===================================================================== */
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function upgradeAdmissionForm_() {
  var id = getSetting_('admissionFormId');
  if (!id) return;
  var form = FormApp.openById(id);
  var titles = form.getItems().map(function (it) { return it.getTitle(); });
  if (titles.indexOf(FQ.vcode) < 0) {
    var v = form.addTextItem().setTitle(FQ.vcode).setRequired(true)
      .setHelpText('Filled automatically after you verify your email on the school website (Admissions → Apply Online). / विद्यालय वेबसाइट (प्रवेश → ऑनलाइन आवेदन) पर ईमेल सत्यापित करने के बाद अपने आप भर जाता है।');
    v.setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[A-Z0-9]{8}$')
      .setHelpText('Please verify your email on the school website first. / पहले विद्यालय वेबसाइट पर ईमेल सत्यापित करें।').build());
    form.moveItem(v.getIndex(), 0);
  }
  if (titles.indexOf(FQ.email) < 0) {
    var e = form.addTextItem().setTitle(FQ.email).setRequired(true);
    e.setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText('Enter a valid email / सही ईमेल लिखें').build());
    form.moveItem(e.getIndex(), 0);
  }
  upgradeFacilities_(form);
}

/* v1.4: hostel and transport become ONE choice (a hostel student does not
   need transport), and girls are not offered the hostel. The gender
   question moves to its own page and sends boys and girls to different
   facility pages:
     … Parent details → [Student's gender] → Boy  → Facilities (None / Hostel / Transport) ─┐
                                           → Girl → Facilities (None / Transport)            → Declaration */
function upgradeFacilities_(form) {
  var T = FormApp.ItemType;
  var items = form.getItems();
  var find = function (title, type) {
    for (var i = 0; i < items.length; i++) if (items[i].getTitle() === title && (!type || items[i].getType() === type)) return items[i];
    return null;
  };
  if (find(FQ.facility)) return; // already done
  var gender = find(FQ.gender, T.MULTIPLE_CHOICE);
  var pFac = find('Facilities / सुविधाएँ', T.PAGE_BREAK);
  var pDecl = find('Declaration / घोषणा', T.PAGE_BREAK);
  if (!gender || !pFac || !pDecl) { Logger.log('Facility questions not changed: the form was edited by hand (gender / Facilities / Declaration not found).'); return; }
  var pickup = find(FQ.pickup, T.TEXT);
  [find(FQ.hostel), find(FQ.transport)].forEach(function (it) { if (it) form.deleteItem(it); });
  // place "item" directly after "anchor"
  var after = function (item, anchor) { var f = item.getIndex(), a = anchor.getIndex(); form.moveItem(f, f < a ? a : a + 1); };

  pFac.asPageBreakItem().setTitle("Student's gender / विद्यार्थी का लिंग")
    .setHelpText('The next page shows the facilities for the student. / अगले पेज पर विद्यार्थी के लिए उपलब्ध सुविधाएँ दिखेंगी।');
  after(gender, pFac);

  var pBoy = form.addPageBreakItem().setTitle('Facilities / सुविधाएँ')
    .setHelpText('Choose one. A hostel student does not need school transport. / कोई एक चुनें। छात्रावास में रहने वाले विद्यार्थी को विद्यालय वाहन की आवश्यकता नहीं होती।');
  var facB = form.addMultipleChoiceItem().setTitle(FQ.facility).setChoiceValues([FAC.none, FAC.hostel, FAC.transport]).setRequired(true);
  var pickB = pickup || form.addTextItem().setTitle(FQ.pickup);
  pickB.asTextItem().setHelpText('Only if you chose school transport. / केवल विद्यालय वाहन चुनने पर।');
  var pGirl = form.addPageBreakItem().setTitle('Facilities / सुविधाएँ')
    .setHelpText('Hostel is available for boys only. / छात्रावास केवल बालकों के लिए उपलब्ध है।');
  var facG = form.addMultipleChoiceItem().setTitle(FQ.facility).setChoiceValues([FAC.none, FAC.transport]).setRequired(true);
  var pickG = form.addTextItem().setTitle(FQ.pickup).setHelpText('Only if you chose school transport. / केवल विद्यालय वाहन चुनने पर।');

  after(pBoy, gender); after(facB, pBoy); after(pickB, facB);
  after(pGirl, pickB); after(facG, pGirl); after(pickG, facG);

  var g = gender.asMultipleChoiceItem();
  g.setChoices([g.createChoice('Boy / बालक', pBoy), g.createChoice('Girl / बालिका', pGirl)]);
  pGirl.setGoToPage(pDecl.asPageBreakItem()); // after the boys' page, skip the girls' page
  Logger.log('Admission form: facility questions updated (hostel only for boys; hostel OR transport).');
}

function otpSend_(email) {
  email = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 100) return { ok: false, error: 'bad_email' };
  if (!isYes_(getSetting_('admissionsOpen'))) return { ok: false, error: 'closed' };
  var cache = CacheService.getScriptCache();
  var sends = Number(cache.get('otp_n_' + email) || 0);
  if (sends >= 3) return { ok: false, error: 'too_many' };          // max 3 codes per email per hour
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: 'quota' };
  var code = String(100000 + Math.floor(Math.random() * 900000));
  cache.put('otp_' + email, code, 600);                               // valid 10 minutes
  cache.put('otp_n_' + email, String(sends + 1), 3600);
  cache.remove('otp_t_' + email);
  var s = settingsObj_();
  var name = s.schoolName || 'Adarsh High School', name_hi = s.schoolName_hi || 'आदर्श हाई स्कूल';
  MailApp.sendEmail({
    to: email,
    subject: name + ': admission verification code ' + code + ' / प्रवेश सत्यापन कोड',
    name: name,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1c2433">' +
      '<p>Your verification code for the online admission form of <b>' + name + '</b> is:</p>' +
      '<p style="font-size:30px;letter-spacing:6px;font-weight:bold;color:#0f2c52">' + code + '</p>' +
      '<p>The code is valid for 10 minutes. If you did not ask for it, please ignore this email.</p><hr>' +
      '<p><b>' + name_hi + '</b> के ऑनलाइन प्रवेश फ़ॉर्म के लिए आपका सत्यापन कोड ऊपर दिया गया है। यह कोड 10 मिनट तक मान्य है। यदि आपने यह कोड नहीं माँगा है, तो इस ईमेल को अनदेखा करें।</p>' +
      '<p style="color:#5a6476">' + (s.schoolAddress || '') + ' · ' + (s.schoolPhone || '') + '</p></div>'
  });
  return { ok: true };
}

function otpVerify_(email, code) {
  email = String(email || '').trim().toLowerCase();
  code = String(code || '').replace(/\D/g, '');
  if (!EMAIL_RE.test(email) || code.length !== 6) return { ok: false, error: 'wrong_code' };
  var cache = CacheService.getScriptCache();
  var tries = Number(cache.get('otp_t_' + email) || 0);
  if (tries >= 5) return { ok: false, error: 'too_many' };
  var saved = cache.get('otp_' + email);
  if (!saved) return { ok: false, error: 'expired' };
  if (saved !== code) { cache.put('otp_t_' + email, String(tries + 1), 600); return { ok: false, error: 'wrong_code' }; }
  cache.remove('otp_' + email); cache.remove('otp_t_' + email);
  var token = Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
  withLock_(function () { appendRow_('Verifications', { token: token, email: email, createdOn: now_() }); });
  // Google Form link with email + verification number already filled in
  var form = FormApp.openById(getSetting_('admissionFormId'));
  var resp = form.createResponse();
  form.getItems(FormApp.ItemType.TEXT).forEach(function (it) {
    if (it.getTitle() === FQ.email) resp.withItemResponse(it.asTextItem().createResponse(email));
    if (it.getTitle() === FQ.vcode) resp.withItemResponse(it.asTextItem().createResponse(token));
  });
  return { ok: true, url: resp.toPrefilledUrl(), token: token };
}

/* ---------- admission requests (form responses) ---------- */
function responsesSheet_() {
  var formId = getSetting_('admissionFormId');
  var found = null;
  ss_().getSheets().forEach(function (sh) {
    if (found) return;
    try { var u = sh.getFormUrl(); if (u && (!formId || u.indexOf(formId) >= 0)) found = sh; } catch (e) { /* ignore */ }
  });
  return found || ss_().getSheetByName('Admission Requests');
}

function apiAdmissions() {
  requireAdmin_();
  var sh = responsesSheet_();
  if (!sh || sh.getLastRow() < 2) return [];
  var vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues();
  var head = vals[0].map(String);
  var col = function (title) { return head.indexOf(title); };
  var first = function (row, title) { // the same title can appear in several class sections
    for (var j = 0; j < head.length; j++) if (head[j] === title && row[j] !== '') return row[j];
    return '';
  };
  var added = {};
  readRows_('Students').forEach(function (s) { if (s.formRow) added[s.formRow] = s.id; });
  var tokens = {};
  readRows_('Verifications').forEach(function (v) { tokens[String(v.token).toUpperCase()] = String(v.email).toLowerCase(); });
  // a verification number may be used for ONE application: the earliest one counts
  var firstUse = {};
  for (var k = 1; k < vals.length; k++) {
    var t = String(first(vals[k], FQ.vcode)).toUpperCase();
    if (t && !firstUse[t]) firstUse[t] = k;
  }
  var out = [];
  for (var i = vals.length - 1; i >= 1; i--) {
    var r = vals[i];
    if (!r[0]) continue;
    var rowNo = String(i + 1);
    var cls = String(r[col(FQ.cls)] || '').replace(/^Class\s*(\d+).*$/, '$1');
    var dob = first(r, FQ.dob);
    out.push({
      row: rowNo, time: cellStr_(r[0]), 'class': cls, name: first(r, FQ.name), dob: dob instanceof Date ? Utilities.formatDate(dob, TZ, 'yyyy-MM-dd') : String(dob),
      gender: /girl|बालिका/i.test(first(r, FQ.gender)) ? 'Girl' : (first(r, FQ.gender) ? 'Boy' : ''),
      father: first(r, FQ.father), mother: first(r, FQ.mother), mobile: String(first(r, FQ.mobile)), address: first(r, FQ.address),
      hostel: /hostel|छात्रावास/i.test(first(r, FQ.facility)) || /^yes/i.test(first(r, FQ.hostel)) ? 'Yes' : 'No',
      transport: /transport|वाहन/i.test(first(r, FQ.facility)) || /^yes/i.test(first(r, FQ.transport)) ? 'Yes' : 'No',
      pickup: first(r, FQ.pickup), prevSchool: first(r, FQ.prevSchool), added: added[rowNo] || '',
      email: String(first(r, FQ.email)).toLowerCase(),
      verified: !!first(r, FQ.vcode) && tokens[String(first(r, FQ.vcode)).toUpperCase()] === String(first(r, FQ.email)).toLowerCase()
        && firstUse[String(first(r, FQ.vcode)).toUpperCase()] === i,
      reused: !!first(r, FQ.vcode) && firstUse[String(first(r, FQ.vcode)).toUpperCase()] !== i
    });
  }
  return out;
}

/* =====================================================================
   DEMO DATA: to test every feature, then remove it again.
   Run loadDemoData() from the Apps Script editor (choose it next to ▶ Run).
   Everything it adds is marked DEMO. Run removeDemoData() to delete it.
   Demo students use IDs DEMO-0001 / DEMO-0002, so real student IDs
   (AHS-…) and receipt numbers are NOT used up.
   ===================================================================== */
function loadDemoData() {
  var ss = ss_(); _cache = {};
  var s = settingsObj_();
  var today = today_();
  var y = Number(today.slice(0, 4));
  var d = function (offsetDays) { var t = new Date(); t.setDate(t.getDate() + offsetDays); return Utilities.formatDate(t, TZ, 'yyyy-MM-dd'); };
  withLock_(function () {
    appendRow_('Notices', { id: 'DEMO-N1', date: today, title: '[DEMO] Half-yearly exam date sheet released', title_hi: '[डेमो] अर्धवार्षिक परीक्षा कार्यक्रम जारी', tag: 'Exam', tag_hi: 'परीक्षा', link: '', fileId: '', site: 'school', visible: 'Yes', createdOn: now_() });
    appendRow_('Notices', { id: 'DEMO-N2', date: d(-3), title: '[DEMO] Winter vacation notice', title_hi: '[डेमो] शीतकालीन अवकाश सूचना', tag: 'Holiday', tag_hi: 'अवकाश', link: '', fileId: '', site: 'both', visible: 'Yes', createdOn: now_() });
    appendRow_('Events', { id: 'DEMO-E1', date: d(20), title: '[DEMO] Annual sports day', title_hi: '[डेमो] वार्षिक खेलकूद दिवस', details: 'On the school ground at 9 AM', details_hi: 'विद्यालय मैदान में प्रातः 9 बजे', site: 'both', visible: 'Yes' });
    [['10', 10, 'Hindi', 'हिंदी'], ['9', 10, 'Mathematics', 'गणित'], ['10', 11, 'Science', 'विज्ञान'], ['All', 12, 'Drawing', 'चित्रकला']].forEach(function (r, i) {
      appendRow_('Exams', { id: 'DEMO-X' + i, exam: '[DEMO] Half-Yearly Exam', exam_hi: '[डेमो] अर्धवार्षिक परीक्षा', 'class': r[0], date: d(r[1]), subject: r[2], subject_hi: r[3], time: '8:00 – 11:00 AM', visible: 'Yes' });
    });
    appendRow_('Downloads', { id: 'DEMO-D1', date: today, title: '[DEMO] School logo (sample file)', title_hi: '[डेमो] विद्यालय लोगो (नमूना फ़ाइल)', category: 'Other', link: 'https://jayhindfoundationtrust.github.io/adarsh-high-school/assets/images/logo-1000.png', fileId: '', site: 'school', visible: 'Yes' });
    appendRow_('Sections', { id: 'DEMO-S1', title: '[DEMO] Scholarship Scheme', title_hi: '[डेमो] छात्रवृत्ति योजना', body: 'This is a sample section made in the Admin Panel.\n\n- Shows on the home page\n- Also has its own page (link in the footer)', body_hi: 'यह एडमिन पैनल से बनाया गया नमूना अनुभाग है।\n\n- मुख्य पृष्ठ पर दिखता है\n- इसका अलग पेज भी है (फ़ुटर में लिंक)', imageId: '', buttonText: 'Contact us', buttonText_hi: 'संपर्क करें', buttonLink: 'contact.html', placement: 'both', site: 'both', order: '1', visible: 'Yes', slug: 'demo-scholarship' });
    var folder = subFolder_(subFolder_(rootFolder_(), 'Gallery'), '[DEMO] Sample Album – DEMO-A1');
    appendRow_('Albums', { id: 'DEMO-A1', title: '[DEMO] Sample Album (upload photos here)', title_hi: '[डेमो] नमूना एल्बम', date: today, site: 'both', folderId: folder.getId(), coverId: '', visible: 'Yes', order: '1' });

    // fees: only if not filled yet (all tuition = 0)
    var fs = readRows_('FeeStructure');
    if (fs.every(function (r) { return !(Number(r.tuition) > 0); })) {
      fs.forEach(function (r) {
        var c = Number(r['class']);
        updateRow_('FeeStructure', r._row, { 'class': r['class'], admission: String(400 + c * 100), tuition: String(250 + c * 50), exam: '200', annual: '500', other: '0', note: 'DEMO' });
      });
      setSetting_('hostelMonthly', '1500'); setSetting_('hostelOneTime', '2000');
    }
    appendRow_('Transport', { id: 'DEMO-R1', route: '[DEMO] Route – Pahariya, Panwari', route_hi: '[डेमो] मार्ग – पहाड़िया, पनवाड़ी', monthly: '400', visible: 'Yes' });

    var session = s.session || (y + '-' + String(y + 1).slice(2));
    appendRow_('Students', { id: 'DEMO-0001', name: '[DEMO] Ramesh Kumar', father: 'Shyam Lal', mother: 'Sita Devi', dob: '2012-05-14', gender: 'Boy', 'class': '9', section: 'A', mobile: '9999999999', address: 'Pahariya', hostel: 'Yes', route: '', feeFrom: s.sessionStart, feeTo: s.sessionEnd, newAdmission: 'Yes', concession: '1000', concessionNote: 'Merit', session: session, status: 'Active', formRow: '', notes: 'Demo student', createdOn: now_(), updatedOn: now_() });
    appendRow_('Students', { id: 'DEMO-0002', name: '[DEMO] Suresh Yadav', father: 'Mohan Yadav', mother: 'Geeta', dob: '2016-08-20', gender: 'Boy', 'class': '5', section: '', mobile: '9999999998', address: 'Panwari', hostel: 'No', route: 'DEMO-R1', feeFrom: s.sessionStart, feeTo: s.sessionEnd, newAdmission: 'No', concession: '0', concessionNote: '', session: session, status: 'Active', formRow: '', notes: 'Demo student', createdOn: now_(), updatedOn: now_() });
    appendRow_('Payments', { receipt: 'DEMO-R-1', date: today, studentId: 'DEMO-0001', session: session, amount: '9000', mode: 'Cash', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
    appendRow_('Payments', { receipt: 'DEMO-R-2', date: today, studentId: 'DEMO-0001', session: session, amount: '6000', mode: 'UPI', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
    var opt = function (n) { return optRows_(n) !== null; };
    if (opt('Calendar')) {
      appendRow_('Calendar', { id: 'DEMO-C1', date: d(7), endDate: '', title: '[DEMO] Parent–Teacher Meeting', title_hi: '[डेमो] अभिभावक–शिक्षक बैठक', type: 'ptm', details: '10 AM in the school hall', details_hi: 'प्रातः 10 बजे विद्यालय सभागार में', visible: 'Yes' });
      appendRow_('Calendar', { id: 'DEMO-C2', date: d(14), endDate: d(16), title: '[DEMO] Unit Test 3', title_hi: '[डेमो] इकाई परीक्षा 3', type: 'exam', details: '', details_hi: '', visible: 'Yes' });
    }
    if (opt('Ticker')) appendRow_('Ticker', { id: 'DEMO-T1', text: '[DEMO] Admissions open for session 2027–28: apply online', text_hi: '[डेमो] सत्र 2027–28 के लिए प्रवेश प्रारंभ: ऑनलाइन आवेदन करें', link: 'admissions.html#apply', until: d(30), order: '1', visible: 'Yes' });
    if (opt('Corner')) {
      appendRow_('Corner', { id: 'DEMO-H1', 'class': '9', type: 'homework', subject: 'Mathematics', subject_hi: 'गणित', title: '[DEMO] Exercise 2.3, questions 1–10', title_hi: '[डेमो] प्रश्नावली 2.3, प्रश्न 1–10', details: 'Write in the homework copy.', details_hi: 'गृहकार्य की कॉपी में लिखें।', link: '', fileId: '', date: today, dueDate: d(2), visible: 'Yes' });
      appendRow_('Corner', { id: 'DEMO-H2', 'class': '5', type: 'timetable', subject: '', subject_hi: '', title: '[DEMO] Class 5 timetable', title_hi: '[डेमो] कक्षा 5 समय-सारिणी', details: '', details_hi: '', link: 'https://jayhindfoundationtrust.github.io/adarsh-high-school/assets/images/logo-1000.png', fileId: '', date: today, dueDate: '', visible: 'Yes' });
    }
    if (opt('Achievements')) appendRow_('Achievements', { id: 'DEMO-AC1', type: 'achievement', year: String(y), title: '[DEMO] District-level kabaddi winners', title_hi: '[डेमो] जनपद स्तरीय कबड्डी विजेता', body: 'Our boys\' team won the district kabaddi tournament.', body_hi: 'हमारी बालक टीम ने जनपद कबड्डी प्रतियोगिता जीती।', imageId: '', order: '1', visible: 'Yes' });
    appendRow_('Payments', { receipt: 'DEMO-R-3', date: today, studentId: 'DEMO-0002', session: session, amount: '2000', mode: 'Cash', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
  });
  bumpVersion_();
  Logger.log('Demo data added. On the website → Fees → My Fee Status, try: ID DEMO-0001 + date of birth 14-05-2012, or DEMO-0002 + 20-08-2016. Also see the news bar, Academic Calendar, Student Corner (Class 9 / 5) and Achievements. Run removeDemoData() to delete it.');
}

function removeDemoData() {
  _cache = {};
  var isDemo = function (name, r) {
    var key = r[KEY_COL[name] || 'id'] || '';
    return /^DEMO-/.test(key) || /^\[DEMO\]/.test(r.title || r.route || r.exam || r.text || '');
  };
  withLock_(function () {
    ['Notices', 'Events', 'Exams', 'Downloads', 'Sections', 'Albums', 'Transport', 'Students', 'Payments', 'Calendar', 'Ticker', 'Corner', 'Achievements'].forEach(function (name) {
      if (optRows_(name) === null) return;
      readRows_(name).filter(function (r) { return isDemo(name, r); }).reverse().forEach(function (r) {
        if (name === 'Albums') {
          readRows_('Photos').filter(function (p) { return p.albumId === r.id; }).reverse().forEach(function (p) { trashFile_(p.fileId); sheet_('Photos').deleteRow(p._row); });
          delete _cache.Photos;
          if (r.folderId) { try { DriveApp.getFolderById(r.folderId).setTrashed(true); } catch (e) { /* ignore */ } }
        }
        sheet_(name).deleteRow(r._row);
      });
      delete _cache[name];
    });
  });
  bumpVersion_();
  Logger.log('Demo data removed. (Fee amounts filled by the demo, marked "DEMO" in the note column of FeeStructure, are kept: change them in Admin Panel → Fee Settings.)');
}
