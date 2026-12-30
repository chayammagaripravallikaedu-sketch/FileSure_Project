export type CompanyStatus =
  | 'Active'
  | 'Inactive'
  | 'Under Process of Strike Off'
  | 'Strike Off'
  | 'Dormant';

export type CompanyType =
  | 'Private Limited'
  | 'Public Limited'
  | 'One Person Company'
  | 'LLP'
  | 'Section 8 Company';

export type DataSource = 'assessment' | 'supplementary';

export type SearchScope = 'assessment' | 'all';

export type SortOption =
  | 'relevance'
  | 'name-asc'
  | 'name-desc'
  | 'date-desc'
  | 'date-asc';

export interface Company {
  id: number;
  companyName: string;
  cin: string;
  previousNames: string[];
  state: string;
  status: CompanyStatus;
  incorporationDate: string;
  companyType: CompanyType;
  industry: string;
  roc: string;
  authorizedCapital: number | null;
  paidUpCapital: number | null;
  aliases?: string[];
  dataSource?: DataSource;
  sourceNote?: string;
  sourceUrls?: string[];
  verifiedDate?: string;
}

export type MatchType =
  | 'exact-cin'
  | 'exact-name'
  | 'exact-previous-name'
  | 'exact-alias'
  | 'partial-cin'
  | 'partial-name'
  | 'partial-previous-name'
  | 'partial-alias'
  | 'fuzzy-name'
  | 'fuzzy-previous-name'
  | 'fuzzy-alias'
  | 'none';

export interface SearchResultItem {
  company: Company;
  score: number; // Lower is better (0 = exact match, 1 = worst)
  matchType: MatchType;
  matchedPreviousName?: string;
  matchedAlias?: string;
}

export interface SearchFilters {
  states: string[];
  statuses: CompanyStatus[];
}
