/**
 * A region's name as an answer: without its colour, which would link it to the model.
 */
import { REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './modes.module.css';

/** Renders the name; in Vietnamese the English name follows in a quieter tone. */
export function PlainRegionName({ id }: { id: RegionId }) {
  const { language } = useI18n();
  const { name } = REGION_NAMES[id];
  if (language === 'en') return name.en;
  return (
    <>
      {name.vi} <span className={styles.english}>({name.en})</span>
    </>
  );
}
