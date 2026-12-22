// Facts with their dates. Change a number here and every page follows.
export const CHECKED = '2026-12-22';

const c = (id, en, hi, te, msp, up, season, extra = {}) => ({ id, name: { en, hi, te }, msp, up, season, ...extra });
// Support prices, ₹ per quintal. Kharif 2026-27: PIB release 2260617. Rabi 2027-28: PIB release 2316941.
// ratio = tonnes of residue per tonne of crop. perAcre = starting guess in quintals, meant to be edited.
export const CROPS = [
  c('paddy', 'Paddy (common)', 'धान (सामान्य)', 'వరి (సాధారణ)', 2441, 72, 'kharif', { ratio: 1.4, perAcre: 22 }),
  c('paddyA', 'Paddy (Grade A)', 'धान (ग्रेड ए)', 'వరి (గ్రేడ్ ఎ)', 2461, 72, 'kharif'),
  c('jowar', 'Jowar (hybrid)', 'ज्वार (हाइब्रिड)', 'జొన్న (హైబ్రిడ్)', 4023, 324, 'kharif'),
  c('bajra', 'Bajra', 'बाजरा', 'సజ్జ', 2900, 125, 'kharif'),
  c('ragi', 'Ragi', 'रागी', 'రాగి', 5205, 319, 'kharif'),
  c('maize', 'Maize', 'मक्का', 'మొక్కజొన్న', 2410, 10, 'kharif', { ratio: 2.3, perAcre: 20 }),
  c('tur', 'Tur (arhar)', 'अरहर (तूर)', 'కంది', 8450, 450, 'kharif'),
  c('moong', 'Moong', 'मूंग', 'పెసర', 8780, 12, 'kharif'),
  c('urad', 'Urad', 'उड़द', 'మినుము', 8200, 400, 'kharif'),
  c('groundnut', 'Groundnut', 'मूंगफली', 'వేరుశనగ', 7517, 254, 'kharif'),
  c('sunflower', 'Sunflower seed', 'सूरजमुखी', 'పొద్దుతిరుగుడు', 8343, 622, 'kharif'),
  c('soybean', 'Soybean (yellow)', 'सोयाबीन (पीला)', 'సోయాబీన్ (పసుపు)', 5708, 380, 'kharif'),
  c('sesame', 'Sesame', 'तिल', 'నువ్వులు', 10346, 500, 'kharif'),
  c('niger', 'Niger seed', 'रामतिल', 'వెర్రి నువ్వులు', 10052, 515, 'kharif'),
  c('cotton', 'Cotton (medium staple)', 'कपास (मध्यम रेशा)', 'పత్తి (మధ్యస్థ పింజ)', 8267, 557, 'kharif'),
  c('cottonL', 'Cotton (long staple)', 'कपास (लंबा रेशा)', 'పత్తి (పొడవు పింజ)', 8667, 557, 'kharif'),
  c('wheat', 'Wheat', 'गेहूं', 'గోధుమ', 2610, 25, 'rabi', { ratio: 1.3, perAcre: 18 }),
  c('barley', 'Barley', 'जौ', 'బార్లీ', 2286, 136, 'rabi'),
  c('gram', 'Gram (chana)', 'चना', 'శనగ', 5958, 83, 'rabi'),
  c('lentil', 'Lentil (masur)', 'मसूर', 'మసూర్', 7390, 390, 'rabi'),
  c('mustard', 'Rapeseed and mustard', 'सरसों', 'ఆవాలు', 6613, 413, 'rabi'),
  c('safflower', 'Safflower', 'कुसुम', 'కుసుమ', 7215, 675, 'rabi'),
  c('tomato', 'Tomato', 'टमाटर', 'టమాటా'),
  c('onion', 'Onion', 'प्याज', 'ఉల్లి'),
  c('potato', 'Potato', 'आलू', 'బంగాళాదుంప'),
  c('soapnut', 'Soapnut (aritha)', 'रीठा (अरीठा)', 'కుంకుడు'),
  c('sugarcane', 'Sugarcane', 'गन्ना', 'చెరకు', undefined, undefined, undefined, { ratio: 0.33, perAcre: 320 }),
  c('other', 'Another crop', 'दूसरी फसल', 'వేరే పంట'),
];

export const SHARE = { tomato: 33, onion: 36, potato: 37 };

export const SOURCES = {
  rbi: ['RBI Working Paper 08/2024 on tomato, onion and potato prices', 'https://rbi.org.in/Scripts/PublicationsView.aspx?id=22723'],
  kharif: ['PIB, 13 May 2026: kharif support prices for 2026-27', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2260617'],
  rabi: ['PIB, 30 September 2026: rabi support prices for 2027-28 (copy at TNAU)', 'https://agritech.tnau.ac.in/ta/agri_info/pdf/MSP%20Rabi%202027-28%20Press%20Note.pdf'],
  loss: ['Government reply on harvest and post-harvest losses (NABCONS, 2022)', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2202875'],
  burn: ['Springer review of crop residue in India: 87 million tonnes burnt a year', 'https://link.springer.com/article/10.1007/s13593-022-00817-0'],
  burn2: ['Nature Communications, 2022: about 100 million tonnes burnt a year', 'https://link.springer.com/10.1038/s41467-022-34093-z'],
  ratio: ['Residue-to-crop ratios for rice, wheat, maize and sugarcane (PMC8498983)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8498983/table/Tab3'],
  straw: ['Government of Goa: nutrients in one tonne of paddy straw', 'https://dip.goa.gov.in/burning-crop-residues-harms-environment/'],
  facts: ['PIB agriculture factsheet, 2026: schemes and natural farming certificates', 'https://pib.gov.in/FactsheetDetails.aspx?Id=150838'],
  rush: ['Down To Earth: the rush to certify natural farmers', 'https://www.downtoearth.org.in/agriculture/the-numbers-game-rush-to-certify-indias-natural-farmers-raises-concerns'],
  jeev: ['ICAR Indian Farming: natural farming inputs', 'https://epubs.icar.org.in/index.php/IndFarm/article/download/174013/63853/503122'],
  jeev2: ['Organic Mandya: jeevamrutha preparation', 'https://www.organicmandya.com/farming/methods/jeevamrutha-preparation/'],
  soapnut: ['Study of reetha extracts: 6 to 10% saponin by weight (MDPI, 2021)', 'https://www.mdpi.com/2504-5377/5/1/7'],
  peel: ['Tribhuvan University Journal of Microbiology: 1:3:10 peel enzyme, 12 weeks, mixed results', 'https://nepjol.info/index.php/tujm/article/view/26594'],
  peel2: ['Foods, 2021: little in-depth study of peel enzyme for washing', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8622515/'],
  bleach: ['Health Canada: never mix bleach with other cleaners', 'https://recalls-rappels.canada.ca/en/alert-recall/reduce-your-risk-toxic-gases-never-mix-bleach-other-cleaning-products'],
  spray: ['GRDC spray manual: temperature and humidity', 'https://grdc.com.au/resources-and-publications/grownotes/technical-manuals/spray-application-manual/preparing-for-spraying/module-10-weather-monitoring-for-spraying-operations/10.3-temperature-and-humidity'],
  spray2: ['GRDC: practical tips for spraying', 'https://grdc.com.au/__data/assets/pdf_file/0025/618811/practical-tips-for-spraying-grdc-20250131.pdf'],
  weather: ['Weather data by Open-Meteo.com (CC BY 4.0)', 'https://open-meteo.com/'],
  thrive: ['ThriveAgric', 'https://thriveagric.com/'],
  verde: ['Verde Clean', 'https://www.verdeclean.com/'],
};

// need = the filter a card answers to. Text lives in the language files under schemes.items.
export const SCHEMES = [
  { id: 'pmkisan', need: 'income', url: 'https://pmkisan.gov.in/', src: 'https://pib.gov.in/FactsheetDetails.aspx?Id=150838' },
  { id: 'pmfby', need: 'risk', url: 'https://pmfby.gov.in/', src: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=159760&ModuleId=3&reg=3&lang=1' },
  { id: 'kcc', need: 'loan', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2238004&reg=3&lang=1', src: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2238004&reg=3&lang=1' },
  { id: 'nmnf', need: 'natural', url: 'https://naturalfarming.dac.gov.in/', src: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2244625' },
  { id: 'aif', need: 'loan', url: 'https://agriinfra.dac.gov.in/', src: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/feb/doc2025228510701.pdf' },
  { id: 'enam', need: 'sell', url: 'https://enam.gov.in/', src: 'https://pib.gov.in/FactsheetDetails.aspx?Id=150838' },
  { id: 'pmfme', need: 'food', url: 'https://pmfme.mofpi.gov.in/', src: 'https://www.etvbharat.com/en/bharat/pmfme-scheme-set-for-extension-after-hitting-2-lakh-unit-target-enn26082402796', confirm: true },
  { id: 'kusum', need: 'water', url: 'https://pmkusum.mnre.gov.in/', src: 'https://renewablewatch.in/2026/03/31/mnre-extends-timelines-for-projects-under-pm-kusum-scheme/', confirm: true },
];
