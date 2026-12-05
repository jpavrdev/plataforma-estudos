import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronRight, ChevronUp, Lock, Unlock } from '../../components/Icons';
import type { SprintData, SprintTaskView } from '../../services/sprints';
import { BitGuide, CHEER_MS } from './BitGuide';

// Celebration timings, straight from the spec: Bit answers at 2.4s, the next
// task unlocks at 3.1s and the ranking rows swap at 3.6s. He cheers for the
// delivery first (M9 also serves deliveries).
const REPLY_MS = 2400;
const UNLOCK_MS = 3100;
const RANK_MS = 3600;

// XP counting (C6): 24 steps of 45ms with a cubic ease-out.
const XP_STEPS = 24;
const XP_STEP_MS = 45;
const XP_PER_POINT = 20;
const LEVEL_BASE = 340;
const LEVEL_MAX = 500;

// Screen 3 of the sprint game: the task is approved. The stamp slams, the XP
// counts up, Bit cheers and says his word, the next task unlocks and the
// ranking row climbs. Only counting and the three timers live in JS.
export function TaskDone({
  sprint,
  task,
  nextTask,
  taskIndex,
  totalTasks,
  testsTotal,
  ranking,
  onComplete,
}: {
  sprint: SprintData['sprint'];
  task: SprintTaskView;
  nextTask: SprintTaskView | null;
  taskIndex: number;
  totalTasks: number;
  testsTotal: number;
  ranking: SprintData['ranking'];
  onComplete: () => void;
}) {
  const { t } = useTranslation();
  const mainRef = useRef<HTMLElement>(null);
  const [xp, setXp] = useState(0);
  const [cheering, setCheering] = useState(true);
  const [approved, setApproved] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [rankMoved, setRankMoved] = useState(false);
  const timers = useRef<number[]>([]);

  const xpTotal = task.points * XP_PER_POINT;
  const levelNow = LEVEL_BASE + xp;
  const levelLeft = LEVEL_MAX - levelNow;

  useEffect(() => {
    mainRef.current?.focus();
    for (let step = 1; step <= XP_STEPS; step++) {
      timers.current.push(
        window.setTimeout(() => {
          const k = step / XP_STEPS;
          setXp(Math.round(xpTotal * (1 - Math.pow(1 - k, 3))));
        }, 1100 + step * XP_STEP_MS),
      );
    }
    timers.current.push(
      window.setTimeout(() => setCheering(false), CHEER_MS + 200),
      window.setTimeout(() => setApproved(true), REPLY_MS),
      window.setTimeout(() => setUnlocked(true), UNLOCK_MS),
      window.setTimeout(() => setRankMoved(true), RANK_MS),
    );
    return () => timers.current.forEach(window.clearTimeout);
    // The screen remounts per delivered task; counting starts once.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // C11 over real data: the board's ranking predates this delivery, so the
  // fresh total decides how many rows above the student just got jumped.
  const youRow = ranking.find((r) => r.you);
  const basePoints = youRow?.points ?? 0;
  const newPoints = basePoints + task.points;
  const passed = youRow
    ? ranking.filter((r) => r.position < youRow.position && r.points < newPoints)
    : [];
  const climbed = passed.length;
  const shown = passed.slice(-2);
  const context = climbed === 0 && youRow
    ? ranking.filter((r) => r.position < youRow.position).slice(-1)
    : [];
  const rankLines =
    climbed > 0
      ? [
          { key: 'you', name: t('projects.you'), pts: xp >= xpTotal ? newPoints : basePoints, pos: (youRow?.position ?? 1) - climbed, you: true },
          ...shown.map((r) => ({ key: r.name, name: r.name, pts: r.points, pos: r.position + 1, you: false })),
        ]
      : [
          ...context.map((r) => ({ key: r.name, name: r.name, pts: r.points, pos: r.position, you: false })),
          ...(youRow
            ? [{ key: 'you', name: t('projects.you'), pts: xp >= xpTotal ? newPoints : basePoints, pos: youRow.position, you: true }]
            : []),
        ];

  return (
    <main className="g-done" ref={mainRef} tabIndex={-1}>
      <h1 className="g-sr-only">{t('projects.doneTitle')}</h1>

      <section className="g-hero g-panel-dark g-hero-in" aria-labelledby="g-done-h">
        <div className="g-hero__text">
          <span className="g-badge-dark g-enter" style={{ ['--d' as string]: '.1s' }}>
            {t('projects.taskMeta', { sprint: sprint.number, index: taskIndex, total: totalTasks })}
          </span>
          <h2 id="g-done-h" className="g-enter" style={{ ['--d' as string]: '.18s' }}>
            {t('projects.doneTitle')}
          </h2>
          <p className="g-hero__lead g-enter" style={{ ['--d' as string]: '.26s' }}>
            {t('projects.doneLead', { title: task.title, product: sprint.product })}
          </p>
          {/* C6 · the level bar follows the XP count */}
          <div className="g-level g-enter" style={{ ['--d' as string]: '1.3s' }}>
            <div className="g-level__row">
              <b>{t('projects.levelLabel', { n: 4 })}</b>
              <span>{t('projects.levelOf', { now: levelNow, max: LEVEL_MAX })}</span>
            </div>
            <div
              className="g-level__bar"
              role="progressbar"
              aria-label={t('projects.levelBarAria', { n: 4 })}
              aria-valuemin={0}
              aria-valuemax={LEVEL_MAX}
              aria-valuenow={levelNow}
            >
              <div className="g-level__fill" style={{ width: `${(levelNow / LEVEL_MAX) * 100}%` }} />
            </div>
            <span>{t('projects.levelLeft', { left: levelLeft, n: 5 })}</span>
          </div>
        </div>
        <div className="g-hero__reward">
          <div className="g-stamp-wrap">
            <div className="g-bits" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <div className="g-stamp g-slam" role="img" aria-label={t('projects.stampAria')}>
              <div className="g-stamp__inner">
                <Check size={36} />
                <b>{t('projects.stampLabel')}</b>
                <small>{t('projects.stampSub')}</small>
              </div>
            </div>
          </div>
          <div className="g-rewards">
            <div className="g-reward g-reward--xp g-pop" style={{ ['--d' as string]: '1s' }}>
              <b>+{xp}</b>
              <span>{t('projects.rewardXp')}</span>
            </div>
            <div className="g-reward g-pop" style={{ ['--d' as string]: '1.12s' }}>
              <b>+{task.points}</b>
              <span>{t('projects.rewardPts')}</span>
            </div>
            <div className="g-reward g-pop" style={{ ['--d' as string]: '1.24s' }}>
              <b>{testsTotal}/{testsTotal}</b>
              <span>{t('projects.rewardTests')}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="g-after">
        {/* C9 · Bit cheers for the delivery, then says his word over the real numbers */}
        <section className="g-tile g-after__card g-after__card--row g-enter" style={{ ['--d' as string]: '.5s' }} aria-label={t('projects.bitReviewAria')}>
          <BitGuide
            line={t('projects.bitReviewMsg', { title: task.title, total: testsTotal })}
            cheer={cheering}
            mascotLabel={t('projects.bitAria')}
            mascotSize={64}
            enter={false}
            speakDelay={REPLY_MS}
          />
          {approved && (
            <span className="g-status-chip g-status-chip--float g-pop" aria-hidden="true">
              {t('projects.chipApproved')}
            </span>
          )}
        </section>

        {/* C10 · the next task unlocks */}
        <section className="g-tile g-after__card g-enter" style={{ ['--d' as string]: '.62s' }} aria-label={t('projects.nextAria')}>
          {nextTask ? (
            <>
              <span className="g-label" aria-live="polite">
                {unlocked ? t('projects.nextUnlocked') : t('projects.nextLabel')}
              </span>
              <div className={`g-next${unlocked ? ' is-open' : ''}`}>
                <span className="g-next__lock" aria-hidden="true">
                  <span className="g-i-closed"><Lock size={18} /></span>
                  <span className="g-i-open"><Unlock size={18} /></span>
                </span>
                <div className="g-next__text">
                  <b>{nextTask.title}</b>
                  <span className="g-tag">{nextTask.tag} · {nextTask.points} pts</span>
                </div>
              </div>
            </>
          ) : (
            <span className="g-label" aria-live="polite">{t('projects.lastTaskLabel')}</span>
          )}
          <button type="button" className="g-btn g-btn--primary g-btn--block g-after__cta" onClick={onComplete}>
            <span>{t('projects.backToBoard')}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </section>

        {/* C11 · the ranking row climbs over the rows it just passed */}
        <section className="g-tile g-after__card g-enter" style={{ ['--d' as string]: '.74s' }} aria-label={t('projects.rankLabel')}>
          <div className="g-after__head">
            <span className="g-label">{t('projects.rankLabel')}</span>
            {climbed > 0 && (
              <span className="g-rank-gain">
                <ChevronUp size={14} aria-hidden="true" />
                <span>{t('projects.rankGain', { n: climbed })}</span>
              </span>
            )}
          </div>
          <div className={`g-rank-move${climbed === 0 ? ' g-rank-move--still' : ''}${rankMoved ? ' is-moved' : ''}`}>
            {rankLines.map((line) => (
              <Fragment key={line.key}>
                <span className="g-rank-move__pos">{line.pos}º</span>
                <div
                  className={`g-rank-move__row${line.you ? ' g-rank-move__row--you' : ''}`}
                  style={line.you ? { ['--g-rise' as string]: `${shown.length * 46}px` } : undefined}
                >
                  {line.name}
                  <span>{line.pts} pts</span>
                </div>
              </Fragment>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
