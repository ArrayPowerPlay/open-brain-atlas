/**
 * Tests for the application shell. The 3D scene is mocked because jsdom has no WebGL;
 * real rendering is covered by the end-to-end tests.
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';

vi.mock('../features/brain/BrainScene.tsx', () => ({
  default: () => <div data-testid="scene" />,
}));

describe('App', () => {
  it('shows the site title straight away and a loading message until the 3D scene arrives', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Open Brain Atlas' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);

    expect(await screen.findByTestId('scene')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
