import React from 'react';
import { useApp } from '../context/AppContext';
import { DashboardHeader } from './overview/DashboardHeader';
import { AirQualityCard } from './overview/AirQualityCard';
import { DailyPlanCard } from './overview/DailyPlanCard';
import { FamilyStatus } from './overview/FamilyStatus';
import { ForecastCard } from './overview/ForecastCard';
import { IndoorToolkitCard } from './overview/IndoorToolkitCard';

interface OverviewDashboardProps {
  onOpenCustomize: () => void;
  onOpenFullPlan: () => void;
  onSelectMember: (memberId: string) => void;
  onOpenAddMember: () => void;
}

/** Coordinates the focused overview sections and shared dashboard context. */
export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  onOpenCustomize,
  onOpenFullPlan,
  onSelectMember,
  onOpenAddMember,
}) => {
  const {
    aqiData,
    household,
    dailyPlan,
    completedHacks,
    toggleHackCompleted,
    language,
    seniorMode,
    setActiveTab,
  } = useApp();
  const isHindi = language === 'hi';
  const quickHacks = [
    {
      id: 'vent-timing-1',
      title: isHindi ? 'दोपहर 2:00 बजे 15 मिनट खिड़की खोलें' : 'Ventilate 15m at 2:00 PM',
      desc: isHindi
        ? 'धूप खिलने पर ताजी हवा आने दें'
        : 'Open brief cross-ventilation during peak dispersion',
    },
    {
      id: 'purifier-hepa-1',
      title: isHindi ? 'बेडरूम में प्यूरीफायर स्लीप मोड पर रखें' : 'Keep purifier on Sleep Mode at night',
      desc: isHindi ? 'दरवाजे बंद रखकर 24 घंटे चलने दें' : 'Continuous filtration in closed room',
    },
    {
      id: 'source-wet-mopping',
      title: isHindi ? 'सूखे झाड़ू के बदले गीला पोछा लगाएं' : 'Wet mop floors; ban incense/dhoop',
      desc: isHindi ? 'धूल उड़ने से रोकें' : 'Prevents fine dust resuspension',
    },
  ];

  return (
    <div className={`space-y-6 ${seniorMode ? 'text-base' : 'text-sm'}`}>
      <DashboardHeader isHindi={isHindi} onOpenCustomize={onOpenCustomize} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <AirQualityCard
          aqiData={aqiData}
          isHindi={isHindi}
          onViewDetails={() => setActiveTab('air_quality')}
        />
        <DailyPlanCard plan={dailyPlan} isHindi={isHindi} onOpenFullPlan={onOpenFullPlan} />
      </div>
      <FamilyStatus
        members={household.members}
        assessments={dailyPlan.memberAssessments}
        isHindi={isHindi}
        onSelectMember={onSelectMember}
        onOpenAddMember={onOpenAddMember}
        onManageFamily={() => setActiveTab('my_family')}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <ForecastCard
          hourlyForecast={aqiData.hourlyForecast}
          isHindi={isHindi}
          onViewForecast={() => setActiveTab('air_quality')}
        />
        <IndoorToolkitCard
          quickHacks={quickHacks}
          completedHacks={completedHacks}
          isHindi={isHindi}
          onToggleHack={toggleHackCompleted}
          onOpenToolkit={() => setActiveTab('indoor_toolkit')}
        />
      </div>
    </div>
  );
};
