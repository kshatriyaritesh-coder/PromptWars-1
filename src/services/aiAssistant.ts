import { AirQualityData, FamilyMember } from '../types';
import { EMERGENCY_KEYWORDS, AI_ASSISTANT_EMERGENCY_REPLY_TEXT } from '../constants/emergency';
import { AQI_MODERATE_MAX } from '../constants/aqi';
import { getCategoryHindi, getCpcbCategory } from './aqiService';

interface ContextPayload {
  aqiData: AirQualityData;
  members: FamilyMember[];
  language: 'en' | 'hi';
}

export function generateAssistantReply(
  question: string,
  context: ContextPayload,
): { replyText: string; isWarning: boolean; suggestedQuestions: string[] } {
  const q = question.toLowerCase();
  const { aqiData, members, language } = context;
  const isHi = language === 'hi';
  const currentAqiSource = aqiData.isLive
    ? isHi
      ? 'लाइव WAQI रीडिंग'
      : 'live WAQI reading'
    : isHi
      ? 'अनुमानित, लाइव स्टेशन डेटा नहीं'
      : 'estimated, not live station data';

  const isEmergency = EMERGENCY_KEYWORDS.some((kw) => q.includes(kw));

  if (isEmergency) {
    return {
      replyText: isHi ? AI_ASSISTANT_EMERGENCY_REPLY_TEXT.hi : AI_ASSISTANT_EMERGENCY_REPLY_TEXT.en,
      isWarning: true,
      suggestedQuestions: isHi
        ? ['इनहेलर कैसे सही तरीके से लें?', 'स्मॉग में प्राथमिक उपचार क्या है?']
        : ['How to properly use a spacer?', 'First aid for smog breathlessness?'],
    };
  }

  const greetingOnly =
    /^(hi|hello|hey|namaste|नमस्ते|hii?|good (morning|evening|afternoon))[!.\s]*$/i.test(q);
  if (greetingOnly) {
    return {
      replyText: isHi
        ? `नमस्ते! मैं **BreatheWell AI** हूँ। मैं AQI, मास्क, प्यूरीफायर, खिड़कियों की वेंटिलेशन, बच्चों/बुजुर्गों की सुरक्षा और आज की बाहरी गतिविधियों पर बातचीत में मदद कर सकता हूँ। आप क्या जानना चाहते हैं?`
        : `Hello! I’m **BreatheWell AI**. I can chat with you about AQI, masks, purifiers, ventilation, vulnerable family members, outdoor activity, and today’s air safety plan. What would you like to discuss?`,
      isWarning: false,
      suggestedQuestions: isHi
        ? ['आज का AQI कितना है?', 'मुझे बाहर जाना चाहिए?', 'प्यूरीफायर कब चलाएं?']
        : ['What is today’s AQI?', 'Should I go outside?', 'When should I run my purifier?'],
    };
  }

  if (/\b(thanks|thank you|धन्यवाद|thanks a lot)\b/i.test(q)) {
    return {
      replyText: isHi
        ? 'आपका स्वागत है! यदि आप चाहें, तो हम उसी विषय को आगे विस्तार से समझ सकते हैं—उदाहरण के लिए मास्क, वेंटिलेशन या परिवार के किसी सदस्य के लिए खास सलाह।'
        : 'You’re welcome! We can continue on the same topic—for example, masks, ventilation, or a specific precaution for someone in your household.',
      isWarning: false,
      suggestedQuestions: isHi
        ? ['मास्क फिटिंग कैसे जांचें?', 'आज परिवार की योजना क्या है?']
        : ['How do I check a mask fit?', 'What is my family’s plan today?'],
    };
  }

  const childKeywords = ['child', 'children', 'kid', 'kids', 'school', 'स्कूल', 'बच्च', 'kids'];
  if (childKeywords.some((keyword) => q.includes(keyword))) {
    if (isHi) {
      return {
        replyText: `आज ${aqiData.city} का AQI **${aqiData.aqi} (${aqiData.cpcbCategory})** है (${currentAqiSource})। बच्चों के लिए आज की योजना:\n\n1. **बाहर की गतिविधि:** AQI अधिक हो या बच्चे को लक्षण हों तो भारी/लंबी बाहरी गतिविधि कम करें और स्कूल की स्थानीय सलाह देखें।\n2. **मास्क:** बाहर जाना जरूरी हो तो उम्र के अनुकूल, ठीक से फिट होने वाला **Pediatric N95/FFP2** उपयोग पर विचार करें; बच्चे के लिए फिट और उपयोग की सलाह बाल-चिकित्सक से लें।\n3. **घर में:** धुआं और अगरबत्ती से बचें; प्यूरीफायर हो तो कमरे के आकार और निर्माता के निर्देशों के अनुसार चलाएं।\n4. **लक्षण:** सांस लेने में परेशानी, सीने में दर्द, नीले होंठ या भ्रम होने पर तुरंत चिकित्सा सहायता लें।`,
        isWarning: aqiData.aqi > AQI_MODERATE_MAX,
        suggestedQuestions: [
          'बच्चों के लिए N95 कैसे जांचें?',
          'क्या बच्चे स्कूल जा सकते हैं?',
          'घर में प्यूरीफायर कब चलाएं?',
        ],
      };
    }

    return {
      replyText: `Today in ${aqiData.city}, AQI is **${aqiData.aqi} (${aqiData.cpcbCategory})** (${currentAqiSource}). Here is a practical plan for children:\n\n1. **Outdoor activity:** When AQI is elevated or a child has symptoms, reduce prolonged or strenuous outdoor activity and check local school guidance.\n2. **Mask:** For essential trips, consider an age-appropriate, well-fitting **Pediatric N95/FFP2**; ask a pediatrician about fit and safe use for the child.\n3. **Indoor air:** Avoid smoke and incense. If using a purifier, follow its room-size and maintenance instructions.\n4. **Symptoms:** Seek prompt medical care for chest pain, unusual breathlessness, blue lips, confusion, or severe coughing.`,
      isWarning: aqiData.aqi > AQI_MODERATE_MAX,
      suggestedQuestions: [
        'How do I check a child’s N95 fit?',
        'Can my child attend school today?',
        'When should I run the purifier?',
      ],
    };
  }

  const normalizedQuestion = q
    .replace(/\baqiiis\b/g, 'aqi')
    .replace(/\baqiis\b/g, 'aqi')
    .replace(/\baqii\b/g, 'aqi')
    .replace(/(\b(?:aqi|aqi))\s*(?:is|at|=|of|:)?\s*(\d{2,4})/i, '$1 $2');
  const mentionedAqiMatch = normalizedQuestion.match(/\baqi\s*(?:is|at|=|of|:)?\s*(\d{2,4})/i);
  const asksAqiAction =
    q.includes('what should') ||
    q.includes('what to do') ||
    q.includes('need to do') ||
    q.includes('need i do') ||
    q.includes('i need') ||
    q.includes('what can i do') ||
    q.includes('how should i') ||
    q.includes('what do i') ||
    q.includes('what will i') ||
    q.includes('guidance') ||
    q.includes('advice') ||
    q.includes('क्या करना') ||
    q.includes('करना चाहिए') ||
    q.includes('क्या करें');

  if (mentionedAqiMatch && asksAqiAction) {
    const mentionedAqi = Number(mentionedAqiMatch[1]);
    const effectiveAqi = Number.isFinite(mentionedAqi) ? mentionedAqi : aqiData.aqi;

    const category = getCpcbCategory(effectiveAqi);
    const categoryDisplay = isHi ? getCategoryHindi(category) : category;

    if (effectiveAqi >= 401) {
      if (isHi) {
        return {
          replyText: `⚠️ **AQI ${effectiveAqi} CPCB के ${categoryDisplay} स्तर में है।** गैर-ज़रूरी बाहरी गतिविधि टालें और स्थानीय स्वास्थ्य चेतावनियों का पालन करें।\n\n1. बाहर जाना जरूरी हो तो अच्छी फिट वाला प्रमाणित **N95/FFP2 रेस्पिरेटर** उपयोग पर विचार करें।\n2. घर में धुआं पैदा करने वाले स्रोत कम करें और प्यूरीफायर हो तो निर्माता के निर्देशों के अनुसार चलाएं।\n3. ईंधन जलाने वाले उपकरणों के लिए आवश्यक वेंटिलेशन बंद न करें।\n4. सांस लेने में गंभीर कठिनाई, सीने में दर्द, भ्रम या नीले होंठ हों तो तुरंत **112/108** पर कॉल करें।`,
          isWarning: true,
          suggestedQuestions: [
            'बच्चों के लिए कौन सा मास्क सुरक्षित है?',
            'अगर बाहर जाना ज़रूरी हो तो क्या सावधानी रखें?',
            'घर की हवा फिल्टर करने के उपाय',
          ],
        };
      }

      return {
        replyText: `⚠️ **AQI ${effectiveAqi} is in the CPCB ${categoryDisplay} band.** Avoid nonessential outdoor activity and follow local health alerts.\n\n1. If going outside is essential, consider a well-fitting, certified **N95/FFP2 respirator**.\n2. Reduce indoor smoke sources and use a purifier according to its instructions, if available.\n3. Do not block ventilation required by fuel-burning appliances.\n4. Severe breathlessness, chest pain, confusion, or blue lips require immediate emergency care—call **112/108**.`,
        isWarning: true,
        suggestedQuestions: [
          'What mask is safest for a child?',
          'How do I choose a HEPA purifier?',
          'Which indoor activities should I avoid?',
        ],
      };
    }

    if (effectiveAqi >= 301) {
      const guidance = isHi
        ? `AQI **${effectiveAqi} (${categoryDisplay})** बहुत खराब स्तर में है। लंबी या भारी बाहरी गतिविधि कम करें, खासकर संवेदनशील लोगों के लिए। स्थानीय चेतावनी देखें और लक्षण हों तो गतिविधि रोकें।`
        : `AQI **${effectiveAqi} (${categoryDisplay})** is very poor. Reduce prolonged or strenuous outdoor activity, especially for sensitive people. Check local alerts and stop activity if symptoms occur.`;
      return {
        replyText: guidance,
        isWarning: true,
        suggestedQuestions: isHi
          ? ['बच्चों के लिए मास्क गाइड', 'आज प्यूरीफायर कब चलाएं?']
          : ['Mask guidance for children', 'How should I run the purifier today?'],
      };
    }

    if (effectiveAqi >= 201) {
      const guidance = isHi
        ? `AQI **${effectiveAqi} (${categoryDisplay})** खराब स्तर में है। लंबे समय तक या भारी बाहरी गतिविधि कम करें, खासकर संवेदनशील लोगों के लिए। स्थानीय सलाह देखें।`
        : `AQI **${effectiveAqi} (${categoryDisplay})** is poor. Reduce prolonged or strenuous outdoor activity, especially for sensitive people, and check local guidance.`;
      return {
        replyText: guidance,
        isWarning: true,
        suggestedQuestions: isHi
          ? ['बच्चों के लिए मास्क गाइड', 'आज प्यूरीफायर कब चलाएं?']
          : ['Mask guidance for children', 'How should I run the purifier today?'],
      };
    }

    if (effectiveAqi >= 101) {
      const guidance = isHi
        ? `AQI **${effectiveAqi} (मध्यम)** है। संवेदनशील लोगों को लंबी या भारी बाहरी गतिविधि सीमित रखनी चाहिए। बाहर जाते समय अच्छे फिट वाला N95 मास्क लें, और घर में प्यूरीफायर चलाएं।`
        : `AQI **${effectiveAqi} (Moderate)** means sensitive people should limit prolonged or strenuous outdoor activity. Use a well-fitted mask outside if needed and run a HEPA purifier indoors.`;
      return {
        replyText: guidance,
        isWarning: false,
        suggestedQuestions: isHi
          ? ['आज बाहर टहलने का समय?', 'खिड़कियां कब खोलें?']
          : ['Is a morning walk safe?', 'When should I open windows?'],
      };
    }

    const guidance = isHi
      ? `AQI **${effectiveAqi}** सामान्य या अच्छे स्तर का है। सामान्य बाहरी गतिविधि सुरक्षित हो सकती है, लेकिन संवेदनशील लोगों को लक्षणों पर नजर रखनी चाहिए।`
      : `AQI **${effectiveAqi}** is in the satisfactory or good range. Normal outdoor activity is generally suitable, with routine awareness for sensitive individuals.`;
    return {
      replyText: guidance,
      isWarning: false,
      suggestedQuestions: isHi
        ? ['आज की आउटडोर योजना', 'घर की वेंटिलेशन']
        : ['Plan today outdoors', 'How should I ventilate today?'],
    };
  }

  if (
    q.includes('night') &&
    (q.includes('purifier') || q.includes('प्यूरीफायर') || q.includes('रात'))
  ) {
    if (isHi) {
      return {
        replyText: `प्यूरीफायर को रात में चलाना उपयोगी हो सकता है, यदि वह कमरे के आकार के लिए उपयुक्त हो और उसका फ़िल्टर साफ हो। निर्माता के निर्देशों का पालन करें; यह सुनिश्चित नहीं किया जा सकता कि इससे कमरे की हवा किसी निश्चित स्तर तक साफ होगी।\n\n${aqiData.city} का AQI **${aqiData.aqi} (${aqiData.cpcbCategory})** है (${currentAqiSource})। बाहर की हवा खराब हो तो खिड़कियां बंद रखें, लेकिन गैस उपकरणों या अन्य दहन स्रोतों के लिए जरूरी वेंटिलेशन बंद न करें।`,
        isWarning: false,
        suggestedQuestions: ['प्यूरीफायर का फिल्टर कब बदलना चाहिए?', 'किचन का धुआं कैसे रोकें?'],
      };
    } else {
      return {
        replyText: `Running a purifier overnight may help when it is sized for the room and maintained according to its instructions. Keep its airflow unobstructed; a purifier cannot guarantee a particular indoor pollutant level or replace necessary ventilation.\n\n${aqiData.city} AQI is **${aqiData.aqi} (${aqiData.cpcbCategory})** (${currentAqiSource}). If outdoor air is poor, closing windows may reduce particle entry, but do not block ventilation needed for fuel-burning appliances.`,
        isWarning: false,
        suggestedQuestions: [
          'When should I replace the HEPA filter?',
          'Should windows be open today?',
        ],
      };
    }
  }

  if (q.includes('plant') || q.includes('पौध') || q.includes('nasa')) {
    if (isHi) {
      return {
        replyText: `घर के पौधे कमरे में कणों को कम करने के लिए एयर प्यूरीफायर का भरोसेमंद विकल्प नहीं हैं। वायु गुणवत्ता के लिए बाहर की हवा, स्रोत नियंत्रण और उचित फ़िल्टर वाला प्यूरीफायर अधिक उपयोगी हैं। पौधों को सजावट के लिए रखें, लेकिन उनसे स्मॉग हटने की अपेक्षा न करें।`,
        isWarning: false,
        suggestedQuestions: [
          'कम खर्च में DIY प्यूरीफायर कैसे बनाएं?',
          'N95 मास्क और कपड़े के मास्क में क्या अंतर है?',
        ],
      };
    } else {
      return {
        replyText: `Houseplants are not a reliable substitute for an air purifier for reducing airborne particles. For indoor air quality, reduce pollution sources and use a properly sized, maintained filter when appropriate. Keep plants for decoration, but do not rely on them to remove smog.`,
        isWarning: false,
        suggestedQuestions: [
          'How does a Corsi-Rosenthal DIY box work?',
          'What is the best mask for my child?',
        ],
      };
    }
  }

  if (q.includes('mask') || q.includes('मास्क') || q.includes('n95')) {
    if (isHi) {
      return {
        replyText: `😷 **मास्क संबंधी सामान्य जानकारी:**\n\n1. **N95 / FFP2:** प्रमाणित रेस्पिरेटर सही फिट होने पर कणों से बचाव में मदद कर सकता है; वास्तविक सुरक्षा फिट और लगातार सही उपयोग पर निर्भर करती है।\n2. **फिट:** नाक और गालों के पास गैप न हो। बच्चों के लिए उम्र और चेहरे के अनुकूल आकार तथा सुरक्षित उपयोग के बारे में बाल-चिकित्सक से सलाह लें।\n3. **उपयोग:** गीला, गंदा या क्षतिग्रस्त मास्क बदलें और निर्माता के निर्देशों का पालन करें।`,
        isWarning: false,
        suggestedQuestions: ['क्या कपड़े का मास्क काम करता है?', 'बच्चों को स्कूल के समय क्या सावधानी रखें?'],
      };
    } else {
      return {
        replyText: `😷 **General mask guidance:**\n\n1. **N95 / FFP2:** A certified respirator may reduce particle exposure when it fits well; protection depends on fit and consistent use.\n2. **Fit:** Check for gaps around the nose and cheeks. For children, ask a pediatrician about an age-appropriate size and safe use.\n3. **Use:** Replace a wet, dirty, or damaged mask and follow the manufacturer's instructions.`,
        isWarning: false,
        suggestedQuestions: [
          'Can seniors go for a morning walk today?',
          'When should I open windows?',
        ],
      };
    }
  }

  if (
    q.includes('walk') ||
    q.includes('morning') ||
    q.includes('senior') ||
    q.includes('टहल') ||
    q.includes('सुबह')
  ) {
    if (isHi) {
      return {
        replyText: `🚶‍♂️ **बुजुर्गों और बाहरी गतिविधि के लिए सामान्य सलाह:**\n\n- ${aqiData.city} का AQI **${aqiData.aqi} (${aqiData.cpcbCategory})** है (${currentAqiSource})। AQI अधिक हो, स्थानीय चेतावनी हो या लक्षण हों तो भारी बाहरी व्यायाम कम करें।\n- बाहर की हवा के लिए कोई एक समय हमेशा सुरक्षित नहीं होता; निकलने से पहले स्थानीय AQI और मौसम की स्थिति जांचें।\n- हृदय या फेफड़ों की बीमारी वाले लोग अपनी गतिविधि के बारे में चिकित्सक की सलाह लें।`,
        isWarning: false,
        suggestedQuestions: [
          'दोपहर में खिड़की खोलने का सबसे अच्छा समय क्या है?',
          'घर में अगरबत्ती जलाने के क्या नुकसान हैं?',
        ],
      };
    } else {
      return {
        replyText: `🚶‍♂️ **General guidance for older adults and outdoor activity:**\n\n- ${aqiData.city} AQI is **${aqiData.aqi} (${aqiData.cpcbCategory})** (${currentAqiSource}). If AQI is elevated, a local alert is active, or symptoms occur, reduce strenuous outdoor exercise.\n- No time of day is always safest; check current local AQI and weather before going out.\n- People with heart or lung conditions should ask their clinician about appropriate activity.`,
        isWarning: false,
        suggestedQuestions: [
          'What should my family do today?',
          'Should I run the purifier at night?',
        ],
      };
    }
  }

  if (q.includes('window') || q.includes('ventil') || q.includes('खिड़क') || q.includes('हवा')) {
    if (isHi) {
      return {
        replyText: `🪟 **खिड़कियों और वेंटिलेशन के लिए सामान्य सलाह:**\n\n- बाहर की हवा अपेक्षाकृत साफ हो तो वेंटिलेशन करें; कोई एक समय हर दिन सबसे सुरक्षित नहीं होता।\n- खाना पकाते समय बाहर की ओर निकास वाला एग्जॉस्ट चलाएं और ईंधन जलाने वाले उपकरणों के लिए जरूरी वेंटिलेशन बंद न करें।\n- खिड़कियां खोलने का निर्णय स्थानीय AQI, घर के अंदर के स्रोतों और जरूरत के अनुसार लें।`,
        isWarning: false,
        suggestedQuestions: ['किचन का धुआं कैसे रोकें?', 'क्या एयर प्यूरीफायर 24 घंटे चलाना चाहिए?'],
      };
    } else {
      return {
        replyText: `🪟 **General ventilation guidance:**\n\n- Ventilate when outdoor air is relatively cleaner; there is no universally safest time of day.\n- Use an exhaust fan vented outdoors while cooking, and do not block ventilation required by fuel-burning appliances.\n- Decide whether to open windows based on local AQI, indoor pollution sources, and the need for fresh air.`,
        isWarning: false,
        suggestedQuestions: [
          'How to size a room air purifier?',
          'Is incense/agarbatti really harmful?',
        ],
      };
    }
  }

  const memberCount = members.length;
  const vulnerableCount = members.filter(
    (m) => m.age < 12 || m.age >= 60 || m.condition !== 'none',
  ).length;

  if (isHi) {
    return {
      replyText: `आपके परिवार में ${memberCount} सदस्य हैं (जिनमें ${vulnerableCount} संवेदनशील सदस्य हैं)।\n\n${aqiData.city} का AQI **${aqiData.aqi} (${aqiData.cpcbCategory})** है (${currentAqiSource})। AQI और स्थानीय सलाह के अनुसार बाहरी गतिविधि सीमित करें; मास्क या प्यूरीफायर के लिए निर्माता और स्वास्थ्य-विशेषज्ञ की सलाह मानें। धुआं और अगरबत्ती से बचें। गंभीर सांस की तकलीफ या सीने में दर्द हो तो तुरंत चिकित्सा सहायता लें.`,
      isWarning: false,
      suggestedQuestions: [
        'क्या मुझे रात में प्यूरीफायर चलाना चाहिए?',
        'क्या पौधे स्मॉग साफ करते हैं?',
        'बुजुर्गों के लिए क्या सावधानी रखें?',
      ],
    };
  } else {
    return {
      replyText: `Based on your household profile (${memberCount} members, including ${vulnerableCount} potentially sensitive individuals), ${aqiData.city} AQI is **${aqiData.aqi} (${aqiData.cpcbCategory})** (${currentAqiSource}).\n\nAdjust outdoor activity using current local guidance and symptoms. A well-fitting N95 / FFP2 respirator may reduce particle exposure when appropriate; follow its instructions. Reduce indoor smoke sources and ventilate based on outdoor air and household safety.\n\n*This is general preventive information, not medical advice. Seek medical care for severe symptoms.*`,
      isWarning: false,
      suggestedQuestions: [
        'Should I run the purifier at night?',
        'Do indoor plants clean smog?',
        'Can seniors go for a morning walk?',
      ],
    };
  }
}
