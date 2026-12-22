/**
 * A region's name with its colour, the same way in lists, search results and links.
 */
import { REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './RegionName.module.css';

/** Renders a colour dot and the name; in Vietnamese the English name follows in a quieter tone. */
export function RegionName({ id }: { id: RegionId }) {
  const { language } = useI18n();
  const { name, color } = REGION_NAMES[id];
  return (
    <span className={styles.name}>
      <span className={styles.dot} style={{ background: `var(${color})` }} aria-hidden="true" />
      <span>
        {name[language]}
        {language === 'vi' && (
              <>
                {' '}
                <span className={styles.english}>({name.en})</span>
              </>
            )}
      </span>
    </span>
  );
}
