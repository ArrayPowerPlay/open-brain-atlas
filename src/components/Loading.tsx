/**
 * Loading message for parts of the site that are downloaded on demand.
 */
import styles from './Loading.module.css';

/** Renders a centred message. It fades in after a moment, so quick loads do not flicker. */
export function Loading({ message }: { message: string }) {
  return (
    <p role="status" className={styles.loading}>
      {message}
    </p>
  );
}
