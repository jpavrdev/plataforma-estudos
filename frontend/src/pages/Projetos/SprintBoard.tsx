import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronLeft, Code, Lock } from '../../components/Icons';
import { BitGuide, CHEER_MS } from './BitGuide';
import { SprintTimer } from './SprintTimer';
import { XP_PER_SPRINT_POINT, type SprintData, type SprintTaskView } from '../../services/sprints';

// Timing of the column-change choreography (Q8 -> Q9), straight from the spec.
const MOVE_MS = 260;
// Below this width the columns become the segmented tabs; it mirrors the
// breakpoint of the stylesheet.
const PHONE = '(max-width: 640px)';

type Status = SprintTaskView['status'];
type MoveFx = { id: string; cls: 'g-drop-in' | 'g-drop-back' };

const COLUMNS: Array<{
  status: Status;
  titleKey: 'projects.colBacklog' | 'projects.colDoing' | 'projects.colReview' | 'projects.colDone';
  helperKey: 'projects.backlogHelper' | 'projects.doingHelper' | 'projects.reviewHelper' | 'projects.doneHelper';
  who: 'lia' | 'you' | 'davi' | 'ok';
  emptyKey?: 'projects.doingEmpty' | 'projects.reviewEmpty';
}> = [
  { status: 'backlog', titleKey: 'projects.colBacklog', helperKey: 'projects.backlogHelper', who: 'lia' },
  { status: 'doing', titleKey: 'projects.colDoing', helperKey: 'projects.doingHelper', who: 'you', emptyKey: 'projects.doingEmpty' },
  { status: 'review', titleKey: 'projects.colReview', helperKey: 'projects.reviewHelper', who: 'davi', emptyKey: 'projects.reviewEmpty' },
  { status: 'done', titleKey: 'projects.colDone', helperKey: 'projects.doneHelper', who: 'ok' },
];

// Screen 1 of the sprint game: the board. The project title with its team, one
// clear status line (sprint, progress, deadline, ranking), Bit with the PO's
// message and the four columns; picking a task flies the card into the doing
// column with the spec's choreography. It mounts only with the sprint in hand.
export function SprintBoard({
  data,
  loadedAt,
  onMove,
  onOpenTask,
  onBackToCatalog,
  userInitials,
}: {
  data: SprintData;
  // When the sprint arrived: the deadline clock starts from it.
  loadedAt: number;
  onMove: (taskId: string, to: 'doing' | 'backlog') => void;
  onOpenTask: (taskId: string) => void;
  onBackToCatalog: () => void;
  userInitials: string;
}) {
  const { t } = useTranslation();
  const baseId = useId();
  const hasTaskInHand = () => data.tasks.some((tk) => tk.status === 'doing');
  // Coming back to a board that already has a task in doing: the guide skips
  // straight to the "open the editor" line, shown whole because nothing was
  // just picked. Typing is for the reactive line after a pick.
  const [bitPicked, setBitPicked] = useState(hasTaskInHand);
  const [bitTyping, setBitTyping] = useState(false);
  const [bitCheer, setBitCheer] = useState(false);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [moveFx, setMoveFx] = useState<MoveFx | null>(null);
  // The column the segmented tabs show on the phone; ignored by the stylesheet
  // on wider screens.
  const [activeCol, setActiveCol] = useState<Status>(() => (hasTaskInHand() ? 'doing' : 'backlog'));
  const timers = useRef<number[]>([]);
  const openEditor = useRef<HTMLButtonElement>(null);
  const focusOpenEditor = useRef<string | null>(null);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // On the phone the pick button leaves the screen with its column, so the
  // focus follows the card into "Abrir no editor" as soon as that button exists.
  useEffect(() => {
    const id = focusOpenEditor.current;
    if (!id || !openEditor.current || data.tasks.find((tk) => tk.id === id)?.status !== 'doing') return;
    focusOpenEditor.current = null;
    openEditor.current.focus();
  }, [data]);

  // The engine persists the move; the choreography fires around it. Picking a
  // task makes Bit cheer (Q11/M9) and only then type the next instruction.
  function moveTask(id: string, to: 'backlog' | 'doing') {
    const from = to === 'doing' ? 'backlog' : 'doing';
    const task = data.tasks.find((tk) => tk.id === id);
    if (!task || task.status !== from || leavingId) return;

    setLeavingId(id);
    if (to === 'doing') {
      setBitCheer(true);
      timers.current.push(
        window.setTimeout(() => {
          setBitCheer(false);
          setBitPicked(true);
          setBitTyping(true);
        }, CHEER_MS),
      );
    } else {
      setBitPicked(false);
      setBitTyping(false);
    }
    timers.current.push(
      window.setTimeout(() => {
        onMove(id, to);
        setLeavingId(null);
        setMoveFx({ id, cls: to === 'doing' ? 'g-drop-in' : 'g-drop-back' });
        if (!window.matchMedia(PHONE).matches) return;
        setActiveCol(to);
        if (to === 'doing') focusOpenEditor.current = id;
      }, MOVE_MS),
      window.setTimeout(() => setMoveFx(null), MOVE_MS + 700),
    );
  }

  const count = (status: Status) => data.tasks.filter((tk) => tk.status === status).length;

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

      <StatusBar data={data} loadedAt={loadedAt} />

      <BitGuide
        line={bitPicked ? t('projects.bitPicked') : t('projects.bitIntro', { count: count('backlog') })}
        typing={bitTyping}
        cheer={bitCheer}
        mascotSize={64}
        mascotLabel={t('projects.bitAria')}
      />

      <div className="g-seg" role="group" aria-label={t('projects.boardColsAria')}>
        {COLUMNS.map((col) => (
          <button type="button" key={col.status} aria-pressed={activeCol === col.status} onClick={() => setActiveCol(col.status)}>
            <span>{t(col.titleKey)}</span>
            <span className="g-seg__count">{count(col.status)}</span>
          </button>
        ))}
      </div>

      <div className="g-board">
        {COLUMNS.map((col, i) => {
          const items = data.tasks.filter((tk) => tk.status === col.status);
          const headingId = `${baseId}-${col.status}`;
          return (
            <section
              className="g-col g-enter"
              key={col.status}
              aria-labelledby={headingId}
              data-active={activeCol === col.status ? 'on' : 'off'}
              style={{ ['--d' as string]: `${0.26 + i * 0.08}s` }}
            >
              <header className="g-col__head">
                {col.who === 'lia' && <span className="g-avatar g-avatar--lia" aria-hidden="true">L</span>}
                {col.who === 'davi' && <span className="g-avatar g-avatar--davi" aria-hidden="true">D</span>}
                <div className="g-col__title">
                  <h2 id={headingId}>
                    <span>{t(col.titleKey)}</span>
                    <span className="g-sr-only">, </span>
                    <span className="g-col__count">{items.length}</span>
                  </h2>
                  <p className="g-col__helper">{t(col.helperKey)}</p>
                </div>
              </header>

              {items.length === 0 && col.emptyKey && <p className="g-col__empty">{t(col.emptyKey)}</p>}

              {items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  fx={leavingId === task.id ? 'g-is-leaving' : moveFx?.id === task.id ? moveFx.cls : undefined}
                  openBtnRef={openEditor}
                  onPick={() => moveTask(task.id, 'doing')}
                  onGiveBack={() => moveTask(task.id, 'backlog')}
                  onOpen={() => onOpenTask(task.id)}
                />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

// One clear line where the dark score panel used to be. The ranking appears
// only when someone else has delivered, as a line that expands the top three
// plus the student's own line.
function StatusBar({ data, loadedAt }: { data: SprintData; loadedAt: number }) {
  const { t } = useTranslation();
  const { sprint, tasks, ranking } = data;
  const you = ranking.find((r) => r.you);
  const top = ranking.slice(0, 3);
  const rows = you && !top.includes(you) ? [...top, you] : top;
  const [rankOpen, setRankOpen] = useState(false);
  const rankId = useId();
  const sep = <span className="g-status-bar__sep" aria-hidden="true">·</span>;

  return (
    <section className="g-status-bar g-enter" style={{ ['--d' as string]: '.08s' }} aria-label={t('projects.hudAria')}>
      <p className="g-status-bar__line">
        <span>{t('projects.sprintBadge', { sprint: sprint.number })}</span>
        {sep}
        <span>{t('projects.sprintLive')}</span>
        {sep}
        <span>
          {t('projects.trackProgress', {
            done: sprint.delivered,
            total: tasks.length,
            pts: sprint.earned,
            ptsTotal: sprint.totalPoints,
          })}
        </span>
        {sep}
        <SprintTimer key={loadedAt} deadline={Date.parse(sprint.endsAt)} firstNow={loadedAt} />
      </p>

      {ranking.length > 1 && you && (
        <>
          <button
            type="button"
            className="g-status-bar__rank"
            aria-expanded={rankOpen}
            aria-controls={rankId}
            onClick={() => setRankOpen(!rankOpen)}
          >
            <span>{t('projects.rankLine', { position: you.position, total: ranking.length })}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <ol id={rankId} className="g-rank" hidden={!rankOpen} aria-label={t('projects.rankLabel')}>
            {rows.map((row) => (
              <li key={row.position} className={row.you ? 'is-you' : undefined}>
                <span className="g-rank__pos">{t('projects.rankPos', { position: row.position })}</span>
                <span className="g-rank__name">
                  {row.name}
                  {row.you && <small> ({t('projects.you')})</small>}
                </span>
                <span className="g-rank__pts">{t('projects.pointsShort', { points: row.points })}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

// The state arrives in data-state (locked, next, doing, review, done) and is
// always said in text as well, never by color alone.
function TaskCard({
  task,
  fx,
  openBtnRef,
  onPick,
  onGiveBack,
  onOpen,
}: {
  task: SprintTaskView;
  fx?: string;
  openBtnRef: RefObject<HTMLButtonElement | null>;
  onPick: () => void;
  onGiveBack: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const state = task.locked ? 'locked' : task.status === 'backlog' ? 'next' : task.status;
  const cls = ['g-tcard', fx ?? ''].filter(Boolean).join(' ');
  const open = state === 'next' || state === 'doing' || state === 'review';

  return (
    <article className={cls} data-state={state}>
      <div className="g-tcard__top">
        <h3>{task.title}</h3>
        {open && <span className="g-tcard__pts">{t('projects.pointsShort', { points: task.points })}</span>}
      </div>

      {state === 'locked' && (
        <p className="g-tcard__hint">
          <Lock size={14} aria-hidden="true" />
          <span>{t('projects.lockedHint')}</span>
        </p>
      )}
      {open && <p className="g-tcard__desc">{task.description}</p>}

      {state === 'next' && (
        <button type="button" className="g-btn g-btn--primary g-btn--block" onClick={onPick}>
          {t('projects.pickTask')}
        </button>
      )}

      {state === 'doing' && (
        <>
          <p className="g-tcard__now">{t('projects.withYouNow')}</p>
          <button type="button" className="g-btn g-btn--primary g-btn--block" ref={openBtnRef} onClick={onOpen}>
            <Code size={16} aria-hidden="true" />
            <span>{t('projects.openEditor')}</span>
          </button>
          <button type="button" className="g-btn g-btn--quiet g-btn--block" onClick={onGiveBack}>
            {t('projects.giveBack')}
          </button>
        </>
      )}

      {state === 'review' && (
        <p className="g-tcard__review">
          <span>{t('projects.daviReviewing')}</span>
          <span className="g-typing g-typing--sm" aria-hidden="true"><span /><span /><span /></span>
        </p>
      )}

      {state === 'done' && (
        <p className="g-tcard__done">
          <Check size={15} aria-hidden="true" />
          <span>
            {t('projects.pointsShort', { points: task.points })} · {t('projects.xpGain', { xp: task.points * XP_PER_SPRINT_POINT })}
          </span>
        </p>
      )}
    </article>
  );
}
