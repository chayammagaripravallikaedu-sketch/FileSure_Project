import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import companiesData from '../data/companies.json';
import type { Company } from '../types/company';
import { generateCsvContent } from '../utils/csvExport';
import {
  createCompanySearchIndex,
  filterSearchResults,
  searchCompanies,
} from '../utils/fuzzySearch';

const companies = companiesData as Company[];
const index = createCompanySearchIndex(companies);

describe('Smart Company Search Engine', () => {
  it('finds exact company name', () => {
    const outcome = searchCompanies(index, 'Reliance Industries Limited');
    expect(outcome.results.length).toBeGreaterThan(0);
    expect(outcome.results[0].company.companyName).toBe(
      'Reliance Industries Limited'
    );
    expect(outcome.results[0].matchType).toBe('exact-name');
  });

  it('finds misspelled company name: Relianc Industires -> Reliance Industries Limited', () => {
    const outcome = searchCompanies(index, 'Relianc Industires');
    expect(outcome.results.length).toBeGreaterThan(0);
    expect(outcome.results[0].company.companyName).toBe(
      'Reliance Industries Limited'
    );
  });

  it('finds partial company name: Tata Motor -> Tata Motors Limited', () => {
    const outcome = searchCompanies(index, 'Tata Motor');
    expect(outcome.results.length).toBeGreaterThan(0);
    expect(outcome.results[0].company.companyName).toBe('Tata Motors Limited');
  });

  it('finds companies by previous name: ABC Technologies', () => {
    const outcome = searchCompanies(index, 'ABC Technologies');
    expect(outcome.results.length).toBeGreaterThanOrEqual(2);
    const hasExpected = outcome.results.some((r) =>
      r.company.previousNames.some((p) => p.includes('ABC Technologies'))
    );
    expect(hasExpected).toBe(true);
  });

  it('finds exact CIN match as top result', () => {
    const outcome = searchCompanies(index, 'L17110MH1973PLC019786');
    expect(outcome.results).toHaveLength(1);
    expect(outcome.results[0].company.companyName).toBe(
      'Reliance Industries Limited'
    );
    expect(outcome.results[0].matchType).toBe('exact-cin');
  });

  it('finds partial CIN substring matches', () => {
    const outcome = searchCompanies(index, 'KA2014PTC');
    expect(outcome.results.length).toBeGreaterThan(0);
    expect(
      outcome.results.every((r) => r.company.cin.includes('KA2014PTC'))
    ).toBe(true);
  });

  it('returns zero results for unrelated nonsense query', () => {
    const outcome = searchCompanies(index, 'Zyxwvutsrqponm99999');
    expect(outcome.hasQuery).toBe(true);
    expect(outcome.isTooShort).toBe(false);
    expect(outcome.results).toHaveLength(0);
  });

  it('handles empty and single-character queries safely', () => {
    const empty = searchCompanies(index, '   ');
    expect(empty.hasQuery).toBe(false);
    expect(empty.results).toHaveLength(0);

    const oneChar = searchCompanies(index, 'A');
    expect(oneChar.hasQuery).toBe(true);
    expect(oneChar.isTooShort).toBe(true);
    expect(oneChar.results).toHaveLength(0);
  });

  it('handles very long search strings without throwing', () => {
    const longQuery = 'Reliance '.repeat(50);
    const outcome = searchCompanies(index, longQuery);
    expect(outcome.hasQuery).toBe(true);
    expect(Array.isArray(outcome.results)).toBe(true);
  });

  it('normalizes extra spaces, casing, and punctuation', () => {
    const outcome = searchCompanies(index, '  reliance   INDUSTRIES!!  ');
    expect(outcome.results.length).toBeGreaterThan(0);
    expect(outcome.results[0].company.companyName).toBe(
      'Reliance Industries Limited'
    );
  });

  it('distinguishes similar company names and returns deterministic order', () => {
    const run1 = searchCompanies(index, 'Apex Infotech');
    const run2 = searchCompanies(index, 'Apex Infotech');
    expect(run1.results.length).toBeGreaterThanOrEqual(3);
    expect(run1.results.map((r) => r.company.id)).toEqual(
      run2.results.map((r) => r.company.id)
    );
  });

  it('filters by state, status, and combined filters', () => {
    const apex = searchCompanies(index, 'Apex Infotech').results;
    const maharashtraOnly = filterSearchResults(apex, {
      states: ['Maharashtra'],
      statuses: [],
    });
    expect(
      maharashtraOnly.every((r) => r.company.state === 'Maharashtra')
    ).toBe(true);

    const dormantOnly = filterSearchResults(apex, {
      states: [],
      statuses: ['Dormant'],
    });
    expect(dormantOnly.every((r) => r.company.status === 'Dormant')).toBe(true);

    const combined = filterSearchResults(apex, {
      states: ['Karnataka'],
      statuses: ['Active'],
    });
    expect(
      combined.every(
        (r) =>
          r.company.state === 'Karnataka' && r.company.status === 'Active'
      )
    ).toBe(true);
  });
});

describe('CSV Export Utility', () => {
  it('exports all 600 companies with proper CSV escaping', () => {
    const csv = generateCsvContent(companies);
    const parsed = Papa.parse<Record<string, string>>(csv, { header: true });
    expect(parsed.errors).toHaveLength(0);
    expect(parsed.data).toHaveLength(600);
    expect(parsed.meta.fields).toContain('Company Name');
    expect(parsed.meta.fields).toContain('CIN');
    expect(parsed.meta.fields).toContain('Previous Names');
    expect(parsed.meta.fields).toContain('Authorized Capital (INR)');
  });

  it('properly escapes commas and quotes in company names', () => {
    const tricky: Company = {
      ...companies[0],
      companyName: 'Acme, "India" Ventures Private Limited',
      previousNames: ['Old, Name LLC'],
    };
    const csv = generateCsvContent([tricky]);
    const parsed = Papa.parse<Record<string, string>>(csv, { header: true });
    expect(parsed.errors).toHaveLength(0);
    expect(parsed.data[0]['Company Name']).toBe(
      'Acme, "India" Ventures Private Limited'
    );
    expect(parsed.data[0]['Previous Names']).toBe('Old, Name LLC');
  });
});
