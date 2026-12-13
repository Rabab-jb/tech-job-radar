import { generateDemoPostings } from './seed-data';

describe('generateDemoPostings', () => {
  it('is deterministic for the same seed', () => {
    expect(generateDemoPostings(50, 7)).toEqual(generateDemoPostings(50, 7));
  });

  it('produces the requested number of valid, labelled demo postings', () => {
    const rows = generateDemoPostings(120);
    expect(rows).toHaveLength(120);
    for (const row of rows) {
      expect(row.source).toBe('demo');
      expect(row.skills.length).toBeGreaterThan(0);
      expect(row.postedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (row.salaryMin !== null) expect(row.salaryMax!).toBeGreaterThanOrEqual(row.salaryMin);
    }
  });
});
