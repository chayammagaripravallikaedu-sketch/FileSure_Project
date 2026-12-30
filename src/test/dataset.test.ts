import { describe, expect, it } from 'vitest';
import companiesData from '../data/companies.json';
import type { Company } from '../types/company';

const companies = companiesData as Company[];

describe('Company Dataset Validation', () => {
  it('contains exactly 600 company records', () => {
    expect(companies).toHaveLength(600);
  });

  it('has 600 unique company IDs', () => {
    const ids = new Set(companies.map((c) => c.id));
    expect(ids.size).toBe(600);
  });

  it('has 600 unique CIN values', () => {
    const cins = new Set(companies.map((c) => c.cin));
    expect(cins.size).toBe(600);
    for (const c of companies) {
      expect(c.cin).toMatch(/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/);
    }
  });

  it('includes all required statuses, multiple states, and industries', () => {
    const states = new Set(companies.map((c) => c.state));
    const statuses = new Set(companies.map((c) => c.status));
    const industries = new Set(companies.map((c) => c.industry));
    const withPrevNames = companies.filter((c) => c.previousNames.length > 0);

    expect(states.size).toBeGreaterThanOrEqual(12);
    expect(statuses).toEqual(
      new Set([
        'Active',
        'Inactive',
        'Under Process of Strike Off',
        'Strike Off',
        'Dormant',
      ])
    );
    expect(industries.size).toBeGreaterThanOrEqual(10);
    expect(withPrevNames.length).toBeGreaterThan(50);
  });
});
