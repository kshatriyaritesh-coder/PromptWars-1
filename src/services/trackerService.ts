import { LowEmissionActivity, Badge } from '../types';

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'badge-metro-first',
    name: 'Metro Maestro',
    nameHi: 'मेट्रो सारथी',
    description: 'Log 3 metro or suburban rail trips.',
    descriptionHi: 'मेट्रो या लोकल ट्रेन की 3 यात्राएं दर्ज करें।',
    icon: '🚇',
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'badge-zero-smoke',
    name: 'Clean Cooking Habit',
    nameHi: 'स्वच्छ रसोई की आदत',
    description: 'Log 5 low-smoke meals prepared with clean ventilation.',
    descriptionHi: 'साफ वेंटिलेशन के साथ 5 कम-धुएं वाले भोजन दर्ज करें।',
    icon: '🍳',
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'badge-pm-shield',
    name: 'Particulate Shield',
    nameHi: 'पार्टिकुलेट रक्षक',
    description: 'Log activities whose illustrative PM2.5 estimate totals 50 grams.',
    descriptionHi: 'ऐसी गतिविधियां दर्ज करें जिनका सांकेतिक PM2.5 अनुमान कुल 50 ग्राम हो।',
    icon: '🛡️',
    unlocked: false,
    progress: 0,
    maxProgress: 50,
  },
  {
    id: 'badge-streak-7',
    name: 'Winter Habit Champion',
    nameHi: 'सर्दियों का पर्यावरण योद्धा',
    description: 'Maintain a 7-day active low-emission logging streak.',
    descriptionHi: 'लगातार 7 दिन पर्यावरण अनुकूल आदतें दर्ज करें।',
    icon: '🔥',
    unlocked: false,
    progress: 0,
    maxProgress: 7,
  },
  {
    id: 'badge-co2-century',
    name: 'Century Saver',
    nameHi: '100 किग्रा कार्बन रक्षक',
    description: 'Log activities whose illustrative CO2 estimate totals 100 kg.',
    descriptionHi: 'ऐसी गतिविधियां दर्ज करें जिनका सांकेतिक CO2 अनुमान कुल 100 किग्रा हो।',
    icon: '🌱',
    unlocked: false,
    progress: 0,
    maxProgress: 100,
  },
];

export const INITIAL_LOGS: LowEmissionActivity[] = [];

export interface ActivityTemplate {
  type: LowEmissionActivity['type'];
  label: string;
  labelHi: string;
  defaultCo2: number;
  defaultPm: number;
  icon: string;
  unitPrompt: string;
  unitPromptHi: string;
}

export const ACTIVITY_TEMPLATES: ActivityTemplate[] = [
  {
    type: 'metro',
    label: 'Took Metro / Suburban Rail',
    labelHi: 'मेट्रो या लोकल ट्रेन से यात्रा',
    defaultCo2: 1.8,
    defaultPm: 12,
    icon: '🚇',
    unitPrompt: 'Number of metro or rail trips',
    unitPromptHi: 'मेट्रो या रेल यात्राओं की संख्या',
  },
  {
    type: 'carpool',
    label: 'Carpool / Shared EV Cab',
    labelHi: 'कारपूल या शेयर्ड इलेक्ट्रिक कैब',
    defaultCo2: 1.2,
    defaultPm: 8,
    icon: '🚗',
    unitPrompt: 'Number of shared trips',
    unitPromptHi: 'शेयर्ड यात्राओं की संख्या',
  },
  {
    type: 'cycle_walk',
    label: 'Walked or Cycled for Errand',
    labelHi: 'पैदल या साइकिल से काम पूरा किया',
    defaultCo2: 0.7,
    defaultPm: 5,
    icon: '🚲',
    unitPrompt: 'Number of replaced short trips',
    unitPromptHi: 'बदली गई छोटी यात्राओं की संख्या',
  },
  {
    type: 'electric_bus',
    label: 'Rode Electric / CNG Public Bus',
    labelHi: 'इलेक्ट्रिक या सीएनजी बस से सफर',
    defaultCo2: 1.4,
    defaultPm: 10,
    icon: '🚌',
    unitPrompt: 'Number of public bus trips',
    unitPromptHi: 'सार्वजनिक बस यात्राओं की संख्या',
  },
  {
    type: 'induction_lpg',
    label: 'Induction / Clean Cooking with Exhaust',
    labelHi: 'इंडक्शन कुकिंग एवं चिमनी का उपयोग',
    defaultCo2: 0.9,
    defaultPm: 6,
    icon: '🍳',
    unitPrompt: 'Number of low-smoke meals',
    unitPromptHi: 'कम धुएं वाले भोजन की संख्या',
  },
  {
    type: 'no_waste_burning',
    label: 'Composted Leaves (Prevented Burning)',
    labelHi: 'कचरा या पत्ते जलाने से रोका',
    defaultCo2: 4.5,
    defaultPm: 35,
    icon: '🍂',
    unitPrompt: 'Number of burning incidents stopped',
    unitPromptHi: 'रोकी गई जलाने की घटनाओं की संख्या',
  },
  {
    type: 'solar_save',
    label: 'Energy Conservation / Solar Use',
    labelHi: 'बिजली बचत / सोलर वाटर हीटर',
    defaultCo2: 1.5,
    defaultPm: 7,
    icon: '☀️',
    unitPrompt: 'Number of energy-saving events',
    unitPromptHi: 'ऊर्जा-बचत की घटनाओं की संख्या',
  },
];
