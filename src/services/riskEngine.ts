import {
  AirQualityData,
  FamilyMember,
  MemberRiskAssessment,
  DailySmogPlan,
  RiskLevel,
} from '../types';
import {
  AQI_MODERATE_MAX,
  AQI_POOR_MAX,
  AQI_HAZARDOUS_PM25_MIN,
  AQI_SATISFACTORY_MAX,
  AQI_SEVERE_DASHBOARD_MIN,
} from '../constants/aqi';

export function isVulnerableMember(member: FamilyMember): boolean {
  if (member.age < 12 || member.age >= 60) return true;
  if (
    ['asthma', 'heart', 'pregnancy', 'elderly', 'child', 'allergies'].includes(member.condition)
  ) {
    return true;
  }
  return false;
}

export function computeMemberRisk(
  member: FamilyMember,
  aqiData: AirQualityData,
): MemberRiskAssessment {
  const { aqi, cpcbCategory } = aqiData;
  const isVulnerable = isVulnerableMember(member);
  const isSevereAsthmaOrHeart = ['asthma', 'heart'].includes(member.condition);

  let riskLevel: RiskLevel = 'Low';
  let riskScore = 2;

  if (cpcbCategory === 'Good' || cpcbCategory === 'Satisfactory') {
    if (isVulnerable) {
      riskLevel = 'Low-Moderate';
      riskScore = 3;
    } else {
      riskLevel = 'Low';
      riskScore = 1;
    }
  } else if (cpcbCategory === 'Moderate') {
    if (isVulnerable) {
      riskLevel = 'High';
      riskScore = 6;
    } else {
      riskLevel = 'Moderate';
      riskScore = 4;
    }
  } else if (cpcbCategory === 'Poor') {
    if (isVulnerable) {
      riskLevel = 'Very High';
      riskScore = 8;
    } else {
      riskLevel = 'High';
      riskScore = 6;
    }
  } else if (cpcbCategory === 'Very Poor') {
    if (isVulnerable) {
      riskLevel = 'Severe';
      riskScore = 9;
    } else {
      riskLevel = 'Very High';
      riskScore = 8;
    }
  } else {
    if (isVulnerable) {
      riskLevel = 'Severe + "stay indoors"';
      riskScore = 10;
    } else {
      riskLevel = 'Severe';
      riskScore = 9;
    }
  }

  let outdoorActivity =
    'No AQI-specific restriction is indicated; follow local guidance and monitor symptoms.';
  let outdoorActivityHi = 'AQI के आधार पर विशेष रोक नहीं है; स्थानीय सलाह मानें और लक्षणों पर ध्यान दें।';

  let maskRecommendation: 'None' | 'N95 / FFP2 recommended' = 'None';
  let maskReason = 'No respirator recommendation is indicated by this AQI assessment.';
  let maskReasonHi = 'इस AQI आकलन में रेस्पिरेटर की विशेष सलाह नहीं है।';

  let schoolOrWork = 'Normal attendance and standard routine.';
  let schoolOrWorkHi = 'सामान्य उपस्थिति और नियमित दिनचर्या जारी रखें।';

  let specialCare = 'Follow existing care plans and seek medical advice for health concerns.';
  let specialCareHi = 'पहले से तय देखभाल योजना मानें और स्वास्थ्य संबंधी चिंता पर चिकित्सकीय सलाह लें।';
  let medicalConsultWarning = false;

  if (aqi > AQI_MODERATE_MAX) {
    maskRecommendation = 'N95 / FFP2 recommended';
    maskReason =
      'A well-fitting certified respirator may reduce particle exposure; protection depends on fit and appropriate use.';
    maskReasonHi =
      'ठीक से फिट प्रमाणित रेस्पिरेटर कणों के संपर्क को कम कर सकता है; सुरक्षा फिट और सही उपयोग पर निर्भर करती है।';

    if (member.age < 12) {
      outdoorActivity =
        aqi > AQI_POOR_MAX
          ? 'Reduce strenuous outdoor play during high AQI or local alerts; follow school guidance and monitor symptoms.'
          : 'Check current local AQI and school guidance before strenuous outdoor play.';
      outdoorActivityHi =
        aqi > AQI_POOR_MAX
          ? 'AQI अधिक हो या स्थानीय चेतावनी हो तो तेज बाहरी खेल कम करें; स्कूल की सलाह मानें और लक्षणों पर ध्यान दें।'
          : 'तेज बाहरी खेल से पहले स्थानीय AQI और स्कूल की सलाह देखें।';

      schoolOrWork =
        aqi > AQI_SEVERE_DASHBOARD_MIN
          ? 'Follow school and local health advisories; consider a well-fitting, age-appropriate respirator for essential travel.'
          : 'Check school travel guidance and consider a well-fitting, age-appropriate respirator if advised.';
      schoolOrWorkHi =
        aqi > AQI_SEVERE_DASHBOARD_MIN
          ? 'स्कूल और स्थानीय स्वास्थ्य सलाह मानें; जरूरी यात्रा में उम्र के अनुकूल, ठीक से फिट रेस्पिरेटर पर विचार करें।'
          : 'स्कूल की यात्रा संबंधी सलाह देखें; जरूरत पर उम्र के अनुकूल, ठीक से फिट रेस्पिरेटर पर विचार करें।';

      if (member.condition === 'asthma') {
        specialCare =
          'Follow the child’s asthma action plan and keep prescribed medicine accessible.';
        specialCareHi = 'बच्चे की अस्थमा देखभाल योजना मानें और डॉक्टर द्वारा दी गई दवा पास रखें।';
        medicalConsultWarning = aqi > AQI_SEVERE_DASHBOARD_MIN;
      }
    } else if (member.age >= 60) {
      outdoorActivity =
        'During high AQI or local alerts, reduce nonessential outdoor exertion; there is no universally safe time of day.';
      outdoorActivityHi =
        'AQI अधिक हो या स्थानीय चेतावनी हो तो गैर-ज़रूरी बाहरी मेहनत कम करें; कोई समय हर दिन सुरक्षित नहीं होता।';

      schoolOrWork =
        'Check current local AQI before outdoor activity and follow advice from the person’s clinician.';
      schoolOrWorkHi = 'बाहरी गतिविधि से पहले स्थानीय AQI देखें और चिकित्सक की सलाह मानें।';

      if (isSevereAsthmaOrHeart) {
        specialCare =
          'Follow the clinician’s care plan and keep prescribed medicines accessible; seek help for worsening symptoms.';
        specialCareHi = 'चिकित्सक की देखभाल योजना मानें और बताई गई दवाएं पास रखें; लक्षण बढ़ने पर सहायता लें।';
        medicalConsultWarning = aqi > AQI_POOR_MAX;
      }
    } else if (member.condition === 'pregnancy') {
      outdoorActivity =
        'Discuss exposure concerns with an obstetric clinician and follow local guidance during high AQI or alerts.';
      outdoorActivityHi =
        'AQI अधिक हो या चेतावनी हो तो स्थानीय सलाह मानें और प्रदूषण संपर्क को लेकर प्रसूति चिकित्सक से चर्चा करें।';
      maskRecommendation = 'N95 / FFP2 recommended';
      specialCare =
        'Reduce indoor smoke sources and discuss individual exposure concerns with an obstetric clinician.';
      specialCareHi = 'घर के भीतर धुएं के स्रोत कम करें और चिकित्सक से व्यक्तिगत सलाह लें।';
      medicalConsultWarning = aqi > AQI_SEVERE_DASHBOARD_MIN;
    } else {
      outdoorActivity =
        aqi > AQI_POOR_MAX
          ? 'Reduce prolonged or strenuous outdoor activity during high AQI or local alerts; follow current local guidance.'
          : 'Check current local AQI before strenuous outdoor activity; conditions vary over time.';
      outdoorActivityHi =
        aqi > AQI_POOR_MAX
          ? 'AQI अधिक हो या स्थानीय चेतावनी हो तो लंबी या तेज बाहरी गतिविधि कम करें और स्थानीय सलाह मानें।'
          : 'तेज बाहरी गतिविधि से पहले स्थानीय AQI देखें; स्थिति समय के साथ बदल सकती है।';

      schoolOrWork =
        'Consider public transport where practical; exposure and emissions vary by route, vehicle, and conditions.';
      schoolOrWorkHi =
        'जहां व्यावहारिक हो सार्वजनिक परिवहन पर विचार करें; प्रदूषण संपर्क और उत्सर्जन मार्ग, वाहन और स्थिति पर निर्भर करते हैं।';
      specialCare =
        'Reduce indoor smoke sources, follow existing care plans, and seek medical advice for health concerns.';
      specialCareHi =
        'घर के भीतर धुएं के स्रोत कम करें, पहले से तय देखभाल योजना मानें और स्वास्थ्य संबंधी चिंता पर चिकित्सकीय सलाह लें।';
    }
  } else if (aqi > AQI_SATISFACTORY_MAX) {
    if (isVulnerable) {
      maskRecommendation = 'N95 / FFP2 recommended';
      maskReason =
        'People with existing conditions may wish to discuss respirator use with their clinician.';
      maskReasonHi = 'पहले से स्वास्थ्य समस्या वाले सदस्य रेस्पिरेटर के उपयोग पर चिकित्सक से सलाह ले सकते हैं।';
      outdoorActivity =
        'Use current local AQI and symptoms to guide outdoor activity; avoid strenuous exercise if symptoms occur.';
      outdoorActivityHi =
        'बाहरी गतिविधि के लिए स्थानीय AQI और लक्षणों को देखें; लक्षण होने पर तेज व्यायाम से बचें।';
      specialCare = 'Follow existing care plans and keep prescribed medication accessible.';
      specialCareHi = 'पहले से तय देखभाल योजना मानें और डॉक्टर द्वारा दी गई दवा पास रखें।';
    } else {
      maskRecommendation = 'None';
      maskReason = 'No respirator recommendation is indicated by this AQI assessment.';
      maskReasonHi = 'इस AQI आकलन में रेस्पिरेटर की विशेष सलाह नहीं है।';
    }
  }

  return {
    memberId: member.id,
    memberName: member.name,
    age: member.age,
    condition: member.condition,
    riskLevel,
    riskScore,
    recommendations: {
      outdoorActivity,
      outdoorActivityHi,
      maskRecommendation,
      maskReason,
      maskReasonHi,
      schoolOrWork,
      schoolOrWorkHi,
      specialCare,
      specialCareHi,
      medicalConsultWarning,
    },
  };
}

export function generateDailySmogPlan(
  members: FamilyMember[],
  aqiData: AirQualityData,
  hasPurifier: boolean,
): DailySmogPlan {
  const memberAssessments = members.map((m) => computeMemberRisk(m, aqiData));
  const { aqi, cpcbCategory } = aqiData;

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const bestOutdoorWindow =
    'Illustrative model interval: 12:00–4:00 PM. This is not an AQI forecast or a guarantee of safer air; check current local conditions.';
  const bestOutdoorWindowHi =
    'सांकेतिक मॉडल समय: दोपहर 12–4 बजे। यह AQI पूर्वानुमान या साफ हवा की गारंटी नहीं है; स्थानीय स्थिति जांचें।';

  const worstOutdoorWindow =
    'Modeled higher-AQI interval: early morning. Timing varies; check current local conditions and alerts.';
  const worstOutdoorWindowHi =
    'मॉडल में सुबह AQI अधिक हो सकता है। समय बदलता है; स्थानीय स्थिति और चेतावनी जांचें।';

  const maskRecommendation =
    aqi > AQI_MODERATE_MAX
      ? 'Consider a well-fitting, certified N95 / FFP2 respirator for outdoor exposure; protection depends on fit and appropriate use.'
      : 'Follow local public-health guidance; a respirator is not indicated by this AQI estimate alone.';
  const maskRecommendationHi =
    aqi > AQI_MODERATE_MAX
      ? 'बाहरी संपर्क में ठीक से फिट प्रमाणित N95 / FFP2 रेस्पिरेटर पर विचार करें; सुरक्षा फिट और सही उपयोग पर निर्भर करती है।'
      : 'स्थानीय स्वास्थ्य सलाह मानें; केवल इस AQI अनुमान के आधार पर रेस्पिरेटर जरूरी नहीं है।';

  const ventilationTiming =
    aqi > AQI_HAZARDOUS_PM25_MIN
      ? 'Ventilate when outdoor air is cleaner; no fixed time is guaranteed. Do not block ventilation required for fuel-burning appliances.'
      : 'Use current outdoor AQI to decide when to ventilate; conditions vary, and no fixed time is always safest.';
  const ventilationTimingHi =
    aqi > AQI_HAZARDOUS_PM25_MIN
      ? 'बाहर की हवा साफ होने पर वेंटिलेशन करें; कोई तय समय हमेशा सुरक्षित नहीं है। ईंधन वाले उपकरणों का जरूरी वेंटिलेशन बंद न करें।'
      : 'वेंटिलेशन का समय तय करने के लिए वर्तमान बाहरी AQI देखें; कोई तय समय हर दिन सुरक्षित नहीं होता।';

  const cookingAndHomeAdvice = hasPurifier
    ? 'Use an air cleaner sized for the room and follow its instructions. Reduce indoor smoke and keep required appliance ventilation clear.'
    : 'Reduce indoor smoke sources, use kitchen exhaust vented outdoors while cooking, and avoid dry dusting when possible.';
  const cookingAndHomeAdviceHi = hasPurifier
    ? 'कमरे के आकार के अनुकूल एयर क्लीनर निर्माता के निर्देशों के अनुसार चलाएं। घर के भीतर धुआं कम करें और जरूरी वेंटिलेशन खुला रखें।'
    : 'घर के भीतर धुएं के स्रोत कम करें, खाना बनाते समय बाहर निकास वाला एग्जॉस्ट चलाएं और संभव हो तो सूखी धूल झाड़ने से बचें।';

  const lowEmissionTip =
    'Using public transport instead of a private vehicle may reduce transport emissions; actual savings vary by distance, vehicle, and occupancy.';
  const lowEmissionTipHi =
    'निजी वाहन के बजाय सार्वजनिक परिवहन से उत्सर्जन कम हो सकता है; वास्तविक बचत दूरी, वाहन और यात्रियों की संख्या पर निर्भर करती है।';

  return {
    date: todayStr,
    overallAqi: aqi,
    cpcbCategory,
    mainPollutant: aqiData.dominantPollutant,
    bestOutdoorWindow,
    bestOutdoorWindowHi,
    worstOutdoorWindow,
    worstOutdoorWindowHi,
    maskRecommendation,
    maskRecommendationHi,
    ventilationTiming,
    ventilationTimingHi,
    cookingAndHomeAdvice,
    cookingAndHomeAdviceHi,
    lowEmissionTip,
    lowEmissionTipHi,
    memberAssessments,
  };
}
