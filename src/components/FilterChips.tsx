/**
 * A row of choices of which exactly one is active, each with the number of entries it leaves.
 */
import type { ReactNode } from 'react';
import styles from './FilterChips.module.css';

interface FilterChipsProps<Id extends string> {
  /** Says what is being chosen. Only read aloud. */
  legend: string;
  /** Unique on the page; it ties the radio buttons together. */
  name: string;
  options: readonly { id: Id; label: string; count: number; icon?: ReactNode }[];
  value: Id;
  onChange: (id: Id) => void;
}

/** Renders the choices as native radio buttons, so that the arrow keys work. */
export function FilterChips<Id extends string>({ legend, name, options, value, onChange }: FilterChipsProps<Id>) {
  return (
    <fieldset className={styles.chips}>
      <legend className="visually-hidden">{legend}</legend>
      {options.map(({ id, label, count, icon }) => (
        <label key={id}>
          <input
            type="radio"
            name={name}
            className="visually-hidden"
            checked={value === id}
            onChange={() => onChange(id)}
          />
          {icon}
          <span>{label}</span> <span className={styles.count}>{count}</span>
        </label>
      ))}
    </fieldset>
  );
}
