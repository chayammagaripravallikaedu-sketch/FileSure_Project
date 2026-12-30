import Papa from 'papaparse';
import type { Company } from '../types/company';

export interface CsvExportRow {
  'Company Name': string;
  CIN: string;
  'Previous Names': string;
  State: string;
  Status: string;
  'Incorporation Date': string;
  'Company Type': string;
  Industry: string;
  ROC: string;
  'Authorized Capital (INR)': number | string;
  'Paid-Up Capital (INR)': number | string;
  'Data Source': string;
}

/**
 * Converts company records into properly escaped CSV text using PapaParse.
 */
export function generateCsvContent(companies: Company[]): string {
  const rows: CsvExportRow[] = companies.map((c) => ({
    'Company Name': c.companyName,
    CIN: c.cin,
    'Previous Names': c.previousNames.join('; '),
    State: c.state,
    Status: c.status,
    'Incorporation Date': c.incorporationDate,
    'Company Type': c.companyType,
    Industry: c.industry,
    ROC: c.roc,
    'Authorized Capital (INR)':
      c.authorizedCapital !== null && c.authorizedCapital !== undefined
        ? c.authorizedCapital
        : 'Not available',
    'Paid-Up Capital (INR)':
      c.paidUpCapital !== null && c.paidUpCapital !== undefined
        ? c.paidUpCapital
        : 'Not available',
    'Data Source':
      c.dataSource === 'supplementary'
        ? 'Supplementary Record'
        : 'Assessment Dataset (Fictional)',
  }));

  return Papa.unparse(rows, {
    quotes: false,
    newline: '\r\n',
  });
}

/**
 * Triggers a browser download of the provided companies as a UTF-8 CSV file (with BOM for Excel).
 */
export function downloadCompaniesCsv(
  companies: Company[],
  filename = 'filesure-company-directory.csv'
): void {
  const csv = generateCsvContent(companies);
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
