import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MobileMenu } from '../../components/MobileMenu';
import { Logo } from '../../components/Logo';
import { UserMenu } from '../../components/UserMenu';
import { ThemeToggle } from '../../components/ThemeToggle';
import { Check, ChevronRight, Flame } from '../../components/Icons';
import { useNavPrincipal } from '../../hooks/useNavPrincipal';
import { useAuth, useFeature } from '../../contexts/AuthContext';
import { useSeo } from '../../hooks/useSeo';
import { getInitials } from '../../utils/initials';
import { SprintBoard } from './SprintBoard';
import { TaskScreen } from './TaskScreen';
import { TaskDone } from './TaskDone';
import { SprintEnd } from './SprintEnd';
import { BitGuide } from './BitGuide';
import { useNow } from './useNow';
import {
  claimSprintTask,
  completeSprintTask,
  fetchSprint,
  fetchSprintCatalog,
  returnSprintTask,
  type SprintCatalogEntry,
  type SprintData,
  type SprintTaskCompletion,
} from '../../services/sprints';
// The game stylesheet travels in this page's lazy chunk, not in the shared
// bundle: the territory boundary is real, not just a folder convention.
import '../../styles/game.css';

// Territory of the sprint game. The student picks a project from the catalog
// (and with it the language and the area), then the board of that sprint; the
// task screen delivers, the celebration completes. The flag gates it all.
export function Projects() {
  const { t } = useTranslation();
  const { user: authUser } = useAuth();
  const nav = useNavPrincipal();
  const enabled = useFeature('projetos-guiados');
  useSeo({ titulo: t('projects.title'), descricao: t('projects.subtitle') });
  const now = useNow(60_000);

  const [catalog, setCatalog] = useState<SprintCatalogEntry[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [data, setData] = useState<SprintData | null>(null);
  const [failed, setFailed] = useState(false);
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [celebratingId, setCelebratingId] = useState<string | null>(null);
  // How many tests the delivered task had; the celebration speaks real numbers.
  const [testsTotal, setTestsTotal] = useState<number | null>(null);
  // What the engine answered for the task being celebrated: the XP earned and
  // the ranking after the delivery.
  const [completion, setCompletion] = useState<SprintTaskCompletion | null>(null);
  const delivering = useRef(false);
  // After the sprint ends, "back to projects" shows the finished board.
  const [forceBoard, setForceBoard] = useState(false);

  const reload = useCallback(async () => {
    try {
      if (selected) {
        setData(await fetchSprint(selected));
        setCatalog(null);
      } else {
        setCatalog(await fetchSprintCatalog());
        setData(null);
      }
      setFailed(false);
    } catch (err) {
      console.error('Failed to load the sprint game.', err);
      setFailed(true);
    }
  }, [selected]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!enabled) return <Navigate to="/home" replace />;

  const displayName = authUser?.name ?? '';
  const doing = data?.tasks.find((tk) => tk.status === 'doing') ?? null;
  const celebrating = celebratingId ? data?.tasks.find((tk) => tk.id === celebratingId) ?? null : null;
  const nextTask = celebrating ? data?.tasks.find((tk) => tk.locked) ?? null : null;

  function backToCatalog() {
    setSelected(null);
    setData(null);
    setCatalog(null);
    setForceBoard(false);
    setCelebratingId(null);
    setCompletion(null);
    setOpenTaskId(null);
  }

  // The board choreographs the move locally; this applies it to the engine
  // state and persists it. On failure the reload brings the truth back.
  async function moveTask(taskId: string, to: 'doing' | 'backlog') {
    setData((current) =>
      current
        ? {
            ...current,
            tasks: current.tasks.map((tk) => (tk.id === taskId ? { ...tk, status: to } : tk)),
          }
        : current,
    );
    try {
      if (to === 'doing') await claimSprintTask(taskId);
      else await returnSprintTask(taskId);
    } catch (err) {
      console.error('Failed to move the sprint task.', err);
      reload();
    }
  }

  // Delivering completes the task in the engine right away, so the celebration
  // speaks what the API answered instead of a copy of the XP rule. While the
  // request is in flight the button can be pressed again: the guard keeps the
  // completion to one call.
  async function deliverTask(taskId: string, deliveredTests: number) {
    if (delivering.current) return;
    delivering.current = true;
    try {
      const result = await completeSprintTask(taskId);
      // Delivering leaves the editor: forgetting to clear this
      // reopens the task screen as soon as the next task is picked.
      setOpenTaskId(null);
      setTestsTotal(deliveredTests);
      setCompletion(result);
      setCelebratingId(taskId);
    } catch (err) {
      console.error('Failed to complete the sprint task.', err);
    } finally {
      delivering.current = false;
    }
  }

  // Leaving the celebration goes back to the board; the reloaded data knows
  // the delivered task and whether the sprint just ended.
  function leaveCelebration() {
    setCelebratingId(null);
    setCompletion(null);
    reload();
  }

  return (
    <div className="home-shell">
      <div className="home">
        <header className="topbar">
          <MobileMenu />
          <Logo variant="solid" size={20} to="/home" />
          <nav className="nav">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nav__item${item.to === '/projetos' ? ' nav__item--active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="topbar__spacer" />
          <div className="streak-pill">
            <Flame size={16} /> {authUser?.streak ?? 0}
          </div>
          <ThemeToggle inline />
          <UserMenu
            initials={getInitials(displayName)}
            level={authUser?.level ?? 1}
            name={displayName}
            email={authUser?.email ?? ''}
          />
        </header>

        <div className="g-root">
          {selected && (data || failed) ? (
            data?.sprint.over && !forceBoard ? (
              <SprintEnd data={data} userInitials={getInitials(displayName)} onBackToProjects={backToCatalog} />
            ) : celebrating && data && completion && testsTotal !== null ? (
              <TaskDone
                sprint={data.sprint}
                task={celebrating}
                nextTask={nextTask}
                taskIndex={celebrating.position}
                totalTasks={data.sprint.totalTasks}
                testsTotal={testsTotal}
                xpEarned={completion.xpEarned}
                ranking={completion.ranking}
                onComplete={leaveCelebration}
              />
            ) : openTaskId && doing ? (
              <TaskScreen
                taskId={doing.id}
                deadline={data ? Date.parse(data.sprint.endsAt) : (now ?? 0)}
                taskMeta={data?.sprint ?? null}
                previousTasks={
                  data?.tasks
                    .filter((tk) => tk.status === 'done' && tk.position < doing.position)
                    .slice(-2)
                    .reverse() ?? []
                }
                onBack={() => setOpenTaskId(null)}
                onDeliver={(deliveredTests) => deliverTask(doing.id, deliveredTests)}
              />
            ) : (
              <SprintBoard
                data={data}
                failed={failed}
                onRetry={reload}
                onMove={moveTask}
                onOpenTask={setOpenTaskId}
                onBackToCatalog={backToCatalog}
                userInitials={getInitials(displayName)}
              />
            )
          ) : (
            <SprintCatalog
              entries={catalog}
              failed={failed}
              onRetry={reload}
              onChoose={setSelected}
              userInitials={getInitials(displayName)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// The catalog: the student browses the projects and picks one, which also
// picks the language and the area it lives in.
function SprintCatalog({
  entries,
  failed,
  onRetry,
  onChoose,
  userInitials,
}: {
  entries: SprintCatalogEntry[] | null;
  failed: boolean;
  onRetry: () => void;
  onChoose: (sprintId: string) => void;
  userInitials: string;
}) {
  const { t } = useTranslation();
  // Projects come in language twins sharing one product; the card shows a
  // chip per language and remembers the pick while the page lives.
  const [langByProduct, setLangByProduct] = useState<Record<string, string>>({});
  // First visits get Bit explaining the tab on a dark hero; the choice is
  // kept per browser, like the access token.
  const [introSeen, setIntroSeen] = useState(true);
  useEffect(() => {
    try {
      setIntroSeen(localStorage.getItem('@App:projectsIntro') === '1');
    } catch {
      setIntroSeen(false);
    }
  }, []);

  function dismissIntro() {
    setIntroSeen(true);
    try {
      localStorage.setItem('@App:projectsIntro', '1');
    } catch {
      // Private windows: showing it again next time is harmless.
    }
  }

  if (!entries) {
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

  return (
    <div className="g-page">
      <div className="g-page-head g-enter">
        <div className="g-page-head__text">
          <h1>{t('projects.title')}</h1>
          <p>{t('projects.subtitle')}</p>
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

      {!introSeen && (
        <section className="g-intro g-panel-dark g-enter" style={{ ['--d' as string]: '.08s' }} aria-label={t('projects.introAria')}>
          <BitGuide line={t('projects.bitWelcome')} cheer={false} mascotLabel={t('projects.bitAria')} enter={false} />
          <button type="button" className="g-btn g-btn--primary g-intro__cta" onClick={dismissIntro}>
            <span>{t('projects.introClose')}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </section>
      )}

      <section className="g-catalog" aria-label={t('projects.catalogAria')}>
        {entries.reduce<Array<{ product: string; variants: SprintCatalogEntry[] }>>((acc, entry) => {
          const group = acc.find((g) => g.product === entry.product);
          if (group) group.variants.push(entry);
          else acc.push({ product: entry.product, variants: [entry] });
          return acc;
        }, []).map((group, i) => {
          const picked =
            group.variants.find((v) => v.language === langByProduct[group.product]) ??
            group.variants.find((v) => v.delivered > 0) ??
            group.variants[0];
          const pct = Math.round((picked.delivered / Math.max(1, picked.totalTasks)) * 100);
          return (
            <article className="g-catalog__card g-tile g-enter" style={{ ['--d' as string]: `${0.08 + i * 0.08}s` }} key={group.product}>
              <div className={`g-catalog__head g-catalog__head--${picked.area}`}>
                <span className="g-catalog__head-area">{t(`projects.area_${picked.area}`)}</span>
                <span className="g-catalog__head-meta">
                  {t('projects.catalogTasks', { total: picked.totalTasks })}
                </span>
              </div>
              <div className="g-catalog__body">
                {group.variants.length > 1 && (
                  <div className="g-catalog__langs" role="group" aria-label={t('projects.langAria')}>
                    {group.variants.map((v) => (
                      <button
                        type="button"
                        className="g-catalog__lang"
                        data-on={v.language === picked.language ? 'on' : 'off'}
                        onClick={() => setLangByProduct((m) => ({ ...m, [group.product]: v.language }))}
                        key={v.id}
                      >
                        {v.language.toUpperCase()}
                      </button>
                    ))}
                  </div>
                )}
                <h2 className="g-catalog__title">{group.product}</h2>
                <p className="g-catalog__summary">{picked.summary}</p>
                {picked.recommendedTrail && (
                  <a
                    className="g-catalog__trail"
                    href={`/trilhas/${picked.recommendedTrail.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="g-label">{t('projects.recommendedLabel')}</span>
                    <span className="g-catalog__trail-name">{picked.recommendedTrail.name}</span>
                  </a>
                )}
                <div className="g-catalog__meter" aria-hidden="true">
                  <div className={`g-catalog__meter-fill${picked.over ? ' is-done' : ''}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="g-catalog__foot">
                  <span className="g-catalog__progress">
                    {picked.over ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        <span>{t('projects.catalogDone')}</span>
                      </>
                    ) : (
                      <span>
                        {t('projects.catalogProgress', { done: picked.delivered, total: picked.totalTasks })}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="g-btn g-btn--primary g-catalog__cta"
                    onClick={() => onChoose(picked.id)}
                  >
                    <span>
                      {picked.over
                        ? t('projects.catalogReview')
                        : picked.delivered > 0
                          ? t('projects.catalogContinue')
                          : t('projects.catalogStart')}
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
