/**
 * Tests that the picture of the grip names nerve ending and muscle fibre, in both languages and with larger letters on
 * phones, and that the hand has its thumb and fingertips in front of the cup once it is closed.
 */
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { handMovement } from '../../../../data/lessons/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../../../i18n/index.ts';
import { GripHand } from './GripHand.tsx';
import { BEFORE, CLOSE } from './gripPose.ts';
import { gripShape } from './gripShape.ts';

/** Draws the picture at a moment, in one language. */
function draw(language: 'en' | 'vi', compact: boolean) {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY }));
  return render(<svg><GripHand time={CLOSE.end} compact={compact} /></svg>);
}

describe('GripHand', () => {
  beforeEach(() => localStorage.clear());

  it.each(['en', 'vi'] as const)('names nerve ending and muscle fibre (%s)', (language) => {
    draw(language, false);
    for (const label of ['nerveEnding', 'muscleFibre'] as const) expect(screen.getByText(handMovement.labels[label][language])).toBeInTheDocument();
  });

  it('writes larger on phones', () => {
    const size = (compact: boolean) => {
      const { container, unmount } = draw('en', compact);
      const value = Number(container.querySelector('text')!.getAttribute('font-size'));
      unmount();
      return value;
    };
    expect(size(true)).toBeGreaterThan(size(false) * 1.4);
  });

  it('shows the fingertips in front of the cup only when they have come round it', () => {
    expect(gripShape(BEFORE).tips.map(({ strength }) => strength)).toEqual([0, 0, 0, 0]);
    expect(gripShape(CLOSE.end + 0.1).tips.map(({ strength }) => strength)).toEqual([1, 1, 1, 1]);
  });

  it('draws arm, palm and fingers as one closed line', () => {
    for (const time of [BEFORE, (CLOSE.start + CLOSE.end) / 2, CLOSE.end]) expect(gripShape(time).thumb.outline.match(/M/g)).toHaveLength(1);
    expect(gripShape(BEFORE).behind.outline.match(/M/g)).toHaveLength(1);
  });
});
