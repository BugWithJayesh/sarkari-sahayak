/* One-off maintenance script: keeps all language files in sync.
   Run: node tools/patch-lang.js */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'data', 'lang');
const LANGS = ['hi', 'en', 'gu', 'mr', 'pa', 'raj', 'bho', 'bn', 'ta', 'te'];

const PLACEHOLDER = {
  hi: 'जैसे: मध्य प्रदेश में ओबीसी सर्टिफिकेट के लिए क्या दस्तावेज लगेंगे?',
  en: 'e.g. What documents are needed for an OBC certificate in Madhya Pradesh?',
  gu: 'જેમ કે: મધ્ય પ્રદેશમાં ઓબીસી પ્રમાણપત્ર માટે કયા દસ્તાવેજ જોઈએ?',
  mr: 'उदा.: मध्य प्रदेशात ओबीसी प्रमाणपत्रासाठी कोणती कागदपत्रे लागतात?',
  pa: 'ਜਿਵੇਂ: ਮੱਧ ਪ੍ਰਦੇਸ਼ ਵਿੱਚ ਓਬੀਸੀ ਸਰਟੀਫਿਕੇਟ ਲਈ ਕਿਹੜੇ ਦਸਤਾਵੇਜ਼ ਲੱਗਦੇ ਹਨ?',
  raj: 'जैसे: मध्य प्रदेश में ओबीसी सर्टिफिकेट खातर कुण से कागज लागसी?',
  bho: 'जइसे: मध्य प्रदेश में ओबीसी सर्टिफिकेट खातिर कवन कागज लागी?',
  bn: 'যেমন: মধ্য প্রদেশে ওবিসি সার্টিফিকেটের জন্য কী কী কাগজ লাগে?',
  ta: 'உதா.: மத்திய பிரதேசத்தில் ஓபிசி சான்றிதழுக்கு என்ன ஆவணங்கள் தேவை?',
  te: 'ఉదా.: మధ్యప్రదేశ్‌లో ఓబీసీ సర్టిఫికెట్‌కు ఏ పత్రాలు కావాలి?'
};

const INCOME_CERT = {
  hi: 'आय प्रमाण पत्र (चालू साल का)',
  en: 'Income certificate (current year)',
  gu: 'આવક પ્રમાણપત્ર (ચાલુ સાલનું)',
  mr: 'उत्पन्न प्रमाणपत्र (चालू वर्षाचे)',
  pa: 'ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ (ਚਾਲੂ ਸਾਲ ਦਾ)',
  raj: 'आय प्रमाण पत्र (चालू साल रो)',
  bho: 'आय प्रमाण पत्र (चालू साल के)',
  bn: 'আয় সার্টিফিকেট (চলতি বছরের)',
  ta: 'வருமானச் சான்றிதழ் (நடப்பு ஆண்டு)',
  te: 'ఆదాయ ధృవపత్రం (ప్రస్తుత సంవత్సరం)'
};

const BONAFIDE = {
  hi: 'बोनाफाइड या स्कूल से प्रमाण पत्र',
  en: 'Bonafide / school certificate',
  gu: 'બોનાફાઇડ / શાળાનું પ્રમાણપત્ર',
  mr: 'बोनाफाइड / शाळेचे प्रमाणपत्र',
  pa: 'ਬੋਨਾਫਾਈਡ / ਸਕੂਲ ਸਰਟੀਫਿਕੇਟ',
  raj: 'बोनाफाइड / स्कूल रो प्रमाण पत्र',
  bho: 'बोनाफाइड / स्कूल के प्रमाण पत्र',
  bn: 'বোনাফাইড / স্কুল সার্টিফিকেট',
  ta: 'போனஃபைடு / பள்ளி சான்றிதழ்',
  te: 'బోనాఫైడ్ / పాఠశాల సర్టిఫికెట్'
};

const STATES = {
  hi: ['मध्य प्रदेश', 'उत्तर प्रदेश', 'बिहार', 'गुजरात', 'महाराष्ट्र', 'राजस्थान', 'पंजाब', 'दिल्ली'],
  en: ['Madhya Pradesh', 'Uttar Pradesh', 'Bihar', 'Gujarat', 'Maharashtra', 'Rajasthan', 'Punjab', 'Delhi'],
  gu: ['મધ્ય પ્રદેશ', 'ઉત્તર પ્રદેશ', 'બિહાર', 'ગુજરાત', 'મહારાષ્ટ્ર', 'રાજસ્થાન', 'પંજાબ', 'દિલ્હી'],
  mr: ['मध्य प्रदेश', 'उत्तर प्रदेश', 'बिहार', 'गुजरात', 'महाराष्ट्र', 'राजस्थान', 'पंजाब', 'दिल्ली'],
  pa: ['ਮੱਧ ਪ੍ਰਦੇਸ਼', 'ਉੱਤਰ ਪ੍ਰਦੇਸ਼', 'ਬਿਹਾਰ', 'ਗੁਜਰਾਤ', 'ਮਹਾਰਾਸ਼ਟਰ', 'ਰਾਜਸਥਾਨ', 'ਪੰਜਾਬ', 'ਦਿੱਲੀ'],
  raj: ['मध्य प्रदेश', 'उत्तर प्रदेश', 'बिहार', 'गुजरात', 'महाराष्ट्र', 'राजस्थान', 'पंजाब', 'दिल्ली'],
  bho: ['मध्य प्रदेश', 'उत्तर प्रदेश', 'बिहार', 'गुजरात', 'महाराष्ट्र', 'राजस्थान', 'पंजाब', 'दिल्ली'],
  bn: ['মধ্য প্রদেশ', 'উত্তর প্রদেশ', 'বিহার', 'গুজরাট', 'মহারাষ্ট্র', 'রাজস্থান', 'পাঞ্জাব', 'দিল্লি'],
  ta: ['மத்திய பிரதேசம்', 'உத்தர பிரதேசம்', 'பீகார்', 'குஜராத்', 'மகாராஷ்டிரா', 'ராஜஸ்தான்', 'பஞ்சாப்', 'டெல்லி'],
  te: ['మధ్యప్రదేశ్', 'ఉత్తర ప్రదేశ్', 'బీహార్', 'గుజరాత్', 'మహారాష్ట్ర', 'రాజస్థాన్', 'పంజాబ్', 'ఢిల్లీ']
};

const ORDER = ['Madhya Pradesh', 'Uttar Pradesh', 'Bihar', 'Gujarat', 'Maharashtra', 'Rajasthan', 'Punjab', 'Delhi'];

LANGS.forEach((lang) => {
  const file = path.join(DIR, lang + '.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  data.searchPlaceholder = PLACEHOLDER[lang];
  data.docs.income_cert = INCOME_CERT[lang];
  data.docs.bonafide = BONAFIDE[lang];
  data.states = {};
  ORDER.forEach((name, i) => { data.states[name] = STATES[lang][i]; });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  console.log(lang, 'ok');
});

/* key parity report against en */
const en = JSON.parse(fs.readFileSync(path.join(DIR, 'en.json'), 'utf8'));
const enKeys = Object.keys(en).concat(Object.keys(en.docs).map((k) => 'docs.' + k));
LANGS.forEach((lang) => {
  const d = JSON.parse(fs.readFileSync(path.join(DIR, lang + '.json'), 'utf8'));
  const keys = Object.keys(d).concat(Object.keys(d.docs).map((k) => 'docs.' + k));
  const missing = enKeys.filter((k) => keys.indexOf(k) === -1);
  console.log(lang, missing.length ? 'MISSING ' + missing.join(',') : 'parity ok');
});
