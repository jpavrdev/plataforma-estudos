import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ClockExam } from '../../components/Icons';
import { bandFor, formatClock, formatClockLong, tickForBand, type Translate } from './clock';

// The deadline as the status bar shows it. useNow does not fit: it starts empty
// and only speaks on its interval, which here can be an hour, and its interval
// cannot follow the band without a setState inside an effect. So the first
// reading is `firstNow` (the moment the sprint was loaded) and this hook owns
// the interval, re-arming it whenever the text moves to another band.
function useDeadline(deadline: number, firstNow: number): number {
  const [now, setNow] = useState(firstNow);
  const ms = deadline - now;
  const band = bandFor(ms);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), tickForBand(band));
    return () => window.clearInterval(id);
  }, [band]);
  return ms;
}

// role="timer" is a live region that is off by default: the time updates in
// silence and the accessible name always spells the full precision, while the
// visible text shows only the two units of the current band. The clock icon
// stays in every band; the text carries the meaning, never the color.
export function SprintTimer({ deadline, firstNow }: { deadline: number; firstNow: number }) {
  const { t } = useTranslation();
  const ms = useDeadline(deadline, firstNow);
  const text: Translate = (key, values) => (values ? t(`projects.${key}`, values) : t(`projects.${key}`));
  const label = `${t('projects.deadlineLabel')} ${formatClockLong(ms, text)}`;

  return (
    <span className="g-timer" role="timer" aria-label={label}>
      <span className="g-timer__icon" aria-hidden="true">
        <ClockExam size={16} />
      </span>
      {t('projects.deadlineLabel')} <span className="g-timer__value">{formatClock(ms, text)}</span>
    </span>
  );
}
