/**
 * Labelled drop-down built on the native select, which works well with fingers, keyboards and screen readers.
 */
import type { ComponentProps } from 'react';
import { ChevronIcon } from './icons.tsx';
import styles from './Select.module.css';

interface SelectProps extends Omit<ComponentProps<'select'>, 'className'> {
  label: string;
  /** Keeps the label for screen readers only, where the options explain themselves. */
  hideLabel?: boolean;
}

/** Renders the label, above the select or hidden. Pass `option` elements as children. */
export function Select({ label, hideLabel, children, ...props }: SelectProps) {
  return (
    <label className={styles.field}>
      <span className={hideLabel ? 'visually-hidden' : styles.label}>{label}</span>
      <span className={styles.control}>
        <select {...props}>{children}</select>
        <ChevronIcon />
      </span>
    </label>
  );
}
