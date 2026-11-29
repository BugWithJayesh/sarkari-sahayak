/* Extra-service text: English and Gujarati. */
'use strict';

module.exports = {
  en: {
    serviceNames: {
      marriage: 'Marriage Certificate',
      death: 'Death Certificate',
      scholarship: 'Scholarship',
      job: 'Government Job Vacancy',
      pension: 'Old Age / Widow Pension',
      ration: 'Ration Card'
    },
    docs: {
      witness_aadhaar: 'Aadhaar or ID of two witnesses',
      death_slip: 'Hospital death slip or medical certificate',
      deceased_aadhaar: 'Aadhaar card of the deceased',
      cremation_proof: 'Cremation or burial paper',
      marksheet: 'Marksheet of the last exam passed',
      resume: 'Bio-data (resume) and photo',
      death_cert: 'Death certificate of husband or wife (for widow pension)'
    },
    nationalDiff: 'This service runs on the same government website all over India. Your state portal may also have information, but apply only on the official website.',
    nationalOffline: 'If the portal does not open, visit a nearby CSC, Lok Seva Kendra, e-Mitra or employment office. They can fill the online form and give you a receipt.',
    nationalStatus: 'Enter the application number on the official website to see the status. Keep the receipt and the application number safe.',
    services: {
      marriage: {
        whatIs: 'A marriage certificate proves that your marriage is recorded in the government register. It is legal proof of the husband-wife relation and is asked for in passport, visa, bank, insurance and property work.',
        whoCan: 'The couple whose marriage took place in that state, or a close relative. The sooner the marriage is registered after the wedding, the easier it is.',
        steps: [
          'Open the state portal — {portalUrl}',
          'Fill the marriage registration form with the groom, bride and two witnesses',
          'Upload Aadhaar, photo, age proof, address proof and the wedding card or photo',
          'Pay the fee, take an appointment and both of you must visit the registrar office with the witnesses'
        ],
        tips: [
          'The groom must be 21 and the bride 18 or older — carry age proof.',
          'Keep the wedding card, photo and both witnesses Aadhaar ready; the certificate is issued only when the witnesses come in person.'
        ]
      },
      death: {
        whatIs: 'A death certificate records when, where and why a person died. It is needed for insurance, pension, transferring property and bank work.',
        whoCan: 'Any family member of the deceased, a close relative or the hospital. Registration within 21 days of death is free and simple.',
        steps: [
          'Open the state portal — {portalUrl}',
          'Fill the death registration form with the name, date and place of death',
          'Upload the hospital death slip or cremation paper, the deceased Aadhaar and the applicant Aadhaar',
          'Pay the fee (after 21 days), note the application number and download the certificate'
        ],
        tips: [
          'Registration is free within 21 days of death; later it needs a fee and an affidavit.',
          'Match the name and date on the death slip with the Aadhaar — one letter of difference stops the form.'
        ]
      },
      scholarship: {
        whatIs: 'A scholarship makes the government pay for your studies — fees, books and living money come straight into your bank account. School and college students apply online every year.',
        whoCan: 'A student of that state whose caste, income or course fits the scholarship rules. Usually the family income must be below two and a half lakh rupees a year.',
        steps: [
          'Open the National Scholarship Portal — {officialUrl}',
          'Register, then verify the OTP sent to your Aadhaar-linked mobile',
          'Choose the scholarship and fill your course, school or college and bank details',
          'Upload income certificate, caste certificate, marksheet, bonafide and bank passbook',
          'Submit the form, get it verified by the school or college and keep checking the status'
        ],
        tips: [
          'The bank account must be in your own name and linked to Aadhaar, or the money is returned.',
          'Use an income certificate of the current financial year; an old one is rejected.',
          'Finish the college verification before the last date.'
        ]
      },
      job: {
        whatIs: 'A government job vacancy notice tells you which post is empty, what qualification is needed and the last date to apply. The correct notice is found only on an official website.',
        whoCan: 'Anyone whose education and age fit that post. Every recruitment has its own qualification, age limit and fee, so read the notice carefully.',
        steps: [
          'Open the National Career Service portal — {officialUrl}',
          'Choose your state, education and post to see the list of vacancies',
          'Read the full official notice of the recruitment you want to apply for',
          'Fill the online form and upload photo, signature, marksheet and certificates',
          'Pay the fee, save the application number and watch the status for the admit card'
        ],
        tips: [
          'Apply only on an official website; never pay an agent or a private site.',
          'Upload the photo and signature in the exact size the notice asks for.',
          'Check the qualification and age cut-off date before filling the form — the fee is not refunded.'
        ]
      },
      pension: {
        whatIs: 'A pension is money the government pays every month to the elderly, widows and disabled people. The money comes straight into the bank account.',
        whoCan: 'A resident of that state whose age, income or condition fits the scheme rules. Usually above 60 years and with family income below the fixed limit.',
        steps: [
          'Open the state portal — {portalUrl}',
          'Choose the pension scheme — old age, widow or disability pension',
          'Upload Aadhaar, bank passbook, age proof and income proof',
          'Submit the form and get verification done by the gram panchayat or ward',
          'After approval the money comes every month; check the status on the portal'
        ],
        tips: [
          'The bank account must be active and linked to Aadhaar, or the pension gets stuck.',
          'Use this year income certificate and match the name spelling in the passbook with Aadhaar.'
        ]
      },
      ration: {
        whatIs: 'A ration card gives you cheap grain and is also official proof of your family address and income. A new card, adding a name or changing the address all happen through it.',
        whoCan: 'A family of that state that does not already have a ration card. One family gets only one card, not two.',
        steps: [
          'Open the state portal — {portalUrl}',
          'Choose the new ration card or correction form',
          'Fill in every family member, Aadhaar and address proof',
          'Submit the form and get verification done at the ration shop or food department',
          'After approval download the card or collect it from the ration shop'
        ],
        tips: [
          'Add the Aadhaar of every family member; adding a left-out member later is difficult.',
          'If you already have a card, do not apply for a new one — fill the correction form.'
        ]
      }
    }
  },

  gu: {
    serviceNames: {
      marriage: 'લગ્ન પ્રમાણપત્ર',
      death: 'મૃત્યુ પ્રમાણપત્ર',
      scholarship: 'છાત્રવૃત્તિ',
      job: 'સરકારી નોકરી ભરતી',
      pension: 'પેન્શન (વૃદ્ધાવસ્થા / વિધવા)',
      ration: 'રાશન કાર્ડ'
    },
    docs: {
      witness_aadhaar: 'બે સાક્ષીઓનો આધાર કે ઓળખપત્ર',
      death_slip: 'હોસ્પિટલની મૃત્યુ પરચી કે મેડિકલ પ્રમાણપત્ર',
      deceased_aadhaar: 'મૃતકનું આધાર કાર્ડ',
      cremation_proof: 'સ્મશાન કે દફનનો કાગળ',
      marksheet: 'છેલ્લી પરીક્ષાની માર્કશીટ',
      resume: 'બાયોડેટા (રિઝ્યુમ) અને ફોટો',
      death_cert: 'પતિ કે પત્નીનું મૃત્યુ પ્રમાણપત્ર (વિધવા પેન્શન માટે)'
    },
    nationalDiff: 'આ સેવા આખા ભારતમાં એક જ સરકારી વેબસાઇટ પરથી થાય છે. રાજ્યના પોર્ટલ પર પણ માહિતી મળી શકે, પણ અરજી ફક્ત સરકારી વેબસાઇટ પર જ કરો.',
    nationalOffline: 'પોર્ટલ ન ચાલે તો નજીકના સીએસસી, જન સેવા કેન્દ્ર, ઈ-મિત્ર કે રોજગાર કચેરીએ જાઓ. ત્યાંથી પણ ઓનલાઇન અરજી થાય છે અને રસીદ મળે છે.',
    nationalStatus: 'સત્તાવાર વેબસાઇટ પર અરજી નંબર નાખીને સ્થિતિ જુઓ. રસીદ અને અરજી નંબર સાચવી રાખો.',
    services: {
      marriage: {
        whatIs: 'લગ્ન પ્રમાણપત્ર બતાવે છે કે તમારા લગ્ન સરકારી રજિસ્ટરમાં નોંધાયેલા છે. પતિ-પત્નીના સંબંધનો આ કાયદેસર પુરાવો છે અને પાસપોર્ટ, વિઝા, બેંક, વીમો અને મિલકતના કામમાં માંગવામાં આવે છે.',
        whoCan: 'જે દંપતીના લગ્ન તે રાજ્યમાં થયા હોય, અથવા તેમનો નજીકનો સગો. લગ્ન પછી જેટલું વહેલું રજિસ્ટ્રેશન કરાવો તેટલું સરળ રહે છે.',
        steps: [
          'રાજ્યનું પોર્ટલ ખોલો — {portalUrl}',
          'લગ્ન રજિસ્ટ્રેશનનું ફોર્મ ભરો — વર, કન્યા અને બે સાક્ષીઓની માહિતી',
          'આધાર, ફોટો, ઉંમરનો પુરાવો, સરનામાનો પુરાવો અને લગ્નનું કાર્ડ કે ફોટો અપલોડ કરો',
          'ફી ભરો, એપોઇન્ટમેન્ટની તારીખ લો અને બંનેને સાક્ષીઓ સાથે રજિસ્ટ્રાર કચેરીએ જવું પડશે'
        ],
        tips: [
          'વરની ઉંમર 21 અને કન્યાની 18 વર્ષથી વધુ હોવી જોઈએ, ઉંમરનો પુરાવો સાથે લો.',
          'લગ્નનું કાર્ડ, ફોટો અને બંને સાક્ષીઓનો આધાર સાથે રાખો; સાક્ષી જાતે આવે ત્યારે જ પ્રમાણપત્ર બને છે.'
        ]
      },
      death: {
        whatIs: 'મૃત્યુ પ્રમાણપત્ર બતાવે છે કે વ્યક્તિનું મૃત્યુ ક્યારે, ક્યાં અને કયા કારણથી થયું. વીમો, પેન્શન, મિલકતનું નામ બદલવું અને બેંકના કામમાં આ જરૂરી છે.',
        whoCan: 'મૃતકના પરિવારનો કોઈ સભ્ય, નજીકનો સગો અથવા હોસ્પિટલ. મૃત્યુના 21 દિવસમાં રજિસ્ટ્રેશન મફત અને સરળ હોય છે.',
        steps: [
          'રાજ્યનું પોર્ટલ ખોલો — {portalUrl}',
          'મૃત્યુ રજિસ્ટ્રેશનનું ફોર્મ ભરો — મૃતકનું નામ, મૃત્યુની તારીખ અને જગ્યા',
          'હોસ્પિટલની મૃત્યુ પરચી કે સ્મશાનનો કાગળ, મૃતકનો આધાર અને અરજદારનો આધાર અપલોડ કરો',
          'ફી (21 દિવસ પછી) ભરો, અરજી નંબર લખો અને પ્રમાણપત્ર ડાઉનલોડ કરો'
        ],
        tips: [
          'મૃત્યુના 21 દિવસમાં રજિસ્ટ્રેશન મફત છે, મોડું થાય તો ફી અને સોગંદનામું લાગે છે.',
          'મૃત્યુ પરચીનું નામ અને તારીખ આધાર સાથે મેળવો, એક અક્ષરનો ફરક ફોર્મ રોકી દે છે.'
        ]
      },
      scholarship: {
        whatIs: 'છાત્રવૃત્તિથી અભ્યાસનો ખર્ચ સરકાર ઉપાડે છે — ફી, પુસ્તકો અને રહેવાના પૈસા સીધા બેંક ખાતામાં આવે છે. શાળા-કોલેજના વિદ્યાર્થી દર વર્ષે ઓનલાઇન અરજી કરે છે.',
        whoCan: 'તે રાજ્યનો વિદ્યાર્થી જેની જાતિ, આવક કે અભ્યાસ છાત્રવૃત્તિની શરતોમાં આવે. સામાન્ય રીતે પરિવારની વાર્ષિક આવક અઢી લાખ રૂપિયાથી ઓછી હોવી જોઈએ.',
        steps: [
          'રાષ્ટ્રીય છાત્રવૃત્તિ પોર્ટલ ખોલો — {officialUrl}',
          'નવું રજિસ્ટ્રેશન કરો, આધાર અને મોબાઇલથી ઓટીપી ચકાસો',
          'છાત્રવૃત્તિ પસંદ કરો અને અભ્યાસ, શાળા-કોલેજ તથા બેંકની માહિતી ભરો',
          'આવક પ્રમાણપત્ર, જાતિ પ્રમાણપત્ર, માર્કશીટ, બોનાફાઇડ અને બેંક પાસબુક અપલોડ કરો',
          'ફોર્મ જમા કરો, શાળા-કોલેજ પાસે ચકાસણી કરાવો અને સ્થિતિ જોતા રહો'
        ],
        tips: [
          'બેંક ખાતું તમારા નામે અને આધાર સાથે જોડાયેલું હોવું જોઈએ, નહીં તો પૈસા પાછા આવી જાય છે.',
          'ચાલુ નાણાકીય વર્ષનું આવક પ્રમાણપત્ર લગાવો, જૂનું પ્રમાણપત્ર રદ થાય છે.',
          'અરજીની છેલ્લી તારીખ પહેલાં કોલેજ ચકાસણી કરાવી લો.'
        ]
      },
      job: {
        whatIs: 'સરકારી નોકરીની ભરતીની જાહેરાત બતાવે છે કે કઈ જગ્યા ખાલી છે, કઈ લાયકાત જોઈએ અને ક્યાં સુધી અરજી કરવાની છે. સાચી માહિતી ફક્ત સરકારી વેબસાઇટ પર મળે છે.',
        whoCan: 'જેનો અભ્યાસ અને ઉંમર તે જગ્યાની શરતો સાથે મળે. દરેક ભરતીમાં લાયકાત, ઉંમર અને ફી અલગ હોય છે, જાહેરાત ધ્યાનથી વાંચો.',
        steps: [
          'રાષ્ટ્રીય કારકિર્દી સેવા પોર્ટલ ખોલો — {officialUrl}',
          'તમારું રાજ્ય, અભ્યાસ અને પદ પસંદ કરીને ખાલી જગ્યાઓની યાદી જુઓ',
          'જે ભરતીમાં અરજી કરવી છે તેની સત્તાવાર જાહેરાત પૂરી વાંચો',
          'ઓનલાઇન ફોર્મ ભરો, ફોટો, સહી, માર્કશીટ અને પ્રમાણપત્રો અપલોડ કરો',
          'ફી ભરો, અરજી નંબર સાચવો અને પ્રવેશપત્ર માટે સ્થિતિ જુઓ'
        ],
        tips: [
          'ફક્ત સરકારી વેબસાઇટ પર અરજી કરો, એજન્ટ કે ખાનગી સાઇટને પૈસા ન આપો.',
          'ફોટો અને સહી જાહેરાતમાં લખેલા માપમાં જ અપલોડ કરો.',
          'ફોર્મ ભરતા પહેલાં લાયકાત અને ઉંમરની તારીખ મેળવો, ફી પાછી મળતી નથી.'
        ]
      },
      pension: {
        whatIs: 'પેન્શન એ સરકાર તરફથી દર મહિને મળતા પૈસા છે — વૃદ્ધ, વિધવા અને દિવ્યાંગ લોકો માટે. પૈસા સીધા બેંક ખાતામાં આવે છે.',
        whoCan: 'તે રાજ્યનો રહેવાસી જેની ઉંમર, આવક કે પરિસ્થિતિ યોજનાની શરતો સાથે મળે. સામાન્ય રીતે 60 વર્ષથી વધુ ઉંમર અને પરિવારની આવક નિશ્ચિત મર્યાદાથી ઓછી હોવી જોઈએ.',
        steps: [
          'રાજ્યનું પોર્ટલ ખોલો — {portalUrl}',
          'પેન્શન યોજના પસંદ કરો — વૃદ્ધાવસ્થા, વિધવા કે દિવ્યાંગ પેન્શન',
          'આધાર, બેંક પાસબુક, ઉંમરનો પુરાવો અને આવકનો પુરાવો અપલોડ કરો',
          'ફોર્મ જમા કરો અને ગ્રામ પંચાયત કે વોર્ડ પાસે ચકાસણી કરાવો',
          'મંજૂરી પછી દર મહિને પૈસા બેંક ખાતામાં આવે છે, સ્થિતિ પોર્ટલ પર જુઓ'
        ],
        tips: [
          'બેંક ખાતું આધાર સાથે જોડાયેલું અને ચાલુ હોવું જોઈએ, નહીં તો પેન્શન અટકે છે.',
          'ચાલુ વર્ષનું આવક પ્રમાણપત્ર લગાવો અને પાસબુકમાં નામની જોડણી આધાર સાથે મેળવો.'
        ]
      },
      ration: {
        whatIs: 'રાશન કાર્ડથી સસ્તું અનાજ મળે છે અને તે પરિવારના સરનામા તથા આવકનો સરકારી પુરાવો પણ છે. નવું કાર્ડ, નામ ઉમેરવું કે સરનામું બદલવું આનાથી જ થાય છે.',
        whoCan: 'તે રાજ્યનો પરિવાર જેની પાસે પહેલેથી રાશન કાર્ડ ન હોય. એક પરિવારને એક જ કાર્ડ બને છે, બે જગ્યાએથી નહીં.',
        steps: [
          'રાજ્યનું પોર્ટલ ખોલો — {portalUrl}',
          'નવું રાશન કાર્ડ કે સુધારાનું ફોર્મ પસંદ કરો',
          'પરિવારના બધા સભ્યોની માહિતી, આધાર અને સરનામાનો પુરાવો ભરો',
          'ફોર્મ જમા કરો અને રાશન દુકાન કે ખાદ્ય વિભાગ પાસે ચકાસણી કરાવો',
          'મંજૂરી પછી કાર્ડ ડાઉનલોડ કરો અથવા રાશન દુકાનમાંથી લો'
        ],
        tips: [
          'પરિવારના બધા સભ્યોનો આધાર ઉમેરો, છૂટી ગયેલા સભ્યને પછી ઉમેરવો મુશ્કેલ હોય છે.',
          'પહેલેથી કાર્ડ હોય તો નવું ન કરાવો, સુધારાનું ફોર્મ ભરો.'
        ]
      }
    }
  }
};
