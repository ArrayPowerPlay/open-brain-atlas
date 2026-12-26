/**
 * Layout for the reading pages (every tab except the 3D brain): title, one-sentence introduction, content.
 */
import type { ReactNode } from 'react';
import styles from './ContentPage.module.css';
import { usePageTitle } from './usePageTitle.ts';

interface ContentPageProps {
  /** Shown as the page's only h1 and in the browser tab. */
  title: string;
  intro: string;
  /** Links between the pages of one tab, above the title. */
  sections?: ReactNode;
  children?: ReactNode;
}

/**
 * Renders a centred column. Children may use its full width; long text inside them should be
 * limited with `max-width: var(--measure)`.
 */
export function ContentPage({ title, intro, sections, children }: ContentPageProps) {
  usePageTitle(title);
  return (
    <div className={sections ? styles.pageWithSections : styles.page}>
      {sections}
      <h1>{title}</h1>
      <p className={styles.intro}>{intro}</p>
      {children}
    </div>
  );
}
