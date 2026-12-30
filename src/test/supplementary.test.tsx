import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import assessmentRaw from '../data/companies.json';
import supplementaryRaw from '../data/supplementaryCompanies.json';
import type { Company } from '../types/company';
import { formatCurrencyINR } from '../utils/formatters';
import { createCompanySearchIndex, searchCompanies } from '../utils/fuzzySearch';
import { normalizeText } from '../utils/normalization';

const assessment = (assessmentRaw as Company[]).map((c) => ({
  ...c,
  dataSource: 'assessment' as const,
}));
const supplementary = (supplementaryRaw as Company[]).map((c) => ({
  ...c,
  dataSource: 'supplementary' as const,
}));
const combined = [...assessment, ...supplementary];

const assessmentIndex = createCompanySearchIndex(assessment);
const allIndex = createCompanySearchIndex(combined);

describe('Supplementary Dataset Integrity', () => {
  it('contains 20 verified supplementary companies with no duplicate IDs or CINs', () => {
    expect(supplementary).toHaveLength(20);
    const allIds = new Set(combined.map((c) => c.id));
    const allCins = new Set(combined.map((c) => c.cin));
    expect(allIds.size).toBe(620);
    expect(allCins.size).toBe(620);

    for (const c of supplementary) {
      expect(c.cin).toMatch(/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/);
      expect(c.dataSource).toBe('supplementary');
      expect(c.verifiedDate).toBeTruthy();
      expect(c.sourceUrls?.length).toBeGreaterThan(0);
      expect(c.authorizedCapital).toBeNull();
      expect(c.paidUpCapital).toBeNull();
    }
  });

  it('formats unavailable financial values as "Not available", never ₹0', () => {
    expect(formatCurrencyINR(null)).toBe('Not available');
    expect(formatCurrencyINR(undefined)).toBe('Not available');
    expect(formatCurrencyINR(100000)).toContain('1,00,000');
  });

  it('keeps supplementary companies out of the Assessment Directory index', () => {
    expect(searchCompanies(assessmentIndex, 'FileSure').results).toHaveLength(0);
    expect(searchCompanies(assessmentIndex, 'Accenture').results).toHaveLength(0);
    expect(searchCompanies(assessmentIndex, 'Microsoft').results).toHaveLength(0);
  });
});

describe('Familiar Company & Abbreviation Search (All Companies Scope)', () => {
  it('finds FileSure via exact, spaced, and misspelled queries', () => {
    for (const q of ['FileSure', 'Filesure', 'File Sure', 'Filesur']) {
      const res = searchCompanies(allIndex, q).results;
      expect(res.length, `Query "${q}" should match FileSure`).toBeGreaterThan(0);
      expect(res[0].company.companyName).toBe('Filesure India Private Limited');
    }
  });

  it('handles typos and abbreviations for major brands', () => {
    expect(searchCompanies(allIndex, 'Acccture').results[0]?.company.companyName).toBe(
      'Accenture Solutions Private Limited'
    );
    expect(searchCompanies(allIndex, 'Micorosoft').results[0]?.company.companyName).toBe(
      'Microsoft Corporation (India) Private Limited'
    );
    expect(searchCompanies(allIndex, 'TCS').results[0]?.company.companyName).toBe(
      'Tata Consultancy Services Limited'
    );
    expect(searchCompanies(allIndex, 'Relaince').results[0]?.company.companyName).toBe(
      'Reliance Industries Limited'
    );
    expect(searchCompanies(allIndex, 'Tatta Motors').results[0]?.company.companyName).toBe(
      'Tata Motors Limited'
    );
    expect(searchCompanies(allIndex, 'Infosys').results[0]?.company.companyName).toBe(
      'Infosys Limited'
    );
    expect(searchCompanies(allIndex, 'Zomato').results[0]?.company.companyName).toBe(
      'Eternal Limited'
    );
    expect(
      searchCompanies(allIndex, 'Bundl Technologies').results[0]?.company.companyName
    ).toBe('Swiggy Limited');
  });

  it('normalizes Pvt Ltd / Ltd abbreviations consistently', () => {
    expect(normalizeText('Apex Infotech Pvt. Ltd.')).toBe(
      'apex infotech private limited'
    );
    const res = searchCompanies(assessmentIndex, 'Apex Infotech Pvt Ltd').results;
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].company.companyName).toBe('Apex Infotech Private Limited');
  });

  it('handles invalid/special/long queries safely without false positives', () => {
    expect(searchCompanies(allIndex, '!!!@@@###').results).toHaveLength(0);
    expect(searchCompanies(allIndex, 'Private Limited').results.length).toBeLessThan(100);
    const longOutcome = searchCompanies(allIndex, 'a'.repeat(300));
    expect(longOutcome.isLongQuery).toBe(true);
    expect(Array.isArray(longOutcome.results)).toBe(true);
  });
});

describe('Enhanced UI Interactions', () => {
  it('offers one-click scope switch when searching FileSure in Assessment Directory', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      'Search by company name, previous name or CIN'
    );
    fireEvent.change(input, { target: { value: 'FileSure' } });
    fireEvent.submit(input.closest('form')!);

    const switchBtn = await screen.findByRole('button', {
      name: /Search All Companies/i,
    });
    fireEvent.click(switchBtn);

    expect(
      await screen.findByRole('button', {
        name: /View details for Filesure India Private Limited/i,
      })
    ).toBeInTheDocument();
  });

  it('shows "Not available" for unverified supplementary capital fields', async () => {
    render(<App />);
    fireEvent.click(
      screen.getByRole('button', { name: /All Companies \(620\)/i })
    );
    const input = screen.getByPlaceholderText(
      'Search by company name, previous name or CIN'
    );
    fireEvent.change(input, { target: { value: 'FileSure' } });
    fireEvent.submit(input.closest('form')!);

    const row = await screen.findByRole('button', {
      name: /View details for Filesure India Private Limited/i,
    });
    fireEvent.click(row);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getAllByText('Not available')).toHaveLength(2);
    expect(
      within(dialog).getAllByText(/Supplementary Record/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('supports autocomplete dropdown and Escape close', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      'Search by company name, previous name or CIN'
    );
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Reliance' } });

    expect(
      await screen.findByRole('listbox', { name: /Company search suggestions/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(
      screen.queryByRole('listbox', { name: /Company search suggestions/i })
    ).not.toBeInTheDocument();
  });

  it('distinguishes a matching company excluded by filters from a missing company', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      /Search by company name, previous name or CIN/i
    );
    fireEvent.change(input, { target: { value: 'Reliance Industries Limited' } });
    fireEvent.submit(input.closest('form')!);

    await screen.findByRole('button', {
      name: /View details for Reliance Industries Limited/i,
    });

    // Apply status filter that excludes Reliance (Active)
    fireEvent.click(screen.getByLabelText('Dormant'));

    expect(
      await screen.findByText(/excluded by filters/i)
    ).toBeInTheDocument();
  });

  it('allows browsing the directory without entering a search query', async () => {
    render(<App />);
    const browseBtn = screen.getByRole('button', {
      name: /Browse all 600 companies/i,
    });
    fireEvent.click(browseBtn);

    expect(await screen.findByText(/Showing/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /Show 50 more \(50 of 600 displayed\)/i,
      })
    ).toBeInTheDocument();
  });
});
