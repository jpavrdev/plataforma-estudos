import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClockExam,
  Code,
  Eye,
  Lock,
} from '../../components/Icons';
import { miniRanking, trackStatus } from './sprintData';
import { useCountdown } from './useCountdown';
import { BitGuide, CHEER_MS } from './BitGuide';
import { XP_PER_SPRINT_POINT, type SprintData, type SprintTaskView } from '../../services/sprints';

// Timing of the column-change choreography (Q8 -> Q9), straight from the spec.
const MOVE_MS = 260;

type MoveFx = { id: string; cls: 'g-drop-in' | 'g-drop-back' };

// Screen 1 of the sprint game: the board. The sprint score (deadline, task
// track, ranking), the PO's message and the four columns; picking a task
// flies the card into the doing column with the spec's choreography.
export function SprintBoard({
  data,
  failed,
  onRetry,
  onMove,
  onOpenTask,
  onBackToCatalog,
  userInitials,
}: {
  data: SprintData | null;
  failed: boolean;
  onRetry: () => void;
  onMove: (taskId: string, to: 'doing' | 'backlog') => void;
  onOpenTask: (taskId: string) => void;
  onBackToCatalog: () => void;
  userInitials: string;
}) {
  const { t } = useTranslation();
  const [bitPicked, setBitPicked] = useState(false);
  const [bitCheer, setBitCheer] = useState(false);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [moveFx, setMoveFx] = useState<MoveFx | null>(null);
  const timers = useRef<number[]>([]);
  const sawData = useRef(false);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // Coming back to a board that already has a task in doing: the guide skips
  // straight to the "open the editor" line instead of the intro.
  useEffect(() => {
    if (!data || sawData.current) return;
    sawData.current = true;
    if (data.tasks.some((tk) => tk.status === 'doing')) setBitPicked(true);
  }, [data]);

  // The engine persists the move; the choreography fires around it. Picking a
  // task makes Bit cheer (Q11/M9) and only then type the next instruction.
  function moveTask(id: string, to: 'backlog' | 'doing') {
    const from = to === 'doing' ? 'backlog' : 'doing';
    const task = data?.tasks.find((tk) => tk.id === id);
    if (!task || task.status !== from || leavingId) return;

    setLeavingId(id);
    if (to === 'doing') {
      setBitCheer(true);
      timers.current.push(
        window.setTimeout(() => {
          setBitCheer(false);
          setBitPicked(true);
        }, CHEER_MS),
      );
    } else {
      setBitPicked(false);
    }
    timers.current.push(
      window.setTimeout(() => {
        onMove(id, to);
        setLeavingId(null);
        setMoveFx({ id, cls: to === 'doing' ? 'g-drop-in' : 'g-drop-back' });
      }, MOVE_MS),
      window.setTimeout(() => setMoveFx(null), MOVE_MS + 700),
    );
  }

  if (!data) {
    return (
      <div className="g-page">
        <p className="g-loading">{failed ? t('projects.loadError') : t('common.loading')}</p>
        {failed && (
          <button type="button" className="g-btn g-btn--quiet" onClick={onRetry}>
            {t('projects.retry')}
          </button>
        )}
      </div>
    );
  }

  const columns: { status: SprintTaskView['status']; titleKey: 'projects.colBacklog' | 'projects.colDoing' | 'projects.colReview' | 'projects.colDone'; helperKey: 'projects.backlogHelper' | 'projects.doingHelper' | 'projects.reviewHelper' | 'projects.doneHelper'; who: 'lia' | 'you' | 'davi' | 'ok'; emptyKey?: 'projects.doingEmpty' | 'projects.reviewEmpty' }[] = [
    { status: 'backlog', titleKey: 'projects.colBacklog', helperKey: 'projects.backlogHelper', who: 'lia' },
    { status: 'doing', titleKey: 'projects.colDoing', helperKey: 'projects.doingHelper', who: 'you', emptyKey: 'projects.doingEmpty' },
    { status: 'review', titleKey: 'projects.colReview', helperKey: 'projects.reviewHelper', who: 'davi', emptyKey: 'projects.reviewEmpty' },
    { status: 'done', titleKey: 'projects.colDone', helperKey: 'projects.doneHelper', who: 'ok' },
  ];

  return (
    <div className="g-page">
      <div className="g-page-head g-enter">
        <div className="g-page-head__text">
          <button type="button" className="g-back-link" onClick={onBackToCatalog}>
            <ChevronLeft size={14} aria-hidden="true" />
            <span>{t('projects.title')}</span>
          </button>
          <h1>{data.sprint.product}</h1>
          <p>{data.sprint.summary}</p>
        </div>
        <ul className="g-team" aria-label={t('projects.teamAria')}>
          <li>
            <span className="g-avatar g-avatar--lia" aria-hidden="true">L</span>
            <span className="g-team__who"><b>{t('projects.poName')}</b><small>{t('projects.rolePo')}</small></span>
          </li>
          <li>
            <span className="g-avatar g-avatar--davi" aria-hidden="true">D</span>
            <span className="g-team__who"><b>{t('projects.reviewerName')}</b><small>{t('projects.roleReviewer')}</small></span>
          </li>
          <li>
            <span className="g-avatar g-avatar--you" aria-hidden="true">{userInitials}</span>
            <span className="g-team__who"><b>{t('projects.you')}</b><small>{t('projects.roleDev')}</small></span>
          </li>
        </ul>
      </div>

      <SprintHud data={data} />

      <BitGuide
        line={
          bitPicked
            ? t('projects.bitPicked')
            : t('projects.bitIntro', { count: data.tasks.filter((tk) => tk.status === 'backlog').length })
        }
        cheer={bitCheer}
        mascotLabel={t('projects.bitAria')}
      />

      <section className="g-board" aria-label={t('projects.boardAria')}>
        {columns.map((col, i) => {
          const items = data.tasks.filter((tk) => tk.status === col.status);
          return (
            <div className="g-col g-enter" style={{ ['--d' as string]: `${0.26 + i * 0.08}s` }} key={col.status}>
              <div className="g-col__head">
                {col.who === 'lia' && <span className="g-avatar g-avatar--sm g-avatar--lia" aria-hidden="true">L</span>}
                {col.who === 'davi' && <span className="g-avatar g-avatar--sm g-avatar--davi" aria-hidden="true">D</span>}
                {col.who === 'you' && <span className="g-avatar g-avatar--sm g-avatar--you" aria-hidden="true">{userInitials}</span>}
                {col.who === 'ok' && (
                  <span className="g-avatar g-avatar--sm g-avatar--ok" aria-hidden="true">
                    <Check size={12} />
                  </span>
                )}
                <div className="g-col__title">
                  <h2>{t(col.titleKey)}</h2>
                  <span>{t(col.helperKey)}</span>
                </div>
                <span className="g-count" key={`${col.status}-${items.length}`}>{items.length}</span>
              </div>

              {items.length === 0 && col.emptyKey && (
                <div className="g-col__empty">
                  {col.status === 'doing' && (
                    <span className="g-nudge-back" aria-hidden="true"><ChevronLeft size={22} /></span>
                  )}
                  <span>{t(col.emptyKey)}</span>
                </div>
              )}

              {items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  fx={leavingId === task.id ? 'g-is-leaving' : moveFx?.id === task.id ? moveFx.cls : undefined}
                  onPick={() => moveTask(task.id, 'doing')}
                  onGiveBack={() => moveTask(task.id, 'backlog')}
                  onOpen={() => onOpenTask(task.id)}
                />
              ))}
            </div>
          );
        })}
      </section>
    </div>
  );
}

function SprintHud({ data }: { data: SprintData }) {
  const { t } = useTranslation();
  const clock = useCountdown(Date.parse(data.sprint.endsAt));
  const { sprint, tasks, ranking } = data;
  // The fill goes from the first node's center to the current node's (10%-90%).
  const fillPct = Math.min(100, (sprint.delivered / Math.max(1, tasks.length - 1)) * 100);

  return (
    <section className="g-hud g-panel-dark g-enter" style={{ ['--d' as string]: '.08s' }} aria-label={t('projects.hudAria')}>
      <div className="g-hud__sprint">
        <div className="g-hud__intro">
          <div className="g-hud__meta">
            <span className="g-badge-dark">{t('projects.sprintBadge', { sprint: sprint.number })}</span>
            <span className="g-hud__live">
              <span className="g-live-dot" aria-hidden="true" />
              <span>{t('projects.sprintLive')}</span>
            </span>
          </div>
          <h2 className="g-hud__title">{sprint.product}</h2>
          <p className="g-hud__sub">{sprint.summary}</p>
        </div>
        <div className="g-track">
          <div className="g-track__rail">
            <div className="g-track__line" aria-hidden="true">
              <div className="g-track__fill" style={{ width: `${fillPct}%` }} />
            </div>
            <ol className="g-track__nodes" aria-label={t('projects.trackAria')}>
              {tasks.map((task, i) => {
                const st = trackStatus(task);
                return (
                  <li key={task.id}>
                    <span
                      className={`g-node g-node--${st}`}
                      style={{ ['--d' as string]: `${0.5 + i * 0.12}s` }}
                      title={t(`projects.node_${st}`)}
                    >
                      {st === 'done' && <Check size={13} aria-hidden="true" />}
                      {st === 'review' && <Eye size={13} aria-hidden="true" />}
                      {st === 'locked' && <Lock size={11} aria-hidden="true" />}
                    </span>
                    <span className={`g-node__name${st === 'current' ? ' g-node__name--on' : st === 'locked' ? ' g-node__name--off' : ''}`}>
                      {task.trackName}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="g-hud__sub g-hud__sub--sm">
            {t('projects.trackProgress', {
              done: sprint.delivered,
              total: tasks.length,
              pts: sprint.earned,
              ptsTotal: sprint.totalPoints,
            })}
          </p>
        </div>
      </div>

      <div className="g-hud__clock">
        <div className="g-dark-label">
          <ClockExam size={14} aria-hidden="true" />
          <span>{t('projects.deadlineLabel')}</span>
        </div>
        <div className="g-countdown" role="timer" aria-label={t('projects.deadlineLabel')}>
          <div className="g-countdown__tile"><b>{clock.dd}</b><small>{t('projects.unitDays')}</small></div>
          <div className="g-countdown__tile"><b>{clock.hh}</b><small>{t('projects.unitHours')}</small></div>
          <div className="g-countdown__tile"><b>{clock.mm}</b><small>{t('projects.unitMinutes')}</small></div>
          <div className="g-countdown__tile g-countdown__tile--sec"><b className="g-tick" key={clock.ss}>{clock.ss}</b><small>{t('projects.unitSeconds')}</small></div>
        </div>
      </div>

      <div className="g-hud__rank">
        <div className="g-hud__rank-head">
          <span className="g-dark-label">{t('projects.rankLabel')}</span>
          <a href="#g-ranking">{t('projects.rankAll')}</a>
        </div>
        <ol className="g-rank-mini">
          {miniRanking(ranking).map((row) => (
            <li key={row.position} className={row.you ? 'is-you' : undefined}>
              <span className="g-rank-mini__pos">{row.position}º</span>
              <span className="g-rank-mini__name">{row.name}</span>
              {row.you ? (
                <span className="g-rank-mini__up">
                  <ChevronUp size={12} aria-hidden="true" />
                </span>
              ) : null}
              <span className="g-rank-mini__pts">{row.points} pts</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TaskCard({
  task,
  fx,
  onPick,
  onGiveBack,
  onOpen,
}: {
  task: SprintTaskView;
  fx?: string;
  onPick: () => void;
  onGiveBack: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const next = task.status === 'backlog' && !task.locked;
  const cls = [
    'g-tcard',
    next ? 'g-tcard--next' : '',
    task.locked ? 'g-tcard--locked' : '',
    fx ?? '',
  ].filter(Boolean).join(' ');

  return (
    <article className={cls}>
      <div className="g-tcard__top">
        <span className="g-tag">{task.tag}</span>
        <span className="g-pts">{task.points} pts</span>
      </div>
      <h3>{task.title}</h3>
      {task.locked ? (
        <p className="g-tcard__status">
          <Lock size={14} aria-hidden="true" />
          <span>{t('projects.lockedHint')}</span>
        </p>
      ) : (
        <p className="g-tcard__desc">{task.description}</p>
      )}

      {task.status === 'backlog' && next && (
        <button type="button" className="g-btn g-btn--primary g-btn--block" onClick={onPick}>
          <span>{t('projects.pickTask')}</span>
          <span className="g-nudge" aria-hidden="true"><ChevronRight size={16} /></span>
        </button>
      )}

      {task.status === 'doing' && (
        <>
          <p className="g-tcard__status g-tcard__status--now">
            <span className="g-blink-block" aria-hidden="true" />
            <span>{t('projects.withYouNow')}</span>
          </p>
          <button type="button" className="g-btn g-btn--primary g-btn--block" onClick={onOpen}>
            <Code size={16} aria-hidden="true" />
            <span>{t('projects.openEditor')}</span>
          </button>
          <button type="button" className="g-btn g-btn--quiet g-btn--block" onClick={onGiveBack}>
            {t('projects.giveBack')}
          </button>
        </>
      )}

      {task.status === 'review' && (
        <div className="g-tcard__review">
          <p className="g-tcard__status g-tcard__status--review">
            <span>{t('projects.daviReviewing')}</span>
            <span className="g-dots g-dots--sm" aria-hidden="true"><span /><span /><span /></span>
          </p>
          <div className="g-scan" aria-hidden="true" />
        </div>
      )}

      {task.status === 'done' && (
        <div className="g-tcard__foot">
          <span className="g-tcard__ok">
            <Check size={15} aria-hidden="true" />
            <span>{t('projects.testsPassed', { passed: 5, total: 5 })}</span>
          </span>
          <span className="g-tcard__xp">{t('projects.xpGain', { xp: task.points * XP_PER_SPRINT_POINT })}</span>
        </div>
      )}
    </article>
  );
}
