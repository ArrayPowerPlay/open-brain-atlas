/**
 * Buttons that move the camera, for people who cannot or do not want to drag and scroll.
 */
import type { RefObject } from 'react';
import { IconButton } from '../../../components/IconButton.tsx';
import { MinusIcon, PlusIcon, ResetViewIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import type { BrainCanvasHandle } from '../scene/BrainView.tsx';
import styles from './ViewControls.module.css';

/** Renders zoom in, zoom out and "back to the first view" for one canvas. */
export function ViewControls({ canvas }: { canvas: RefObject<BrainCanvasHandle | null> }) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t('brain.viewControls')} className={styles.controls}>
      <IconButton label={t('brain.zoomIn')} onClick={() => canvas.current?.zoomIn()}>
        <PlusIcon />
      </IconButton>
      <IconButton label={t('brain.zoomOut')} onClick={() => canvas.current?.zoomOut()}>
        <MinusIcon />
      </IconButton>
      <IconButton label={t('brain.resetView')} onClick={() => canvas.current?.resetView()}>
        <ResetViewIcon />
      </IconButton>
    </div>
  );
}
