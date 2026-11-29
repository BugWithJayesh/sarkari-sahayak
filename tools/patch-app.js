/* One-off wiring for the extra services in app.js (kept for reference). */
'use strict';

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'app.js');
let s = fs.readFileSync(file, 'utf8');

function rep(find, replace) {
  if (s.indexOf(find) === -1) throw new Error('NOT FOUND: ' + find.slice(0, 70).replace(/\r?\n/g, '\\n'));
  s = s.replace(find, replace);
}

/* 1. new service types */
rep(
  "  var TYPES = ['birth', 'caste_obc', 'caste_sc', 'caste_st', 'income', 'domicile', 'ews', 'voter'];",
  "  var TYPES = ['birth', 'caste_obc', 'caste_sc', 'caste_st', 'income', 'domicile', 'ews', 'voter',\r\n" +
  "    'marriage', 'death', 'ration', 'pension', 'scholarship', 'job'];"
);

/* 2. icons */
rep(
  "    income: '💰', domicile: '🏠', ews: '🪪', voter: '🗳️'",
  "    income: '💰', domicile: '🏠', ews: '🪪', voter: '🗳️',\r\n" +
  "    marriage: '💍', death: '📄', ration: '🌾', pension: '👵', scholarship: '🎓', job: '💼'"
);

/* 3. search words for the new services */
rep(
  "      'epic', 'election card', 'वोटर', 'वोटर आईडी', 'मतदाता', 'चुनाव कार्ड'\r\n" +
  "    ]\r\n" +
  "  };",
  "      'epic', 'election card', 'वोटर', 'वोटर आईडी', 'मतदाता', 'चुनाव कार्ड'\r\n" +
  "    ],\r\n" +
  "    marriage: [\r\n" +
  "      'marriage', 'marriage certificate', 'shaadi', 'shadi', 'vivah', 'vivah praman patra',\r\n" +
  "      'wedding certificate', 'विवाह', 'शादी', 'विवाह प्रमाण पत्र', 'लग्न', 'લગ્ન', 'ਵਿਆਹ',\r\n" +
  "      'திருமண', 'వివాహ', 'বিবাহ'\r\n" +
  "    ],\r\n" +
  "    death: [\r\n" +
  "      'death', 'death certificate', 'maut', 'mrityu', 'mrityu praman patra', 'mrutyu',\r\n" +
  "      'मृत्यु', 'मौत', 'मृत्यु प्रमाण पत्र', 'मृत्यू', 'મૃત્યુ', 'ਮੌਤ', 'இறப்பு', 'మరణ', 'মৃত্যু'\r\n" +
  "    ],\r\n" +
  "    ration: [\r\n" +
  "      'ration', 'ration card', 'rashan', 'rashan card', 'khadyan', 'राशन', 'राशन कार्ड',\r\n" +
  "      'રાશન', 'ਰਾਸ਼ਨ', 'ரேஷன்', 'రేషన్', 'রেশন'\r\n" +
  "    ],\r\n" +
  "    pension: [\r\n" +
  "      'pension', 'pensan', 'vidhwa pension', 'old age pension', 'पेंशन',\r\n" +
  "      'वृद्धावस्था पेंशन', 'विधवा पेंशन', 'પેન્શન', 'ਪੈਨਸ਼ਨ', 'ஓய்வூதியம்', 'పెన్షన్', 'পেনশন'\r\n" +
  "    ],\r\n" +
  "    scholarship: [\r\n" +
  "      'scholarship', 'chhatravritti', 'chatravriti', 'scholarship form', 'छात्रवृत्ति',\r\n" +
  "      'स्कॉलरशिप', 'છાત્રવૃત્તિ', 'ਸਕਾਲਰਸ਼ਿਪ', 'உதவித்தொகை', 'స్కాలర్షిప్', 'বৃত্তি'\r\n" +
  "    ],\r\n" +
  "    job: [\r\n" +
  "      'job', 'naukri', 'sarkari naukri', 'vacancy', 'bharti', 'government job', 'recruitment',\r\n" +
  "      'नौकरी', 'सरकारी नौकरी', 'भर्ती', 'वैकेंसी', 'નોકરી', 'ਭਰਤੀ', 'வேலை', 'ఉద్యోగం', 'চাকরি'\r\n" +
  "    ]\r\n" +
  "  };"
);

/* 4. scholarship is now a normal service */
rep(
  "  var SCHOLARSHIP_DOCS = [\r\n" +
  "    'aadhaar', 'income_cert', 'old_caste_cert', 'parent_domicile',\r\n" +
  "    'bank_passbook', 'school_cert', 'bonafide'\r\n" +
  "  ];\r\n\r\n",
  ''
);
rep("    if (type === 'scholarship') return SCHOLARSHIP_DOCS.slice();\r\n", '');

/* 5. national services: no per-state text, and {officialUrl} in steps */
rep(
  "      portalUrl: svc.portalUrl,\r\n",
  "      portalUrl: svc.portalUrl,\r\n      officialUrl: svc.officialUrl || svc.portalUrl,\r\n"
);
rep(
  "      stateDiff: L.stateDiff ? fill(L.stateDiff, vars) : svc.stateDiff,\r\n" +
  "      offline: L.offline ? fill(L.offline, vars) : svc.offline,\r\n" +
  "      status: L.status ? fill(L.status, vars) : svc.status,",
  "      stateDiff: svc.national ? t('nationalDiff') : (L.stateDiff ? fill(L.stateDiff, vars) : svc.stateDiff),\r\n" +
  "      offline: svc.national ? t('nationalOffline') : (L.offline ? fill(L.offline, vars) : svc.offline),\r\n" +
  "      status: svc.national ? t('nationalStatus') : (L.status ? fill(L.status, vars) : svc.status),"
);

/* 6. checklist / select lists no longer special-case scholarship */
rep("    var options = TYPES.concat(['scholarship']);", "    var options = TYPES;");
rep("      var label = type === 'scholarship' ? t('scholarshipName') : serviceName(type);",
  "      var label = serviceName(type);");
rep("      var icon = type === 'scholarship' ? '🎓' : TYPE_ICONS[type];",
  "      var icon = TYPE_ICONS[type];");
rep("      return type === 'scholarship' ? t('scholarshipName') : serviceName(type);",
  "      return serviceName(type);");

fs.writeFileSync(file, s);
console.log('app.js patched');
