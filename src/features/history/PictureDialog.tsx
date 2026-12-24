/**
 * Shows one picture as large as the screen allows, with its description and credit.
 */
import { useEffect, useRef } from 'react';
import { IconButton } from '../../components/IconButton.tsx';
import { CloseIcon } from '../../components/icons.tsx';
import type { HistoryImage } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { PictureCredit } from './PictureCredit.tsx';
import styles from './PictureDialog.module.css';

interface PictureDialogProps {
  image: HistoryImage;
  /** Name of the event the picture belongs to. */
  name: string;
  onClose: () => void;
}

/**
 * Renders the picture above the page. The native dialog keeps the focus inside, closes with Escape and gives the focus
 * back to the button that opened it. A press beside the picture closes it as well.
 */
export function PictureDialog({ image, name, onClose }: PictureDialogProps) {
  const { t, pick } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    // The keyboard has Escape and the button for what a press on the empty space does.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      aria-label={name}
      className={styles.dialog}
      onClose={onClose}
      onClick={({ target }) => {
        if (target instanceof HTMLElement && !target.closest('img, figcaption, button')) dialog.current?.close();
      }}
    >
      <div className={styles.close}>
        <IconButton label={t('history.close')} onClick={() => dialog.current?.close()}>
          <CloseIcon />
        </IconButton>
      </div>
      <figure className={styles.figure}>
        <img
          src={`${import.meta.env.BASE_URL}${image.src}`}
          alt={pick(image.alt)}
          width={image.width}
          height={image.height}
        />
        <figcaption>
          <p>{pick(image.alt)}</p>
          <PictureCredit credit={image.credit} />
        </figcaption>
      </figure>
    </dialog>
  );
}
