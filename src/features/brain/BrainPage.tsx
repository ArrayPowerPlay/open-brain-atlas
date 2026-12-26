/**
 * 3D brain tab, the home page. The address decides which region is open, so links, search, list, model and
 * the back button all work the same way. Three.js and the panel load on demand.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary.tsx';
import { IconButton } from '../../components/IconButton.tsx';
import { CloseIcon, ListIcon } from '../../components/icons.tsx';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { displayName, getRegion, isRegionId, LAYERS, REGION_NAMES, type RegionId } from '../../data/regions/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { createPreference } from '../../lib/preference.ts';
import { navigate, useRoute } from '../../router/useRoute.ts';
import styles from './BrainPage.module.css';
import { GlowToggle } from './controls/GlowToggle.tsx';
import { LayerSlider } from './controls/LayerSlider.tsx';
import { ModelInfo } from './controls/ModelInfo.tsx';
import { ViewControls } from './controls/ViewControls.tsx';
import { RegionList } from './list/RegionList.tsx';
import { BrainView, type BrainCanvasHandle } from './scene/BrainView.tsx';
import { supportsWebGL } from './scene/webgl.ts';
import { RegionSearch } from './search/RegionSearch.tsx';
import { useStageInset } from './useStageInset.ts';

/** Downloads the panel with its texts and reading list. */
const loadPanel = () => import('./panel/RegionPanel.tsx');
const RegionPanel = lazy(loadPanel);

/** How long the "unknown region" notice stays, in milliseconds. */
const NOTICE_TIME = 7000;

/** Remembers that the visitor has already moved the model, so the hint does not come back. */
const hintPreference = createPreference<'show' | 'done'>({
  key: 'oba-brain-hint',
  values: ['show', 'done'],
  detect: () => 'show',
});

/** Whether the brain is shown as glowing glass with signals inside, as it is on the first visit, or in the colours of its regions. */
const glowPreference = createPreference<'on' | 'off'>({
  key: 'oba-brain-glow',
  values: ['on', 'off'],
  detect: () => 'on',
});

/** Renders the brain over the whole area between the navigation bars, with controls and panel on top. */
export function BrainPage() {
  const { t, language } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'brain' ? route.region : undefined;
  const selected = isRegionId(requested) ? requested : null;
  const isUnknown = requested !== undefined && selected === null;
  usePageTitle(selected ? displayName(selected, language) : t('nav.brain'));

  const stage = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const free = useRef<HTMLDivElement>(null);
  const canvas = useRef<BrainCanvasHandle>(null);
  const inset = useStageInset(stage, free, selected !== null);
  const hint = hintPreference.use();
  const glowing = glowPreference.use() === 'on';
  const [has3D, setHas3D] = useState(supportsWebGL);
  const [reportFailure] = useState(() => () => setHas3D(false));
  const [listOpen, setListOpen] = useState(false);
  const [notice, setNotice] = useState(false);

  // The chosen level stays as it is; a selected region only shows its layer for as long as it is open.
  const [level, setLevel] = useState(0);
  const shownLevel = selected ? Math.min(level, LAYERS.indexOf(getRegion(selected).layer)) : level;
  const visibleLayers = useMemo(() => LAYERS.slice(shownLevel), [shownLevel]);
  const highlighted = useMemo(() => (selected ? [selected] : []), [selected]);

  // Keyboard focus moves to the panel only when a control on this page opened it, and comes back on closing.
  const [takeFocus, setTakeFocus] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  if (isUnknown && !notice) setNotice(true);
  useEffect(() => {
    if (isUnknown) navigate({ tab: 'brain' }, { replace: true });
  }, [isUnknown]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), NOTICE_TIME);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    // Fetch the panel early, so that the first click opens it at once. A failure shows up when it is needed.
    loadPanel().catch(() => undefined);
  }, []);

  /** Prepares for a region opened with a link, the list or the search box. */
  const followRegion = useCallback(() => {
    // A link inside the panel, or in the card of a word there, disappears with it, so keep the control that opened the panel first.
    const active = document.activeElement;
    if (active instanceof HTMLElement && !slot.current?.contains(active) && !active.closest('[popover]')) opener.current = active;
    setTakeFocus(true);
  }, []);

  /** Closes the panel and returns the focus to where the visitor was, if it was inside the panel. */
  const close = useCallback(() => {
    if (slot.current?.contains(document.activeElement)) opener.current?.focus();
    navigate({ tab: 'brain' });
  }, []);

  useEffect(() => {
    if (!selected) return;
    /** Escape closes the panel from anywhere on the page. */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selected, close]);

  const openFromSearch = (id: RegionId) => {
    followRegion();
    navigate({ tab: 'brain', region: id });
  };

  /** Selects a region on the model. The pointer is already where the visitor looks, so focus stays put. */
  const openFromModel = (id: RegionId) => {
    setTakeFocus(false);
    navigate({ tab: 'brain', region: id });
  };

  /** Names the region under the pointer, and the lobe it is a part of. */
  const describeRegion = (id: RegionId) => {
    const { parent } = getRegion(id);
    return (
      <>
        {displayName(id, language)}{' '}
        {parent && (
          <small>
            {t('brain.panel.partOf')} {REGION_NAMES[parent].name[language]}
          </small>
        )}
      </>
    );
  };

  /** Peels to a level. Peeling past the open region closes it. */
  const changeLevel = (next: number) => {
    setLevel(next);
    if (selected && next > LAYERS.indexOf(getRegion(selected).layer)) navigate({ tab: 'brain' });
  };

  return (
    <div ref={stage} className={styles.stage} data-region-open={selected !== null}>
      <h1 className="visually-hidden">Open Brain Atlas</h1>
      <div ref={free} className={styles.free} />

      <div className={styles.finder}>
        <div className={styles.finderBar}>
          <RegionSearch onSelect={openFromSearch} />
          <IconButton
            label={t(listOpen ? 'brain.list.close' : 'brain.list.open')}
            aria-expanded={listOpen}
            onClick={() => setListOpen(!listOpen)}
          >
            {listOpen ? <CloseIcon /> : <ListIcon />}
          </IconButton>
        </div>
        {listOpen && <RegionList selected={selected} onFollow={followRegion} />}
      </div>

      <div className={styles.scene}>
        <BrainView
          ref={canvas}
          label={t('brain.canvasLabel')}
          visibleLayers={visibleLayers}
          highlighted={highlighted}
          glowing={glowing}
          focus={selected}
          inset={inset}
          getHoverLabel={describeRegion}
          failureHint={t('brain.loadError.hint')}
          onFail={reportFailure}
          onRegionClick={openFromModel}
          onInteract={() => {
            if (hint === 'show') hintPreference.set('done');
          }}
        />
      </div>

      {notice && (
        <p role="status" className={styles.notice}>
          {t('brain.unknownRegion')}
        </p>
      )}

      {has3D && (
        <div className={styles.controls}>
          <div className={styles.glow}>
            <GlowToggle on={glowing} onChange={(on) => glowPreference.set(on ? 'on' : 'off')} />
          </div>
          <div className={styles.peel}>
            {hint === 'show' && !selected && !notice && <p className={styles.hint}>{t('brain.hint')}</p>}
            <div className={styles.slider}>
              <LayerSlider level={shownLevel} onChange={changeLevel} />
            </div>
          </div>
          <ModelInfo />
          <ViewControls canvas={canvas} />
        </div>
      )}

      <div ref={slot} className={styles.slot}>
        {selected && (
          <ErrorBoundary>
            <Suspense fallback={null}>
              <RegionPanel
                key={selected}
                id={selected}
                takeFocus={takeFocus}
                onClose={close}
                onFollowRegion={followRegion}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
}
