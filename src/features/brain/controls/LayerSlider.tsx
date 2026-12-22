/**
 * Slider that peels the brain from the outside in.
 */
import { LAYERS } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './LayerSlider.module.css';

interface LayerSliderProps {
  /** Index in LAYERS of the outermost layer still shown. */
  level: number;
  onChange: (level: number) => void;
}

/** Renders the slider with one dot per layer and the name of the layer now on the outside. */
export function LayerSlider({ level, onChange }: LayerSliderProps) {
  const { t } = useI18n();
  const layer = LAYERS[level] ?? LAYERS[0];
  const name = t(`brain.layer.${layer}`);
  return (
    <label className={styles.slider}>
      <span className={styles.text}>
        <span>{t('brain.layers.label')}</span>
        <span className={styles.current} aria-hidden="true">
          {name}
        </span>
      </span>
      <span className={styles.track}>
        <span className={styles.dots} aria-hidden="true">
          {LAYERS.map((id, index) => (
            <span key={id} data-passed={index <= level} />
          ))}
        </span>
        <input
          type="range"
          aria-label={t('brain.layers.label')}
          aria-valuetext={name}
          min={0}
          max={LAYERS.length - 1}
          step={1}
          value={level}
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
      </span>
    </label>
  );
}
