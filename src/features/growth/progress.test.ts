import { describe, expect, it } from 'vitest';
import { getProgress } from './progress';

describe('рост растения', () => {
  it.each([
    [0, 0, 0, 'seed'],
    [0, 8, 0, 'seed'],
    [1, 200, 0, 'sprout'],
    [1, 3, 33, 'sprout'],
    [399, 1000, 39, 'sprout'],
    [2, 5, 40, 'growth'],
    [29, 50, 58, 'growth'],
    [7, 10, 70, 'growth'],
    [749, 1000, 74, 'growth'],
    [3, 4, 75, 'bud'],
    [999, 1000, 99, 'bud'],
    [1, 1, 100, 'bloom'],
  ])('для выполненных %i из %i показывает %i%% и стадию %s', (completed, total, percent, stage) => {
    expect(getProgress(completed, total)).toMatchObject({ percent, stage: { key: stage } });
  });
});
