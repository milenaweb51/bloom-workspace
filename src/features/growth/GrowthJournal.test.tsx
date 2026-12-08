import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GrowthJournal } from './GrowthJournal';

describe('GrowthJournal', () => {
  it('updates the accessible stage scale without remounting the illustration', () => {
    const { rerender } = render(<GrowthJournal completed={1} total={5} speciesId="lavender" />);
    const illustration = screen.getByRole('img', { name: 'Лаванда · Росток' });
    const scale = screen.getByRole('list', { name: 'Пять стадий роста' });
    expect(within(scale).getByText('Росток').parentElement).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20');

    rerender(<GrowthJournal completed={2} total={5} speciesId="lavender" />);
    expect(screen.getByRole('img', { name: 'Лаванда · Развитие' })).toBe(illustration);
    expect(within(scale).getByText('Росток').parentElement).not.toHaveAttribute('aria-current');
    expect(within(scale).getByText('Развитие').parentElement).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('celebrates a live transition and does not replay it on reopening the journal', () => {
    const onArchive = vi.fn();
    const { container, rerender, unmount } = render(
      <GrowthJournal completed={3} total={4} onArchive={onArchive} />,
    );
    expect(screen.queryByRole('button', { name: 'Сохранить в гербарий' })).not.toBeInTheDocument();

    rerender(<GrowthJournal completed={4} total={4} onArchive={onArchive} />);
    expect(screen.getByRole('button', { name: 'Сохранить в гербарий' })).toBeInTheDocument();
    expect(container.querySelector('.growth-pollen')).toBeInTheDocument();

    rerender(<GrowthJournal completed={4} total={4} onArchive={onArchive} active={false} />);
    rerender(<GrowthJournal completed={4} total={4} onArchive={onArchive} />);
    expect(container.querySelector('.growth-pollen')).not.toBeInTheDocument();

    unmount();
    const reloaded = render(<GrowthJournal completed={4} total={4} onArchive={onArchive} />);
    expect(screen.getByRole('button', { name: 'Сохранить в гербарий' })).toBeInTheDocument();
    expect(reloaded.container.querySelector('.growth-pollen')).not.toBeInTheDocument();
  });
});
