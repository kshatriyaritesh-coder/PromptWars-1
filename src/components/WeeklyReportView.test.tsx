import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../context/AppContext';
import { WeeklyReportView } from './WeeklyReportView';

describe('WeeklyReportView', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('labels modeled AQI and does not imply historical readings or activity', () => {
    render(
      <AppProvider>
        <WeeklyReportView />
      </AppProvider>,
    );

    expect(screen.getByText('Estimated · not live')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Current AQI and activities logged in the last seven days. Historical station AQI is not stored.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No activities have been logged in the last seven days.'),
    ).toBeInTheDocument();
  });
});
