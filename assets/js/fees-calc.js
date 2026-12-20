/* ==================================================================
   Fee calculation used by the website (fees.html).
   This is an exact copy of the same functions in admin-backend/Code.gs,
   so the website calculator and the Admin Panel always agree.
   Do not edit here; edit Code.gs and copy the two functions again.
   ================================================================== */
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
