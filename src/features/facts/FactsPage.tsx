/**
 * Facts & myths tab. For now only the title and introduction.
 */
import { ContentPage } from '../../components/ContentPage.tsx';
import { useI18n } from '../../i18n/index.ts';

/** Renders the facts page. */
export default function FactsPage() {
  const { t } = useI18n();
  return <ContentPage title={t('facts.title')} intro={t('facts.intro')} />;
}
