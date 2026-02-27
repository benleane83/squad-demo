import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReactionButtons from '../components/ReactionButtons';

const STORAGE_KEY = 'metacritic-tracker-reactions';

describe('ReactionButtons', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders all three reaction buttons', () => {
    render(<ReactionButtons releaseId={1} />);
    expect(screen.getByTitle('Interested')).toBeInTheDocument();
    expect(screen.getByTitle('Watched')).toBeInTheDocument();
    expect(screen.getByTitle('Not Interested')).toBeInTheDocument();
  });

  it('toggles interested on click', async () => {
    const user = userEvent.setup();
    render(<ReactionButtons releaseId={1} />);

    const btn = screen.getByTitle('Interested');
    await user.click(btn);

    // Check active state by class
    expect(btn.className).toContain('bg-blue-600');
  });

  it('toggles off when clicking same reaction twice', async () => {
    const user = userEvent.setup();
    render(<ReactionButtons releaseId={1} />);

    const btn = screen.getByTitle('Watched');
    await user.click(btn);
    expect(btn.className).toContain('bg-green-600 text-white');

    await user.click(btn);
    expect(btn.className).not.toContain('bg-green-600 text-white');
  });

  it('renders compact mode without labels', () => {
    render(<ReactionButtons releaseId={1} compact />);
    // In compact mode, labels are not rendered (only emojis)
    expect(screen.queryByText('Interested', { exact: true })).not.toBeInTheDocument();
    // But the buttons still exist via title
    expect(screen.getByTitle('Interested')).toBeInTheDocument();
  });

  it('renders full mode with labels', () => {
    render(<ReactionButtons releaseId={1} />);
    expect(screen.getByText('Interested', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Watched', { exact: true })).toBeInTheDocument();
  });
});
