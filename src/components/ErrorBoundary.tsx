/**
 * Keeps a failure in one part of the page (such as code that could not be downloaded) from blanking the site.
 */
import { Component, type ReactNode } from 'react';
import { useI18n } from '../i18n/index.ts';
import { Button } from './Button.tsx';
import styles from './ErrorBoundary.module.css';

/** Explains the problem, in the page's own words if it has any, and offers a full reload, because browsers do not retry a failed module download. */
function ErrorMessage({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div role="alert" className={styles.error}>
      {children ?? <p>{t('site.loadError')}</p>}
      <Button variant="primary" onClick={() => window.location.reload()}>
        {t('site.reload')}
      </Button>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Replaces the general text above the reload button, to say what exactly is missing. */
  message?: ReactNode;
  /** Shown instead of the message, for example null where the page still works without the children. */
  fallback?: ReactNode;
  /** Called once a child has failed, so that the page can hide what depends on it. */
  onFail?: () => void;
}

/**
 * Shows an error message, or the `fallback` if there is one, in place of its children when one of them fails to load or render.
 * Give it a `key` that changes with the content to try again. React logs the error to the console.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  /** Switches to the error message after a child has failed. */
  static getDerivedStateFromError() {
    return { failed: true };
  }

  /** Tells the page about the failure. */
  override componentDidCatch() {
    this.props.onFail?.();
  }

  /** Renders the children, or what takes their place after a failure. */
  override render() {
    const { children, message, fallback } = this.props;
    if (!this.state.failed) return children;
    return fallback === undefined ? <ErrorMessage>{message}</ErrorMessage> : fallback;
  }
}
