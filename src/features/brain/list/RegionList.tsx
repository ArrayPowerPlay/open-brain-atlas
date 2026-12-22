/**
 * Every region as text: grouped by layer, with areas nested under their lobe. It works without a mouse and
 * without 3D graphics.
 */
import { getChildRegions, LAYERS, REGIONS, type RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { RegionName } from '../panel/RegionName.tsx';
import styles from './RegionList.module.css';

interface RegionListProps {
  selected: RegionId | null;
  /** Called when a link is followed; the link itself changes the address. */
  onFollow: () => void;
}

/** Layers that contain regions. White matter is only shown for context. */
const GROUPS = LAYERS.map((layer) => ({
  layer,
  regions: REGIONS.filter((region) => region.layer === layer && region.parent === null),
})).filter(({ regions }) => regions.length > 0);

/** Renders the list. */
export function RegionList({ selected, onFollow }: RegionListProps) {
  const { t } = useI18n();

  /** Renders one region and, below it, the areas inside it. */
  const renderRegion = (id: RegionId) => {
    const children = getChildRegions(id);
    return (
      <li key={id}>
        <a
          href={formatRoute({ tab: 'brain', region: id })}
          aria-current={id === selected ? 'true' : undefined}
          onClick={onFollow}
        >
          <RegionName id={id} />
        </a>
        {children.length > 0 && <ul>{children.map((child) => renderRegion(child.id))}</ul>}
      </li>
    );
  };

  return (
    <section id="region-list" className={styles.list} aria-label={t('brain.list.label')}>
      {GROUPS.map(({ layer, regions }) => (
        <div key={layer}>
          <h2>{t(`brain.layer.${layer}`)}</h2>
          <ul>{regions.map((region) => renderRegion(region.id))}</ul>
        </div>
      ))}
    </section>
  );
}
