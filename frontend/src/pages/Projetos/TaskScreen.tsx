import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronLeft, ChevronRight, ClockExam, Play, X } from '../../components/Icons';
import {
  fetchSprintTask,
  runSprintTask,
  saveSprintCode,
  type GuideBlock,
  type SprintData,
  type SprintRunResult,
  type SprintTaskDetail,
  type SprintTaskView,
} from '../../services/sprints';
import { BitGuide } from './BitGuide';
import { TaskEditor } from './TaskEditor';
import { useCountdown } from './useCountdown';

// The run reply animates one case at a time (T3/T4/T5), straight from the spec.
const CASE_MS = 560;

type TestState = 'idle' | 'run' | 'pass' | 'fail';

const FILE_EXT: Record<string, string> = { python: 'py', javascript: 'js', kotlin: 'kt' };

// Screen 2 of the sprint game: the task. On the left the instructions (what to
// do, in order) and, below them, the concept behind the task; the editor in the
// middle (persisted to the engine); the tests on the right, running for real on
// the runner. Each test row shows the criterion it proves.
export function TaskScreen({
  taskId,
  deadline,
  taskMeta,
  previousTasks,
  onBack,
  onDeliver,
}: {
  taskId: string;
  deadline: number;
  taskMeta: SprintData['sprint'] | null;
  previousTasks: SprintTaskView[];
  onBack: () => void;
  onDeliver: (testsTotal: number) => void;
}) {
  const { t } = useTranslation();
  const mainRef = useRef<HTMLElement>(null);
  const [detail, setDetail] = useState<SprintTaskDetail | null>(null);
  const [states, setStates] = useState<TestState[]>([]);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [code, setCode] = useState('');
  const [saved, setSaved] = useState(true);
  const [lastRun, setLastRun] = useState<SprintRunResult | null>(null);
  const [hintsShown, setHintsShown] = useState<string[]>([]);
  const clock = useCountdown(deadline);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    mainRef.current?.focus();
    setHintsShown([]);
    let active = true;
    fetchSprintTask(taskId)
      .then((loaded) => {
        if (!active) return;
        setDetail(loaded);
        setCode(loaded.code);
        setStates(loaded.tests.map(() => 'idle'));
      })
      .catch((err) => console.error('Failed to load the sprint task.', err));
    return () => {
      active = false;
      timers.current.forEach(window.clearTimeout);
    };
  }, [taskId]);

  // Real save with a small debounce: the engine keeps the live file.
  useEffect(() => {
    if (!detail || saved) return;
    const id = window.setTimeout(() => {
      saveSprintCode(taskId, code)
        .then(() => setSaved(true))
        .catch((err) => console.error('Failed to save the sprint code.', err));
    }, 900);
    return () => window.clearTimeout(id);
  }, [code, saved, detail, taskId]);

  const total = detail?.tests.length ?? 0;
  const allPassed = !!lastRun?.allPassed && !running;
  const failed = !!lastRun && !lastRun.allPassed && !running && !lastRun.compileError;
  const compileError = lastRun?.compileError ?? null;
  const daviLine = allPassed
    ? t('projects.daviPass', { total })
    : failed
      ? t('projects.daviFail')
      : t('projects.daviIdle', { total });
  const perCaseMs = lastRun ? Math.max(1, Math.round(lastRun.timeMs / Math.max(1, total))) : 0;
  // The guide opens with the steps; the remaining blocks are the concept.
  const steps = detail?.guide.flatMap((block) => (block.type === 'steps' ? block.value : [])) ?? [];
  const concepts = detail?.guide.filter((block) => block.type !== 'steps') ?? [];

  function editCode(next: string) {
    setCode(next);
    setSaved(false);
  }

  function showNextHint() {
    if (!detail) return;
    setHintsShown((shown) => detail.hints.slice(0, shown.length + 1));
  }

  async function runTests() {
    if (running || !detail) return;
    setRunning(true);
    setScore(0);
    setLastRun(null);
    setStates(detail.tests.map(() => 'run'));

    try {
      const result = await runSprintTask(taskId, code);
      if (result.compileError || result.cases.length === 0) {
        setLastRun(result);
        setStates(detail.tests.map(() => 'idle'));
        setRunning(false);
        return;
      }
      setLastRun(result);
      result.cases.forEach((testCase, i) => {
        timers.current.push(
          window.setTimeout(() => {
            setStates((list) => list.map((s, j) => (j === i ? (testCase.passed ? 'pass' : 'fail') : s)));
            if (testCase.passed) setScore((n) => n + 1);
            if (i === result.cases.length - 1) setRunning(false);
          }, (i + 1) * CASE_MS),
        );
      });
    } catch (err) {
      console.error('Failed to run the sprint task.', err);
      setStates(detail.tests.map(() => 'idle'));
      setRunning(false);
    }
  }

  const firstFail = lastRun?.cases.find((c) => !c.passed) ?? null;
  // Best effort: the failing case's stderr says where the error happened. Kotlin
  // prints "Solution.kt:12"; a Python traceback lists the runner's own line first,
  // so the last frame is the one inside the student's code.
  const flagLine = (() => {
    if (!firstFail) return null;
    const kotlin = /\.kt:(\d+)/.exec(firstFail.stderr);
    if (kotlin) return Number(kotlin[1]) || null;
    const frames = [...firstFail.stderr.matchAll(/line (\d+), in /g)];
    return frames.length > 0 ? Number(frames[frames.length - 1][1]) || null : null;
  })();

  if (!detail) {
    return (
      <main className="g-task-screen" ref={mainRef} tabIndex={-1}>
        <p className="g-loading">{t('common.loading')}</p>
      </main>
    );
  }

  return (
    <main className="g-task-screen" ref={mainRef} tabIndex={-1}>
      <h1 className="g-sr-only">
        {t('projects.taskSrTitle', { title: detail.title, index: detail.position, total: detail.sprint.totalTasks })}
      </h1>

      {/* Focus bar: back to the board, task identity, deadline and actions. */}
      <div className="g-focus-bar">
        <button type="button" className="g-btn g-btn--quiet g-focus-bar__back" onClick={onBack}>
          <ChevronLeft size={16} aria-hidden="true" />
          <span>{t('projects.backToBoard')}</span>
        </button>
        <div className="g-focus-bar__title">
          <span className="g-tag">
            {t('projects.taskMeta', {
              sprint: taskMeta?.number ?? detail.sprint.number,
              index: detail.position,
              total: detail.sprint.totalTasks,
            })}
          </span>
          <div className="g-focus-bar__name">
            <strong>{detail.title}</strong>
            <span className="g-tag">{detail.tag}</span>
            <span className="g-pts">{detail.points} pts</span>
          </div>
        </div>
        <div className="g-focus-bar__actions">
          <span className="g-clock-pill" role="timer" aria-label={t('projects.deadlineLabel')}>
            <ClockExam size={15} aria-hidden="true" />
            <span>{t('projects.clockCompact', { d: Number(clock.dd), h: clock.hh, m: clock.mm, s: clock.ss })}</span>
          </span>
          <button type="button" className="g-btn g-btn--dark" onClick={runTests} disabled={running}>
            <Play size={13} aria-hidden="true" />
            <span>{running ? t('projects.running') : t('projects.runTests')}</span>
          </button>
          {allPassed ? (
            <button type="button" className="g-btn g-btn--primary g-deliver-in" onClick={() => onDeliver(total)}>
              <span>{t('projects.deliver')}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="g-btn g-btn--locked"
              disabled
              title={t('projects.deliverLocked', { total })}
            >
              {t('projects.deliver')}
            </button>
          )}
        </div>
      </div>

      <div className="g-task">
        {/* Instructions. Bit opens with a short guide line and Lia makes the ask
            herself; the steps follow. This block stays short so that, stacked
            on a phone, the editor follows right after. */}
        <section className="g-pane g-pane--spec g-tile g-enter" aria-labelledby="g-steps-h">
          <BitGuide
            line={t('projects.bitTaskGuide')}
            cheer={allPassed}
            mascotLabel={t('projects.bitAria')}
            mascotSize={64}
            enter={false}
          />
          <div className="g-msg">
            <span className="g-avatar g-avatar--lia" aria-hidden="true">L</span>
            <div className="g-msg__body">
              <span className="g-who">{t('projects.poName')} · {t('projects.rolePo')}</span>
              <p className="g-bubble">{detail.description}</p>
            </div>
          </div>
          {steps.length > 0 && (
            <>
              <div className="g-pane__head">
                <span className="g-label">{t('projects.stepsLabel')}</span>
                <h2 id="g-steps-h">{t('projects.stepsTitle')}</h2>
              </div>
              <ol className="g-steps">
                {steps.map((step, i) => (
                  <li className="g-step" key={i}>
                    <span className="g-step__num" aria-hidden="true">{i + 1}</span>
                    <span className="g-step__text">{step}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {previousTasks.length > 0 && (
            <div className="g-pane__foot g-base">
              <span className="g-label">{t('projects.fromPreviousLabel')}</span>
              <div className="g-base__chips">
                {previousTasks.map((task) => (
                  <span className="g-ok-chip" key={task.id}>
                    <Check size={13} aria-hidden="true" />
                    <span>Task {task.position} · {task.trackName}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progressive hints: revealed one at a time, only when asked. */}
          {detail.hints.length > 0 && (
            <div className="g-hints">
              <span className="g-label">{t('projects.hintsLabel')}</span>
              {hintsShown.map((hint, i) => (
                <p className="g-hints__item g-bubble" key={i}>{hint}</p>
              ))}
              {hintsShown.length < detail.hints.length && (
                <button type="button" className="g-btn g-btn--quiet g-hints__more" onClick={showNextHint}>
                  {t('projects.hintAsk', { left: detail.hints.length - hintsShown.length })}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Teaching layer: the concept, an example, and where it was taught.
            A task must not demand knowledge it did not teach. */}
        {concepts.length > 0 && (
          <section className="g-pane g-pane--understand g-tile g-enter" aria-label={t('projects.guideLabel')}>
            <details className="g-guide" open>
              <summary>
                <span className="g-label">{t('projects.guideLabel')}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div className="g-guide__body">
                {concepts.map((block, i) =>
                  block.type === 'code' ? (
                    <pre className="g-guide__code" key={i}>{block.value}</pre>
                  ) : block.type === 'check' ? (
                    <GuideCheck block={block} key={i} />
                  ) : block.type === 'lesson' ? (
                    <GuideLesson block={block} key={i} />
                  ) : (
                    <p className="g-guide__text" key={i}>{block.value}</p>
                  ),
                )}
              </div>
            </details>
          </section>
        )}

        {/* Editor */}
        <section className="g-pane g-pane--editor g-enter" style={{ ['--d' as string]: '.1s' }} aria-label={t('projects.editorAria')}>
          <div className="g-tabs">
            <button type="button" className="g-tab" aria-pressed="true">
              {detail.trackName.toLowerCase().replace(/[^a-z0-9]/g, '')}.{FILE_EXT[detail.language] ?? detail.language}
            </button>
            <span className="g-tabs__saved" data-state={saved ? 'saved' : 'editing'}>
              {saved ? t('projects.saved') : t('projects.editing')}
            </span>
          </div>
          <TaskEditor
            code={code}
            onChange={editCode}
            language={detail.language}
            flagLine={flagLine}
            ariaLabel={t('projects.editorAria')}
          />
          <div className="g-editor__status">
            <span>{detail.language === 'python' ? 'Python' : detail.language.charAt(0).toUpperCase() + detail.language.slice(1)}</span>
            <span>{t('projects.editorHint')}</span>
          </div>
        </section>

        {/* Tests. Each row names the criterion it proves. */}
        <section className="g-pane g-pane--tests g-tile g-enter" style={{ ['--d' as string]: '.2s' }} aria-labelledby="g-tests-h">
          <div className="g-tests__head">
            <div className="g-pane__head">
              <span className="g-label">{t('projects.testsLabel')}</span>
              <h2 id="g-tests-h">{t('projects.testsTitleIdle')}</h2>
            </div>
            <span className="g-score" key={score} title={t('projects.scoreTitle')}>
              {score}/{total}
            </span>
          </div>
          <div className="g-segs" aria-hidden="true">
            {detail.tests.map((test, i) => (
              <span className="g-seg" data-state={states[i]} key={test.name} />
            ))}
          </div>
          <ol className="g-trows">
            {detail.tests.map((test, i) => (
              <li className="g-trow" data-state={states[i]} key={test.name}>
                <span className="g-mk" aria-hidden="true">
                  <span className="g-mk__ok"><Check size={13} /></span>
                  <span className="g-mk__no"><X size={12} /></span>
                </span>
                <span className="g-trow__name">{detail.criteria[i] ?? test.name}</span>
                <span className="g-trow__ms">
                  {states[i] === 'pass' || states[i] === 'fail' ? `${perCaseMs} ms` : ''}
                </span>
              </li>
            ))}
          </ol>

          {compileError && (
            <div className="g-result g-result--fail" role="status">
              <strong>{t('projects.compileErrorLabel')}</strong>
              <pre className="g-result__code">{compileError}</pre>
            </div>
          )}
          {failed && firstFail && (
            <div className="g-result g-result--fail" role="status">
              <strong>
                {t('projects.failExpected', { expected: firstFail.expected.trim() })}
                <br />
                {t('projects.failGot', { got: firstFail.got.trim() || t('projects.failEmpty') })}
              </strong>
              <span>{t('projects.failHint')}</span>
            </div>
          )}
          {allPassed && (
            <div className="g-result g-result--pass" role="status">
              <Check size={16} aria-hidden="true" />
              <span>{t('projects.allPassing')}</span>
            </div>
          )}

          <div className="g-pane__foot g-msg">
            <span className="g-avatar g-avatar--davi" aria-hidden="true">D</span>
            <div className="g-msg__body" aria-live="polite">
              <span className="g-who">{t('projects.reviewerName')} · {t('projects.roleReviewer')}</span>
              <p className="g-bubble" key={daviLine}>{daviLine}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

// Pointer to where the concept was taught: the guide says which trail and
// lesson covers it, the API resolves real ids, and the block deep-links the
// class in a new tab so the live code stays untouched.
function GuideLesson({ block }: { block: Extract<GuideBlock, { type: 'lesson' }> }) {
  const { t } = useTranslation();
  const href =
    block.trailId && block.lessonId ? `/trilhas/${block.trailId}/aula/${block.lessonId}` : null;
  const title = block.lessonTitle || t('projects.lessonFallback');
  return (
    <div className="g-lesson">
      <span className="g-label">{t('projects.seenInLabel')}</span>
      {href ? (
        <a className="g-lesson__link" href={href} target="_blank" rel="noreferrer">
          <span className="g-lesson__where">
            {block.trailName} · {title}
          </span>
          <span className="g-lesson__note">{block.note}</span>
        </a>
      ) : (
        <div className="g-lesson__link g-lesson__link--plain">
          <span className="g-lesson__where">
            {block.trailName} · {title}
          </span>
          <span className="g-lesson__note">{block.note}</span>
        </div>
      )}
    </div>
  );
}

// Checkpoint question inside the guide: qualitative, answered before coding.
// Wrong picks stay flagged and the student keeps trying; the right pick
// reveals the explanation. Nothing here gates the task or pays XP: it exists
// so passing the tests is not the same as copying the hint.
function GuideCheck({ block }: { block: Extract<GuideBlock, { type: 'check' }> }) {
  const { t } = useTranslation();
  const [wrongs, setWrongs] = useState<number[]>([]);
  const [right, setRight] = useState(false);

  function pick(i: number) {
    if (right || wrongs.includes(i)) return;
    if (i === block.answer) setRight(true);
    else setWrongs((list) => [...list, i]);
  }

  return (
    <div className="g-check" aria-label={t('projects.checkAria')}>
      <span className="g-label">{t('projects.checkLabel')}</span>
      <p className="g-check__ask">{block.ask}</p>
      <div className="g-check__opts">
        {block.options.map((opt, i) => (
          <button
            type="button"
            className="g-check__opt"
            data-state={right && i === block.answer ? 'right' : wrongs.includes(i) ? 'wrong' : 'idle'}
            onClick={() => pick(i)}
            key={i}
          >
            <span>{opt}</span>
          </button>
        ))}
      </div>
      {right && (
        <p className="g-check__why g-bubble g-pop" role="status">{block.why}</p>
      )}
    </div>
  );
}
