import { useEffect, useMemo, useRef, useState } from 'react';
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
import { useCountdown } from './useCountdown';

// The run reply animates one case at a time (T3/T4/T5), straight from the spec.
const CASE_MS = 560;

type TestState = 'idle' | 'run' | 'pass' | 'fail';

// Screen 2 of the sprint game: the task. The spec the PO wrote on the left,
// the editor in the middle (persisted to the engine), the tests on the right
// running for real on the runner; each criterion lights up with the case that
// proves it.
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
  // Best effort: a traceback line in the failing case's stderr flags the line
  // (Python writes "line 12", Kotlin "Solution.kt:12").
  const flagLine = firstFail
    ? Number(/line (\d+)|\.kt:(\d+)/.exec(firstFail.stderr)?.slice(1).find(Boolean) ?? 0) || null
    : null;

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
              title={t('projects.deliverLockedTitle', { total })}
            >
              {t('projects.deliver')}
            </button>
          )}
        </div>
      </div>

      <div className="g-task">
        {/* Specification. Bit delivers the PO's actual ask for this task. */}
        <section className="g-pane g-pane--spec g-tile g-enter" aria-labelledby="g-spec-h">
          <BitGuide
            line={t('projects.bitTaskAsk', { ask: detail.description })}
            cheer={allPassed}
            mascotLabel={t('projects.bitAria')}
            mascotSize={64}
            enter={false}
          />
          <div className="g-pane__head">
            <span className="g-label">{t('projects.specLabel')}</span>
            <h2 id="g-spec-h">{t('projects.specTitle')}</h2>
          </div>

          {/* Teaching layer: the concept, an example, and where to start.
              A task must not demand knowledge it did not teach. */}
          {detail.guide.length > 0 && (
            <details className="g-guide" open>
              <summary>
                <span className="g-label">{t('projects.guideLabel')}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div className="g-guide__body">
                {detail.guide.map((block, i) =>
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
          )}

          <ol className="g-crits">
            {detail.criteria.map((crit, i) => (
              <li className="g-crit" data-state={states[i] ?? 'idle'} key={crit}>
                <span className="g-mk" aria-hidden="true">
                  <span className="g-mk__num">{i + 1}</span>
                  <span className="g-mk__ok"><Check size={13} /></span>
                  <span className="g-mk__no"><X size={12} /></span>
                </span>
                <span className="g-crit__text">{crit}</span>
              </li>
            ))}
          </ol>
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
          <CodeEditor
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

        {/* Tests */}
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
                <span className="g-trow__name">{test.name}</span>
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
                {t('projects.failExpectedGot', {
                  expected: firstFail.expected.trim(),
                  got: firstFail.got.trim() || t('projects.failEmpty'),
                })}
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
              <span className="g-who">DAVI · {t('projects.roleReviewer')}</span>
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

const FILE_EXT: Record<string, string> = { python: 'py', javascript: 'js', kotlin: 'kt' };

// Editable code with a highlight layer behind a transparent textarea. Both
// layers are absolutely stacked and share one padding scheme, so the caret
// lands exactly on the painted text; line numbers are CSS counters on the
// painted layer, which keeps the two layers from ever drifting apart.
function CodeEditor({
  code,
  onChange,
  language,
  flagLine,
  ariaLabel,
}: {
  code: string;
  onChange: (next: string) => void;
  language: string;
  flagLine: number | null;
  ariaLabel: string;
}) {
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const hlRef = useRef<HTMLPreElement>(null);

  const lines = useMemo(() => code.split('\n'), [code]);

  function syncScroll() {
    const area = areaRef.current;
    if (!area) return;
    if (hlRef.current) {
      hlRef.current.scrollTop = area.scrollTop;
      hlRef.current.scrollLeft = area.scrollLeft;
    }
  }

  return (
    <div className="g-code-wrap">
      <pre className="g-hl" ref={hlRef} aria-hidden="true">
        <code>
          {lines.map((line, i) => (
            <div className={`g-ln${flagLine === i + 1 ? ' g-ln--flag' : ''}`} key={i}>
              {highlight(line, language)}
            </div>
          ))}
        </code>
      </pre>
      <textarea
        className="g-code-input"
        ref={areaRef}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label={ariaLabel}
      />
    </div>
  );
}

// Tiny highlight: keywords, strings and comments. The real editor (CodeMirror)
// can arrive later; this is the game's stand-in.
const PY_TOKEN =
  /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|return|if|not|in|for|len|and|or|else|True|False|None)\b|\b(\d+)\b/g;
// Kotlin and Go share the brace family: line comments start with // and strings
// use double quotes.
const CURLY_KEYWORDS =
  'fun|val|var|return|if|else|when|for|in|is|as|null|true|false|object|class|import|package|func|range|map|struct|interface|go|defer|chan|const|type|switch|case|default|nil';
const CURLY_TOKEN = new RegExp(
  `(\\/\\/[^\\n]*)|("(?:[^"\\\\]|\\\\.)*")|\\b(${CURLY_KEYWORDS})\\b|\\b(\\d+)\\b`,
  'g',
);

function highlight(line: string, language: string): React.ReactNode {
  const token = language === 'python' ? PY_TOKEN : CURLY_TOKEN;
  const out: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  token.lastIndex = 0;
  while ((match = token.exec(line)) !== null) {
    if (match.index > last) out.push(line.slice(last, match.index));
    const cls = match[1] ? 'g-c' : match[2] ? 'g-s' : match[3] ? 'g-k' : 'g-n';
    out.push(
      <span className={cls} key={match.index}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out.length ? out : ' ';
}
