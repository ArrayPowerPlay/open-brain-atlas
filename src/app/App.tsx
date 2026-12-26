/**
 * Application shell: header, the page of the current tab, and what must happen when the tab changes.
 */
import { lazy, Suspense, useEffect, useRef } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { Loading } from '../components/Loading.tsx';
import { UnknownAddressNotice } from '../components/UnknownAddressNotice.tsx';
import { usePageTitle } from '../components/usePageTitle.ts';
import { BrainPage } from '../features/brain/BrainPage.tsx';
import { useI18n } from '../i18n/index.ts';
import { formatRoute, type Route, type TabId } from '../router/routes.ts';
import { useRoute } from '../router/useRoute.ts';
import { startAtTop } from '../router/visits.ts';
import styles from './App.module.css';
import { Header } from './Header.tsx';

/** The page of each tab, and the dictionary, which belongs to the resources tab. All but the home page are downloaded when first opened. */
const PAGES = {
  brain: BrainPage,
  lessons: lazy(() => import('../features/lessons/LessonsPage.tsx')),
  lab: lazy(() => import('../features/lab/LabPage.tsx')),
  quiz: lazy(() => import('../features/quiz/QuizPage.tsx')),
  history: lazy(() => import('../features/history/HistoryPage.tsx')),
  facts: lazy(() => import('../features/facts/FactsPage.tsx')),
  resources: lazy(() => import('../features/resources/ResourcesPage.tsx')),
  glossary: lazy(() => import('../features/glossary/GlossaryPage.tsx')),
};

type PageId = keyof typeof PAGES;

/** Returns the page that a route shows. */
const pageOf = (route: Route): PageId => (route.tab === 'resources' && route.page) || route.tab;
/** Returns the text with the name of a page. */
const pageTitle = (page: PageId) => (page === 'glossary' ? 'glossary.title' : (`nav.${page}` satisfies `nav.${TabId}`));

/** Shown while a page's code is downloading. It already sets the title. */
function PageLoading({ page }: { page: PageId }) {
  const { t } = useI18n();
  usePageTitle(t(pageTitle(page)));
  return <Loading message={t('site.loading')} />;
}

/** Renders the site. Changing page moves the focus to the new page and shows its top, or the place where the visitor left it. */
export function App() {
  const route = useRoute();
  const page = pageOf(route);
  const { language, t } = useI18n();
  const main = useRef<HTMLElement>(null);
  const previousPage = useRef(page);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    startAtTop();
    main.current?.focus({ preventScroll: true });
  }, [page]);

  const Page = PAGES[page];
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
      <Header currentTab={route.tab} />
      <main ref={main} tabIndex={-1} aria-label={t(pageTitle(page))} className={styles.main}>
        <ErrorBoundary key={page}>
          <Suspense fallback={<PageLoading page={page} />}>
            <Page />
          </Suspense>
        </ErrorBoundary>
      </main>
      {/* The home page has a place of its own for it. */}
      {page !== 'brain' && <UnknownAddressNotice />}
    </div>
  );
}
