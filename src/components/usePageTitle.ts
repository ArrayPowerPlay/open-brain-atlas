/**
 * Browser tab title.
 */
import { useEffect } from 'react';
import { useI18n } from '../i18n/index.ts';

/**
 * Sets the browser tab title to "<page> · Open Brain Atlas".
 * Exactly one component on screen should call it, normally the page itself.
 */
export function usePageTitle(page: string) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = t('site.pageTitle', { page });
  }, [page, t]);
}
