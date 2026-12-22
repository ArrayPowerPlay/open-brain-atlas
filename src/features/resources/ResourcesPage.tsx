/**
 * Resources tab: links for beginners, each with a summary. For now only the title and introduction.
 */
import { ContentPage } from '../../components/ContentPage.tsx';
import { useI18n } from '../../i18n/index.ts';

/** Renders the resources page. */
export default function ResourcesPage() {
  const { t } = useI18n();
  return <ContentPage title={t('resources.title')} intro={t('resources.intro')} />;
}
