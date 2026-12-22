/**
 * Quiz tab: four ways to practise brain regions. For now only the title and introduction.
 */
import { ContentPage } from '../../components/ContentPage.tsx';
import { useI18n } from '../../i18n/index.ts';

/** Renders the quiz page. */
export default function QuizPage() {
  const { t } = useI18n();
  return <ContentPage title={t('quiz.title')} intro={t('quiz.intro')} />;
}
