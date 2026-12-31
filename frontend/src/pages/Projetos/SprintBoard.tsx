import { useEffect, useId, useRef, useState, type Ref, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Lock } from '../../components/Icons';
import { BitGuide, CHEER_MS } from './BitGuide';
import { SprintTimer } from './SprintTimer';
import { useFlip } from './useFlip';
import { XP_PER_SPRINT_POINT, type SprintData, type SprintTaskView } from '../../services/sprints';

// Below this width the columns become the segmented tabs; it mirrors the
// breakpoint of the stylesheet. There the move is a drop into the next tab,
// not a slide, because the card leaves the screen with its column.
const PHONE = '(max-width: 640px)';
// How long the drop class stays on the card that just changed column.
const DROP_MS = 500;

type Status = SprintTaskView['status'];

const COLUMNS: Array<{
  status: Status;
  titleKey: 'projects.colBacklog' | 'projects.colDoing' | 'projects.colReview' | 'projects.colDone';
  helperKey: 'projects.backlogHelper' | 'projects.doingHelper' | 'projects.reviewHelper' | 'projects.doneHelper';
  emptyKey?: 'projects.doingEmpty' | 'projects.reviewEmpty';
}> = [
  { status: 'backlog', titleKey: 'projects.colBacklog', helperKey: 'projects.backlogHelper' },
  { status: 'doing', titleKey: 'projects.colDoing', helperKey: 'projects.doingHelper', emptyKey: 'projects.doingEmpty' },
  { status: 'review', titleKey: 'projects.colReview', helperKey: 'projects.reviewHelper', emptyKey: 'projects.reviewEmpty' },
  { status: 'done', titleKey: 'projects.colDone', helperKey: 'projects.doneHelper' },
];

// Screen 1 of the sprint game: the board. A status strip with the project, the
// task in hand, the deadline and the ranking; Bit with the PO's message; and
// the four columns. Picking a task lands its card in the doing column at once,
// sliding on the desktop and dropping in on the phone. It mounts only with the
// sprint in hand.
export function SprintBoard({
  data,
  loadedAt,
  onMove,
  onOpenTask,
  onBackToCatalog,
}: {
  data: SprintData;
  // When the sprint arrived: the deadline clock starts from it.
  loadedAt: number;
  onMove: (taskId: string, to: 'doing' | 'backlog') => void;
  onOpenTask: (taskId: string) => void;
  onBackToCatalog: () => void;
}) {
  const { t } = useTranslation();
  const baseId = useId();
  const flip = useFlip();
  const hasTaskInHand = () => data.tasks.some((tk) => tk.status === 'doing');
  // Coming back to a board that already has a task in doing: the guide skips
  // straight to the "open the editor" line, shown whole because nothing was
  // just picked. Typing is for the reactive line after a pick.
  const [bitPicked, setBitPicked] = useState(hasTaskInHand);
  const [bitTyping, setBitTyping] = useState(false);
  const [bitCheer, setBitCheer] = useState(false);
  // The card that just changed column on the phone; it drops into the new tab.
  const [dropId, setDropId] = useState<string | null>(null);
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

  // The engine persists the move; the card lands in the new column right
  // away. On the desktop the FLIP slides it from the old spot, on the phone the
  // new tab opens on the card as it drops in. Picking a task makes Bit cheer
  // and only then type the next instruction.
  function moveTask(id: string, to: 'backlog' | 'doing') {
    const from = to === 'doing' ? 'backlog' : 'doing';
    const task = data.tasks.find((tk) => tk.id === id);
    if (!task || task.status !== from) return;

    if (window.matchMedia(PHONE).matches) {
      setDropId(id);
      setActiveCol(to);
      if (to === 'doing') focusOpenEditor.current = id;
      timers.current.push(window.setTimeout(() => setDropId(null), DROP_MS));
    } else {
      flip.measure();
    }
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
    onMove(id, to);
  }

  const count = (status: Status) => data.tasks.filter((tk) => tk.status === status).length;

  return (
    <div className="g-page">
      <StatusBar data={data} loadedAt={loadedAt} onBackToCatalog={onBackToCatalog} />

      <BitGuide
        line={bitPicked ? t('projects.bitPicked') : t('projects.bitIntro', { count: count('backlog') })}
        typing={bitTyping}
        cheer={bitCheer}
        mascotSize={48}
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
              style={{ ['--d' as string]: `${0.24 + i * 0.08}s` }}
            >
              <header className="g-col__head">
                <h2 id={headingId}>
                  <span>{t(col.titleKey)}</span>
                  <span className="g-sr-only">, </span>
                  <span className="g-col__count">{items.length}</span>
                </h2>
                <p className="g-col__helper">{t(col.helperKey)}</p>
              </header>

              {items.length === 0 && col.emptyKey && <p className="g-col__empty">{t(col.emptyKey)}</p>}

              {items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  nodeRef={flip.nodeRef(task.id)}
                  drop={dropId === task.id}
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

// The status strip: the way back, the project, the task in hand with a node
// per task, the deadline, and the ranking line, which appears only when
// someone else has delivered and expands the top three plus the student's row.
function StatusBar({
  data,
  loadedAt,
  onBackToCatalog,
}: {
  data: SprintData;
  loadedAt: number;
  onBackToCatalog: () => void;
}) {
  const { t } = useTranslation();
  const { sprint, tasks, ranking } = data;
  // The task in hand is the first one not done yet; with everything done it
  // is the last one, so the nodes still point somewhere.
  const current = tasks.find((tk) => tk.status !== 'done') ?? tasks[tasks.length - 1];
  const delivered = tasks.filter((tk) => tk.status === 'done').length;
  const you = ranking.find((r) => r.you);
  const top = ranking.slice(0, 3);
  const rows = you && !top.includes(you) ? [...top, you] : top;
  const [rankOpen, setRankOpen] = useState(false);
  const rankId = useId();

  return (
    <section className="g-status-bar g-enter" style={{ ['--d' as string]: '.08s' }} aria-label={t('projects.hudAria')}>
      <div className="g-status-bar__top">
        <button type="button" className="g-back-link" onClick={onBackToCatalog}>
          <ChevronLeft size={14} aria-hidden="true" />
          <span>{t('projects.title')}</span>
        </button>
        <span className="g-status-bar__sprint">{t('projects.sprintBadge', { sprint: sprint.number })}</span>
      </div>
      <h1 className="g-status-bar__title">{sprint.product}</h1>

      {current && (
        <div className="g-status-bar__progress">
          <span className="g-status-bar__task">{t('projects.taskMeta', { index: current.position, total: tasks.length })}</span>
          <div className="g-dots" role="img" aria-label={t('projects.nodesAria', { done: delivered, total: tasks.length })}>
            {tasks.map((tk) => (
              <span
                key={tk.id}
                className={tk.status === 'done' ? 'is-done' : tk.id === current.id ? 'is-current' : undefined}
              />
            ))}
          </div>
        </div>
      )}

      <div className="g-status-bar__meta">
        <SprintTimer key={loadedAt} deadline={Date.parse(sprint.endsAt)} firstNow={loadedAt} />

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
      </div>
    </section>
  );
}

// One task card. The state arrives in data-state (locked, next, doing, review,
// done) and is always said in text as well, never by color alone. The open
// card is a piece you press: a real button stretched over it carries the
// action, so keyboard and screen readers get it, while :active reaches the
// card through the button. The locked card rests on the lowered surface with
// its padlock and no button; the done one carries the check and the reward.
function TaskCard({
  task,
  nodeRef,
  drop,
  openBtnRef,
  onPick,
  onGiveBack,
  onOpen,
}: {
  task: SprintTaskView;
  nodeRef: Ref<HTMLElement>;
  drop: boolean;
  openBtnRef: RefObject<HTMLButtonElement | null>;
  onPick: () => void;
  onGiveBack: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const ids = useId();
  const state = task.locked ? 'locked' : task.status === 'backlog' ? 'next' : task.status;
  const pressable = state === 'next' || state === 'doing';
  const open = pressable || state === 'review';
  const cls = ['g-tcard', pressable ? 'g-tcard--open' : '', drop ? 'g-drop-in' : ''].filter(Boolean).join(' ');
  const eyebrow =
    state === 'doing'
      ? t('projects.withYouNow')
      : state === 'review'
        ? t('projects.daviReviewing')
        : t('projects.taskLabel', { index: task.position });
  const action = state === 'next' ? t('projects.pickTask') : state === 'doing' ? t('projects.openEditor') : '';

  return (
    <article className={cls} data-state={state} ref={nodeRef}>
      <div className="g-tcard__top">
        <span className="g-tcard__eyebrow">
          {eyebrow}
          {state === 'review' && (
            <span className="g-typing g-typing--sm" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
        </span>
        {state !== 'done' && <span className="g-tcard__pts">{t('projects.pointsShort', { points: task.points })}</span>}
      </div>
      <h3 id={`${ids}-title`}>{task.title}</h3>

      {state === 'locked' && (
        <p className="g-tcard__hint">
          <Lock size={14} aria-hidden="true" />
          <span>{t('projects.lockedHint')}</span>
        </p>
      )}
      {open && <p className="g-tcard__desc">{task.description}</p>}

      {pressable && (
        <>
          <span className="g-tcard__cta" aria-hidden="true">
            {action}
            <ChevronRight size={16} />
          </span>
          <button
            type="button"
            className="g-tcard__action"
            aria-labelledby={`${ids}-action ${ids}-title`}
            ref={state === 'doing' ? openBtnRef : undefined}
            onClick={state === 'next' ? onPick : onOpen}
          >
            <span id={`${ids}-action`} className="g-sr-only">
              {action}
            </span>
          </button>
        </>
      )}

      {state === 'doing' && (
        <button type="button" className="g-btn g-btn--ghost g-btn--sm g-tcard__secondary" onClick={onGiveBack}>
          {t('projects.giveBack')}
        </button>
      )}

      {state === 'done' && (
        <p className="g-tcard__done">
          <Check size={15} aria-hidden="true" />
          <span>
            {t('projects.pointsShort', { points: task.points })}, {t('projects.xpGain', { xp: task.points * XP_PER_SPRINT_POINT })}
          </span>
        </p>
      )}
    </article>
  );
}
