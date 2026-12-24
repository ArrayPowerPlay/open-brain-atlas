/**
 * Tests for keeping the settings of an experiment and the address in step. They use the flat drawing, because jsdom has no
 * WebGL; the pictures are covered by the end-to-end tests.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import LabPage from './LabPage.tsx';

vi.mock('../brain/scene/webgl.ts', () => ({ supportsWebGL: () => false }));

/** The slider that the tests move. */
const strength = () => screen.getByRole('slider', { name: 'Stimulation' });

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  window.location.hash = '#/lab/stimulate?strength=70&inputs=2&inhibition=0';
});

it('shows the settings of an address again after the visitor has been elsewhere', async () => {
  render(<LabPage />);
  fireEvent.change(strength(), { target: { value: '75' } });
  await waitFor(() => expect(window.location.hash).toBe('#/lab/stimulate?strength=75&inputs=2&inhibition=0'));
  window.location.hash = '#/lab';
  await waitFor(() => expect(strength()).toHaveValue('30'));
  window.location.hash = '#/lab/stimulate?strength=75&inputs=2&inhibition=0';
  await waitFor(() => expect(strength()).toHaveValue('75'));
});
