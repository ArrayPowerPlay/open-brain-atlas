/**
 * Application shell: header, the page of the current tab, and what must happen when the tab changes.
 */
import { lazy, Suspense, useEffect, useRef } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { Loading } from '../components/Loading.tsx';
import { usePageTitle } from '../components/usePageTitle.ts';
import { BrainPage } from '../features/brain/BrainPage.tsx';
import { useI18n } from '../i18n/index.ts';
import { formatRoute, type TabId } from '../router/routes.ts';
import { useRoute } from '../router/useRoute.ts';
import styles from './App.module.css';
import { Header } from './Header.tsx';

/** The page of each tab. All but the home page are downloaded when first opened. */
const PAGES = {
  brain: BrainPage,
  lessons: lazy(() => import('../features/lessons/LessonsPage.tsx')),
  lab: lazy(() => import('../features/lab/LabPage.tsx')),
  quiz: lazy(() => import('../features/quiz/QuizPage.tsx')),
  history: lazy(() => import('../features/history/HistoryPage.tsx')),
  facts: lazy(() => import('../features/facts/FactsPage.tsx')),
  resources: lazy(() => import('../features/resources/ResourcesPage.tsx')),
};

/** Shown while a tab's code is downloading. It already sets the tab's title. */
function PageLoading({ tab }: { tab: TabId }) {
  const { t } = useI18n();
  usePageTitle(t(`nav.${tab}`));
  return <Loading message={t('site.loading')} />;
}

/** Renders the site. Changing tab scrolls to the top and moves focus to the new page. */
export function App() {
  const route = useRoute();
  const { tab } = route;
  const { language, t } = useI18n();
  const main = useRef<HTMLElement>(null);
  const previousTab = useRef(tab);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [tab]);

  const Page = PAGES[tab];
  return (
    <div className={styles.app}>
      <a
        href={formatRoute(route)}
        className={styles.skipLink}
        onClick={(event) => {
          // A normal "#main" link would be read as a route.
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {t('site.skipToContent')}
      </a>
      <Header currentTab={tab} />
      <main ref={main} tabIndex={-1} aria-label={t(`nav.${tab}`)} className={styles.main}>
        <ErrorBoundary key={tab}>
          <Suspense fallback={<PageLoading tab={tab} />}>
            <Page />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
