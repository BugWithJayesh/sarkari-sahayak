/* Adds the extra services (marriage, death, scholarship, job vacancy,
   pension, ration card) to data/services.json and writes their translated
   text into every data/lang/<code>.json, so the Tamil voice never reads a
   Hindi sentence.
   Run: node tools/add-extra.js      (safe to run again, it replaces its own rows) */

'use strict';

const fs = require('fs');
const path = require('path');
const meta = require('./extra/meta');

const LANGS = Object.assign({},
  require('./extra/langs-en-gu'),
  require('./extra/langs-mr-bn'),
  require('./extra/langs-pa-raj'),
  require('./extra/langs-bho-ta'),
  require('./extra/langs-te'));

const ROOT = path.join(__dirname, '..');

/* the same eight states as tools/gen-services.js */
const STATES = [
  { name: 'Madhya Pradesh', portal: 'https://mpedistrict.gov.in/', portalName: 'MP e-District (Lok Seva Guarantee)' },
  { name: 'Uttar Pradesh', portal: 'https://edistrict.up.gov.in/', portalName: 'UP e-District' },
  { name: 'Gujarat', portal: 'https://www.digitalgujarat.gov.in/', portalName: 'Digital Gujarat' },
  { name: 'Maharashtra', portal: 'https://aaplesarkar.mahaonline.gov.in/', portalName: 'Aaple Sarkar' },
  { name: 'Rajasthan', portal: 'https://sso.rajasthan.gov.in/', portalName: 'SSO Rajasthan / e-Mitra' },
  { name: 'Punjab', portal: 'https://esewa.punjab.gov.in/', portalName: 'eSewa Punjab' },
  { name: 'Bihar', portal: 'https://serviceonline.bihar.gov.in/', portalName: 'Bihar ServicePlus' },
  { name: 'Delhi', portal: 'https://edistrict.delhigovt.nic.in/', portalName: 'Delhi e-District' }
];

/* Hindi text of the new services, used for services.json and data/lang/hi.json */
const HI = {
  serviceNames: {},
  docs: meta.HI_DOCS,
  nationalDiff: meta.HI_NATIONAL.nationalDiff,
  nationalOffline: meta.HI_NATIONAL.nationalOffline,
  nationalStatus: meta.HI_NATIONAL.nationalStatus,
  services: {}
};
meta.ORDER.forEach((type) => {
  const t = meta.TYPES[type];
  HI.serviceNames[type] = t.hiName;
  HI.services[type] = { whatIs: t.whatIs, whoCan: t.whoCan, steps: t.steps.slice(), tips: t.tips.slice() };
});
LANGS.hi = HI;

function apply() {
  const svcPath = path.join(ROOT, 'data', 'services.json');
  const list = JSON.parse(fs.readFileSync(svcPath, 'utf8'))
    .filter((svc) => meta.ORDER.indexOf(svc.type) === -1);

  STATES.forEach((state) => {
    const base = list.find((svc) => svc.state === state.name) || {};
    meta.ORDER.forEach((type) => {
      const t = meta.TYPES[type];
      const portalName = t.national ? t.portalName : state.portalName;
      const portalUrl = t.national ? t.officialUrl : state.portal;
      const fillText = (line) => String(line)
        .split('{portal}').join(portalName)
        .split('{portalUrl}').join(portalUrl)
        .split('{officialUrl}').join(t.officialUrl || portalUrl);

      list.push({
        id: type + '_' + state.name.toLowerCase().replace(/[^a-z]+/g, '_'),
        type: type,
        state: state.name,
        name: t.name,
        aliases: [t.name.toLowerCase(), t.hiName],
        portalName: portalName,
        portalUrl: portalUrl,
        officialUrl: t.national ? t.officialUrl : state.portal,
        office: t.office,
        whatIs: t.whatIs,
        whoCan: t.whoCan,
        documents: t.docs.slice(),
        steps: t.steps.map(fillText),
        feeMin: t.fee[0],
        feeMax: t.fee[1],
        timeDays: t.time,
        stateDiff: t.national ? meta.HI_NATIONAL.nationalDiff : base.stateDiff,
        offline: t.national ? meta.HI_NATIONAL.nationalOffline : base.offline,
        rejection: t.rejection,
        tips: t.tips,
        status: t.national ? meta.HI_NATIONAL.nationalStatus : base.status,
        trouble: t.trouble,
        national: !!t.national
      });
    });
  });

  fs.writeFileSync(svcPath, JSON.stringify(list, null, 2) + '\n');

  Object.keys(LANGS).forEach((code) => {
    const file = path.join(ROOT, 'data', 'lang', code + '.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const add = LANGS[code];

    data.serviceNames = data.serviceNames || {};
    meta.ORDER.forEach((type) => {
      if (add.serviceNames && add.serviceNames[type]) data.serviceNames[type] = add.serviceNames[type];
    });

    data.docs = data.docs || {};
    meta.NEW_DOCS.forEach((code2) => {
      if (add.docs && add.docs[code2]) data.docs[code2] = add.docs[code2];
    });

    if (add.nationalDiff) data.nationalDiff = add.nationalDiff;
    if (add.nationalOffline) data.nationalOffline = add.nationalOffline;
    if (add.nationalStatus) data.nationalStatus = add.nationalStatus;

    data.services = data.services || {};
    meta.ORDER.forEach((type) => {
      if (add.services && add.services[type]) data.services[type] = add.services[type];
    });

    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  });

  console.log('added', meta.ORDER.length * STATES.length, 'service rows;',
    'languages:', Object.keys(LANGS).length, '->', Object.keys(LANGS).join(','));
}

module.exports = { apply };
if (require.main === module) apply();
