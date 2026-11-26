/** Keywords that identify requests needing an emergency-response warning. */
export const EMERGENCY_KEYWORDS = [
  'chest pain',
  'heart pain',
  'cant breathe',
  "can't breathe",
  'breathless',
  'gasping',
  'blue lips',
  'unconscious',
  'fainting',
  'severe asthma attack',
  'छाती में दर्द',
  'सांस नहीं आ रही',
  'दम घुट रहा है',
  'होश',
] as const;

/** Emergency warning text used by the Gemini/local fallback service. */
export const GEMINI_EMERGENCY_REPLY_TEXT = {
  en: `🚨 **URGENT CLINICAL ALERT**: The symptoms you described (acute breathlessness, chest tightness, or severe asthma exacerbation) require **immediate emergency medical evaluation**.\n\n- Sit upright in a sealed room with active HEPA air filtration.\n- Administer the prescribed emergency rescue inhaler (such as Salbutamol / Budesonide) immediately.\n- If symptoms fail to resolve within 5 minutes, dial Emergency Services at **112 / 108** or proceed directly to hospital casualty.\n\n*Medical Notice: BreatheWell provides preventive environmental advisories, not clinical diagnosis.*`,
  hi: `🚨 **आपातकालीन चिकित्सा चेतावनी**: आपने जिन गंभीर लक्षणों (अचानक सांस फूलना, छाती में तेज दर्द या दमा का दौरा) का उल्लेख किया है, उनके लिए **तत्काल आपातकालीन चिकित्सा सहायता आवश्यक है**।\n\n- सीधे शांत होकर बैठें और कमरे का एयर प्यूरीफायर चलाएं।\n- डॉक्टर द्वारा दिया गया आपातकालीन रेस्क्यू इनहेलर तुरंत लें।\n- यदि 5 मिनट में राहत न मिले तो तुरंत आपातकालीन नंबर **112 / 108** पर कॉल करें या नजदीकी अस्पताल जाएं।\n\n*चिकित्सा अस्वीकरण: ब्रीदवेल केवल पर्यावरण जोखिम परामर्श देता है, यह डॉक्टरी इलाज का विकल्प नहीं है।*`,
} as const;

/** Emergency warning text used by the local assistant responder. */
export const AI_ASSISTANT_EMERGENCY_REPLY_TEXT = {
  en: `🚨 **URGENT MEDICAL NOTICE**: The symptoms you described (acute breathlessness, chest discomfort, or severe asthma attack) require **immediate emergency medical evaluation**.\n\n- Sit upright in a calm, filtered room and administer the prescribed emergency rescue inhaler (such as Salbutamol / Budesonide) immediately.\n- If symptoms do not improve within 5 minutes, call Emergency Services at **112 / 108** or proceed directly to the nearest hospital casualty.\n- *Medical Disclaimer: BreatheWell provides air quality advisory, not clinical diagnosis or emergency medical care.*`,
  hi: `🚨 **आपातकालीन चिकित्सा चेतावनी**: आपने जिन लक्षणों (अचानक सांस फूलना, छाती में तेज दर्द या गंभीर दमा का दौरा) का उल्लेख किया है, उनके लिए **तत्काल डॉक्टर की सहायता आवश्यक है**।\n\n- तुरंत शांत होकर सीधे बैठें और डॉक्टर द्वारा सुझाया गया रेस्क्यू इनहेलर लें।\n- यदि 5 मिनट में आराम न मिले, तो तुरंत आपातकालीन नंबर **112 / 108** पर कॉल करें या नजदीकी अस्पताल जाएं।\n- *चिकित्सा अस्वीकरण: ब्रीदवेल केवल वायु गुणवत्ता सलाहकार है, यह आपातकालीन डॉक्टरी इलाज का विकल्प नहीं है।*`,
} as const;
