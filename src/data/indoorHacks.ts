import { IndoorHack } from '../types';

export const INDOOR_HACKS: IndoorHack[] = [
  {
    id: 'vent-timing-1',
    category: 'ventilation',
    title: 'Ventilate According to Local Conditions',
    titleHi: 'स्थानीय स्थिति के अनुसार वेंटिलेशन करें',
    description:
      'Outdoor pollution changes over time. Check current local air-quality information before opening windows; no fixed time is guaranteed to have cleaner air.',
    descriptionHi:
      'बाहरी प्रदूषण समय के साथ बदलता है। खिड़कियां खोलने से पहले स्थानीय वायु गुणवत्ता देखें; कोई तय समय हमेशा साफ हवा की गारंटी नहीं देता।',
    actionableSteps: [
      'Use current local AQI and public-health guidance to decide when to ventilate.',
      'Use an exhaust fan vented outdoors while cooking.',
      'Do not block ventilation required by fuel-burning appliances.',
    ],
    actionableStepsHi: [
      'वेंटिलेशन का समय तय करने के लिए स्थानीय AQI और स्वास्थ्य सलाह देखें।',
      'खाना बनाते समय बाहर निकास वाला एग्जॉस्ट पंखा चलाएं।',
      'ईंधन जलाने वाले उपकरणों के लिए जरूरी वेंटिलेशन बंद न करें।',
    ],
    scientificSource: 'Current local AQI and public-health guidance',
    isChecklistItem: true,
  },
  {
    id: 'vent-exhaust-2',
    category: 'ventilation',
    title: 'Ventilate the Kitchen While Cooking',
    titleHi: 'खाना बनाते समय किचन एग्जॉस्ट पहले चालू करें',
    description:
      'Cooking can release particles and gases indoors. An exhaust fan vented outdoors can help remove cooking emissions.',
    descriptionHi:
      'खाना पकाने से घर के भीतर कण और गैसें निकल सकती हैं। बाहर की ओर निकास वाला एग्जॉस्ट इन्हें हटाने में मदद कर सकता है।',
    actionableSteps: [
      'Use a kitchen exhaust fan vented outdoors while cooking.',
      'Follow the fan and cooking-appliance instructions.',
      'Reduce smoke by avoiding unattended or overheated cooking.',
    ],
    actionableStepsHi: [
      'खाना बनाते समय बाहर निकास वाला किचन एग्जॉस्ट चलाएं।',
      'पंखे और खाना पकाने वाले उपकरण के निर्देशों का पालन करें।',
      'खाना बिना निगरानी के या जरूरत से ज्यादा गर्म करने से बचें।',
    ],
    scientificSource: 'WHO Guidelines for Indoor Air Quality & ICMR',
    isChecklistItem: true,
  },
  {
    id: 'purifier-hepa-1',
    category: 'purifier',
    title: 'Use an Air Cleaner as Directed',
    titleHi: 'एयर क्लीनर का निर्देशानुसार उपयोग करें',
    description:
      'Particle removal depends on the cleaner, room size, filter condition, and air entering the room. A cleaner cannot guarantee a particular indoor air level.',
    descriptionHi:
      'कणों को हटाने की क्षमता मशीन, कमरे के आकार, फिल्टर और बाहर से आने वाली हवा पर निर्भर करती है। कोई मशीन घर के अंदर के स्तर की गारंटी नहीं देती।',
    actionableSteps: [
      'Choose a cleaner rated for the room and follow the manufacturer’s placement guidance.',
      'Keep air inlets and outlets clear.',
      'Use operating modes and schedules according to the manufacturer’s instructions.',
    ],
    actionableStepsHi: [
      'कमरे के अनुकूल मशीन चुनें और रखने के लिए निर्माता के निर्देश मानें।',
      'हवा के इनलेट और आउटलेट को खुला रखें।',
      'मोड और समय के लिए निर्माता के निर्देशों का पालन करें।',
    ],
    scientificSource: 'US EPA: Air Cleaners and Air Filters in the Home',
    isChecklistItem: true,
  },
  {
    id: 'purifier-filter-maintenance',
    category: 'purifier',
    title: 'Pre-Filter Vacuuming & Filter Schedule',
    titleHi: 'प्री-फिल्टर की सफाई और मुख्य HEPA की जांच',
    description:
      'Dust buildup can reduce airflow. Cleaning and replacement schedules vary by device and filter type.',
    descriptionHi:
      'धूल जमने से हवा का प्रवाह कम हो सकता है। सफाई और बदलने का समय मशीन और फिल्टर के प्रकार पर निर्भर करता है।',
    actionableSteps: [
      'Clean washable pre-filters and replace filters on the schedule in the device instructions.',
      'Do not wash a filter unless its manufacturer says it is washable.',
      'Replace damaged filters and follow the manufacturer’s replacement guidance.',
    ],
    actionableStepsHi: [
      'धोने योग्य प्री-फिल्टर को निर्देशों के अनुसार साफ करें और फिल्टर तय समय पर बदलें।',
      'किसी फिल्टर को तभी धोएं जब निर्माता ने इसे धोने योग्य बताया हो।',
      'खराब फिल्टर बदलें और निर्माता की सलाह मानें।',
    ],
    scientificSource: 'Manufacturer CADR Standards & EPA Indoor Air Division',
    isChecklistItem: true,
  },
  {
    id: 'source-incense-ban',
    category: 'source_control',
    title: 'Zero Agarbatti & Mosquito Coils Indoors',
    titleHi: 'अगरबत्ती, धूप और मच्छर अगरबत्ती पूरी तरह बंद करें',
    description:
      'Burning incense and mosquito coils indoors can add particles and other pollutants to indoor air.',
    descriptionHi: 'घर के भीतर अगरबत्ती और मच्छर कॉइल जलाने से हवा में कण और अन्य प्रदूषक बढ़ सकते हैं।',
    actionableSteps: [
      'Avoid burning incense or coils indoors when possible.',
      'Consider non-combustion alternatives such as an LED lamp or mosquito net.',
      'Follow product safety instructions for any alternative pest-control product.',
    ],
    actionableStepsHi: [
      'संभव हो तो घर के भीतर अगरबत्ती या कॉइल जलाने से बचें।',
      'LED दीये या मच्छरदानी जैसे बिना धुएं वाले विकल्पों पर विचार करें।',
      'किसी भी कीट-नियंत्रण उत्पाद के सुरक्षा निर्देशों का पालन करें।',
    ],
    scientificSource: 'ICMR (Indian Council of Medical Research) Health Advisory',
    isChecklistItem: true,
  },
  {
    id: 'source-wet-mopping',
    category: 'source_control',
    title: 'Wet Mopping Instead of Dry Sweeping (Jhadu)',
    titleHi: 'सूखे झाड़ू के बदले गीला पोछा (डस्ट रिसस्पेंशन से बचाव)',
    description:
      'Dry sweeping can stir up settled dust. Damp cleaning or a suitable vacuum can reduce dust being stirred into the air.',
    descriptionHi:
      'सूखा झाड़ू जमी हुई धूल को हवा में उड़ा सकता है। गीली सफाई या उपयुक्त वैक्यूम से धूल उड़ना कम हो सकता है।',
    actionableSteps: [
      'Use a vacuum with effective filtration if available, or damp-clean floors.',
      'Damp-wipe surfaces with a moist cloth rather than dry dusting.',
      'Keep the entry clean and remove shoes indoors where practical.',
    ],
    actionableStepsHi: [
      'सूखे झाड़ू के बजाय गीले माइक्रोफाइबर पोछे का प्रयोग करें।',
      'मेज, पंखे और अलमारी को गीले कपड़े से पोंछें ताकि धूल न उड़े।',
      'प्रवेश स्थान साफ रखें और जहां व्यावहारिक हो घर के भीतर जूते उतारें।',
    ],
    scientificSource: 'CDC Clean Air & Indoor Hygiene Guidelines',
    isChecklistItem: true,
  },
  {
    id: 'sealing-doors-windows',
    category: 'sealing',
    title: 'Weatherstrip Gaps in Doors and Windows',
    titleHi: 'दरवाजों और खिड़कियों के गैप सील करें (वेदरस्ट्रिप टेप)',
    description:
      'Weatherstripping can reduce uncontrolled drafts, but homes still need ventilation for indoor air quality and fuel-burning appliances.',
    descriptionHi:
      'वेदरस्ट्रिपिंग से अनियंत्रित हवा का आना कम हो सकता है, लेकिन घरों में हवा की गुणवत्ता और ईंधन वाले उपकरणों के लिए वेंटिलेशन जरूरी है।',
    actionableSteps: [
      'Install silicone or foam draft stoppers at the bottom of main entrance and balcony doors.',
      'Apply self-adhesive rubber foam weatherstripping tape on sliding window seams.',
      'Do not seal or cover vents required for safe appliance operation.',
    ],
    actionableStepsHi: [
      'मुख्य दरवाजे के नीचे फोम या सिलिकॉन डोर ड्राफ्ट गार्ड लगाएं।',
      'खिड़कियों के जोड़ों पर फोम वेदरस्ट्रिपिंग टेप चिपकाएं।',
      'सुरक्षित उपकरण संचालन के लिए जरूरी वेंट को बंद या ढकें नहीं।',
    ],
    scientificSource: 'General home weatherization guidance',
    isChecklistItem: true,
  },
  {
    id: 'myth-plants-clean-air',
    category: 'myths',
    title: 'Myth: Indoor Houseplants Purify Smog & PM2.5',
    titleHi: 'भ्रम: मनी प्लांट या स्नेक प्लांट घर का स्मॉग पूरी तरह साफ कर देते हैं',
    description:
      'Houseplants are not a reliable substitute for a properly sized air cleaner for reducing airborne particles.',
    descriptionHi:
      'हवा में मौजूद कणों को कम करने के लिए घर के पौधे उचित आकार के एयर क्लीनर का भरोसेमंद विकल्प नहीं हैं।',
    actionableSteps: [
      'Keep plants for aesthetic and psychological wellness, but do not rely on them as an air filter.',
      'Avoid overwatering and address visible mold using appropriate household guidance.',
    ],
    actionableStepsHi: [
      'पौधों को हरियाली और मानसिक शांति के लिए रखें, लेकिन स्मॉग से बचाव का मुख्य साधन न समझें।',
      'गमलों में जरूरत से ज्यादा पानी न दें और दिखाई देने वाली फफूंद के लिए उचित सलाह लें।',
    ],
    scientificSource:
      'Journal of Exposure Science & Environmental Epidemiology (Drexel University, 2019)',
    isChecklistItem: false,
    mythVerdict: 'BUSTED',
  },
  {
    id: 'myth-cloth-mask-sufficient',
    category: 'myths',
    title: 'Myth: Simple Cloth Masks or Dupattas Protect from Smog',
    titleHi: 'भ्रम: सूती कपड़ा, गमछा या रुमाल स्मॉग से फेफड़ों को बचा लेता है',
    description:
      'Cloth coverings vary in material and fit and may not provide the particle filtration or face seal of a certified respirator.',
    descriptionHi:
      'कपड़े के कवर का पदार्थ और फिट अलग-अलग होता है; यह प्रमाणित रेस्पिरेटर जैसी कण-फिल्ट्रेशन या फेस-सील नहीं दे सकता।',
    actionableSteps: [
      'For particulate protection, consider a certified respirator that fits the wearer.',
      'Follow product instructions and check for gaps around the nose and cheeks.',
      'Ask a clinician about appropriate use for children or people with health conditions.',
    ],
    actionableStepsHi: [
      'कणों से बचाव के लिए पहनने वाले को फिट होने वाले प्रमाणित रेस्पिरेटर पर विचार करें।',
      'उत्पाद के निर्देश मानें और नाक व गालों के पास गैप जांचें।',
      'बच्चों या स्वास्थ्य समस्या वाले लोगों के लिए चिकित्सक से उपयोग की सलाह लें।',
    ],
    scientificSource: 'Respirator product instructions and local public-health guidance',
    isChecklistItem: false,
    mythVerdict: 'BUSTED',
  },
  {
    id: 'myth-ionizers-safe',
    category: 'myths',
    title: 'Myth: Ionizing & Ozone Air Purifiers are Superior',
    titleHi: 'भ्रम: आयोनाइजर और ओजोन छोड़ने वाले प्यूरीफायर ज्यादा अच्छे होते हैं',
    description:
      'Some air-cleaning devices can emit ozone, which can irritate the lungs. Emissions depend on the device.',
    descriptionHi:
      'कुछ एयर-क्लीनिंग उपकरण ओजोन छोड़ सकते हैं, जो फेफड़ों में जलन पैदा कर सकती है। उत्सर्जन उपकरण पर निर्भर करता है।',
    actionableSteps: [
      'Check independent safety certifications and manufacturer information before buying.',
      'Avoid devices that intentionally generate ozone for occupied indoor spaces.',
    ],
    actionableStepsHi: [
      'खरीदने से पहले स्वतंत्र सुरक्षा प्रमाणन और निर्माता की जानकारी जांचें।',
      'रहने की जगह के लिए जानबूझकर ओजोन बनाने वाले उपकरणों से बचें।',
    ],
    scientificSource: 'California Air Resources Board (CARB) & EPA Warnings',
    isChecklistItem: false,
    mythVerdict: 'BUSTED',
  },
  {
    id: 'diy-corsi-rosenthal',
    category: 'diy',
    title: 'DIY Corsi-Rosenthal Box Air Cleaner',
    titleHi: 'DIY Corsi-Rosenthal बॉक्स एयर क्लीनर',
    description:
      'A box-fan and filter design may reduce particles, but performance, cost, noise, and electrical safety depend on the fan, filters, and assembly.',
    descriptionHi:
      'बॉक्स फैन और फिल्टर का डिजाइन कण कम कर सकता है, लेकिन क्षमता, लागत, शोर और विद्युत सुरक्षा उपकरण और जोड़ने के तरीके पर निर्भर करती है।',
    actionableSteps: [
      'Use a fan and filters compatible with a published design; do not obstruct the fan intake or outlet.',
      'Follow the fan maker’s instructions and use only undamaged electrical equipment.',
      'Keep the unit away from water and stop using it if it overheats, vibrates unusually, or smells burnt.',
      'A DIY cleaner is not a substitute for required ventilation or professional medical advice.',
    ],
    actionableStepsHi: [
      'प्रकाशित डिजाइन के अनुकूल पंखा और फिल्टर चुनें; पंखे के इनलेट या आउटलेट को न रोकें।',
      'पंखे के निर्देश मानें और केवल सही विद्युत उपकरण उपयोग करें।',
      'यूनिट को पानी से दूर रखें; गर्म होने, असामान्य कंपन या जलने की गंध पर उपयोग रोकें।',
      'DIY क्लीनर जरूरी वेंटिलेशन या चिकित्सकीय सलाह का विकल्प नहीं है।',
    ],
    scientificSource: 'UC Davis Environmental Health Sciences Center Peer-Reviewed Study',
    isChecklistItem: false,
    mythVerdict: 'PRACTICAL TRUTH',
  },
];

export function calculatePurifierCADR(
  roomLengthFt: number,
  roomWidthFt: number,
  ceilingHeightFt: number = 9,
): {
  roomSqFt: number;
  roomVolumeCuFt: number;
  recommendedCadrCfm: number;
  recommendedCadrM3H: number;
  airChangesPerHour: number;
  purifierTier: string;
} {
  const roomSqFt = roomLengthFt * roomWidthFt;
  const roomVolumeCuFt = roomSqFt * ceilingHeightFt;
  const airChangesPerHour = 4.5;
  const recommendedCadrCfm = Math.round((roomVolumeCuFt * airChangesPerHour) / 60);
  const recommendedCadrM3H = Math.round(recommendedCadrCfm * 1.699);

  let purifierTier = 'Compact Bedroom Unit';
  if (recommendedCadrM3H > 400) {
    purifierTier = 'Large Living Room / Hall Heavy-Duty Unit';
  } else if (recommendedCadrM3H > 250) {
    purifierTier = 'Standard Master Bedroom Unit';
  }

  return {
    roomSqFt,
    roomVolumeCuFt,
    recommendedCadrCfm,
    recommendedCadrM3H,
    airChangesPerHour,
    purifierTier,
  };
}
