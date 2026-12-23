/**
 * Button that turns the "glowing brain" on and off.
 */
import { SparkIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import styles from './GlowToggle.module.css';

interface GlowToggleProps {
  on: boolean;
  onChange: (on: boolean) => void;
}

/** Renders the button and, while the mode is on, the remark that the signal paths are an illustration. */
export function GlowToggle({ on, onChange }: GlowToggleProps) {
  const { t } = useI18n();
  return (
    <div className={styles.glow}>
      <button type="button" className={styles.button} aria-pressed={on} onClick={() => onChange(!on)}>
        <SparkIcon />
        {t('brain.glow.label')}
        <span className={styles.switch} aria-hidden="true" />
      </button>
      {on && <p className={styles.note}>{t('brain.glow.note')}</p>}
    </div>
  );
}
