/**
 * Text button in two weights. Accepts every native button attribute except className.
 */
import type { ComponentProps } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends Omit<ComponentProps<'button'>, 'className'> {
  /** `primary` for the one main action of a view, `secondary` (default) for the rest. */
  variant?: 'primary' | 'secondary';
}

/** Renders a button at least 44px high. It does not submit forms unless `type` says so. */
export function Button({ variant = 'secondary', type = 'button', ...props }: ButtonProps) {
  return <button {...props} type={type} className={styles[variant]} />;
}
