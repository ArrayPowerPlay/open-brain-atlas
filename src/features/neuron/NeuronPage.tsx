/**
 * Neuron tab: animated scenes about how neurons work. For now only the title and introduction.
 */
import { ContentPage } from '../../components/ContentPage.tsx';
import { useI18n } from '../../i18n/index.ts';

/** Renders the neuron page. */
export default function NeuronPage() {
  const { t } = useI18n();
  return <ContentPage title={t('neuron.title')} intro={t('neuron.intro')} />;
}
