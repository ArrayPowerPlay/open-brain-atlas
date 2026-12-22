/**
 * Square button that shows only an icon (or a very short text) and has a spoken name.
 */
import type { ComponentProps } from 'react';
import styles from './IconButton.module.css';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'aria-label' | 'title'> {
  /** What the button does, for screen readers and as a tooltip. */
  label: string;
}

/** Renders a 44×44px button without a visible frame until it is hovered or focused. */
export function IconButton({ label, type = 'button', ...props }: IconButtonProps) {
  return <button {...props} type={type} aria-label={label} title={label} className={styles.button} />;
}
