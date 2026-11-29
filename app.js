/* =====================================================================
   Sarkari Sahayak — voice-first multilingual government-service guide
   Static app + tiny local server for a free Indian TTS engine (IndicF5 / IndicTTS / Piper).
   No account, no form submission, no personal data stored.
   ===================================================================== */
(function () {
  'use strict';

  /* ----------------------------- constants ---------------------------- */

  var LANGS = ['hi', 'en', 'gu', 'mr', 'pa', 'raj', 'bho', 'bn', 'ta', 'te'];
  var LANG_LABELS = {
    hi: 'हिन्दी', en: 'English', gu: 'ગુજરાતી', mr: 'मराठी',
    pa: 'ਪੰਜਾਬੀ', raj: 'राजस्थानी', bho: 'भोजपुरी',
    bn: 'বাংলা', ta: 'தமிழ்', te: 'తెలుగు'
  };
  var SPEECH_LANG = {
    hi: 'hi-IN', en: 'en-IN', gu: 'gu-IN', mr: 'mr-IN', pa: 'pa-IN',
    raj: 'hi-IN', bho: 'hi-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN'
  };
  /* Which device voices may read a language, best first. Hindi and Marathi
     both use Devanagari, so they can read each other; that way a phone
     without a Marathi voice still speaks Marathi instead of going silent. */
  var VOICE_SCRIPT = {
    hi: ['hi-IN', 'mr-IN'],
    mr: ['mr-IN', 'hi-IN'],
    raj: ['hi-IN', 'mr-IN'],
    bho: ['hi-IN', 'mr-IN'],
    en: ['en-IN', 'en-GB', 'en-US'],
    gu: ['gu-IN'], pa: ['pa-IN'], bn: ['bn-IN'], ta: ['ta-IN'], te: ['te-IN']
  };

  var STATES = [
    'Madhya Pradesh', 'Uttar Pradesh', 'Bihar', 'Gujarat',
    'Maharashtra', 'Rajasthan', 'Punjab', 'Delhi'
  ];

  var STATE_ALIASES = {
    'Madhya Pradesh': ['madhya pradesh', 'madhyapradesh', 'm p', 'mp', 'मध्य प्रदेश', 'मध्यप्रदेश', 'एमपी', 'મધ્ય પ્રદેશ', 'மத்திய பிரதேசம்', 'మధ్యప్రదేశ్', 'মধ্য প্রদেশ', 'ਮੱਧ ਪ੍ਰਦੇਸ਼'],
    'Uttar Pradesh': ['uttar pradesh', 'uttarpradesh', 'u p', 'up', 'उत्तर प्रदेश', 'यूपी', 'ઉત્તર પ્રદેશ', 'உத்தர பிரதேசம்', 'ఉత్తర ప్రదేశ్', 'উত্তর প্রদেশ', 'ਉੱਤਰ ਪ੍ਰਦੇਸ਼'],
    'Bihar': ['bihar', 'बिहार', 'બિહાર', 'பீகார்', 'బీహార్', 'বিহার', 'ਬਿਹਾਰ'],
    'Gujarat': ['gujarat', 'गुजरात', 'ગુજરાત', 'குஜராத்', 'గుజరాత్', 'গুজরাট', 'ਗੁਜਰਾਤ'],
    'Maharashtra': ['maharashtra', 'महाराष्ट्र', 'મહારાષ્ટ્ર', 'மகாராஷ்டிரா', 'మహారాష్ట్ర', 'মহারাষ্ট্র', 'ਮਹਾਰਾਸ਼ਟਰ'],
    'Rajasthan': ['rajasthan', 'राजस्थान', 'રાજસ્થાન', 'ராஜஸ்தான்', 'రాజస్థాన్', 'রাজস্থান', 'ਰਾਜਸਥਾਨ'],
    'Punjab': ['punjab', 'पंजाब', 'પંજાબ', 'பஞ்சாப்', 'పంజాబ్', 'পাঞ্জাব', 'ਪੰਜਾਬ'],
    'Delhi': ['new delhi', 'delhi', 'दिल्ली', 'દિલ્હી', 'டெல்லி', 'ఢిల్లీ', 'দিল্লি', 'ਦਿੱਲੀ']
  };

  var TYPES = ['birth', 'caste_obc', 'caste_sc', 'caste_st', 'income', 'domicile', 'ews', 'voter',
    'marriage', 'death', 'ration', 'pension', 'scholarship', 'job'];
  var TYPE_ICONS = {
    birth: '🍼', caste_obc: '📜', caste_sc: '📜', caste_st: '📜',
    income: '💰', domicile: '🏠', ews: '🪪', voter: '🗳️',
    marriage: '💍', death: '📄', ration: '🌾', pension: '👵',
    scholarship: '🎓', job: '💼'
  };

  var TYPE_ALIASES = {
    caste_obc: [
      'obc', 'obc certificate', 'caste', 'caste certificate', 'jati', 'jaati',
      'jati praman patra', 'non creamy layer', 'backward class', 'pichhda varg',
      'ओबीसी', 'जाति', 'जाति प्रमाण पत्र', 'पिछड़ा वर्ग', 'ओबीसी सर्टिफिकेट'
    ],
    caste_sc: [
      'sc', 'sc certificate', 'scheduled caste', 'anusoochit jati', 'dalit',
      'एससी', 'अनुसूचित जाति', 'एससी सर्टिफिकेट', 'दलित'
    ],
    caste_st: [
      'st', 'st certificate', 'scheduled tribe', 'anusoochit janjati',
      'aadivasi', 'janjati', 'एसटी', 'अनुसूचित जनजाति', 'आदिवासी', 'जनजाति'
    ],
    income: [
      'income', 'income certificate', 'aay', 'aay praman patra', 'aamdani',
      'salary certificate', 'आय', 'आय प्रमाण पत्र', 'इनकम'
    ],
    domicile: [
      'domicile', 'domicile certificate', 'nivas', 'nivas praman patra',
      'mool niwas', 'mool nivas', 'residence', 'residence certificate',
      'निवास', 'निवास प्रमाण पत्र', 'मूल निवास', 'डोमिसाइल'
    ],
    birth: [
      'birth', 'birth certificate', 'janam', 'janm', 'janam praman patra',
      'जन्म', 'जन्म प्रमाण पत्र', 'बर्थ सर्टिफिकेट'
    ],
    ews: [
      'ews', 'ews certificate', 'economically weaker section',
      'ईडब्ल्यूएस', 'आर्थिक रूप से कमजोर'
    ],
    voter: [
      'voter', 'voter id', 'voter card', 'matdata', 'matdata parichay patra',
      'epic', 'election card', 'वोटर', 'वोटर आईडी', 'मतदाता', 'चुनाव कार्ड'
    ],
    marriage: [
      'marriage', 'marriage certificate', 'marriage registration', 'marige', 'mariage',
      'vivah', 'vivah certificate', 'vivah praman patra', 'shaadi', 'shadi',
      'shadi certificate', 'shadi card', 'wedding certificate', 'nikah', 'nikah nama',
      'मैरिज', 'मैरिज सर्टिफिकेट', 'मैरिज प्रमाण पत्र', 'मैरेज', 'मैरेज सर्टिफिकेट',
      'विवाह', 'विवाह प्रमाण पत्र', 'विवाह सर्टिफिकेट', 'शादी', 'शादी प्रमाण पत्र',
      'शादी सर्टिफिकेट', 'शादी कार्ड', 'निकाह', 'लग्न', 'લગ્ન', 'ਵਿਆਹ',
      'திருமண', 'వివాహ', 'বিবাহ'
    ],
    death: [
      'death', 'death certificate', 'death registration', 'dead certificate',
      'mrityu', 'mrityu certificate', 'mrutyu', 'maut', 'maut certificate',
      'मृत्यु', 'मृत्यु प्रमाण पत्र', 'मृत्यु सर्टिफिकेट', 'मौत', 'मौत प्रमाण पत्र',
      'मौत सर्टिफिकेट', 'मरण', 'મૃત્યુ', 'ਮੌਤ', 'இறப்பு', 'మరణ', 'মৃত্যু'
    ],
    ration: [
      'ration', 'ration card', 'ration patra', 'ration patla', 'rashan', 'rashan card',
      'खाद्यान्न', 'राशन', 'राशन कार्ड', 'राशन पत्र',
      'રાશન', 'রেশন', 'ਰਾਸ਼ਨ', 'ரேஷன்', 'రేషన్'
    ],
    pension: [
      'pension', 'pension certificate', 'pensan', 'old age pension', 'widow pension',
      'vidhwa pension', 'वृद्धावस्था पेंशन', 'विधवा पेंशन',
      'पेंशन', 'पेंशन प्रमाण पत्र', 'પેન્શન', 'পেনশন', 'ਪੈਨਸ਼ਨ', 'ஓய்வூதிய', 'పెన్షన్'
    ],
    scholarship: [
      'scholarship', 'scholarship certificate', 'scholarship form', 'scolarship', 'stipend',
      'chhatravritti', 'chatravriti', 'fee waiver', 'छात्रवृत्ति', 'छात्रवृत्ति प्रमाण पत्र',
      'स्कॉलरशिप', 'स्कॉलरशिप प्रमाण पत्र', 'સ્કોલરશિપ', 'বৃত্তি',
      'ਸਕਾਲਰਸ਼ਿਪ', 'கல்வி உதவித்தொகை', 'స్కాలర్‌షిప్'
    ],
    job: [
      'job', 'job vacancy', 'job alert', 'jobs', 'vacancy', 'sarkari naukri',
      'naukri', 'rojgar', 'bharti', 'government job', 'govt job', 'recruitment',
      'नौकरी', 'सरकारी नौकरी', 'नौकरी अलर्ट', 'रोजगार', 'भर्ती', 'वैकेंसी',
      'નોકરી', 'চাকরি', 'ਭਰਤੀ', 'வேலை', 'ఉద్యోగం'
    ]
  };

  /* Everyday words in each language, so a person can speak their own language
     even if the interface is currently set to another one. */
  var NATIVE_WORDS = {
    birth: ['जन्म', 'જન્મ', 'ਜਨਮ', 'பிறப்ப', 'జనన', 'জন্ম'],
    income: ['आय', 'आमदनी', 'उत्पन्न', 'આવક', 'આમદની', 'ਆਮਦਨ', 'வருமான', 'ఆదాయ', 'আয়'],
    domicile: ['निवास', 'मूल निवास', 'रहिवास', 'નિવાસ', 'રહેઠાણ', 'ਨਿਵਾਸ', 'இருப்பிட', 'నివాస', 'বাসস্থান'],
    caste_obc: ['जाति', 'જાતિ', 'ਜਾਤੀ', 'சாதி', 'కుల', 'জাতি', 'पिछड़ा', 'ઓબીસી', 'ਓਬੀਸੀ'],
    caste_sc: ['एससी', 'એસસી', 'ਐਸਸੀ', 'எஸ்சி', 'ఎస్సి', 'এসসি', 'अनुसूचित जाति', 'અનુસૂચિત જાતિ', 'ਅਨੁਸੂਚਿਤ ਜਾਤੀ', 'அனுசூசித்'],
    caste_st: ['एसटी', 'એસટી', 'ਐਸਟੀ', 'எஸ்டி', 'ఎస్టీ', 'এসটি', 'अनुसूचित जनजाति', 'आदिवासी', 'આદિવાસી', 'ਆਦਿਵਾਸੀ', 'ஆதிவாசி'],
    ews: ['ईडब्ल्यूएस', 'ઈડબલ્યુએસ', 'ਈਡਬਲਯੂਐਸ', 'ఈడబ్ల్యూఎస్', 'ইডব্লিউএস'],
    voter: ['वोटर', 'मतदाता', 'मतदार', 'મતદાર', 'ਵੋਟਰ', 'வோட்டர்', 'ఓటర్', 'ভোটার']
  };
  Object.keys(NATIVE_WORDS).forEach(function (type) {
    TYPE_ALIASES[type] = (TYPE_ALIASES[type] || []).concat(NATIVE_WORDS[type]);
  });

  var INTENTS = [
    {
      name: 'checklist',
      words: ['checklist', 'check list', 'list banao', 'list bana do', 'list bana',
        'documents list', 'document list', 'kagaz ki list', 'चेकलिस्ट', 'सूची', 'लिस्ट', 'दस्तावेजों की सूची']
    },
    {
      name: 'official',
      words: ['official link', 'official website', 'link kholo', 'website kholo',
        'open link', 'open website', 'portal kholo', 'kholo',
        'लिंक खोलो', 'वेबसाइट खोलो', 'पोर्टल खोलो', 'खोलो', 'सरकारी लिंक']
    },
    {
      name: 'status',
      words: ['status', 'application status', 'track', 'kitna hua', 'kahan pahunche',
        'स्थिति', 'स्टेटस', 'कहां तक', 'कितना हुआ']
    },
    {
      name: 'repeat',
      words: ['sunno', 'suno', 'phir bolo', 'dobara', 'repeat', 'सुनो', 'दोबारा', 'फिर बोलो', 'सुनाओ']
    },
    {
      name: 'home',
      words: ['wapas', 'home', 'shuru', 'reset', 'वापस', 'होम', 'शुरू', 'फिर से']
    }
  ];

  /* ------------------------------- state ------------------------------ */

  var S = {
    lang: 'hi',
    langData: null,
    en: null,
    services: [],
    state: 'Madhya Pradesh',
    current: null,
    pending: null,
    selected: [],
    checklistDocs: [],
    guesses: [],
    retry: 0,
    lastText: '',
    screen: 'home',
    listening: false,
    rec: null,
    recFailed: false,
    micGranted: false,
    gotResult: false,
    quiet: 0,
    stopped: false,
    permDenied: false,
    permState: 'unknown',
    lastMicError: '',
    micReason: '',
    micAsk: null,
    toastTimer: null,
    pendingGreeting: false
  };

  var langCache = {};
  var synth = window.speechSynthesis || null;
  var voices = [];

  /* ------------------------------ helpers ----------------------------- */

  function $(id) { return document.getElementById(id); }

  /* classList.toggle(name, force) is missing on Android 4 / Safari 5, and
     closest() is missing before iOS 9; both are used below. */
  function toggleClass(el, name, on) {
    if (!el) return;
    if (typeof on === 'undefined') { el.classList.toggle(name); return; }
    if (on) el.classList.add(name);
    else el.classList.remove(name);
  }

  function closestFrom(node, selector) {
    var el = node;
    while (el && el.nodeType === 1) {
      if (el.closest) return el.closest(selector);
      var match = el.matches || el.webkitMatchesSelector || el.mozMatchesSelector || el.msMatchesSelector;
      if (match && match.call(el, selector)) return el;
      el = el.parentElement || el.parentNode;
    }
    return null;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Fold text for matching: same word written with a bindi, a tippi or a
     different matra becomes identical. This is what makes a Bhojpuri or
     Punjabi query match even when the spelling differs slightly. */
  /* Unicode property escapes (\p{M}, \p{L}) are a SyntaxError while the
     file loads on Safari older than 11.1 and Chrome older than 64, which
     blanks the whole app. Build them at runtime and fall back to explicit
     Indic ranges so those phones still match every word. */
  var RE_MARKS, RE_JUNK;
  try {
    RE_MARKS = new RegExp('\\p{M}+', 'gu');
    RE_JUNK = new RegExp('[^\\p{L}\\p{N}]+', 'gu');
  } catch (e) {
    RE_MARKS = /[\u0300-\u036f\u0483-\u0489\u0900-\u0903\u093a-\u094f\u0951-\u0957\u0962-\u0963\u0981-\u0983\u09bc-\u09cd\u0a01-\u0a03\u0a3c-\u0a51\u0a70-\u0a71\u0a75\u0abc-\u0acd\u0b01-\u0b03\u0b3c-\u0b4d\u0b56-\u0b63\u0bbe-\u0bcd\u0c00-\u0c04\u0c3e-\u0c56\u0c81-\u0c83\u0cbc-\u0ccd\u0d00-\u0d03\u0d3b-\u0d4d\u0dca\u0dd2-\u0ddf\u0e31-\u0e3a\u0e47-\u0e4e\u0eb1\u0eb4-\u0eb9\u0edc-\u0edd]+/g;
    RE_JUNK = /[^0-9A-Za-z\u0900-\u0D7F\u0E00-\u0E7F]+/g;
  }

  /* String.normalize is missing on very old WebViews; NFKC only tidies
     composed accents, so plain text is a safe fallback. */
  function nfkc(text) {
    var s = String(text == null ? '' : text);
    if (s.normalize) {
      try { return s.normalize('NFKC'); } catch (e) { /* old engine */ }
    }
    return s;
  }

  function fold(text) {
    return nfkc(text).toLowerCase()
      .replace(RE_MARKS, '')
      .replace(RE_JUNK, ' ')
      .trim();
  }

  function normalize(text) {
    return fold(text);
  }

  function escapeRe(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function hasPhrase(haystack, phrase) {
    var word = fold(phrase);
    if (!word) return false;
    var hay = ' ' + String(haystack || '').replace(/\s+/g, ' ').trim() + ' ';
    return hay.indexOf(' ' + word + ' ') > -1;
  }

  /* Indian languages add suffixes to place names: महाराष्ट्रात, ગુજરાતમાં,
     மத்திய பிரதேசத்தில், మహారాష్ట్రలో. A word-boundary match would miss them,
     so state names also match inside a longer word. */
  function hasLoose(haystack, phrase) {
    var word = fold(phrase);
    if (word.length < 4) return false;
    /* drop the last two letters of a longer name so பிரதேசம் also matches
       பிரதேசத்தில், and महाराष्ट्र matches महाराष्ट्रात */
    var stem = word.length >= 7 ? word.slice(0, word.length - 2) : word;
    var hay = ' ' + String(haystack || '').replace(/\s+/g, ' ') + ' ';
    return hay.indexOf(stem) > -1;
  }

  function t(key) {
    var value = S.langData ? S.langData[key] : null;
    if (value == null && S.en) value = S.en[key];
    return value == null ? key : value;
  }

  function fill(template, vars) {
    var out = String(template || '');
    Object.keys(vars || {}).forEach(function (key) {
      out = out.split('{' + key + '}').join(vars[key] == null ? '' : vars[key]);
    });
    return out;
  }

  function serviceName(type) {
    var names = (S.langData && S.langData.serviceNames) || (S.en && S.en.serviceNames) || {};
    return names[type] || type;
  }

  /* Speech should not contain brackets or English state names: a Hindi voice
     reading "Madhya Pradesh" sounds wrong. */
  function spokenName(type) {
    return String(serviceName(type)).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function docText(code) {
    if (S.langData && S.langData.docs && S.langData.docs[code]) return S.langData.docs[code];
    if (S.en && S.en.docs && S.en.docs[code]) return S.en.docs[code];
    return code;
  }

  function normKey(text) {
    return nfkc(text).toLowerCase().replace(/[\s.,;:!?()[\]{}_\-\\/'"”“]/g, '');
  }

  function isGovUrl(url) {
    var host = '';
    try {
      host = new URL(url).hostname;
    } catch (e) {
      /* very old browsers have no URL(); an anchor parses the same way */
      try {
        var a = document.createElement('a');
        a.href = url;
        host = a.hostname;
      } catch (err) { return false; }
    }
    host = String(host || '').toLowerCase();
    return /(^|\.)(gov\.in|nic\.in)$/.test(host);
  }

  /* fetch() is missing on iOS 9 / old Android WebView. One small XHR path
     keeps data, the voice engine and clips working there too. */
  function request(url, options) {
    var opts = options || {};
    var as = opts.as || 'json';
    if (window.fetch) {
      return window.fetch(url, {
        method: opts.method || 'GET',
        headers: opts.headers || undefined,
        body: opts.body === undefined ? undefined : opts.body,
        cache: 'no-cache'
      }).then(function (res) {
        if (!res.ok) throw new Error(url + ' -> ' + res.status);
        if (as === 'blob') return res.blob();
        if (as === 'text') return res.text();
        return res.json();
      });
    }
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open(opts.method || 'GET', url, true);
      try { xhr.setRequestHeader('Accept', as === 'blob' ? 'audio/*,*/*' : 'application/json'); } catch (e) { /* ignore */ }
      if (opts.headers) {
        Object.keys(opts.headers).forEach(function (key) {
          try { xhr.setRequestHeader(key, opts.headers[key]); } catch (e) { /* ignore */ }
        });
      }
      xhr.responseType = as === 'blob' ? 'blob' : 'text';
      xhr.timeout = 20000;
      xhr.onload = function () {
        if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(url + ' -> ' + xhr.status));
        if (as === 'blob') return resolve(xhr.response);
        if (as === 'text') return resolve(xhr.responseText);
        try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(e); }
      };
      xhr.onerror = function () { reject(new Error('network')); };
      xhr.ontimeout = function () { reject(new Error('timeout')); };
      try { xhr.send(opts.body === undefined ? null : opts.body); } catch (e) { reject(e); }
    });
  }

  function loadJSON(path) {
    return request(path, { as: 'json' });
  }

  function getLang(lang) {
    if (langCache[lang]) return Promise.resolve(langCache[lang]);
    return loadJSON('data/lang/' + lang + '.json').then(function (data) {
      langCache[lang] = data;
      return data;
    });
  }

  function findService(type, state) {
    var list = S.services || [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].type === type && list[i].state === state) return list[i];
    }
    for (i = 0; i < list.length; i++) {
      if (list[i].type === type && list[i].state === 'Madhya Pradesh') return list[i];
    }
    return null;
  }

  /* --------------------------- localization --------------------------- */

  function localized(svc) {
    var L = S.langData || {};
    var per = (L.services && L.services[svc.type]) || {};
    var vars = {
      portal: svc.portalName,
      portalName: svc.portalName,
      portalUrl: svc.portalUrl,
      office: svc.office,
      state: svc.state,
      service: serviceName(svc.type)
    };
    function pick(list, fallback) {
      return Array.isArray(list) && list.length ? list : fallback;
    }
    function fillList(list) {
      return (list || []).map(function (line) { return fill(line, vars); });
    }

    var fee = '';
    if (!svc.feeMax && !svc.feeMin) fee = t('free');
    else fee = '₹' + svc.feeMin + ' – ₹' + svc.feeMax + ' (' + t('approxFee') + ')';

    return {
      name: serviceName(svc.type),
      fee: fee,
      time: String(svc.timeDays).replace('-', '–') + ' ' + t('days'),
      documents: (svc.documents || []).map(docText),
      docCodes: svc.documents || [],
      steps: fillList(pick(per.steps, svc.steps)),
      tips: fillList(pick(per.tips, svc.tips)),
      whatIs: per.whatIs || svc.whatIs,
      whoCan: per.whoCan || svc.whoCan,
      stateDiff: L.stateDiff ? fill(L.stateDiff, vars) : svc.stateDiff,
      offline: L.offline ? fill(L.offline, vars) : svc.offline,
      status: L.status ? fill(L.status, vars) : svc.status,
      statusSteps: L.statusSteps || t('statusSteps'),
      rejection: L.rejection || svc.rejection,
      trouble: L.trouble ? fill(L.trouble, vars) : svc.trouble,
      portalName: svc.portalName,
      office: (L.offices && L.offices[svc.state]) || svc.office,
      portalUrl: svc.portalUrl
    };
  }

  function documentsFor(type) {
    var svc = findService(type, S.state) || (S.current && S.current.type === type ? S.current : null);
    if (!svc) return [];
    return (svc.documents || []).slice();
  }

  function setState(name) {
    if (!name) return;
    S.state = name;
    var sel = $('stateSel');
    if (sel) sel.value = name;
  }

  /* ------------------------------ voice ------------------------------- */

  /* --------------------------------------------------------------------
     Voice — three free layers, tried in this order. No paid API anywhere.
       1. audio/ clips you pre-generated (if any): zero cost, works offline
       2. local engine through /api/tts (IndicF5 / IndicTTS / Piper)
       3. a device voice that MATCHES the language
     A device voice of another language is never used — an English voice
     reading Devanagari is exactly what sounds "robotic".
     -------------------------------------------------------------------- */

  var tts = {
    engine: 'unknown',
    staticIndex: {},
    staticCount: 0,
    cache: {},
    cacheKeys: [],
    audio: null,
    token: 0,
    blocked: false,
    pending: '',
    mode: 'auto',
    prevMode: 'auto',
    voice: null,
    deviceList: [],
    warned: false
  };

  function loadVoices() {
    if (!synth) return;
    var before = voices.length;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    if (S.lang && voices.length && before !== voices.length && typeof renderVoiceOptions === 'function') {
      refreshVoice();
      renderVoiceOptions();
    }
    if (introOpen) renderIntroStatus();
  }

  function normLang(code) {
    return String(code || '').toLowerCase().replace('_', '-');
  }

  function speechCode() {
    return SPEECH_LANG[S.lang] || 'hi-IN';
  }

  function voicesFor(code) {
    var want = normLang(code);
    var base = want.split('-')[0];
    return (voices || []).filter(function (v) {
      var tag = normLang(v.lang);
      return tag === want || tag === base || tag.indexOf(base + '-') === 0;
    });
  }

  function voiceScore(v) {
    var name = String(v.name || '').toLowerCase();
    var score = 0;
    if (/swara|madhur|neerja|prabhat|aarohi|ananya/.test(name)) score += 50;
    if (/natural|online|neural/.test(name)) score += 40;
    if (/google/.test(name)) score += 30;
    if (/microsoft/.test(name)) score += 12;
    if (/hemant|kalpana|ravi|heera/.test(name)) score += 8;
    if (v.localService) score += 5;
    return score;
  }

  function rankVoices(list) {
    return list.slice().sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
  }

  /* Every voice that can read this language, best first. */
  function voiceChain(code) {
    var codes = VOICE_SCRIPT[S.lang] || [normLang(code || speechCode())];
    var out = [];
    codes.forEach(function (tag) {
      rankVoices(voicesFor(tag)).forEach(function (v) {
        if (out.indexOf(v) === -1) out.push(v);
      });
    });
    return out;
  }

  function bestVoice(code) {
    var chain = voiceChain(code);
    return chain.length ? chain[0] : null;
  }

  function updateVoiceToggle() {
    var btn = $('voiceToggle');
    if (!btn) return;
    var on = tts.mode !== 'none';
    btn.textContent = on ? '🔊' : '🔇';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Voice on (click to mute)' : 'Voice off (click to unmute)';
  }

  function toggleVoice() {
    if (tts.mode === 'none') {
      tts.mode = tts.prevMode || 'auto';
      if (tts.mode === 'none') tts.mode = 'auto';
    } else {
      tts.prevMode = tts.mode;
      tts.mode = 'none';
      stopSpeaking();
    }
    tts.voice = null;
    refreshVoice();
    renderVoiceOptions();
    updateVoiceToggle();
    if (tts.mode !== 'none') {
      window.setTimeout(function () { speak(t('greeting')); }, 200);
    }
  }

  function refreshVoice() {
    if (tts.mode === 'none') { tts.voice = null; return null; }
    if (tts.mode.indexOf('device:') === 0) {
      var idx = Number(tts.mode.slice(7));
      tts.voice = tts.deviceList[idx] || bestVoice(speechCode());
      if (!tts.voice) tts.mode = 'auto';
    } else if (tts.mode.indexOf('lang:') === 0) {
      tts.voice = rankVoices(voicesFor(tts.mode.slice(5)))[0] || null;
    } else {
      tts.voice = bestVoice(speechCode());
    }
    return tts.voice;
  }

  function splitText(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    /* split after sentence punctuation without a lookbehind: a lookbehind
       regex is a SyntaxError on Safari below 16.4 and stops the app loading */
    var parts = clean.replace(/([।.!?;:])\s+/g, '$1\u0001').split('\u0001');
    var chunks = [];
    var buf = '';
    parts.forEach(function (part) {
      if ((buf + ' ' + part).trim().length > 170 && buf) {
        chunks.push(buf.trim());
        buf = part;
      } else {
        buf = (buf ? buf + ' ' : '') + part;
      }
    });
    if (buf.trim()) chunks.push(buf.trim());
    return chunks;
  }

  function sha1(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-1', new TextEncoder().encode(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        })
        .catch(function () { return null; });
    }
    return Promise.resolve(null);
  }

  /* pre-generated clip: audio/<lang>/<sha1(lang|text)>.<ext> */
  function staticUrl(chunk, lang) {
    var table = tts.staticIndex[lang];
    if (!table) return Promise.resolve(null);
    return sha1(lang + '|' + chunk).then(function (key) {
      if (!key || !table[key]) return null;
      return 'audio/' + lang + '/' + key + '.' + table[key];
    });
  }

  function engineAudio(chunk, lang) {
    var key = lang + '|' + chunk;
    if (Object.prototype.hasOwnProperty.call(tts.cache, key)) return tts.cache[key];
    var job = request('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: chunk, lang: lang }),
      as: 'blob'
    });
    tts.cache[key] = job;
    tts.cacheKeys.push(key);
    job.catch(function () {
      delete tts.cache[key];
    });
    while (tts.cacheKeys.length > 120) {
      delete tts.cache[tts.cacheKeys.shift()];
    }
    return job;
  }

  function playUrl(src, token, revoke) {
    return new Promise(function (resolve) {
      var audio = new Audio(src);
      tts.audio = audio;
      var settled = false;
      function done(state) {
        if (settled) return;
        settled = true;
        if (revoke) { try { URL.revokeObjectURL(src); } catch (e) { /* ignore */ } }
        if (tts.audio === audio) tts.audio = null;
        resolve(state);
      }
      audio.onended = function () { done('ok'); };
      audio.onerror = function () { done('fail'); };
      var watch = window.setInterval(function () {
        if (token !== tts.token) {
          window.clearInterval(watch);
          try { audio.pause(); } catch (e) { /* ignore */ }
          done('ok');
        }
      }, 300);
      audio.addEventListener('ended', function () { window.clearInterval(watch); });
      var started = audio.play();
      if (started && started.catch) {
        started.catch(function (err) {
          window.clearInterval(watch);
          if (err && err.name === 'NotAllowedError') { tts.blocked = true; done('blocked'); }
          else done('fail');
        });
      }
    });
  }

  /* Speaks with the best device voice, and if that voice is missing, muted or
     fails, the next voice of the same script is tried before giving up. */
  function deviceSpeak(text, lang) {
    return new Promise(function (resolve) {
      if (!synth || !text || tts.mode === 'none') return resolve(false);
      var chain;
      if (tts.mode.indexOf('device:') === 0 && tts.voice) chain = [tts.voice];
      else if (tts.mode.indexOf('lang:') === 0) chain = rankVoices(voicesFor(tts.mode.slice(5)));
      else chain = voiceChain(lang);
      if (!chain.length) return resolve(false);
      var done = false;
      var attempt = 0;

      function finish(ok) {
        if (done) return;
        done = true;
        resolve(ok);
      }

      function tryNext() {
        if (done) return;
        if (attempt >= chain.length) return finish(false);
        var voice = chain[attempt++];
        tts.voice = voice;
        try { synth.cancel(); } catch (e) { /* ignore */ }
        var utter = new SpeechSynthesisUtterance(text);
        utter.voice = voice;
        utter.lang = voice.lang || lang;
        utter.rate = 0.95;
        utter.pitch = 1;
        var started = false;
        var moved = false;
        var guard = window.setTimeout(function () {
          if (moved) return;
          moved = true;
          if (!started) { try { synth.cancel(); } catch (e) { /* ignore */ } return tryNext(); }
          finish(true);
        }, Math.max(5000, text.length * 130));

        utter.onstart = function () { started = true; };
        utter.onend = function () {
          if (moved) return;
          moved = true;
          window.clearTimeout(guard);
          if (!started) return tryNext();
          finish(true);
        };
        utter.onerror = function (event) {
          var code = event && event.error;
          if (code === 'not-allowed') {
            if (moved) return;
            moved = true;
            window.clearTimeout(guard);
            tts.blocked = true;
            tts.pending = text;
            return finish(false);
          }
          if (moved) return;
          moved = true;
          window.clearTimeout(guard);
          /* a stop from this app is not a failure worth retrying */
          if (code === 'interrupted' || code === 'canceled') return finish(false);
          tryNext();
        };
        try { synth.speak(utter); } catch (e) { tryNext(); }
      }

      tryNext();
    });
  }

  function voiceMissing() {
    var hint = $('voiceHint');
    if (hint) {
      hint.textContent = t('voiceMissing');
      hint.classList.remove('hidden');
    }
    if (!tts.warned) {
      tts.warned = true;
      toast(t('voiceMissing'));
    }
  }

  function stopSpeaking() {
    tts.token += 1;
    if (tts.audio) {
      try { tts.audio.pause(); } catch (e) { /* ignore */ }
      tts.audio = null;
    }
    if (synth) { try { synth.cancel(); } catch (e) { /* ignore */ } }
  }

  function speak(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    /* muted from the topbar: no device voice, no server voice, no clips */
    if (tts.mode === 'none') return;
    stopSpeaking();
    if (tts.blocked) { tts.pending = clean; return; }
    var token = tts.token;
    var lang = speechCode();
    var chunks = splitText(clean);
    var spoken = false;

    function stale() { return spoken || token !== tts.token; }

    function tryDevice(index) {
      if (stale() || tts.blocked) return null;
      return deviceSpeak(chunks.slice(index).join(' '), lang).then(function (ok) {
        if (stale()) return null;
        if (ok) spoken = true;
        else voiceMissing();
        return null;
      });
    }

    function tryEngine(chunk, index) {
      if (tts.engine === 'none' || tts.engine === 'unknown') return tryDevice(index);
      if (!window.URL || !URL.createObjectURL) return tryDevice(index);
      return engineAudio(chunk, lang).then(function (blob) {
        if (stale()) return null;
        return playUrl(URL.createObjectURL(blob), token, true).then(function (state) {
          if (state === 'blocked') tts.pending = chunks.slice(index).join(' ');
          if (state === 'fail') return tryDevice(index);
          return null;
        });
      }).catch(function () {
        tts.engine = 'none';
        return tryDevice(index);
      });
    }

    function playChunks() {
      var chain = Promise.resolve();
      chunks.forEach(function (chunk, index) {
        chain = chain.then(function () {
          if (stale()) return null;
          return staticUrl(chunk, lang).then(function (url) {
            if (stale()) return null;
            if (!url) return tryEngine(chunk, index);
            return playUrl(url, token, false).then(function (state) {
              if (state === 'blocked') tts.pending = chunks.slice(index).join(' ');
              if (state === 'fail') return tryEngine(chunk, index);
              return null;
            });
          });
        });
      });
      return chain;
    }

    /* a clip baked for the whole sentence is used as one piece */
    return staticUrl(clean, lang).then(function (whole) {
      if (!whole || stale()) return playChunks();
      return playUrl(whole, token, false).then(function (state) {
        if (state === 'ok') return null;
        if (state === 'blocked') { tts.pending = clean; return null; }
        return playChunks();
      });
    });
  }

  function probeEngine() {
    var status = request('/api/tts/status', { as: 'json' }).catch(function () { return null; });
    var index = request('audio/index.json', { as: 'json' }).catch(function () { return null; });
    return Promise.all([status, index]).then(function (result) {
      var info = result[0];
      tts.staticIndex = result[1] || {};
      tts.staticCount = Object.keys(tts.staticIndex).reduce(function (sum, lang) {
        return sum + Object.keys(tts.staticIndex[lang] || {}).length;
      }, 0);
      tts.engine = (info && info.engine) || 'none';
      refreshVoice();
      renderVoiceOptions();
      if (introOpen) renderIntroStatus();
      return tts.engine;
    });
  }

  function setMicUI(listening) {
    S.listening = !!listening;
    var mic = $('micBtn');
    var fab = $('fabMic');
    var text = $('micText');
    toggleClass(mic, 'listening', S.listening);
    toggleClass(fab, 'listening', S.listening);
    if (text) text.textContent = S.listening ? t('micListening') : t('micLabel');
  }

  function setMicHint(message, warn) {
    var el = $('micHint');
    if (!el) return;
    el.textContent = message || '';
    toggleClass(el, 'warn', !!warn);
  }

  function showInterim(text) {
    var el = $('interim');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
  }

  function hideInterim() {
    var el = $('interim');
    if (el) el.classList.add('hidden');
  }

  /* Chrome/Edge use webkitSpeechRecognition, Safari 14.5+ uses the standard
     name, Firefox exposes mozSpeechRecognition behind a flag only. */
  function recognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition ||
      window.mozSpeechRecognition || window.msSpeechRecognition || null;
  }

  function setupRecognition() {
    var Recognition = recognitionCtor();
    if (!Recognition) {
      S.rec = null;
      S.recFailed = true;
      return;
    }
    var rec = new Recognition();
    rec.lang = SPEECH_LANG[S.lang] || 'hi-IN';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onstart = function () {
      setMicUI(true);
      setMicHint(t('micListening'), false);
      hideInterim();
    };

    rec.onresult = function (event) {
      var finalText = '';
      var interimText = '';
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var result = event.results[i];
        var chunk = result[0] ? result[0].transcript : '';
        if (result.isFinal) finalText += chunk;
        else interimText += chunk;
      }
      if (interimText) {
        showInterim(interimText);
        var input = $('searchInput');
        if (input) input.value = interimText.trim();
      }
      if (finalText.trim()) {
        S.gotResult = true;
        S.quiet = 0;
        S.retry = 0;
        var spoken = finalText.trim();
        showInterim('“' + spoken + '”');
        var box = $('searchInput');
        if (box) box.value = spoken;
        window.setTimeout(function () {
          hideInterim();
          handleUtterance(spoken);
        }, 250);
      }
    };

    rec.onerror = function (event) {
      var code = (event && event.error) || 'unknown';
      S.lastMicError = code;
      setMicUI(false);
      if (code === 'aborted' || code === 'no-speech') return; /* onend decides */
      /* Every real error ends this attempt. We never start the microphone
         again by ourselves here: that is what makes a phone show the Allow
         box over and over. The person gets one clear card instead. */
      S.stopped = true;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        S.permState = 'denied';
        showMicHelp('denied');
        return;
      }
      if (code === 'audio-capture') { showMicHelp('nodevice'); return; }
      if (code === 'network') { showMicHelp('network'); return; }
      showMicHelp(micReasonFor(code));
    };

    rec.onend = function () {
      setMicUI(false);
      if (S.gotResult) { S.gotResult = false; hideInterim(); setMicHint(''); return; }
      if (S.stopped) return;
      S.quiet += 1;
      /* Browsers often close the mic once, right after the Allow box was
         answered. Reopen it exactly once, and only while the microphone is
         known to be working; never on a denied or broken microphone. */
      if (S.quiet <= 1 && S.permState !== 'denied') {
        setMicHint(t('micAgain'), false);
        window.setTimeout(function () {
          if (S.stopped || S.listening || S.gotResult) return;
          try { S.rec.start(); } catch (e) { /* ignore */ }
        }, 480);
        return;
      }
      speechFailed();
    };
    S.rec = rec;
  }

  function micReasonFor(code) {
    if (code === 'NotAllowedError' || code === 'SecurityError' ||
        code === 'not-allowed' || code === 'service-not-allowed') return 'denied';
    if (code === 'NotFoundError' || code === 'DevicesNotFoundError' ||
        code === 'NotReadableError' || code === 'OverconstrainedError' ||
        code === 'audio-capture') return 'nodevice';
    if (code === 'NetworkError' || code === 'network') return 'network';
    return 'nospeech';
  }

  /* Is this page even allowed to listen? A village phone opened on a plain
     http:// address can never use the mic, so we say that in words instead
     of showing a dead button. */
  function micEnv() {
    var host = location.hostname;
    var loopback = host === 'localhost' || host === '127.0.0.1' ||
      host === '::1' || host === '';
    return {
      hasApi: !!recognitionCtor(),
      secure: window.isSecureContext !== false &&
        (location.protocol === 'https:' || loopback),
      online: navigator.onLine !== false
    };
  }

  var MIC_REASON_KEY = {
    denied: 'micHelpDenied',
    nodevice: 'micHelpNoDevice',
    insecure: 'micHelpInsecure',
    offline: 'micHelpOffline',
    unsupported: 'micHelpUnsupported',
    network: 'micHelpNetwork',
    nospeech: 'micHelpNoSpeech'
  };

  function showMicHelp(reason, silent) {
    var sheet = $('micSheet');
    if (!sheet) return;
    S.micReason = reason || 'nospeech';
    var whyKey = MIC_REASON_KEY[S.micReason] || 'micHelpNoSpeech';
    var title = $('micSheetTitle');
    if (title) title.textContent = t('micHelpTitle');
    var why = $('micSheetWhy');
    if (why) why.textContent = t(whyKey);
    var list = $('micSheetSteps');
    if (list) {
      var steps = t('micHelpSteps');
      if (!steps || !steps.length) steps = [];
      list.innerHTML = '';
      for (var i = 0; i < steps.length; i++) {
        var li = document.createElement('li');
        li.textContent = steps[i];
        list.appendChild(li);
      }
      toggleClass(list, 'hidden', !steps.length);
    }
    var retry = $('micRetryBtn');
    if (retry) retry.textContent = t('micHelpRetry');
    var pick = $('micPickBtn');
    if (pick) pick.textContent = t('micHelpPick');
    var debug = $('micSheetDebug');
    if (debug) {
      debug.textContent = S.micReason + (S.lastMicError ? ' \u00b7 ' + S.lastMicError : '') +
        ' \u00b7 ' + (window.isSecureContext ? 'secure' : 'not-secure');
    }
    setMicHint(t('micPickHint'), false);
    sheet.classList.remove('hidden');
    if (!silent) speak(t('micHelpTitle') + '. ' + t(whyKey));
  }

  function hideMicHelp() {
    var sheet = $('micSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  /* Typing is hard for someone who reads little, so the fallback first shows
     the tap-to-choose list; the keyboard stays right above it for whoever
     wants it. */
  function nudgeList() {
    var guessBox = $('guessBox');
    var guessesShown = guessBox && !guessBox.classList.contains('hidden');
    var target = (guessesShown && $('guessChips')) || $('quickChips') || $('popularList');
    if (!target) return;
    target.classList.add('attention');
    try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    catch (e) { try { target.scrollIntoView(); } catch (err) { /* ignore */ } }
    window.setTimeout(function () { target.classList.remove('attention'); }, 5000);
  }

  function pickFromList() {
    hideMicHelp();
    S.stopped = true;
    try { if (S.rec) S.rec.stop(); } catch (e) { /* ignore */ }
    setMicUI(false);
    setMicHint(t('micPickHint'), false);
    if (S.screen !== 'home') goHome();
    window.setTimeout(nudgeList, 90);
  }

  /* The only place that raises the browser's Allow box. It runs once per
     attempt and remembers the answer, so a blocked phone never keeps
     asking; the reason is explained inside the app instead. */
  function ensureMic() {
    if (S.micGranted) return Promise.resolve(true);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.resolve(true);
    }
    /* If an Allow box is already waiting for an answer, never open a second
       one: tapping the mic again only reuses the same request. */
    if (S.micAsk) return S.micAsk;
    setMicHint(t('micAllow'), false);
    var settle = function (value) {
      S.micAsk = null;
      return value;
    };
    S.micAsk = navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      S.micGranted = true;
      S.permState = 'granted';
      S.lastMicError = '';
      try {
        stream.getTracks().forEach(function (track) { track.stop(); });
      } catch (e) { /* ignore */ }
      return settle(true);
    }).catch(function (error) {
      S.micGranted = false;
      S.lastMicError = (error && error.name) || 'NotAllowedError';
      if (S.lastMicError === 'NotAllowedError' || S.lastMicError === 'SecurityError') {
        S.permState = 'denied';
      }
      showMicHelp(micReasonFor(S.lastMicError));
      return settle(false);
    });
    /* A prompt left unanswered for a long time must not lock the button. */
    window.setTimeout(function () {
      if (S.micAsk) { S.micAsk = null; setMicHint(t('micAllow'), false); }
    }, 25000);
    return S.micAsk;
  }

  function beginListening() {
    if (!S.rec) setupRecognition();
    if (!S.rec) { showMicHelp('unsupported'); return; }
    S.stopped = false;
    S.permDenied = false;
    S.gotResult = false;
    S.quiet = 0;
    S.retry = 0;
    S.lastMicError = '';
    hideInterim();
    setMicHint(t('micListening'), false);
    try {
      S.rec.lang = SPEECH_LANG[S.lang] || 'hi-IN';
      S.rec.start();
    } catch (e) {
      var startError = (e && e.name) || '';
      if (startError === 'NotAllowedError' || startError === 'SecurityError') {
        S.lastMicError = startError;
        showMicHelp('denied');
        return;
      }
      if (startError === 'NotReadableError') {
        S.lastMicError = startError;
        showMicHelp('nodevice');
        return;
      }
      /* "already started" while the previous attempt closes: retry briefly. */
      window.setTimeout(function () {
        if (S.stopped || S.listening) return;
        try {
          S.rec.start();
        } catch (err) {
          S.lastMicError = (err && err.name) || 'start-failed';
          showMicHelp(micReasonFor(S.lastMicError));
        }
      }, 350);
    }
  }

  function retryMic() {
    var env = micEnv();
    hideMicHelp();
    if (!env.hasApi) { showMicHelp('unsupported'); return; }
    if (!env.secure) { showMicHelp('insecure'); return; }
    S.micGranted = false;
    S.permState = 'unknown';
    S.lastMicError = '';
    S.stopped = false;
    S.quiet = 0;
    S.retry = 0;
    ensureMic().then(function (ok) { if (ok) beginListening(); });
  }

  function speechFailed() {
    S.retry += 1;
    setMicUI(false);
    setMicHint(t('noSpeech'), true);
    showMicHelp('nospeech');
  }

  function toggleListening() {
    if (S.listening) {
      S.stopped = true;
      setMicHint('');
      hideInterim();
      try { S.rec.stop(); } catch (e) { /* ignore */ }
      setMicUI(false);
      return;
    }
    stopSpeaking();
    var env = micEnv();
    if (!env.hasApi) { showMicHelp('unsupported'); return; }
    if (!env.secure) { showMicHelp('insecure'); return; }
    if (!env.online) { showMicHelp('offline'); return; }
    S.stopped = false;
    S.permDenied = false;
    S.gotResult = false;
    S.quiet = 0;
    S.retry = 0;
    ensureMic().then(function (ok) { if (ok) beginListening(); });
  }

  /* --------------------------- query parsing -------------------------- */

  /* Service names of the chosen language double as search words, so a person
     can simply say "ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ" or "આવક પ્રમાણપત્ર". */
  function serviceAliases(type) {
    var out = [];
    [S.langData, S.en].forEach(function (L) {
      var name = L && L.serviceNames && L.serviceNames[type];
      if (!name) return;
      out.push(String(name).replace(/\([^)]*\)/g, '').trim());
      out.push(String(name).trim());
    });
    return out.filter(Boolean);
  }

  function scoreType(query, type) {
    var aliases = (TYPE_ALIASES[type] || []).concat(serviceAliases(type));
    var score = 0;
    for (var i = 0; i < aliases.length; i++) {
      if (hasPhrase(query, aliases[i])) {
        score += aliases[i].indexOf(' ') > -1 ? 3 : 2;
      } else if (hasLoose(query, aliases[i])) {
        /* covers joined words like வருமானச் சான்றிதழ் or आयप्रमाण */
        score += 1;
      }
    }
    return score;
  }

  function parseQuery(text) {
    var q = normalize(text);
    var state = null;
    var type = null;
    var bestScore = 0;

    Object.keys(STATE_ALIASES).forEach(function (name) {
      if (state) return;
      var aliases = STATE_ALIASES[name].slice();
      if (S.langData && S.langData.states && S.langData.states[name]) aliases.push(S.langData.states[name]);
      if (S.en && S.en.states && S.en.states[name]) aliases.push(S.en.states[name]);
      for (var i = 0; i < aliases.length; i++) {
        if (hasPhrase(q, aliases[i]) || hasLoose(q, aliases[i])) { state = name; return; }
      }
    });

    TYPES.forEach(function (candidate) {
      var score = scoreType(q, candidate);
      if (score > bestScore) { bestScore = score; type = candidate; }
    });

    /* SC / ST must win over the plain word "caste" */
    var SC_WORDS = ['sc', 'scheduled caste', 'anusoochit jati', 'एससी', 'अनुसूचित जाति', 'एस सी'];
    var ST_WORDS = ['st', 'scheduled tribe', 'anusoochit janjati', 'janjati', 'aadivasi', 'एसटी', 'अनुसूचित जनजाति', 'आदिवासी', 'जनजाति'];
    var isSC = SC_WORDS.some(function (w) { return hasPhrase(q, w); });
    var isST = ST_WORDS.some(function (w) { return hasPhrase(q, w); });
    if (isSC && !isST) { type = 'caste_sc'; bestScore = Math.max(bestScore, 3); }
    else if (isST && !isSC) { type = 'caste_st'; bestScore = Math.max(bestScore, 3); }

    /* "caste certificate" alone means OBC; SC/ST is handled above */
    if (!type && hasPhrase(q, 'caste')) { type = 'caste_obc'; bestScore = 1; }

    return { state: state, type: type, score: bestScore };
  }

  function detectIntent(text) {
    var q = normalize(text);
    for (var i = 0; i < INTENTS.length; i++) {
      var intent = INTENTS[i];
      for (var j = 0; j < intent.words.length; j++) {
        if (hasPhrase(q, intent.words[j])) return intent.name;
      }
    }
    return null;
  }

  function guessTypes() {
    var q = normalize(S.lastText);
    var scored = TYPES.map(function (type) {
      return { type: type, score: scoreType(q, type) };
    }).sort(function (a, b) { return b.score - a.score; });

    var out = [];
    scored.forEach(function (item) {
      if (item.score > 0 && out.length < 3) out.push(item.type);
    });
    ['caste_obc', 'income', 'ews'].forEach(function (type) {
      if (out.length < 3 && out.indexOf(type) === -1) out.push(type);
    });
    return out.slice(0, 3);
  }

  function guessNumber(text) {
    var clean = normalize(text).trim();
    var map = {
      '1': 0, 'ek': 0, 'one': 0, 'एक': 0, 'पहला': 0,
      '2': 1, 'do': 1, 'two': 1, 'दो': 1, 'दूसरा': 1,
      '3': 2, 'teen': 2, 'three': 2, 'तीन': 2, 'तीसरा': 2
    };
    return Object.prototype.hasOwnProperty.call(map, clean) ? map[clean] : -1;
  }

  /* ------------------------------- flow ------------------------------- */

  function handleUtterance(text) {
    hideInterim();
    if (!text) return;
    var q = normalize(text);

    if (S.screen === 'confirm' && S.pending) {
      if (hasPhrase(q, 'haan') || hasPhrase(q, 'han') || hasPhrase(q, 'yes') ||
          hasPhrase(q, 'sahi hai') || hasPhrase(q, 'theek hai') ||
          hasPhrase(q, 'हाँ') || hasPhrase(q, 'हां') || hasPhrase(q, 'सही है') ||
          hasPhrase(q, 'ठीक है')) {
        acceptConfirm();
        return;
      }
      if (hasPhrase(q, 'edit') || hasPhrase(q, 'galat') || hasPhrase(q, 'nahi') ||
          hasPhrase(q, 'nahin') || hasPhrase(q, 'नहीं') || hasPhrase(q, 'गलत') ||
          hasPhrase(q, 'बदल')) {
        editConfirm();
        return;
      }
    }

    var index = guessNumber(text);
    if (index > -1 && S.guesses[index] && S.screen === 'home') {
      pickGuess(S.guesses[index]);
      return;
    }

    var intent = detectIntent(text);
    if (intent === 'repeat') { replay(); return; }
    if (intent === 'home') { resetAll(); return; }
    if (intent === 'checklist' && (S.current || S.pending)) { openSelect(); return; }
    if (intent === 'official' && S.current) { openOfficial(); return; }
    if (intent === 'status' && S.current) { showStatus(); return; }

    onQuery(text);
  }

  function onQuery(text) {
    var value = String(text || '').trim();
    if (value.length < 2) return;
    S.lastText = value;
    var input = $('searchInput');
    if (input) input.value = value;

    var parsed = parseQuery(value);
    if (parsed.type) {
      var state = parsed.state || S.state;
      var svc = findService(parsed.type, state);
      if (!svc) { noMatch(state); return; }
      S.pending = { raw: value, state: state, type: parsed.type, service: svc };
      S.guesses = [];
      S.retry = 0;
      hideGuesses();
      setState(state);
      renderConfirm();
      showScreen('confirm');
      speak(fill(t('confirmSpeech'), {
        state: stateLabel(state),
        service: spokenName(parsed.type)
      }));
      return;
    }

    if (parsed.state) setState(parsed.state);
    noMatch(parsed.state || S.state);
  }

  function noMatch(state) {
    S.retry += 1;
    S.guesses = guessTypes();
    renderGuesses();
    speak(t('noMatch'));
    setMicHint(t('noMatch'), true);
    if (S.retry >= 2) nudgeList();
    if (state) setState(state);
  }

  function renderConfirm() {
    if (!S.pending) return;
    var raw = $('confirmText');
    var detail = $('confirmDetail');
    if (raw) raw.textContent = '“' + S.pending.raw + '”';
    if (detail) detail.textContent = stateLabel(S.pending.state) + ' · ' + serviceName(S.pending.type);
  }

  function acceptConfirm() {
    if (!S.pending) { goHome(); return; }
    var svc = S.pending.service || findService(S.pending.type, S.pending.state);
    if (svc) openService(svc);
    else noMatch(S.pending.state);
  }

  function editConfirm() {
    var raw = S.pending ? S.pending.raw : '';
    showScreen('home');
    var input = $('searchInput');
    if (input) {
      input.value = raw;
      input.focus();
      input.select();
    }
    speak(t('micLabel'));
  }

  function renderGuesses() {
    var box = $('guessBox');
    var chips = $('guessChips');
    if (!box || !chips) return;
    chips.innerHTML = '';
    S.guesses.forEach(function (type, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.innerHTML = '<span class="num">' + (index + 1) + '</span> ' + esc(TYPE_ICONS[type] + ' ' + serviceName(type));
      button.addEventListener('click', function () { pickGuess(type); });
      chips.appendChild(button);
    });
    box.classList.remove('hidden');
  }

  function hideGuesses() {
    var box = $('guessBox');
    if (box) box.classList.add('hidden');
  }

  function pickGuess(type) {
    var svc = findService(type, S.state);
    if (svc) {
      S.retry = 0;
      hideGuesses();
      openService(svc);
    }
  }

  function openType(type) {
    var svc = findService(type, S.state);
    if (svc) openService(svc);
  }

  function openService(svc) {
    S.current = svc;
    S.pending = null;
    S.retry = 0;
    setState(svc.state);
    renderService();
    showScreen('service');
    speak(serviceSpeech());
  }

  function serviceSpeech() {
    if (!S.current) return '';
    var loc = localized(S.current);
    return fill(t('docsSpeech'), {
      state: stateLabel(S.current.state),
      service: spokenName(S.current.type),
      docs: loc.documents.join(', ')
    });
  }

  /* ----------------------------- rendering ---------------------------- */

  function renderService() {
    var svc = S.current;
    if (!svc) return;
    var loc = localized(svc);

    $('svcTitle').textContent = loc.name;
    $('svcMeta').textContent = stateLabel(svc.state) + ' · ' + loc.portalName + ' · ' + loc.office;

    function row(icon, title, body) {
      return '<div class="svc-row"><div class="head"><span class="ic" aria-hidden="true">' +
        icon + '</span><span>' + esc(title) + '</span></div>' + body + '</div>';
    }
    function list(items) {
      return '<ul>' + (items || []).map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('') + '</ul>';
    }

    var html = '';

    html += row('📘', t('whatIs'), '<p>' + esc(loc.whatIs) + '</p>');
    html += row('✅', t('whoCan'), '<p>' + esc(loc.whoCan) + '</p>');

    html += row('📄', t('docsTitle') + ' · ' + loc.documents.length + ' ' + t('docWord'),
      '<ul class="doclist">' + loc.documents.map(function (doc) {
        return '<li><span class="tick" aria-hidden="true">✔</span><span>' + esc(doc) + '</span></li>';
      }).join('') + '</ul>' +
      '<button type="button" class="inlinebtn" data-act="openSelect">' + esc(t('checklistBtn')) + '</button>');

    html += row('🌐', t('steps'), '<ol>' + loc.steps.map(function (step) {
      return '<li>' + esc(step) + '</li>';
    }).join('') + '</ol>');

    html += row('📝', t('formTips'), list(loc.tips));

    var href = isGovUrl(svc.officialUrl) ? svc.officialUrl : '#';
    html += row('🔗', t('link'),
      '<a class="linkbtn" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' +
      esc(t('officialBtn')) + '</a>' +
      '<p class="urlline">' + esc(svc.officialUrl) + '</p>' +
      '<p class="small">' + esc(t('portalLabel')) + ': ' + esc(loc.portalName) +
      ' · ' + esc(t('officeLabel')) + ': ' + esc(loc.office) + '</p>');

    html += row('🏢', t('offline'), '<p>' + esc(loc.offline) + '</p>');

    html += row('💸', t('fee') + ' · ' + t('time'),
      '<div class="metric">' +
      '<div><div class="k">' + esc(t('fee')) + '</div><div class="v">' + esc(loc.fee) + '</div></div>' +
      '<div><div class="k">' + esc(t('time')) + '</div><div class="v">' + esc(loc.time) + '</div></div>' +
      '</div>');

    html += row('🗺️', t('stateDiff'), '<p>' + esc(loc.stateDiff) + '</p>');
    html += row('⚠️', t('reject'), list(loc.rejection));

    html += row('🔎', t('status'),
      '<p>' + esc(loc.status) + '</p>' +
      '<button type="button" class="inlinebtn" data-act="status">' + esc(t('statusBtn')) + '</button>');

    html += row('🆘', t('troubleLabel'), '<p class="small">' + esc(loc.trouble) + '</p>');

    html += '<div class="svc-row"><p class="small">⚠️ ' + esc(t('disclaimer')) + '</p></div>';

    $('svcBody').innerHTML = html;
  }

  function openSelect() {
    if (!S.current) {
      if (!S.pending) { goHome(); return; }
      S.selected = [S.pending.type];
    } else if (!S.selected.length) {
      S.selected = [S.current.type];
    }
    renderSelect();
    showScreen('select');
    speak(t('selectSpeech'));
  }

  function renderSelect() {
    var wrap = $('selectChips');
    if (!wrap) return;
    wrap.innerHTML = '';
    var options = TYPES;
    options.forEach(function (type) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip' + (S.selected.indexOf(type) > -1 ? ' selected' : '');
      button.setAttribute('aria-pressed', S.selected.indexOf(type) > -1 ? 'true' : 'false');
      var label = serviceName(type);
      var icon = TYPE_ICONS[type];
      button.innerHTML = '<span aria-hidden="true">' + icon + '</span> ' + esc(label);
      button.addEventListener('click', function () {
        var at = S.selected.indexOf(type);
        if (at > -1) S.selected.splice(at, 1);
        else S.selected.push(type);
        renderSelect();
      });
      wrap.appendChild(button);
    });
  }

  function buildChecklistDocs() {
    var codes = [];
    var seen = {};
    S.selected.forEach(function (type) {
      documentsFor(type).forEach(function (code) {
        var key = normKey(code);
        if (!seen[key]) {
          seen[key] = true;
          codes.push(code);
        }
      });
    });
    S.checklistDocs = codes;
    return codes;
  }

  function makeChecklist() {
    if (!S.selected.length) {
      toast(t('selectHint'));
      speak(t('selectHint'));
      return;
    }
    var codes = buildChecklistDocs();
    renderChecklistView();
    showScreen('checklist');
    speak(fill(t('checklistSpeech'), {
      docs: codes.map(docText).join(', ')
    }));
  }

  function renderChecklistView() {
    var body = $('checklistBody');
    var meta = $('checklistMeta');
    if (!body || !meta) return;

    var names = S.selected.map(function (type) {
      return serviceName(type);
    });
    meta.textContent = S.state + ' · ' + names.join(' + ') + ' · ' +
      S.checklistDocs.length + ' ' + t('docWord');

    body.innerHTML = S.checklistDocs.map(function (code, index) {
      var id = 'doc_' + index;
      return '<div class="chk-item">' +
        '<input type="checkbox" id="' + id + '">' +
        '<label for="' + id + '">' + esc(docText(code)) + '</label>' +
        '</div>';
    }).join('');
  }

  function copyChecklist() {
    if (!S.checklistDocs.length) return;
    var lines = [t('checklistTitle') + ' — ' + S.state];
    S.checklistDocs.forEach(function (code) { lines.push('☐ ' + docText(code)); });
    lines.push('');
    lines.push(t('disclaimer'));
    var text = lines.join('\n');
    function done() {
      toast(t('copied'));
      speak(t('copied'));
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(area);
    done();
  }

  function openOfficial() {
    if (!S.current) return;
    speak(t('officialWarn'));
    if (!isGovUrl(S.current.officialUrl)) {
      toast(t('officialWarn'));
      return;
    }
    var opened = null;
    try { opened = window.open(S.current.officialUrl, '_blank'); }
    catch (e) { opened = null; }
    if (opened) {
      try { opened.opener = null; } catch (e) { /* cross-origin */ }
    } else {
      toast(t('officialWarn'));
    }
  }

  function showStatus() {
    if (!S.current) return;
    var loc = localized(S.current);
    $('statusSheetTitle').textContent = t('statusTitle');
    $('statusSheetBody').innerHTML =
      '<p>' + esc(loc.status) + '</p>' +
      '<ol>' + (loc.statusSteps || []).map(function (step) {
        return '<li>' + esc(step) + '</li>';
      }).join('') + '</ol>';
    var link = $('statusLink');
    link.textContent = t('officialBtn');
    link.href = S.current.officialUrl;
    $('statusSheet').classList.remove('hidden');
    speak(loc.status + '. ' + (loc.statusSteps || []).join('. '));
  }

  function hideStatus() {
    var sheet = $('statusSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  function replay() {
    if (S.screen === 'confirm' && S.pending) {
      speak(fill(t('confirmSpeech'), {
        state: stateLabel(S.pending.state),
        service: spokenName(S.pending.type)
      }));
    } else if (S.screen === 'service' && S.current) {
      speak(serviceSpeech());
    } else if (S.screen === 'select') {
      speak(t('selectSpeech'));
    } else if (S.screen === 'checklist') {
      speak(fill(t('checklistSpeech'), { docs: S.checklistDocs.map(docText).join(', ') }));
    } else {
      speak(t('greeting'));
    }
    if (S.screen === 'home' && !S.recFailed) setMicHint('');
  }

  function resetAll() {
    S.current = null;
    S.pending = null;
    S.selected = [];
    S.checklistDocs = [];
    S.guesses = [];
    S.retry = 0;
    S.lastText = '';
    var input = $('searchInput');
    if (input) {
      input.value = '';
      input.classList.remove('attention');
    }
    hideInterim();
    hideGuesses();
    hideStatus();
    setMicHint('');
    goHome();
    speak(t('greeting'));
  }

  function goHome() {
    S.current = null;
    stopSpeaking();
    showScreen('home');
    renderHomeLists();
  }

  function goBack() {
    if (S.screen === 'checklist') {
      renderSelect();
      showScreen('select');
    } else if (S.screen === 'select') {
      if (S.current) showScreen('service');
      else goHome();
    } else {
      goHome();
    }
  }

  function showScreen(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    var target = $(id);
    if (target) target.classList.add('active');
    S.screen = id;
    var fab = $('fabMic');
    if (fab) toggleClass(fab, 'hidden', id === 'home');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function toast(message) {
    var el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    if (S.toastTimer) window.clearTimeout(S.toastTimer);
    S.toastTimer = window.setTimeout(function () { el.classList.add('hidden'); }, 3200);
  }

  /* ----------------------------- home lists --------------------------- */

  function renderHomeLists() {
    var quick = $('quickChips');
    if (quick) {
      var quickDefs = [
        { label: serviceName('caste_obc'), type: 'caste_obc' },
        { label: serviceName('income'), type: 'income' },
        { label: serviceName('domicile'), type: 'domicile' }
      ];
      quick.innerHTML = '';
      quickDefs.forEach(function (def) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'qchip';
        button.textContent = def.label;
        button.addEventListener('click', function () { openType(def.type); });
        quick.appendChild(button);
      });
    }

    var popular = $('popularList');
    if (popular) {
      popular.innerHTML = '';
      TYPES.forEach(function (type) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'psvc';
        button.innerHTML = '<span aria-hidden="true">' + TYPE_ICONS[type] + '</span> ' + esc(serviceName(type));
        button.addEventListener('click', function () { openType(type); });
        popular.appendChild(button);
      });
    }
  }

  /* --------------------------- labels / lang -------------------------- */

  function applyLabels() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (key === 'micLabel' && S.listening) continue;
      nodes[i].textContent = t(key);
    }
    var inputs = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < inputs.length; j++) {
      inputs[j].setAttribute('placeholder', t(inputs[j].getAttribute('data-i18n-ph')));
    }
    var bar = $('disclaimerBar');
    if (bar) bar.textContent = '⚠️ ' + t('disclaimer');
    document.title = 'Sarkari Sahayak — ' + t('homeTitle');
    var micText = $('micText');
    if (micText && !S.listening) micText.textContent = t('micLabel');
    document.documentElement.lang = S.lang;
    var micSheet = $('micSheet');
    if (micSheet && !micSheet.classList.contains('hidden')) showMicHelp(S.micReason || 'nospeech', true);
  }

  function setLang(lang, silent) {
    if (LANGS.indexOf(lang) === -1) return Promise.resolve();
    return getLang(lang).then(function (data) {
      S.lang = lang;
      S.langData = data;
      document.documentElement.lang = lang;
      var sel = $('langSel');
      if (sel) sel.value = lang;
      applyLabels();
      renderStateOptions();
      renderHomeLists();
      if (S.screen === 'confirm') renderConfirm();
      if (S.screen === 'service' && S.current) renderService();
      if (S.screen === 'select') renderSelect();
      if (S.screen === 'checklist') renderChecklistView();
      if (S.rec) {
        S.rec.lang = SPEECH_LANG[lang] || 'hi-IN';
        try { S.rec.stop(); } catch (e) { /* ignore */ }
      }
      tts.mode = 'auto';
      tts.voice = null;
      refreshVoice();
      renderVoiceOptions();
      if (!silent) speak(t('greeting'));
    }).catch(function () {
      toast('Language load nahi hui. Server check karein.');
    });
  }

  /* ---------------------------- first-run help ------------------------ */

  /* Shown over the home screen on the first visit, and any time from the ❓
     button. It is plain HTML in index.html; this only fills the live status
     line and remembers that the person has read it. */
  var INTRO_KEY = 'sarkari.intro.v1';
  var introOpen = false;

  /* Once per visit/tab, not once forever: a village phone or a demo desk
     should see the guide again next time, and a reload should not nag. */
  function introSeen() {
    try { return window.sessionStorage && sessionStorage.getItem(INTRO_KEY) === '1'; }
    catch (e) { return false; }
  }

  function markIntroSeen() {
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* private mode */ }
  }

  function deviceInfo() {
    var ua = navigator.userAgent || '';
    var device = 'कंप्यूटर';
    if (/iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) device = 'iPad';
    else if (/iPhone|iPod/i.test(ua)) device = 'iPhone';
    else if (/Android/i.test(ua)) device = /Mobile/i.test(ua) ? 'Android फ़ोन' : 'Android टैबलेट';
    else if (/Windows/i.test(ua)) device = 'Windows कंप्यूटर';
    else if (/Macintosh/i.test(ua)) device = 'Mac';

    /* order matters: UC/Samsung/Edge/Opera all hide Chrome in the UA */
    var browser = 'ब्राउज़र';
    if (/UCBrowser/i.test(ua)) browser = 'UC Browser';
    else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';
    else if (/EdgA?\/|EdgiOS/i.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera Mini|Opera/i.test(ua)) browser = 'Opera';
    else if (/FxiOS|Firefox/i.test(ua)) browser = 'Firefox';
    else if (/CriOS/i.test(ua)) browser = 'Chrome (iOS)';
    else if (/Chrome/i.test(ua)) browser = 'Chrome';
    else if (/Safari/i.test(ua)) browser = 'Safari';
    return { device: device, browser: browser };
  }

  /* A live check of THIS device, so the instructions are not a guess. */
  function introChips() {
    var env = micEnv();
    var info = deviceInfo();
    var chips = [{ tone: 'info', text: '📱 ' + info.device + ' · ' + info.browser }];

    if (!env.hasApi) {
      chips.push({ tone: 'bad', text: '🎤 माइक: इस ब्राउज़र में नहीं — Chrome/Edge खोलें या लिखकर खोजें' });
    } else if (!env.secure) {
      chips.push({ tone: 'bad', text: '🎤 माइक: सिर्फ़ localhost या https पर चलेगा — अभी लिखकर खोजें' });
    } else {
      chips.push({ tone: 'ok', text: '🎤 माइक: तैयार (पहली बार Allow दबाएँ)' });
    }

    var langVoices = voicesFor(speechCode()).length;
    if (tts.engine !== 'none' && tts.engine !== 'unknown') {
      chips.push({ tone: 'ok', text: '🔊 आवाज़: स्टूडियो आवाज़ तैयार' });
    } else if (!synth) chips.push({ tone: 'warn', text: '🔊 आवाज़: इस ब्राउज़र में उपलब्ध नहीं' });
    else if (!voices.length) chips.push({ tone: 'warn', text: '🔊 आवाज़: फ़ोन में कोई आवाज़ नहीं मिली' });
    else if (!langVoices) chips.push({ tone: 'warn', text: '🔊 आवाज़: ' + (LANG_LABELS[S.lang] || S.lang) + ' की आवाज़ फ़ोन में नहीं — जोड़ें या दूसरी चुनें' });
    else chips.push({ tone: 'ok', text: '🔊 आवाज़: ' + (LANG_LABELS[S.lang] || S.lang) + ' के लिए ' + langVoices + ' उपलब्ध' });

    chips.push({ tone: 'ok', text: '⌨️ टाइप करके खोजना: हमेशा चलेगा' });
    return chips;
  }

  function renderIntroStatus() {
    var box = $('introStatus');
    if (!box) return;
    var chips = introChips();
    var html = '';
    for (var i = 0; i < chips.length; i++) {
      html += '<span class="statuschip ' + chips[i].tone + '">' + esc(chips[i].text) + '</span>';
    }
    box.innerHTML = html;
  }

  function showIntro() {
    var box = $('intro');
    if (!box) return;
    introOpen = true;
    renderIntroStatus();
    box.classList.remove('hidden');
    document.body.classList.add('intro-open');
    stopSpeaking();
    /* focus the top control, not the bottom button: focusing the bottom one
       makes the browser scroll the card down and hide the title */
    var focusTarget = $('introClose');
    if (focusTarget) { try { focusTarget.focus(); } catch (e) { /* ignore */ } }
    var card = box.querySelector('.introcard');
    if (card) card.scrollTop = 0;
  }

  function hideIntro() {
    var box = $('intro');
    if (!box || !introOpen) return;
    introOpen = false;
    box.classList.add('hidden');
    document.body.classList.remove('intro-open');
    markIntroSeen();
    if (S.pendingGreeting) {
      S.pendingGreeting = false;
      speak(t('greeting'));
    }
  }

  /* -------------------------------- init ------------------------------ */

  function bind() {
    var help = $('helpBtn');
    if (help) help.addEventListener('click', showIntro);
    var vt = $('voiceToggle');
    if (vt) vt.addEventListener('click', toggleVoice);
    var introStart = $('introStart');
    if (introStart) introStart.addEventListener('click', hideIntro);
    var introClose = $('introClose');
    if (introClose) introClose.addEventListener('click', hideIntro);
    var intro = $('intro');
    if (intro) intro.addEventListener('click', function (event) {
      if (event.target === intro) hideIntro();
    });

    var mic = $('micBtn');
    if (mic) mic.addEventListener('click', toggleListening);
    var fab = $('fabMic');
    if (fab) fab.addEventListener('click', toggleListening);

    var micRetry = $('micRetryBtn');
    if (micRetry) micRetry.addEventListener('click', retryMic);
    var micPick = $('micPickBtn');
    if (micPick) micPick.addEventListener('click', pickFromList);
    var micClose = $('micHelpClose');
    if (micClose) micClose.addEventListener('click', hideMicHelp);
    var micSheet = $('micSheet');
    if (micSheet) micSheet.addEventListener('click', function (event) {
      if (event.target === micSheet) hideMicHelp();
    });

    $('searchForm').addEventListener('submit', function (event) {
      event.preventDefault();
      onQuery($('searchInput').value);
    });

    $('yesBtn').addEventListener('click', acceptConfirm);
    $('editBtn').addEventListener('click', editConfirm);
    $('makeChecklistBtn').addEventListener('click', makeChecklist);
    $('copyBtn').addEventListener('click', copyChecklist);
    $('statusClose').addEventListener('click', hideStatus);

    $('statusSheet').addEventListener('click', function (event) {
      if (event.target === $('statusSheet')) hideStatus();
    });

    $('langSel').addEventListener('change', function (event) {
      setLang(event.target.value);
    });

    $('stateSel').addEventListener('change', function (event) {
      setState(event.target.value);
      renderHomeLists();
    });

    var voiceSel = $('voiceSel');
    if (voiceSel) {
      voiceSel.addEventListener('change', function (event) {
        var chosen = event.target.value;
        if (chosen.indexOf('switch:') === 0) {
          renderVoiceOptions();
          setLang(chosen.slice(7));
          return;
        }
        tts.mode = chosen;
        if (chosen === 'none') tts.prevMode = tts.prevMode || 'auto';
        else tts.prevMode = chosen;
        tts.voice = null;
        refreshVoice();
        stopSpeaking();
        updateVoiceToggle();
        if (tts.mode !== 'none') speak(t('greeting'));
      });
    }

    document.addEventListener('click', function (event) {
      var trigger = closestFrom(event.target, '[data-act]');
      if (!trigger) return;
      var action = trigger.getAttribute('data-act');
      if (action === 'home') goHome();
      else if (action === 'back') goBack();
      else if (action === 'speak') replay();
      else if (action === 'reset') resetAll();
      else if (action === 'official') openOfficial();
      else if (action === 'openSelect') openSelect();
      else if (action === 'status') showStatus();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.keyCode === 27) {
        hideStatus();
        hideIntro();
      }
    });

    /* Browsers block autoplay until the first tap; play then. Pointer events
       do not exist on iOS 12 and older, so touch/mouse are the fallback. */
    var unlockEvents = window.PointerEvent ? ['pointerdown'] : ['touchstart', 'mousedown', 'keydown'];
    function unlockAudio() {
      for (var i = 0; i < unlockEvents.length; i++) {
        document.removeEventListener(unlockEvents[i], unlockAudio, false);
      }
      if (tts.blocked) {
        tts.blocked = false;
        var pending = tts.pending || t('greeting');
        tts.pending = '';
        speak(pending);
      }
    }
    for (var u = 0; u < unlockEvents.length; u++) {
      document.addEventListener(unlockEvents[u], unlockAudio, false);
    }
  }

  function renderLangOptions() {
    var sel = $('langSel');
    if (!sel) return;
    sel.innerHTML = LANGS.map(function (lang) {
      return '<option value="' + lang + '">' + esc(LANG_LABELS[lang]) + '</option>';
    }).join('');
    sel.value = S.lang;
  }

  function stateLabel(name) {
    var map = S.langData && S.langData.states;
    return (map && map[name]) || name;
  }

  function renderStateOptions() {
    var sel = $('stateSel');
    if (!sel) return;
    sel.innerHTML = STATES.map(function (state) {
      return '<option value="' + esc(state) + '">' + esc(stateLabel(state)) + '</option>';
    }).join('');
    sel.value = S.state;
  }

  function renderVoiceOptions() {
    var sel = $('voiceSel');
    if (!sel) return;
    tts.deviceList = rankVoices(voicesFor(speechCode()));
    var html = '';
    if (tts.engine !== 'none' || tts.staticCount) {
      html += '<option value="studio">' + esc(t('voiceStudio')) + '</option>';
    }
    html += '<option value="auto">' + esc(t('voiceAuto')) + '</option>';
    tts.deviceList.forEach(function (v, i) {
      html += '<option value="device:' + i + '">' + esc(v.name + ' (' + v.lang + ')') + '</option>';
    });
    var nothingHere = tts.engine === 'none' && !tts.staticCount && !tts.deviceList.length;
    if (nothingHere && S.lang !== 'hi') {
      html += '<option value="switch:hi">' + esc(t('voiceHindi')) + '</option>';
    }
    if (nothingHere && S.lang !== 'en') {
      html += '<option value="switch:en">' + esc(t('voiceEnglish')) + '</option>';
    }
    if (tts.deviceList.length || tts.engine !== 'none' || tts.staticCount) {
      html += '<option value="none">' + esc(t('voiceOff')) + '</option>';
    }
    sel.innerHTML = html;
    sel.value = html.indexOf('value="' + tts.mode + '"') > -1 ? tts.mode : 'auto';
    if (sel.value !== tts.mode) { tts.mode = 'auto'; refreshVoice(); }

    var hint = $('voiceHint');
    if (hint) {
      var nothing = !tts.deviceList.length && !tts.staticCount && tts.engine === 'none';
      hint.textContent = nothing ? t('voiceMissing') : '';
      toggleClass(hint, 'hidden', !nothing);
    }
    updateVoiceToggle();
  }

  function init() {
    if (window.__OLD_BROWSER__) return;
    bind();
    renderLangOptions();
    renderVoiceOptions();
    if (!introSeen()) showIntro();

    if (synth) {
      loadVoices();
      if (typeof synth.onvoiceschanged !== 'undefined') synth.onvoiceschanged = loadVoices;
      /* Android Chrome and iOS fill the voice list late, sometimes after a
         tap; a few quiet retries make the voice menu show the real voices. */
      var voiceTries = 0;
      var voiceTimer = window.setInterval(function () {
        voiceTries += 1;
        loadVoices();
        if (voices.length || voiceTries > 8) window.clearInterval(voiceTimer);
      }, 350);
    }

    Promise.all([
      loadJSON('data/services.json'),
      getLang('en'),
      getLang('hi')
    ]).then(function (result) {
      S.services = result[0];
      S.en = result[1];
      S.langData = result[2];
      applyLabels();
      renderStateOptions();
      renderVoiceOptions();
      renderHomeLists();
      setupRecognition();
      /* Data can arrive after the person already typed something (slow phone,
         old browser): never pull them back to home in that case. */
      var active = document.querySelector('.screen.active');
      var stillHome = !active || active.id === 'home';
      if (stillHome) showScreen('home');
      probeEngine().then(function () {
        if (introOpen) { S.pendingGreeting = true; return; }
        if (!stillHome) return;
        window.setTimeout(function () { speak(t('greeting')); }, 450);
      });
    }).catch(function (error) {
      var main = $('app');
      if (main) {
        main.innerHTML = '<div class="svc-row"><p><b>Data load nahi hua.</b></p>' +
          '<p class="small">App ko server se kholein (file:// se nahi). Run: <code>node server.js</code> ' +
          'phir http://127.0.0.1:3000 kholein.</p></div>';
      }
      if (window.console) console.error(error);
    });
  }

  /* Debug hook (harmless in production) */
  window.SARKARI = {
    state: S,
    tts: tts,
    voice: function () {
      return {
        engine: tts.engine, mode: tts.mode, staticCount: tts.staticCount,
        name: tts.voice ? tts.voice.name : null,
        lang: tts.voice ? tts.voice.lang : null,
        deviceVoices: tts.deviceList.length
      };
    },
    probeEngine: probeEngine,
    parse: parseQuery,
    utter: handleUtterance,
    intro: { show: showIntro, hide: hideIntro },
    openType: openType,
    setLang: setLang,
    fold: fold,
    localized: function () { return S.current ? localized(S.current) : null; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
