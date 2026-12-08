import { AlertCircle, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArchiveCycleDialog } from './components/ArchiveCycleDialog';
import { Dialog } from './components/Dialog';
import { Header } from './components/Header';
import { EditorialIntro } from './components/EditorialIntro';
import { GrowthJournal, MobileGrowth } from './features/growth/GrowthJournal';
import { Herbarium } from './features/herbarium/Herbarium';
import { TaskWorkspace } from './features/tasks/TaskWorkspace';
import { useTasks } from './features/tasks/useTasks';
import { useTheme } from './hooks/useTheme';
import { openSection, useCompactLayout, useSection } from './hooks/useWorkspaceLayout';

const ARCHIVED_MESSAGE = 'Цветок сохранён. Начался новый цикл.';

export default function App() {
  const workspace = useTasks();
  const { theme, toggleTheme, themeStatus } = useTheme();
  const section = useSection();
  const compact = useCompactLayout();
  const [dialog, setDialog] = useState<'archive' | 'plant'>();
  const [archiveNotice, setArchiveNotice] = useState(false);
  const taskPage = useRef<HTMLElement>(null);
  const herbariumPage = useRef<HTMLElement>(null);
  const previousSection = useRef(section);
  const taskView = section === 'tasks';
  const plantProps = {
    completed: workspace.completed,
    total: workspace.tasks.length,
    speciesId: workspace.currentCycle.speciesId,
    onArchive: () => setDialog('archive'),
  };

  useLayoutEffect(() => {
    if (previousSection.current !== section) {
      previousSection.current = section;
      setDialog(undefined);
      window.scrollTo(0, 0);
      (section === 'tasks' ? taskPage : herbariumPage).current?.focus({ preventScroll: true });
    }
  }, [section]);

  function showHerbarium() {
    setArchiveNotice(false);
    openSection('herbarium');
  }

  return (
    <div className="bloom">
      <a
        className="skip-link"
        href={taskView ? '#workspace' : '#collection'}
        onClick={(event) => {
          event.preventDefault();
          (taskView ? taskPage : herbariumPage).current?.focus();
        }}
      >
        {taskView ? 'Перейти к задачам' : 'Перейти к гербарию'}
      </a>
      <div className="page-shell">
        <Header
          theme={theme}
          onThemeToggle={toggleTheme}
          section={section}
          specimenCount={workspace.herbarium.length}
        />
        <main className="page-grid" id="workspace" ref={taskPage} tabIndex={-1} hidden={!taskView}>
          <EditorialIntro />
          {compact && (
            <div className="page-growth-mobile">
              <MobileGrowth
                {...plantProps}
                active={taskView}
                onViewPlant={() => setDialog('plant')}
              />
            </div>
          )}
          <div className="page-tasks">
            {archiveNotice && (
              <div className="archive-notice">
                <p aria-hidden="true">{ARCHIVED_MESSAGE}</p>
                <button type="button" onClick={showHerbarium}>
                  Открыть гербарий
                </button>
                <button
                  type="button"
                  aria-label="Закрыть уведомление о сохранении"
                  onClick={() => setArchiveNotice(false)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            )}
            <TaskWorkspace key={workspace.currentCycle.id} workspace={workspace} />
          </div>
          {!compact && (
            <div className="page-journal">
              <GrowthJournal {...plantProps} active={taskView} />
            </div>
          )}
        </main>
        <main
          id="collection"
          className="collection-page"
          ref={herbariumPage}
          tabIndex={-1}
          hidden={taskView}
        >
          {!taskView && workspace.storageIssue && (
            <p className="task-storage-issue" role="alert">
              <AlertCircle aria-hidden="true" size={17} />
              {workspace.storageIssue}
            </p>
          )}
          <Herbarium
            entries={workspace.herbarium}
            nextSpecimenNumber={workspace.nextSpecimenNumber}
            onBack={() => openSection('tasks')}
            onRemove={workspace.removeSpecimen}
          />
        </main>
        <footer className="site-footer">
          <span lang="en">GOOD THINGS TAKE TIME.</span>
        </footer>
      </div>
      <p className={themeStatus ? 'theme-status' : 'sr-only'} role="status" aria-live="polite">
        {themeStatus}
      </p>
      <p className="sr-only" role="status">
        {archiveNotice ? ARCHIVED_MESSAGE : ''}
      </p>
      {dialog === 'plant' && (
        <Dialog
          title="Журнал роста"
          onClose={() => setDialog(undefined)}
          className="plant-preview-dialog"
        >
          <GrowthJournal {...plantProps} />
        </Dialog>
      )}
      {dialog === 'archive' && (
        <ArchiveCycleDialog
          workspace={workspace}
          onClose={() => setDialog(undefined)}
          onSaved={() => {
            setDialog(undefined);
            setArchiveNotice(true);
            requestAnimationFrame(() => taskPage.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </div>
  );
}
