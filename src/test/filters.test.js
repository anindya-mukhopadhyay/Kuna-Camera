import { describe, it, expect } from 'vitest';
import { COLOR_FILTERS, buildCssFilter, getFilterById } from '../constants/filters';
import { CUTE_FILTERS } from '../constants/cuteFilters';

describe('Filter & AR Libraries', () => {
  it('provides at least 30 color filters across 5 categories', () => {
    expect(COLOR_FILTERS.length).toBeGreaterThanOrEqual(30);
    const categories = new Set(COLOR_FILTERS.map((f) => f.category));
    expect(categories).toEqual(new Set(['natural', 'cinematic', 'vintage', 'aesthetic', 'bw']));
  });

  it('scales CSS filter intensity accurately from 0% to 100%', () => {
    const noir = getFilterById('classic-bw');
    expect(buildCssFilter(noir, 0)).toBe('none');
    expect(buildCssFilter(noir, 50)).toContain('grayscale(50.0%)');
    expect(buildCssFilter(noir, 100)).toContain('grayscale(100.0%)');
  });

  it('provides at least 20 AR face filters across cute, fashion, and creative', () => {
    expect(CUTE_FILTERS.length).toBeGreaterThanOrEqual(21);
    const ids = CUTE_FILTERS.map((f) => f.id);
    expect(ids).toContain('dog');
    expect(ids).toContain('cat');
    expect(ids).toContain('sunglasses');
    expect(ids).toContain('heartglasses');
    expect(ids).toContain('flowercrown');
  });
});
